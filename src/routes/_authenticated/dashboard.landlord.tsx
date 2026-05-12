import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/site/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Building2, DollarSign, Eye, TrendingUp, Pencil, Trash2 } from "lucide-react";
import { formatUSD, publicImageUrl } from "@/lib/property-utils";
import { toast } from "sonner";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/dashboard/landlord")({
  component: LandlordDashboard,
});

function LandlordDashboard() {
  const { user, isLandlord, refreshRoles } = useAuth();
  const qc = useQueryClient();

  const { data: props } = useQuery({
    queryKey: ["my-props", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("properties")
        .select("*")
        .eq("owner_id", user!.id)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const { data: bookings } = useQuery({
    queryKey: ["incoming-bookings", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("bookings")
        .select("*, property:properties(title), tenant:profiles!bookings_tenant_id_fkey(full_name,phone)")
        .eq("landlord_id", user!.id)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const becomeLandlord = useMutation({
    mutationFn: async () => {
      await supabase.from("user_roles").insert({ user_id: user!.id, role: "landlord" });
    },
    onSuccess: async () => {
      await refreshRoles();
      toast.success("You're now a landlord");
    },
  });

  const updateBooking = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("bookings").update({ status: status as any }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["incoming-bookings"] }),
  });

  const deleteProp = useMutation({
    mutationFn: async (id: string) => {
      await supabase.from("properties").delete().eq("id", id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-props"] });
      toast.success("Property deleted");
    },
  });

  const totalRevenue =
    bookings?.filter((b: any) => b.status === "approved" || b.status === "completed").length ?? 0;
  const totalViews = props?.reduce((s: number, p: any) => s + (p.views_count ?? 0), 0) ?? 0;

  if (!isLandlord) {
    return (
      <div className="relative min-h-screen">
        <Navbar />
        <main className="max-w-2xl mx-auto px-4 pt-32">
          <div className="glass rounded-3xl p-10 text-center">
            <Building2 className="size-12 text-primary mx-auto mb-4" />
            <h1 className="font-display text-2xl font-bold">Become a landlord</h1>
            <p className="text-muted-foreground mt-2">
              List your properties and reach thousands of verified tenants across Zimbabwe.
            </p>
            <Button className="mt-6" onClick={() => becomeLandlord.mutate()}>
              Activate landlord account
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <div className="aurora opacity-25" />
      <Navbar />
      <main className="relative max-w-7xl mx-auto px-4 pt-28 pb-20">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold">Landlord dashboard</h1>
            <p className="text-muted-foreground mt-1">Manage listings, bookings & revenue</p>
          </div>
          <Link to="/dashboard/properties/new">
            <Button>
              <Plus className="size-4 mr-2" /> New listing
            </Button>
          </Link>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mt-8">
          <Stat icon={<Building2 />} label="Active listings" value={props?.filter((p: any) => p.status === "active").length ?? 0} />
          <Stat icon={<DollarSign />} label="Approved bookings" value={totalRevenue} />
          <Stat icon={<Eye />} label="Total views" value={totalViews} />
        </div>

        <section className="mt-10">
          <h2 className="font-display text-xl font-semibold mb-4">Your properties</h2>
          {props && props.length > 0 ? (
            <div className="space-y-3">
              {props.map((p: any) => (
                <div key={p.id} className="glass rounded-2xl p-4 flex items-center gap-4 flex-wrap">
                  <div className="size-16 rounded-xl bg-muted overflow-hidden shrink-0">
                    {p.images?.[0] && (
                      <img src={publicImageUrl(p.images[0])} alt="" className="size-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{p.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.city} · {formatUSD(p.price_usd)}/mo
                    </p>
                  </div>
                  <Badge variant="outline" className="capitalize">
                    {p.status}
                  </Badge>
                  <Link to="/dashboard/properties/$id/edit" params={{ id: p.id }}>
                    <Button variant="ghost" size="icon">
                      <Pencil className="size-4" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      if (confirm("Delete this property?")) deleteProp.mutate(p.id);
                    }}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass rounded-2xl p-10 text-center">
              <p className="text-sm text-muted-foreground">No listings yet</p>
              <Link to="/dashboard/properties/new" className="text-primary text-sm mt-2 inline-block">
                Create your first listing →
              </Link>
            </div>
          )}
        </section>

        <section className="mt-10">
          <h2 className="font-display text-xl font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="size-5 text-primary" /> Booking requests
          </h2>
          {bookings && bookings.length > 0 ? (
            <div className="space-y-3">
              {bookings.map((b: any) => (
                <div key={b.id} className="glass rounded-2xl p-4 flex items-center gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{b.property?.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {b.tenant?.full_name ?? "Tenant"} · move-in{" "}
                      {format(new Date(b.move_in_date), "PP")} · {b.months}mo
                    </p>
                    {b.message && (
                      <p className="text-xs text-muted-foreground mt-1 italic">"{b.message}"</p>
                    )}
                  </div>
                  <Badge variant="outline" className="capitalize">
                    {b.status}
                  </Badge>
                  {b.status === "pending" && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => updateBooking.mutate({ id: b.id, status: "approved" })}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateBooking.mutate({ id: b.id, status: "rejected" })}
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="glass rounded-2xl p-10 text-center">
              <p className="text-sm text-muted-foreground">No booking requests yet</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: any }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="size-9 rounded-xl bg-primary/10 text-primary grid place-items-center">
        {icon}
      </div>
      <div className="mt-4 text-xs text-muted-foreground">{label}</div>
      <div className="font-display text-2xl font-bold">{value}</div>
    </div>
  );
}
