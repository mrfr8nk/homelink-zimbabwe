import { Link } from "@tanstack/react-router";
import { MapPin, BedDouble, Bath, Heart } from "lucide-react";
import { formatUSD, publicImageUrl } from "@/lib/property-utils";

export interface PropertyCardData {
  id: string;
  title: string;
  city: string;
  suburb?: string | null;
  price_usd: number;
  bedrooms: number;
  bathrooms: number;
  images: string[];
  type: string;
  amenities?: string[];
}

export function PropertyCard({ p }: { p: PropertyCardData }) {
  const cover = p.images?.[0] ? publicImageUrl(p.images[0]) : "";
  return (
    <Link
      to="/property/$id"
      params={{ id: p.id }}
      className="group block glass rounded-3xl overflow-hidden hover:scale-[1.01] transition-transform"
    >
      <div className="relative aspect-[4/3] bg-muted overflow-hidden">
        {cover ? (
          <img
            src={cover}
            alt={p.title}
            loading="lazy"
            className="absolute inset-0 size-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20" />
        )}
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-background/70 backdrop-blur text-foreground uppercase tracking-wide">
          {p.type}
        </div>
        <button
          type="button"
          onClick={(e) => e.preventDefault()}
          className="absolute top-3 right-3 size-8 rounded-full bg-background/70 backdrop-blur grid place-items-center hover:bg-background"
          aria-label="Save"
        >
          <Heart className="size-4" />
        </button>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display font-semibold text-base line-clamp-1">{p.title}</h3>
          <span className="font-display font-bold text-primary whitespace-nowrap">
            {formatUSD(p.price_usd)}
            <span className="text-xs text-muted-foreground font-normal">/mo</span>
          </span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1">
          <MapPin className="size-3" />
          {p.suburb ? `${p.suburb}, ` : ""}
          {p.city}
        </p>
        <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <BedDouble className="size-3.5" /> {p.bedrooms} bd
          </span>
          <span className="flex items-center gap-1">
            <Bath className="size-3.5" /> {p.bathrooms} ba
          </span>
        </div>
      </div>
    </Link>
  );
}
