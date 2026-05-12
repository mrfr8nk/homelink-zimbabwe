import { Link } from "@tanstack/react-router";
import { Home } from "lucide-react";

export function Navbar() {
  return (
    <header className="fixed top-0 inset-x-0 z-50 px-4 pt-4">
      <nav className="max-w-7xl mx-auto glass rounded-full px-4 sm:px-6 py-2.5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="size-8 rounded-xl bg-gradient-to-br from-primary to-accent grid place-items-center glow">
            <Home className="size-4 text-primary-foreground" />
          </div>
          <span className="font-display font-bold tracking-tight text-sm sm:text-base">Zim HomeLink</span>
        </Link>
        <div className="hidden md:flex items-center gap-7 text-sm text-muted-foreground">
          <a href="#listings" className="hover:text-foreground transition">Browse</a>
          <a href="#cities" className="hover:text-foreground transition">Cities</a>
          <a href="#landlords" className="hover:text-foreground transition">For Landlords</a>
          <a href="#faq" className="hover:text-foreground transition">FAQ</a>
        </div>
        <div className="flex items-center gap-2">
          <button className="hidden sm:inline-flex text-sm font-medium px-3 py-1.5 text-muted-foreground hover:text-foreground transition">Sign in</button>
          <button className="text-xs sm:text-sm font-semibold px-4 py-2 rounded-full bg-foreground text-background hover:opacity-90 transition">List property</button>
        </div>
      </nav>
    </header>
  );
}
