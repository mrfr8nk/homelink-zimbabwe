import { createFileRoute } from "@tanstack/react-router";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

export const Route = createFileRoute("/api/email/welcome")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const LOVABLE_API_KEY = process.env.LOVABLE_API_KEY;
          const RESEND_API_KEY = process.env.RESEND_API_KEY;
          if (!LOVABLE_API_KEY) return Response.json({ error: "LOVABLE_API_KEY missing" }, { status: 500 });
          if (!RESEND_API_KEY) return Response.json({ error: "RESEND_API_KEY missing" }, { status: 500 });

          const body = (await request.json()) as { to?: string; name?: string };
          const to = (body.to || "").trim();
          if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
            return Response.json({ error: "Invalid email" }, { status: 400 });
          }
          const name = (body.name || "there").toString().slice(0, 80);

          const html = `
<!doctype html><html><body style="margin:0;padding:0;background:#0b0b14;font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#fff;">
  <div style="max-width:560px;margin:0 auto;padding:40px 28px;">
    <div style="background:linear-gradient(135deg,#5b3df5,#22d3ee);padding:1px;border-radius:24px;">
      <div style="background:#11111a;border-radius:23px;padding:36px;">
        <h1 style="margin:0 0 12px;font-size:28px;font-weight:800;background:linear-gradient(110deg,#a78bfa,#22d3ee);-webkit-background-clip:text;background-clip:text;color:transparent;">Welcome to Zim HomeLink, ${name} 👋</h1>
        <p style="margin:0 0 20px;color:#cbd5e1;line-height:1.6;font-size:15px;">
          You've joined Zimbabwe's premium rental ecosystem — verified listings, secure mobile-money payments, real-time chat with landlords, and AI-powered search.
        </p>
        <a href="https://id-preview--70b5e345-b7f3-4395-ad05-595b4f83e80a.lovable.app/search"
           style="display:inline-block;padding:14px 22px;border-radius:999px;background:#7c3aed;color:#fff;text-decoration:none;font-weight:700;">
          Browse verified rentals →
        </a>
        <p style="margin:28px 0 0;color:#64748b;font-size:12px;">Pay safely with EcoCash · OneMoney · ZIPIT · Paynow</p>
      </div>
    </div>
    <p style="text-align:center;color:#475569;font-size:11px;margin-top:18px;">© Zim HomeLink Rentals · Harare, Zimbabwe 🇿🇼</p>
  </div>
</body></html>`;

          const r = await fetch(`${GATEWAY_URL}/emails`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${LOVABLE_API_KEY}`,
              "X-Connection-Api-Key": RESEND_API_KEY,
            },
            body: JSON.stringify({
              from: "Zim HomeLink <noreply@noreply.synapex.co.zw>",
              to: [to],
              subject: "Welcome to Zim HomeLink 🏡",
              html,
            }),
          });
          const data = await r.json().catch(() => ({}));
          if (!r.ok) return Response.json({ error: "send failed", detail: data }, { status: r.status });
          return Response.json({ ok: true, id: (data as { id?: string }).id });
        } catch (e) {
          return Response.json({ error: (e as Error).message }, { status: 500 });
        }
      },
    },
  },
});
