import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/")({
  component: DashboardRedirect,
});

function DashboardRedirect() {
  const { isLandlord, loading } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (loading) return;
    navigate({ to: isLandlord ? "/dashboard/landlord" : "/dashboard/tenant", replace: true });
  }, [isLandlord, loading, navigate]);
  return (
    <div className="min-h-screen grid place-items-center">
      <Loader2 className="size-6 animate-spin text-primary" />
    </div>
  );
}
