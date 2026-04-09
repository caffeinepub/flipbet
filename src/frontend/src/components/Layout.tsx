import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutGrid, LogIn, LogOut, Trophy, User, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { useUserProfile } from "../hooks/useQueries";
import { formatSats } from "../lib/format";

interface LayoutProps {
  children: ReactNode;
}

const NAV_LINKS = [
  { href: "/", label: "Board", icon: LayoutGrid },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/profile", label: "Profile", icon: User },
];

export function Layout({ children }: LayoutProps) {
  const { loginStatus, login, clear } = useInternetIdentity();
  const { data: profile, isLoading } = useUserProfile();
  const router = useRouterState();
  const currentPath = router.location.pathname;
  const isAuthed = loginStatus === "success";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header
        className="bg-card border-b border-border sticky top-0 z-50"
        data-ocid="nav"
      >
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded bg-neon-cyan flex items-center justify-center glow-cyan">
              <Zap size={14} className="text-background fill-background" />
            </div>
            <span className="font-display font-bold text-base text-foreground tracking-tight">
              Flip<span className="text-neon-cyan">Bet</span>
            </span>
          </Link>

          {/* Nav */}
          <nav className="flex items-center gap-1 flex-1">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => {
              const active = currentPath === href;
              return (
                <Link
                  key={href}
                  to={href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono font-medium transition-colors duration-150 ${
                    active
                      ? "bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <Icon size={13} />
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Right: balance + auth */}
          <div className="flex items-center gap-3 shrink-0">
            {isAuthed && (
              <div className="hidden sm:flex items-center gap-2">
                {isLoading ? (
                  <Skeleton className="h-5 w-24" />
                ) : (
                  <Badge
                    variant="outline"
                    className="font-mono text-xs border-neon-cyan/40 text-neon-cyan bg-neon-cyan/5"
                    data-ocid="header-balance"
                  >
                    ₿ {formatSats(profile?.balance ?? 0n)}
                  </Badge>
                )}
              </div>
            )}

            {isAuthed ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => clear()}
                className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                data-ocid="logout-btn"
              >
                <LogOut size={13} />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => login()}
                className="h-8 gap-1.5 text-xs bg-neon-cyan text-background hover:bg-neon-cyan/90 font-mono"
                data-ocid="login-btn"
              >
                <LogIn size={13} />
                Sign in
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between text-xs text-muted-foreground font-mono">
          <span className="text-neon-cyan/60">FlipBet</span>
          <span>
            © {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              className="text-neon-cyan/80 hover:text-neon-cyan transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              caffeine.ai
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
