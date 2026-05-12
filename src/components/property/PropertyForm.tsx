import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ZIM_CITIES, PROPERTY_TYPES, COMMON_AMENITIES, publicImageUrl } from "@/lib/property-utils";
import { Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";

export interface PropertyFormValues {
  title: string;
  description: string;
  type: string;
  city: string;
  suburb: string;
  address: string;
  price_usd: number;
  bedrooms: number;
  bathrooms: number;
  area_sqm: number | null;
  furnished: boolean;
  status: string;
  amenities: string[];
  images: string[];
  available_from: string;
}

const empty: PropertyFormValues = {
  title: "",
  description: "",
  type: "apartment",
  city: "Harare",
  suburb: "",
  address: "",
  price_usd: 0,
  bedrooms: 1,
  bathrooms: 1,
  area_sqm: null,
  furnished: false,
  status: "active",
  amenities: [],
  images: [],
  available_from: "",
};

export function PropertyForm({
  initial,
  propertyId,
}: {
  initial?: Partial<PropertyFormValues>;
  propertyId?: string;
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [v, setV] = useState<PropertyFormValues>({ ...empty, ...initial });
  const [uploading, setUploading] = useState(false);

  const save = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Not signed in");
      const payload = {
        ...v,
        owner_id: user.id,
        type: v.type as any,
        status: v.status as any,
        available_from: v.available_from || null,
        area_sqm: v.area_sqm || null,
      };
      if (propertyId) {
        const { error } = await supabase.from("properties").update(payload).eq("id", propertyId);
        if (error) throw error;
        return propertyId;
      } else {
        const { data, error } = await supabase.from("properties").insert(payload).select("id").single();
        if (error) throw error;
        return data.id;
      }
    },
    onSuccess: (id) => {
      qc.invalidateQueries({ queryKey: ["my-props"] });
      toast.success(propertyId ? "Property updated" : "Property listed");
      navigate({ to: "/property/$id", params: { id } });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const handleUpload = async (files: FileList | null) => {
    if (!files || !user) return;
    setUploading(true);
    const uploaded: string[] = [];
    for (const file of Array.from(files)) {
      const ext = file.name.split(".").pop();
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("property-images").upload(path, file);
      if (error) {
        toast.error(error.message);
        continue;
      }
      uploaded.push(path);
    }
    setV({ ...v, images: [...v.images, ...uploaded] });
    setUploading(false);
  };

  const toggleAmenity = (a: string) => {
    setV({
      ...v,
      amenities: v.amenities.includes(a)
        ? v.amenities.filter((x) => x !== a)
        : [...v.amenities, a],
    });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
      className="space-y-6"
    >
      <div className="glass rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold">Basics</h2>
        <div>
          <Label>Title</Label>
          <Input
            required
            value={v.title}
            onChange={(e) => setV({ ...v, title: e.target.value })}
            placeholder="Modern 2-bed apartment in Avondale"
          />
        </div>
        <div>
          <Label>Description</Label>
          <Textarea
            rows={5}
            value={v.description}
            onChange={(e) => setV({ ...v, description: e.target.value })}
            placeholder="Describe the property, neighbourhood, transport…"
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label>Type</Label>
            <Select value={v.type} onValueChange={(x) => setV({ ...v, type: x })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {PROPERTY_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Status</Label>
            <Select value={v.status} onValueChange={(x) => setV({ ...v, status: x })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft (hidden)</SelectItem>
                <SelectItem value="active">Active (published)</SelectItem>
                <SelectItem value="rented">Rented</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="glass rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold">Location</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label>City</Label>
            <Select value={v.city} onValueChange={(x) => setV({ ...v, city: x })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {ZIM_CITIES.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Suburb</Label>
            <Input value={v.suburb} onChange={(e) => setV({ ...v, suburb: e.target.value })} />
          </div>
        </div>
        <div>
          <Label>Street address</Label>
          <Input value={v.address} onChange={(e) => setV({ ...v, address: e.target.value })} />
        </div>
      </div>

      <div className="glass rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold">Details</h2>
        <div className="grid sm:grid-cols-4 gap-4">
          <div>
            <Label>Price (USD/mo)</Label>
            <Input
              type="number"
              min={0}
              value={v.price_usd}
              onChange={(e) => setV({ ...v, price_usd: Number(e.target.value) })}
            />
          </div>
          <div>
            <Label>Bedrooms</Label>
            <Input
              type="number"
              min={0}
              value={v.bedrooms}
              onChange={(e) => setV({ ...v, bedrooms: Number(e.target.value) })}
            />
          </div>
          <div>
            <Label>Bathrooms</Label>
            <Input
              type="number"
              min={0}
              value={v.bathrooms}
              onChange={(e) => setV({ ...v, bathrooms: Number(e.target.value) })}
            />
          </div>
          <div>
            <Label>Area (m²)</Label>
            <Input
              type="number"
              value={v.area_sqm ?? ""}
              onChange={(e) => setV({ ...v, area_sqm: e.target.value ? Number(e.target.value) : null })}
            />
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 items-end">
          <div>
            <Label>Available from</Label>
            <Input
              type="date"
              value={v.available_from}
              onChange={(e) => setV({ ...v, available_from: e.target.value })}
            />
          </div>
          <div className="flex items-center gap-3 pb-2">
            <Switch
              id="furn"
              checked={v.furnished}
              onCheckedChange={(c) => setV({ ...v, furnished: c })}
            />
            <Label htmlFor="furn">Furnished</Label>
          </div>
        </div>
      </div>

      <div className="glass rounded-3xl p-6 space-y-3">
        <h2 className="font-display text-lg font-semibold">Amenities</h2>
        <div className="flex flex-wrap gap-2">
          {COMMON_AMENITIES.map((a) => (
            <button
              type="button"
              key={a}
              onClick={() => toggleAmenity(a)}
              className={`px-3 py-1.5 text-xs rounded-full border transition ${
                v.amenities.includes(a)
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border hover:border-primary/50"
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <div className="glass rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold">Photos</h2>
        <label className="block border-2 border-dashed border-border rounded-2xl p-8 text-center cursor-pointer hover:border-primary/50 transition">
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleUpload(e.target.files)}
          />
          {uploading ? (
            <Loader2 className="size-6 mx-auto animate-spin text-primary" />
          ) : (
            <>
              <Upload className="size-6 mx-auto text-muted-foreground" />
              <p className="text-sm mt-2">Click to upload photos</p>
            </>
          )}
        </label>
        {v.images.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {v.images.map((img, i) => (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-muted">
                <img src={publicImageUrl(img)} alt="" className="absolute inset-0 size-full object-cover" />
                <button
                  type="button"
                  onClick={() => setV({ ...v, images: v.images.filter((_, j) => j !== i) })}
                  className="absolute top-1 right-1 size-6 rounded-full bg-background/80 grid place-items-center"
                >
                  <X className="size-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/landlord" })}>
          Cancel
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending && <Loader2 className="size-4 mr-2 animate-spin" />}
          {propertyId ? "Save changes" : "Publish listing"}
        </Button>
      </div>
    </form>
  );
}
