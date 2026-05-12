import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { PropertyCard } from "@/components/property/PropertyCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ZIM_CITIES, PROPERTY_TYPES } from "@/lib/property-utils";
import { Search as SearchIcon, SlidersHorizontal, Loader2 } from "lucide-react";

interface Filters {
  city: string;
  type: string;
  bedrooms: string;
  maxPrice: number;
  q: string;
}

export const Route = createFileRoute("/search")({
  component: SearchPage,
  head: () => ({
    meta: [
      { title: "Browse Rentals — Zim HomeLink" },
      {
        name: "description",
        content: "Search verified rentals across Zimbabwe by city, type, price and amenities.",
      },
    ],
  }),
});

function SearchPage() {
  const [f, setF] = useState<Filters>({
    city: "all",
    type: "all",
    bedrooms: "any",
    maxPrice: 5000,
    q: "",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["search", f],
    queryFn: async () => {
      let q = supabase
        .from("properties")
        .select("id,title,city,suburb,price_usd,bedrooms,bathrooms,images,type,amenities")
        .eq("status", "active")
        .lte("price_usd", f.maxPrice)
        .order("created_at", { ascending: false })
        .limit(60);
      if (f.city !== "all") q = q.eq("city", f.city);
      if (f.type !== "all") q = q.eq("type", f.type as any);
      if (f.bedrooms !== "any") q = q.gte("bedrooms", parseInt(f.bedrooms));
      if (f.q) q = q.ilike("title", `%${f.q}%`);
      const { data, error } = await q;
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <div className="relative min-h-screen">
      <div className="aurora opacity-30" />
      <Navbar />
      <main className="relative max-w-7xl mx-auto px-4 pt-28 pb-20">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold">Browse rentals</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {isLoading ? "Searching…" : `${data?.length ?? 0} verified listings`}
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-[280px_1fr] gap-6">
          <aside className="glass rounded-3xl p-5 space-y-5 h-fit lg:sticky lg:top-28">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <SlidersHorizontal className="size-4" /> Filters
            </div>

            <div>
              <Label className="text-xs">Search</Label>
              <div className="relative mt-1">
                <SearchIcon className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Title…"
                  value={f.q}
                  onChange={(e) => setF({ ...f, q: e.target.value })}
                  className="pl-9"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs">City</Label>
              <Select value={f.city} onValueChange={(v) => setF({ ...f, city: v })}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All cities</SelectItem>
                  {ZIM_CITIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Type</Label>
              <Select value={f.type} onValueChange={(v) => setF({ ...f, type: v })}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any type</SelectItem>
                  {PROPERTY_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Min bedrooms</Label>
              <Select value={f.bedrooms} onValueChange={(v) => setF({ ...f, bedrooms: v })}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any</SelectItem>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}+
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs flex justify-between">
                Max price <span className="text-primary font-mono">${f.maxPrice}</span>
              </Label>
              <Slider
                value={[f.maxPrice]}
                onValueChange={([v]) => setF({ ...f, maxPrice: v })}
                min={50}
                max={5000}
                step={50}
                className="mt-3"
              />
            </div>

            <Button
              variant="outline"
              className="w-full"
              onClick={() =>
                setF({ city: "all", type: "all", bedrooms: "any", maxPrice: 5000, q: "" })
              }
            >
              Reset
            </Button>
          </aside>

          <section>
            {isLoading ? (
              <div className="grid place-items-center py-20">
                <Loader2 className="size-6 animate-spin text-primary" />
              </div>
            ) : data && data.length > 0 ? (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {data.map((p) => (
                  <PropertyCard key={p.id} p={p as any} />
                ))}
              </div>
            ) : (
              <div className="glass rounded-3xl p-12 text-center">
                <p className="text-muted-foreground">No properties match your filters yet.</p>
                <Link
                  to="/search"
                  className="text-primary text-sm mt-3 inline-block"
                  onClick={() =>
                    setF({ city: "all", type: "all", bedrooms: "any", maxPrice: 5000, q: "" })
                  }
                >
                  Clear filters
                </Link>
              </div>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
