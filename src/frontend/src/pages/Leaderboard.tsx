import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Link } from "@tanstack/react-router";
import { Crown, LogIn, Medal, RefreshCw, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { useLeaderboard } from "../hooks/useQueries";
import { formatPrincipal, formatSats } from "../lib/format";
import type { LeaderboardEntry } from "../types";

const SKELETON_ROWS = ["sk-1", "sk-2", "sk-3", "sk-4", "sk-5"];

const RANK_MEDAL: Record<
  number,
  { icon: typeof Medal; color: string; glow: string }
> = {
  1: {
    icon: Crown,
    color: "text-neon-yellow",
    glow: "shadow-[0_0_16px_rgba(250,204,21,0.35)]",
  },
  2: {
    icon: Medal,
    color: "text-muted-foreground",
    glow: "shadow-[0_0_10px_rgba(203,213,225,0.2)]",
  },
  3: {
    icon: Medal,
    color: "text-amber-600",
    glow: "shadow-[0_0_10px_rgba(217,119,6,0.25)]",
  },
};

function RankBadge({ rank }: { rank: number }) {
  const config = RANK_MEDAL[rank];
  if (!config) {
    return (
      <span className="inline-flex items-center justify-center w-7 h-7 rounded font-mono text-xs font-semibold text-muted-foreground bg-muted/40">
        {rank}
      </span>
    );
  }
  const Icon = config.icon;
  return (
    <span
      className={`inline-flex items-center justify-center w-7 h-7 rounded ${config.color} ${config.glow}`}
    >
      <Icon size={16} />
    </span>
  );
}

function LastUpdated({ refetchedAt }: { refetchedAt: number | undefined }) {
  const [label, setLabel] = useState("—");

  useEffect(() => {
    if (!refetchedAt) return;
    const tick = () => {
      const secs = Math.floor((Date.now() - refetchedAt) / 1000);
      if (secs < 5) setLabel("just now");
      else if (secs < 60) setLabel(`${secs}s ago`);
      else setLabel(`${Math.floor(secs / 60)}m ago`);
    };
    tick();
    const id = setInterval(tick, 5000);
    return () => clearInterval(id);
  }, [refetchedAt]);

  return (
    <span className="text-muted-foreground font-mono text-xs">{label}</span>
  );
}

function LoginCTA() {
  return (
    <div
      className="mt-6 rounded border border-border bg-card p-5 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left"
      data-ocid="leaderboard-login-cta"
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground">
          Sign in to see your ranking
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          Your row will be highlighted if you're in the top 10.
        </p>
      </div>
      <Link to="/login">
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 border-border shrink-0"
        >
          <LogIn size={14} />
          Sign In
        </Button>
      </Link>
    </div>
  );
}

export default function LeaderboardPage() {
  const {
    data: entries,
    isLoading,
    dataUpdatedAt,
    isFetching,
    refetch,
  } = useLeaderboard();
  const { loginStatus, identity } = useInternetIdentity();
  const isLoggedIn = loginStatus === "success";
  const currentUserId = isLoggedIn
    ? (identity?.getPrincipal().toText() ?? null)
    : null;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Page header */}
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-neon-yellow/10 border border-neon-yellow/20 glow-green shrink-0">
              <Trophy size={20} className="text-neon-yellow" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-foreground leading-tight">
                Leaderboard
              </h1>
              <p className="text-xs text-muted-foreground font-mono mt-0.5">
                Top 10 bettors by total winnings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline text-xs text-muted-foreground font-mono">
              Updated <LastUpdated refetchedAt={dataUpdatedAt} />
            </span>
            <button
              type="button"
              onClick={() => refetch()}
              aria-label="Refresh leaderboard"
              data-ocid="leaderboard-refresh"
              className="inline-flex items-center justify-center w-8 h-8 rounded border border-border text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors duration-150"
            >
              <RefreshCw
                size={13}
                className={isFetching ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        {/* Mobile last updated */}
        <p className="sm:hidden text-xs text-muted-foreground font-mono mb-4">
          Updated <LastUpdated refetchedAt={dataUpdatedAt} />
        </p>

        {/* Table card */}
        <div className="rounded-lg border border-border bg-card overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" aria-label="Leaderboard">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th
                    scope="col"
                    className="text-left px-4 py-3 font-mono text-xs text-muted-foreground w-16 uppercase tracking-wider"
                  >
                    Rank
                  </th>
                  <th
                    scope="col"
                    className="text-left px-4 py-3 font-mono text-xs text-muted-foreground uppercase tracking-wider"
                  >
                    Player
                  </th>
                  <th
                    scope="col"
                    className="text-right px-4 py-3 font-mono text-xs text-muted-foreground uppercase tracking-wider"
                  >
                    Winnings
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  SKELETON_ROWS.map((id) => (
                    <tr key={id} className="border-b border-border/40">
                      <td className="px-4 py-3.5">
                        <Skeleton className="h-5 w-7 rounded" />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-1.5">
                          <Skeleton className="h-4 w-36" />
                          <Skeleton className="h-3 w-24" />
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Skeleton className="h-4 w-24 ml-auto" />
                      </td>
                    </tr>
                  ))
                ) : !entries?.length ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="py-16 text-center"
                      data-ocid="leaderboard-empty"
                    >
                      <Trophy
                        size={32}
                        className="mx-auto mb-3 text-muted-foreground/20"
                      />
                      <p className="text-sm font-medium text-muted-foreground">
                        No winners yet
                      </p>
                      <p className="text-xs text-muted-foreground/60 font-mono mt-1">
                        Be the first to flip a coin.
                      </p>
                    </td>
                  </tr>
                ) : (
                  entries.map((entry) => (
                    <LeaderboardRow
                      key={entry.userId.toText()}
                      entry={entry}
                      isCurrentUser={currentUserId === entry.userId.toText()}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Footer bar */}
          {!!entries?.length && (
            <div className="border-t border-border bg-muted/20 px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-mono">
                Showing top {entries.length} of all time
              </span>
              <Badge
                variant="outline"
                className="font-mono text-xs border-border text-muted-foreground py-0"
              >
                Refreshes every 60s
              </Badge>
            </div>
          )}
        </div>

        {/* Login CTA for unauthenticated users */}
        {!isLoggedIn && <LoginCTA />}
      </div>
    </Layout>
  );
}

function LeaderboardRow({
  entry,
  isCurrentUser,
}: {
  entry: LeaderboardEntry;
  isCurrentUser: boolean;
}) {
  const rank = Number(entry.rank);

  return (
    <tr
      className={[
        "border-b border-border/40 table-row-hover transition-colors duration-150",
        isCurrentUser
          ? "bg-primary/8 border-l-2 border-l-primary"
          : rank === 1
            ? "bg-neon-yellow/5"
            : "",
      ]
        .filter(Boolean)
        .join(" ")}
      data-ocid={`leaderboard-row-${rank}`}
    >
      {/* Rank */}
      <td className="px-4 py-3.5">
        <RankBadge rank={rank} />
      </td>

      {/* Player */}
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`text-sm font-semibold truncate max-w-[180px] ${
                  isCurrentUser ? "text-primary" : "text-foreground"
                }`}
              >
                {entry.name || formatPrincipal(entry.userId.toText())}
              </span>
              {isCurrentUser && (
                <Badge
                  variant="outline"
                  className="font-mono text-xs border-primary/40 text-primary py-0 px-1.5 shrink-0"
                >
                  You
                </Badge>
              )}
            </div>
            <p className="text-xs font-mono text-muted-foreground mt-0.5">
              {formatPrincipal(entry.userId.toText())}
            </p>
          </div>
        </div>
      </td>

      {/* Winnings */}
      <td className="px-4 py-3.5 text-right">
        <span
          className={`text-data ${
            rank === 1 ? "text-neon-yellow" : "text-neon-green"
          }`}
        >
          {formatSats(entry.totalWinnings)}
        </span>
      </td>
    </tr>
  );
}
