import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Camera, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/site/Navbar";
import { ZIM_CITIES } from "@/lib/property-utils";
import logo from "@/assets/logo.png";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>) => ({
    mode: (s.mode as string) === "signup" ? "signup" : "signin",
    redirect: (s.redirect as string) || "/dashboard",
  }),
  component: AuthPage,
  head: () => ({
    meta: [{ title: "Sign in — Zim HomeLink" }],
  }),
});

function AuthPage() {
  const { mode, redirect } = Route.useSearch();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"signin" | "signup">(mode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Harare");
  const [bio, setBio] = useState("");
  const [role, setRole] = useState<"tenant" | "landlord">("tenant");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [verifySent, setVerifySent] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) navigate({ to: redirect });
  }, [user, redirect, navigate]);

  const onPickAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) return toast.error("Image must be under 4MB");
    setAvatarFile(f);
    setAvatarPreview(URL.createObjectURL(f));
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Welcome back");
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return toast.error("Please enter your full name");
    setLoading(true);

    try {
      // 1. Upload avatar (if any) to a temp public path keyed by email hash
      let avatar_url = "";
      if (avatarFile) {
        // Use timestamp path; we'll move/rename later — for signup just upload to a public 'public' folder
        const ext = avatarFile.name.split(".").pop()?.toLowerCase() || "jpg";
        const tmpKey = `signup/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("avatars")
          .upload(tmpKey, avatarFile, { contentType: avatarFile.type, upsert: true });
        if (!upErr) {
          const { data } = supabase.storage.from("avatars").getPublicUrl(tmpKey);
          avatar_url = data.publicUrl;
        }
      }

      // 2. Create account via our Resend-powered server route
      const r = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          full_name: fullName,
          phone,
          city,
          bio,
          role,
          avatar_url,
          redirect_to: `${window.location.origin}/dashboard`,
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || "Signup failed");
      setVerifySent(true);
      toast.success("Verification email sent — check your inbox.");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="aurora opacity-50" />
      <Navbar />
      <div className="relative max-w-lg mx-auto pt-28 pb-20 px-4">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center mb-4">
            <img
              src={logo}
              alt="Zim HomeLink"
              className="h-20 sm:h-24 w-auto object-contain drop-shadow-[0_0_28px_rgba(124,58,237,0.55)]"
            />
          </Link>
          <h1 className="font-display text-3xl font-bold">Welcome to Zim HomeLink</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Find your next home or list a property
          </p>
        </div>

        {verifySent ? (
          <div className="glass rounded-3xl p-8 text-center space-y-4">
            <div className="size-16 rounded-2xl bg-gradient-to-br from-primary to-accent grid place-items-center mx-auto glow">
              <MailCheck className="size-8 text-primary-foreground" />
            </div>
            <h2 className="font-display text-2xl font-bold">Check your email</h2>
            <p className="text-sm text-muted-foreground">
              We sent a verification link to <span className="text-foreground font-semibold">{email}</span>.
              Click it to activate your account.
            </p>
            <p className="text-xs text-muted-foreground">
              Didn't get it? Check spam, or{" "}
              <button
                onClick={() => setVerifySent(false)}
                className="underline text-foreground"
              >
                try again
              </button>
              .
            </p>
          </div>
        ) : (
          <div className="glass rounded-3xl p-6">
            <Tabs value={tab} onValueChange={(v) => setTab(v as "signin" | "signup")}>
              <TabsList className="grid grid-cols-2 w-full mb-6">
                <TabsTrigger value="signin">Sign in</TabsTrigger>
                <TabsTrigger value="signup">Create account</TabsTrigger>
              </TabsList>

              <TabsContent value="signin">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div>
                    <Label htmlFor="si-email">Email</Label>
                    <Input
                      id="si-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="si-pwd">Password</Label>
                    <Input
                      id="si-pwd"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading && <Loader2 className="size-4 mr-2 animate-spin" />}
                    Sign in
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSignUp} className="space-y-4">
                  {/* Avatar uploader */}
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => fileInput.current?.click()}
                      className="relative group"
                    >
                      <Avatar className="size-20 ring-2 ring-primary/40">
                        {avatarPreview ? (
                          <AvatarImage src={avatarPreview} alt="avatar" />
                        ) : null}
                        <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-primary-foreground">
                          <Camera className="size-6" />
                        </AvatarFallback>
                      </Avatar>
                      <span className="absolute -bottom-1 -right-1 size-7 rounded-full bg-primary text-primary-foreground grid place-items-center text-xs ring-2 ring-background">
                        <Camera className="size-3.5" />
                      </span>
                    </button>
                    <div className="text-xs text-muted-foreground">
                      <p className="font-semibold text-foreground">Profile photo</p>
                      <p>PNG or JPG · max 4MB · optional</p>
                    </div>
                    <input
                      ref={fileInput}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={onPickAvatar}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="su-name">Full name</Label>
                      <Input
                        id="su-name"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="su-phone">Phone</Label>
                      <Input
                        id="su-phone"
                        type="tel"
                        placeholder="+263…"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="su-email">Email</Label>
                    <Input
                      id="su-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="su-pwd">Password</Label>
                    <Input
                      id="su-pwd"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label>City</Label>
                    <Select value={city} onValueChange={setCity}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ZIM_CITIES.map((c) => (
                          <SelectItem key={c} value={c}>
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="su-bio">Short bio (optional)</Label>
                    <Textarea
                      id="su-bio"
                      rows={2}
                      placeholder="A line about you — students, professionals, etc."
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label>I am a…</Label>
                    <RadioGroup
                      value={role}
                      onValueChange={(v) => setRole(v as "tenant" | "landlord")}
                      className="mt-2 grid grid-cols-2 gap-2"
                    >
                      <label className="flex items-center gap-2 p-3 rounded-xl border border-border cursor-pointer hover:border-primary/50 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                        <RadioGroupItem value="tenant" id="r-t" />
                        <span className="text-sm">Tenant</span>
                      </label>
                      <label className="flex items-center gap-2 p-3 rounded-xl border border-border cursor-pointer hover:border-primary/50 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                        <RadioGroupItem value="landlord" id="r-l" />
                        <span className="text-sm">Landlord</span>
                      </label>
                    </RadioGroup>
                  </div>

                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading && <Loader2 className="size-4 mr-2 animate-spin" />}
                    Create account & verify
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
            <p className="mt-6 text-center text-xs text-muted-foreground">
              By continuing you agree to our terms.{" "}
              <Link to="/" className="underline">
                Back to home
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
