import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/site/Navbar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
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
  const [v, setV] = useState({ full_name: "", phone: "", city: "Harare", bio: "" });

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
          });
        }
        setLoading(false);
      });
  }, [user]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update(v).eq("id", user.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Profile updated");
  };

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
          <form onSubmit={save} className="glass rounded-3xl p-6 space-y-4">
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
