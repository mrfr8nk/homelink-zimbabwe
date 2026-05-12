import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

interface SignupBody {
  email?: string;
  password?: string;
  full_name?: string;
  phone?: string;
  city?: string;
  bio?: string;
  role?: "tenant" | "landlord";
  avatar_url?: string;
  redirect_to?: string;
}

export const Route = createFileRoute("/api/auth/signup")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
          const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
          const LOVABLE_API_KEY = process.env.LOVABLE_API_KEY;
          const RESEND_API_KEY = process.env.RESEND_API_KEY;

          if (!SUPABASE_URL || !SERVICE_KEY)
            return Response.json({ error: "Backend misconfigured" }, { status: 500 });
          if (!LOVABLE_API_KEY || !RESEND_API_KEY)
            return Response.json({ error: "Email service unavailable" }, { status: 500 });

          const body = (await request.json()) as SignupBody;
          const email = (body.email || "").trim().toLowerCase();
          const password = body.password || "";
          const fullName = (body.full_name || "").trim().slice(0, 120);
          const role: "tenant" | "landlord" = body.role === "landlord" ? "landlord" : "tenant";

          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
            return Response.json({ error: "Invalid email" }, { status: 400 });
          if (password.length < 6)
            return Response.json({ error: "Password must be 6+ characters" }, { status: 400 });
          if (!fullName) return Response.json({ error: "Full name required" }, { status: 400 });

          const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
            auth: { autoRefreshToken: false, persistSession: false },
          });

          // 1. Create the user (unconfirmed)
          const userMeta = {
            full_name: fullName,
            phone: (body.phone || "").trim(),
            city: (body.city || "Harare").trim(),
            bio: (body.bio || "").trim().slice(0, 500),
            avatar_url: (body.avatar_url || "").trim(),
            role,
          };

          const { data: created, error: createErr } = await admin.auth.admin.createUser({
            email,
            password,
            email_confirm: false,
            user_metadata: userMeta,
          });
          if (createErr || !created.user) {
            return Response.json({ error: createErr?.message || "Could not create account" }, { status: 400 });
          }

          // 2. Persist extra profile fields (profile row was auto-created by trigger)
          await admin.from("profiles").update({
            full_name: fullName,
            phone: userMeta.phone || null,
            city: userMeta.city || null,
            bio: userMeta.bio || null,
            avatar_url: userMeta.avatar_url || null,
          }).eq("id", created.user.id);

          // 3. Generate verification link
          const origin = (body.redirect_to && new URL(body.redirect_to).origin) ||
            new URL(request.url).origin;
          const next = "/dashboard";
          const { data: linkData, error: linkErr } = await admin.auth.admin.generateLink({
            type: "signup",
            email,
            password,
            options: { redirectTo: `${origin}/verify-email` },
          });
          if (linkErr || !linkData?.properties?.hashed_token) {
            return Response.json({ error: linkErr?.message || "Could not create verification link" }, { status: 500 });
          }
          const verifyUrl = `${origin}/verify-email?token_hash=${linkData.properties.hashed_token}&type=signup&next=${encodeURIComponent(next)}`;

          // 4. Send styled verification email via Resend gateway
          const html = renderEmail({ name: fullName.split(" ")[0] || "there", verifyUrl });
          const r = await fetch(`${GATEWAY_URL}/emails`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${LOVABLE_API_KEY}`,
              "X-Connection-Api-Key": RESEND_API_KEY,
            },
            body: JSON.stringify({
              from: "Zim HomeLink <noreply@noreply.synapex.co.zw>",
              to: [email],
              subject: "Verify your Zim HomeLink account 🔐",
              html,
            }),
          });
          const sendData = await r.json().catch(() => ({}));
          if (!r.ok) {
            return Response.json({ ok: true, email_warning: sendData });
          }
          return Response.json({ ok: true });
        } catch (e) {
          return Response.json({ error: (e as Error).message }, { status: 500 });
        }
      },
    },
  },
});

function renderEmail({ name, verifyUrl }: { name: string; verifyUrl: string }) {
  return `<!doctype html>
<html><body style="margin:0;padding:0;background:#0b0b14;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#e2e8f0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0b0b14;padding:40px 16px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <tr><td align="center" style="padding-bottom:28px;">
          <div style="display:inline-block;font-family:'Sora',Inter,sans-serif;font-size:22px;font-weight:800;letter-spacing:-0.02em;background:linear-gradient(110deg,#a78bfa,#22d3ee);-webkit-background-clip:text;background-clip:text;color:transparent;">
            Zim HomeLink
          </div>
        </td></tr>

        <tr><td style="background:linear-gradient(135deg,#5b3df5,#22d3ee);padding:1.5px;border-radius:28px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#11111a;border-radius:26px;">
            <tr><td style="padding:44px 36px;">
              <h1 style="margin:0 0 14px;font-size:28px;line-height:1.2;font-weight:800;color:#fff;">Hi ${name}, let's verify your email 👋</h1>
              <p style="margin:0 0 24px;color:#cbd5e1;font-size:15px;line-height:1.6;">
                Welcome to <strong style="color:#fff;">Zim HomeLink</strong> — Zimbabwe's premium rental ecosystem. Tap the button below to confirm your account and unlock verified listings, secure mobile-money payments and direct chat with landlords.
              </p>

              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 28px;">
                <tr><td style="border-radius:999px;background:linear-gradient(110deg,#7c3aed,#06b6d4);">
                  <a href="${verifyUrl}" style="display:inline-block;padding:16px 30px;border-radius:999px;color:#fff;text-decoration:none;font-weight:700;font-size:15px;letter-spacing:0.01em;">
                    Verify my email →
                  </a>
                </td></tr>
              </table>

              <p style="margin:0 0 8px;color:#94a3b8;font-size:12px;line-height:1.6;">Or paste this link in your browser:</p>
              <p style="margin:0 0 28px;word-break:break-all;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:#7c3aed;">${verifyUrl}</p>

              <hr style="border:none;border-top:1px solid #1f2937;margin:24px 0;" />

              <p style="margin:0 0 6px;color:#cbd5e1;font-size:13px;font-weight:600;">What's next inside</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr><td style="padding:6px 0;color:#94a3b8;font-size:13px;">🏡 Browse 12,000+ verified rentals across Zimbabwe</td></tr>
                <tr><td style="padding:6px 0;color:#94a3b8;font-size:13px;">💸 Pay deposits via EcoCash, OneMoney, ZIPIT &amp; Paynow</td></tr>
                <tr><td style="padding:6px 0;color:#94a3b8;font-size:13px;">💬 Chat instantly with verified landlords</td></tr>
                <tr><td style="padding:6px 0;color:#94a3b8;font-size:13px;">🤖 Smart AI matching tuned to your budget</td></tr>
              </table>

              <p style="margin:28px 0 0;color:#475569;font-size:11px;line-height:1.6;">If you didn't create this account, you can safely ignore this email — it will expire automatically.</p>
            </td></tr>
          </table>
        </td></tr>

        <tr><td align="center" style="padding-top:18px;color:#475569;font-size:11px;">
          © Zim HomeLink Rentals · Harare, Zimbabwe 🇿🇼
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}
