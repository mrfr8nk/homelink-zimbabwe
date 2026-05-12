import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/site/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Pencil, Trash2, Save, Shield, Building2, FileText, Users, Plus } from "lucide-react";
import { toast } from "sonner";
import { formatUSD, publicImageUrl } from "@/lib/property-utils";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth", search: { mode: "signin" } });
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id);
    const isAdmin = (roles ?? []).some((r) => r.role === "admin");
    if (!isAdmin) throw redirect({ to: "/" });
  },
  component: AdminPanel,
});

function AdminPanel() {
  return (
    <div className="relative min-h-screen">
      <div className="aurora opacity-25" />
      <Navbar />
      <main className="relative max-w-7xl mx-auto px-4 pt-28 pb-20">
        <div className="flex items-center gap-3 mb-2">
          <div className="size-10 rounded-2xl bg-gradient-to-br from-primary to-accent grid place-items-center">
            <Shield className="size-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold">Admin panel</h1>
            <p className="text-sm text-muted-foreground">Moderate listings, edit homepage, manage users</p>
          </div>
        </div>

        <Tabs defaultValue="properties" className="mt-8">
          <TabsList className="glass">
            <TabsTrigger value="properties"><Building2 className="size-4 mr-2" />Properties</TabsTrigger>
            <TabsTrigger value="content"><FileText className="size-4 mr-2" />Site content</TabsTrigger>
            <TabsTrigger value="users"><Users className="size-4 mr-2" />Users</TabsTrigger>
          </TabsList>
          <TabsContent value="properties" className="mt-6"><PropertiesAdmin /></TabsContent>
          <TabsContent value="content" className="mt-6"><ContentAdmin /></TabsContent>
          <TabsContent value="users" className="mt-6"><UsersAdmin /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

/* --------- Properties --------- */
function PropertiesAdmin() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["admin-props"],
    queryFn: async () => {
      const { data } = await supabase
        .from("properties")
        .select("*")
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const setStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("properties").update({ status: status as any }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-props"] }); toast.success("Updated"); },
    onError: (e: any) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("properties").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-props"] }); toast.success("Deleted"); },
    onError: (e: any) => toast.error(e.message),
  });

  if (isLoading) return <Loader2 className="size-5 animate-spin" />;

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{data?.length ?? 0} listings</p>
        <Link to="/dashboard/properties/new">
          <Button size="sm"><Plus className="size-4 mr-2" />New listing</Button>
        </Link>
      </div>
      {data?.map((p: any) => (
        <div key={p.id} className="glass rounded-2xl p-4 flex items-center gap-4 flex-wrap">
          <div className="size-16 rounded-xl bg-muted overflow-hidden shrink-0">
            {p.images?.[0] && <img src={publicImageUrl(p.images[0])} alt="" className="size-full object-cover" />}
          </div>
          <div className="flex-1 min-w-0">
            <Link to="/property/$id" params={{ id: p.id }} className="font-semibold truncate hover:text-primary">{p.title}</Link>
            <p className="text-xs text-muted-foreground">{p.city} · {formatUSD(p.price_usd)}/mo · {p.bedrooms}bd</p>
          </div>
          <Select value={p.status} onValueChange={(v) => setStatus.mutate({ id: p.id, status: v })}>
            <SelectTrigger className="w-32 h-8"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="rented">Rented</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
          <Link to="/dashboard/properties/$id/edit" params={{ id: p.id }}>
            <Button variant="ghost" size="icon"><Pencil className="size-4" /></Button>
          </Link>
          <Button variant="ghost" size="icon" onClick={() => { if (confirm(`Delete "${p.title}"?`)) del.mutate(p.id); }}>
            <Trash2 className="size-4 text-destructive" />
          </Button>
        </div>
      ))}
    </div>
  );
}

/* --------- Site content --------- */
function ContentAdmin() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["site-content"],
    queryFn: async () => {
      const { data } = await supabase.from("site_content").select("*");
      const map: Record<string, any> = {};
      (data ?? []).forEach((r: any) => (map[r.key] = r.value));
      return map;
    },
  });

  const save = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: any }) => {
      const { error } = await supabase.from("site_content").upsert({ key, value, updated_at: new Date().toISOString() });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["site-content"] }); toast.success("Saved"); },
    onError: (e: any) => toast.error(e.message),
  });

  if (isLoading || !data) return <Loader2 className="size-5 animate-spin" />;

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <HeroEditor value={data.hero} onSave={(v: any) => save.mutate({ key: "hero", value: v })} />
      <ContactEditor value={data.contact} onSave={(v: any) => save.mutate({ key: "contact", value: v })} />
      <JsonEditor title="Stats" value={data.stats} onSave={(v: any) => save.mutate({ key: "stats", value: v })} />
      <JsonEditor title="Payment methods" value={data.payments} onSave={(v: any) => save.mutate({ key: "payments", value: v })} />
    </div>
  );
}

function HeroEditor({ value, onSave }: any) {
  const [v, setV] = useState(value ?? {});
  return (
    <div className="glass rounded-2xl p-5 space-y-3">
      <h3 className="font-display font-semibold">Hero section</h3>
      {["eyebrow", "title", "subtitle", "cta_primary", "cta_secondary"].map((k) => (
        <div key={k}>
          <Label className="capitalize text-xs">{k.replace("_", " ")}</Label>
          {k === "subtitle" ? (
            <Textarea rows={3} value={v[k] ?? ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
          ) : (
            <Input value={v[k] ?? ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
          )}
        </div>
      ))}
      <Button onClick={() => onSave(v)} className="w-full"><Save className="size-4 mr-2" />Save hero</Button>
    </div>
  );
}

function ContactEditor({ value, onSave }: any) {
  const [v, setV] = useState(value ?? {});
  return (
    <div className="glass rounded-2xl p-5 space-y-3">
      <h3 className="font-display font-semibold">Contact info</h3>
      {["phone", "email", "address"].map((k) => (
        <div key={k}>
          <Label className="capitalize text-xs">{k}</Label>
          <Input value={v[k] ?? ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
        </div>
      ))}
      <Button onClick={() => onSave(v)} className="w-full"><Save className="size-4 mr-2" />Save contact</Button>
    </div>
  );
}

function JsonEditor({ title, value, onSave }: any) {
  const [text, setText] = useState(JSON.stringify(value ?? [], null, 2));
  return (
    <div className="glass rounded-2xl p-5 space-y-3">
      <h3 className="font-display font-semibold">{title}</h3>
      <Textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} className="font-mono text-xs" />
      <Button
        onClick={() => {
          try { onSave(JSON.parse(text)); } catch { toast.error("Invalid JSON"); }
        }}
        className="w-full"
      >
        <Save className="size-4 mr-2" />Save {title.toLowerCase()}
      </Button>
    </div>
  );
}

/* --------- Users --------- */
function UsersAdmin() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data: profiles } = await supabase.from("profiles").select("id,full_name,phone,city,created_at").order("created_at", { ascending: false });
      const { data: roles } = await supabase.from("user_roles").select("user_id,role");
      return (profiles ?? []).map((p: any) => ({
        ...p,
        roles: (roles ?? []).filter((r: any) => r.user_id === p.id).map((r: any) => r.role),
      }));
    },
  });

  const grant = useMutation({
    mutationFn: async ({ user_id, role }: { user_id: string; role: string }) => {
      const { error } = await supabase.from("user_roles").insert({ user_id, role: role as any });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-users"] }); toast.success("Role added"); },
    onError: (e: any) => toast.error(e.message),
  });

  if (isLoading) return <Loader2 className="size-5 animate-spin" />;

  return (
    <div className="space-y-2">
      {data?.map((u) => (
        <div key={u.id} className="glass rounded-2xl p-4 flex items-center gap-4 flex-wrap">
          <div className="size-10 rounded-full bg-gradient-to-br from-primary to-accent grid place-items-center text-primary-foreground font-bold">
            {(u.full_name ?? "?").slice(0, 1).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold truncate">{u.full_name ?? "Unnamed"}</p>
            <p className="text-xs text-muted-foreground truncate">{u.phone ?? "—"} · {u.city ?? "—"}</p>
          </div>
          <div className="flex gap-1 flex-wrap">
            {u.roles.map((r: string) => (
              <Badge key={r} variant="outline" className="capitalize">{r}</Badge>
            ))}
          </div>
          <Select onValueChange={(role) => grant.mutate({ user_id: u.id, role })}>
            <SelectTrigger className="w-32 h-8"><SelectValue placeholder="Grant role" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="tenant">Tenant</SelectItem>
              <SelectItem value="landlord">Landlord</SelectItem>
              <SelectItem value="agent">Agent</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>
      ))}
    </div>
  );
}
