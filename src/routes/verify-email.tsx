import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";

export const Route = createFileRoute("/verify-email")({
  validateSearch: (s: Record<string, unknown>) => ({
    token_hash: (s.token_hash as string) || "",
    type: (s.type as string) || "signup",
    next: (s.next as string) || "/dashboard",
  }),
  component: VerifyPage,
});

function VerifyPage() {
  const { token_hash, type, next } = useSearch({ from: "/verify-email" });
  const navigate = useNavigate();
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    (async () => {
      if (!token_hash) {
        setStatus("error");
        setMsg("Missing verification token");
        return;
      }
      const { error } = await supabase.auth.verifyOtp({
        token_hash,
        type: type as "signup",
      });
      if (error) {
        setStatus("error");
        setMsg(error.message);
        return;
      }
      setStatus("ok");
      setTimeout(() => navigate({ to: next as "/dashboard" }), 1200);
    })();
  }, [token_hash, type, next, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-background">
      <div className="max-w-md w-full text-center p-10 rounded-3xl border bg-card/60 backdrop-blur">
        {status === "loading" && (
          <>
            <Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" />
            <h1 className="mt-4 text-xl font-bold">Verifying your email…</h1>
          </>
        )}
        {status === "ok" && (
          <>
            <CheckCircle2 className="h-12 w-12 mx-auto text-green-500" />
            <h1 className="mt-4 text-2xl font-bold">You're verified! 🎉</h1>
            <p className="text-muted-foreground mt-2">Redirecting to your dashboard…</p>
          </>
        )}
        {status === "error" && (
          <>
            <XCircle className="h-12 w-12 mx-auto text-destructive" />
            <h1 className="mt-4 text-2xl font-bold">Verification failed</h1>
            <p className="text-muted-foreground mt-2">{msg}</p>
          </>
        )}
      </div>
    </div>
  );
}
