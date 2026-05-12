import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/site/Navbar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Camera } from "lucide-react";
import { toast } from "sonner";
import { ZIM_CITIES } from "@/lib/property-utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [v, setV] = useState({
    full_name: "",
    phone: "",
    city: "Harare",
    bio: "",
    avatar_url: "",
  });
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single()
      .then(({ data }) => {
        if (data) {
          setV({
            full_name: data.full_name ?? "",
            phone: data.phone ?? "",
            city: data.city ?? "Harare",
            bio: data.bio ?? "",
            avatar_url: data.avatar_url ?? "",
          });
        }
        setLoading(false);
      });
  }, [user]);

  const onPickAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f || !user) return;
    if (f.size > 4 * 1024 * 1024) return toast.error("Image must be under 4MB");
    setUploading(true);
    const ext = f.name.split(".").pop()?.toLowerCase() || "jpg";
    const key = `${user.id}/avatar-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("avatars")
      .upload(key, f, { contentType: f.type, upsert: true });
    if (upErr) {
      setUploading(false);
      return toast.error(upErr.message);
    }
    const { data } = supabase.storage.from("avatars").getPublicUrl(key);
    setV((s) => ({ ...s, avatar_url: data.publicUrl }));
    setUploading(false);
    toast.success("Photo updated — remember to save");
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update(v).eq("id", user.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Profile updated");
  };

  const initials = (v.full_name || user?.email || "?").slice(0, 2).toUpperCase();

  return (
    <div className="relative min-h-screen">
      <Navbar />
      <main className="relative max-w-2xl mx-auto px-4 pt-28 pb-20">
        <h1 className="font-display text-3xl font-bold">Profile</h1>
        <p className="text-muted-foreground mt-1 mb-8">Manage how others see you.</p>
        {loading ? (
          <div className="grid place-items-center py-20">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : (
          <form onSubmit={save} className="glass rounded-3xl p-6 space-y-5">
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="relative group"
              >
                <Avatar className="size-24 ring-2 ring-primary/40">
                  {v.avatar_url ? <AvatarImage src={v.avatar_url} alt="avatar" /> : null}
                  <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-primary-foreground text-lg font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="absolute -bottom-1 -right-1 size-8 rounded-full bg-primary text-primary-foreground grid place-items-center ring-2 ring-background">
                  {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <Camera className="size-3.5" />}
                </span>
              </button>
              <div className="text-xs text-muted-foreground">
                <p className="font-semibold text-foreground">Profile photo</p>
                <p>PNG / JPG · max 4MB</p>
              </div>
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                hidden
                onChange={onPickAvatar}
              />
            </div>

            <div>
              <Label>Full name</Label>
              <Input value={v.full_name} onChange={(e) => setV({ ...v, full_name: e.target.value })} />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} placeholder="+263…" />
            </div>
            <div>
              <Label>City</Label>
              <Select value={v.city} onValueChange={(c) => setV({ ...v, city: c })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ZIM_CITIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Bio</Label>
              <Textarea rows={4} value={v.bio} onChange={(e) => setV({ ...v, bio: e.target.value })} />
            </div>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="size-4 mr-2 animate-spin" />}
              Save
            </Button>
          </form>
        )}
      </main>
    </div>
  );
}
