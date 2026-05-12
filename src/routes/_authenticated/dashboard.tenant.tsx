import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/site/Navbar";
import { PropertyCard } from "@/components/property/PropertyCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, Calendar, MessageCircle } from "lucide-react";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/dashboard/tenant")({
  component: TenantDashboard,
});

function TenantDashboard() {
  const { user } = useAuth();

  const { data: favorites } = useQuery({
    queryKey: ["my-favorites", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("favorites")
        .select("property:properties(id,title,city,suburb,price_usd,bedrooms,bathrooms,images,type)")
        .eq("user_id", user!.id);
      return (data ?? []).map((d: any) => d.property).filter(Boolean);
    },
  });

  const { data: bookings } = useQuery({
    queryKey: ["my-bookings", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("bookings")
        .select("*, property:properties(id,title,city,images)")
        .eq("tenant_id", user!.id)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  return (
    <div className="relative min-h-screen">
      <div className="aurora opacity-25" />
      <Navbar />
      <main className="relative max-w-7xl mx-auto px-4 pt-28 pb-20">
        <h1 className="font-display text-3xl sm:text-4xl font-bold">Welcome back</h1>
        <p className="text-muted-foreground mt-1">Your saved homes and booking requests</p>

        <section className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-semibold flex items-center gap-2">
              <Calendar className="size-5 text-primary" /> Booking requests
            </h2>
          </div>
          {bookings && bookings.length > 0 ? (
            <div className="space-y-3">
              {bookings.map((b: any) => (
                <div
                  key={b.id}
                  className="glass rounded-2xl p-4 flex items-center gap-4 flex-wrap"
                >
                  <div className="size-14 rounded-xl overflow-hidden bg-muted shrink-0">
                    {b.property?.images?.[0] && (
                      <img
                        src={b.property.images[0]}
                        alt=""
                        className="size-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{b.property?.title}</p>
                    <p className="text-xs text-muted-foreground">
                      Move-in {format(new Date(b.move_in_date), "PP")} · {b.months}mo
                    </p>
                  </div>
                  <StatusBadge status={b.status} />
                  <Link to="/property/$id" params={{ id: b.property?.id }}>
                    <Button variant="ghost" size="sm">
                      View
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <Empty msg="No booking requests yet" />
          )}
        </section>

        <section className="mt-12">
          <h2 className="font-display text-xl font-semibold mb-4 flex items-center gap-2">
            <Heart className="size-5 text-primary" /> Saved properties
          </h2>
          {favorites && favorites.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {favorites.map((p: any) => (
                <PropertyCard key={p.id} p={p} />
              ))}
            </div>
          ) : (
            <Empty msg="No saved properties yet" cta="Browse rentals" to="/search" />
          )}
        </section>

        <section className="mt-12">
          <Link to="/messages">
            <div className="glass rounded-2xl p-6 flex items-center justify-between hover:bg-card/60 transition">
              <div className="flex items-center gap-3">
                <MessageCircle className="size-5 text-primary" />
                <div>
                  <p className="font-semibold">Messages</p>
                  <p className="text-xs text-muted-foreground">
                    Chat with landlords
                  </p>
                </div>
              </div>
              <span className="text-primary text-sm">Open →</span>
            </div>
          </Link>
        </section>
      </main>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-yellow-500/15 text-yellow-500",
    approved: "bg-green-500/15 text-green-500",
    rejected: "bg-red-500/15 text-red-500",
    cancelled: "bg-muted text-muted-foreground",
    completed: "bg-blue-500/15 text-blue-500",
  };
  return (
    <Badge className={`capitalize ${map[status] ?? ""}`} variant="outline">
      {status}
    </Badge>
  );
}

function Empty({ msg, cta, to }: { msg: string; cta?: string; to?: string }) {
  return (
    <div className="glass rounded-2xl p-10 text-center">
      <p className="text-sm text-muted-foreground">{msg}</p>
      {cta && to && (
        <Link to={to as any} className="text-primary text-sm mt-2 inline-block">
          {cta} →
        </Link>
      )}
    </div>
  );
}
