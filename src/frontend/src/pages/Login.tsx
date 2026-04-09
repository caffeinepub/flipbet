import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Navigate } from "@tanstack/react-router";
import { Shield, TrendingUp, Trophy, Zap } from "lucide-react";

const FEATURES = [
  {
    icon: TrendingUp,
    label: "Live Top 100",
    desc: "Real-time market cap rankings updated every 5 minutes",
  },
  {
    icon: Zap,
    label: "Instant Bets",
    desc: "Stake ckBTC on any coin flipping above its rank",
  },
  {
    icon: Trophy,
    label: "Proportional Wins",
    desc: "Winners share the pot proportionally to their stake",
  },
  {
    icon: Shield,
    label: "Decentralized",
    desc: "On-chain settlement — no trust required",
  },
];

export default function LoginPage() {
  const { loginStatus, login } = useInternetIdentity();

  if (loginStatus === "success") return <Navigate to="/" />;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 h-14 flex items-center">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-neon-cyan flex items-center justify-center glow-cyan">
            <Zap size={14} className="text-background fill-background" />
          </div>
          <span className="font-display font-bold text-base tracking-tight">
            Flip<span className="text-neon-cyan">Bet</span>
          </span>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="max-w-lg w-full text-center space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-neon-cyan/30 bg-neon-cyan/5 text-xs font-mono text-neon-cyan">
            <span className="w-1.5 h-1.5 rounded-full bg-neon-cyan animate-pulse" />
            ckBTC · On-chain · Real-time
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground leading-tight">
              Bet on Crypto
              <br />
              <span className="text-neon-cyan">Market Flips</span>
            </h1>
            <p className="text-muted-foreground font-mono text-sm leading-relaxed max-w-sm mx-auto">
              Wager ckBTC on coins overtaking others in market cap rank. Every 5
              minutes, winners share the pot.
            </p>
          </div>

          {/* CTA */}
          <Button
            size="lg"
            onClick={() => login()}
            className="bg-neon-cyan text-background hover:bg-neon-cyan/90 font-mono font-semibold text-sm h-11 px-8 glow-cyan transition-smooth"
            data-ocid="hero-login-btn"
          >
            <Zap size={15} className="mr-2" />
            Sign in with Internet Identity
          </Button>

          {/* Features */}
          <div className="grid grid-cols-2 gap-3 pt-4">
            {FEATURES.map(({ icon: Icon, label, desc }) => (
              <div
                key={label}
                className="rounded border border-border bg-card p-3 text-left neon-border-l-cyan"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <Icon size={13} className="text-neon-cyan shrink-0" />
                  <span className="font-mono text-xs font-semibold text-foreground">
                    {label}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground font-mono leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-4">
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
