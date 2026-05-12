import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatUSD, publicImageUrl } from "@/lib/property-utils";
import { PropertyMap } from "@/components/property/PropertyMap";
import {
  MapPin,
  BedDouble,
  Bath,
  Maximize,
  Heart,
  MessageCircle,
  Calendar,
  Loader2,
  CheckCircle2,
  Star,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/property/$id")({
  component: PropertyDetail,
  head: ({ params }) => ({
    meta: [{ title: `Property — Zim HomeLink` }],
  }),
});

function PropertyDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [imgIdx, setImgIdx] = useState(0);

  const { data: p, isLoading } = useQuery({
    queryKey: ["property", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data;
    },
  });

  const { data: owner } = useQuery({
    queryKey: ["profile", p?.owner_id],
    enabled: !!p?.owner_id,
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name,avatar_url,phone,city")
        .eq("id", p!.owner_id)
        .single();
      return data;
    },
  });

  const { data: reviews } = useQuery({
    queryKey: ["reviews", id],
    queryFn: async () => {
      const { data } = await supabase
        .from("reviews")
        .select("rating,comment,created_at,tenant_id")
        .eq("property_id", id)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const { data: isFav } = useQuery({
    queryKey: ["fav", id, user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("favorites")
        .select("property_id")
        .eq("user_id", user!.id)
        .eq("property_id", id)
        .maybeSingle();
      return !!data;
    },
  });

  const toggleFav = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Sign in required");
      if (isFav) {
        await supabase.from("favorites").delete().eq("user_id", user.id).eq("property_id", id);
      } else {
        await supabase.from("favorites").insert({ user_id: user.id, property_id: id });
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["fav", id] }),
  });

  if (isLoading || !p) {
    return (
      <div className="min-h-screen grid place-items-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  const cover = p.images?.[imgIdx] ? publicImageUrl(p.images[imgIdx]) : "";
  const avgRating = reviews?.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : null;

  return (
    <div className="relative min-h-screen">
      <div className="aurora opacity-25" />
      <Navbar />
      <main className="relative max-w-7xl mx-auto px-4 pt-28 pb-20">
        {/* Gallery */}
        <div className="grid md:grid-cols-[2fr_1fr] gap-3 mb-8">
          <div className="relative aspect-[4/3] md:aspect-[16/10] rounded-3xl overflow-hidden bg-muted">
            {cover && (
              <img src={cover} alt={p.title} className="absolute inset-0 size-full object-cover" />
            )}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-1 gap-3">
            {p.images?.slice(0, 4).map((img, i) => (
              <button
                key={i}
                onClick={() => setImgIdx(i)}
                className={`relative aspect-square md:aspect-[16/10] rounded-2xl overflow-hidden ${
                  i === imgIdx ? "ring-2 ring-primary" : ""
                }`}
              >
                <img src={publicImageUrl(img)} alt="" className="absolute inset-0 size-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_360px] gap-8">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge variant="secondary" className="capitalize">
                  {p.type}
                </Badge>
                <h1 className="font-display text-3xl sm:text-4xl font-bold mt-3">{p.title}</h1>
                <p className="mt-2 text-muted-foreground flex items-center gap-1">
                  <MapPin className="size-4" />
                  {p.suburb ? `${p.suburb}, ` : ""}
                  {p.city}
                </p>
                {avgRating && (
                  <p className="mt-2 flex items-center gap-1 text-sm">
                    <Star className="size-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold">{avgRating.toFixed(1)}</span>
                    <span className="text-muted-foreground">({reviews?.length} reviews)</span>
                  </p>
                )}
              </div>
              <button
                onClick={() => (user ? toggleFav.mutate() : navigate({ to: "/auth" }))}
                className="size-10 rounded-full glass grid place-items-center hover:scale-105 transition"
              >
                <Heart className={`size-5 ${isFav ? "fill-primary text-primary" : ""}`} />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <Stat icon={<BedDouble className="size-4" />} label="Bedrooms" value={p.bedrooms} />
              <Stat icon={<Bath className="size-4" />} label="Bathrooms" value={p.bathrooms} />
              <Stat
                icon={<Maximize className="size-4" />}
                label="Area"
                value={p.area_sqm ? `${p.area_sqm} m²` : "—"}
              />
            </div>

            <section className="mt-8">
              <h2 className="font-display text-xl font-semibold mb-2">About this place</h2>
              <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                {p.description || "No description provided."}
              </p>
            </section>

            {p.amenities && p.amenities.length > 0 && (
              <section className="mt-8">
                <h2 className="font-display text-xl font-semibold mb-3">Amenities</h2>
                <div className="flex flex-wrap gap-2">
                  {p.amenities.map((a) => (
                    <Badge key={a} variant="outline" className="rounded-full">
                      <CheckCircle2 className="size-3 mr-1 text-primary" />
                      {a}
                    </Badge>
                  ))}
                </div>
              </section>
            )}

            {p.latitude && p.longitude && (
              <section className="mt-10">
                <h2 className="font-display text-xl font-semibold mb-3 flex items-center gap-2">
                  <MapPin className="size-5 text-primary" /> Location
                </h2>
                <PropertyMap
                  lat={Number(p.latitude)}
                  lng={Number(p.longitude)}
                  title={p.title}
                  height={360}
                />
                {p.address && (
                  <p className="text-xs text-muted-foreground mt-2">{p.address}</p>
                )}
              </section>
            )}

            <section className="mt-10">
              <h2 className="font-display text-xl font-semibold mb-4">Reviews</h2>
              {reviews && reviews.length > 0 ? (
                <div className="space-y-3">
                  {reviews.map((r, i) => (
                    <div key={i} className="glass rounded-2xl p-4">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, j) => (
                          <Star
                            key={j}
                            className={`size-3.5 ${
                              j < r.rating ? "fill-yellow-400 text-yellow-400" : "text-muted"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="mt-2 text-sm">{r.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No reviews yet.</p>
              )}
            </section>
          </div>

          {/* Booking sidebar */}
          <aside className="glass rounded-3xl p-6 h-fit lg:sticky lg:top-28">
            <div className="flex items-baseline gap-1">
              <span className="font-display text-3xl font-bold text-primary">
                {formatUSD(p.price_usd)}
              </span>
              <span className="text-sm text-muted-foreground">/ month</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">USD · also paid in ZWL</p>

            <BookingDialog property={p as any} />

            <Button
              variant="outline"
              className="w-full mt-2"
              onClick={() => {
                if (!user) return navigate({ to: "/auth" });
                startConversation(p.id, p.owner_id, user.id).then((cid) => {
                  if (cid) navigate({ to: "/messages", search: { c: cid } as any });
                });
              }}
            >
              <MessageCircle className="size-4 mr-2" /> Message landlord
            </Button>

            <div className="mt-6 pt-6 border-t border-border">
              <p className="text-xs text-muted-foreground mb-2">Listed by</p>
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-full bg-gradient-to-br from-primary to-accent grid place-items-center text-primary-foreground font-bold">
                  {(owner?.full_name ?? "?").slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-sm">{owner?.full_name ?? "Verified host"}</p>
                  {owner?.city && (
                    <p className="text-xs text-muted-foreground">{owner.city}</p>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: any }) {
  return (
    <div className="glass rounded-2xl p-4">
      <div className="text-muted-foreground">{icon}</div>
      <div className="mt-2 text-xs text-muted-foreground">{label}</div>
      <div className="font-display font-semibold">{value}</div>
    </div>
  );
}

async function startConversation(propertyId: string, landlordId: string, tenantId: string) {
  if (landlordId === tenantId) {
    toast.error("That's your own listing");
    return null;
  }
  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .eq("property_id", propertyId)
    .eq("tenant_id", tenantId)
    .eq("landlord_id", landlordId)
    .maybeSingle();
  if (existing) return existing.id;
  const { data, error } = await supabase
    .from("conversations")
    .insert({ property_id: propertyId, tenant_id: tenantId, landlord_id: landlordId })
    .select("id")
    .single();
  if (error) {
    toast.error(error.message);
    return null;
  }
  return data.id;
}

function BookingDialog({ property }: { property: any }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [moveIn, setMoveIn] = useState("");
  const [months, setMonths] = useState(6);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!user) return navigate({ to: "/auth" });
    if (!moveIn) return toast.error("Pick a move-in date");
    setLoading(true);
    const { error } = await supabase.from("bookings").insert({
      property_id: property.id,
      tenant_id: user.id,
      landlord_id: property.owner_id,
      move_in_date: moveIn,
      months,
      message,
      status: "pending",
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Booking request sent");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full mt-4" size="lg">
          <Calendar className="size-4 mr-2" /> Request to book
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request to book</DialogTitle>
          <DialogDescription>
            Send a request to the landlord. They'll respond in your messages.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Move-in date</Label>
            <Input type="date" value={moveIn} onChange={(e) => setMoveIn(e.target.value)} />
          </div>
          <div>
            <Label>Duration (months)</Label>
            <Input
              type="number"
              min={1}
              max={36}
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
            />
          </div>
          <div>
            <Label>Message (optional)</Label>
            <Textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell the landlord about yourself…"
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={loading}>
            {loading && <Loader2 className="size-4 mr-2 animate-spin" />}
            Send request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
