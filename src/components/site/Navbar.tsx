import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, LayoutDashboard, MessageSquare, User as UserIcon, Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import logo from "@/assets/logo.png";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function Navbar() {
  const { user, signOut, isAdmin } = useAuth();
  const navigate = useNavigate();
  const initials = (user?.email ?? "?").slice(0, 2).toUpperCase();

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-4 pt-4">
      <nav className="max-w-7xl mx-auto glass rounded-full px-4 sm:px-6 py-2.5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <img src={logo} alt="Zim HomeLink" className="h-12 sm:h-14 md:h-16 w-auto object-contain drop-shadow-[0_0_18px_rgba(0,160,255,0.45)] transition-transform duration-300 group-hover:scale-105" />
        </Link>
        <div className="hidden md:flex items-center gap-7 text-sm text-muted-foreground">
          <Link to="/search" className="hover:text-foreground transition">
            Browse
          </Link>
          {user && (
            <Link to="/dashboard" className="hover:text-foreground transition">
              Dashboard
            </Link>
          )}
          {user && (
            <Link to="/messages" className="hover:text-foreground transition">
              Messages
            </Link>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!user ? (
            <>
              <Link
                to="/auth"
                className="hidden sm:inline-flex text-sm font-medium px-3 py-1.5 text-muted-foreground hover:text-foreground transition"
              >
                Sign in
              </Link>
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="text-xs sm:text-sm font-semibold px-4 py-2 rounded-full bg-foreground text-background hover:opacity-90 transition"
              >
                List property
              </Link>
            </>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger className="outline-none">
                <Avatar className="size-9 ring-2 ring-primary/30">
                  <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-primary-foreground text-xs font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="truncate">{user.email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate({ to: "/dashboard" })}>
                  <LayoutDashboard className="size-4 mr-2" /> Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate({ to: "/messages" })}>
                  <MessageSquare className="size-4 mr-2" /> Messages
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate({ to: "/profile" })}>
                  <UserIcon className="size-4 mr-2" /> Profile
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem onClick={() => navigate({ to: "/admin" })}>
                    <Shield className="size-4 mr-2" /> Admin panel
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={async () => {
                    await signOut();
                    navigate({ to: "/" });
                  }}
                >
                  <LogOut className="size-4 mr-2" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </nav>
    </header>
  );
}
