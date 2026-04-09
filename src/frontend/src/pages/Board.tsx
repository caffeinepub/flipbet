import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Clock, Lock, RefreshCw, TrendingUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BetModal } from "../components/BetModal";
import { Layout } from "../components/Layout";
import { useBetsOnCoin, useTopCoins } from "../hooks/useQueries";
import { formatMarketCap, formatSats } from "../lib/format";
import { BetStatus, type Coin } from "../types";

export default function BoardPage() {
  const { data: coins, isLoading, dataUpdatedAt, refetch } = useTopCoins();
  const { loginStatus, login } = useInternetIdentity();
  const isAuthed = loginStatus === "success";
  const [selectedCoin, setSelectedCoin] = useState<Coin | null>(null);
  const [countdown, setCountdown] = useState(30);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Countdown to next refresh — reset whenever data updates
  const dataUpdatedAtRef = useRef(dataUpdatedAt);
  useEffect(() => {
    if (dataUpdatedAt === dataUpdatedAtRef.current) return;
    dataUpdatedAtRef.current = dataUpdatedAt;
    setCountdown(30);
  }, [dataUpdatedAt]);

  useEffect(() => {
    setCountdown(30);
    intervalRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          refetch();
          return 30;
        }
        return c - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [refetch]);

  const lastUpdated = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString()
    : null;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header Row */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="font-display font-bold text-xl text-foreground flex items-center gap-2">
              <TrendingUp size={18} className="text-neon-cyan" />
              Top 100 by Market Cap
            </h1>
            {lastUpdated && (
              <p className="text-xs text-muted-foreground font-mono mt-0.5 flex items-center gap-1">
                <Clock size={10} />
                Updated {lastUpdated} · next refresh in{" "}
                <span className="text-neon-cyan">{countdown}s</span>
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!isAuthed && (
              <Button
                size="sm"
                onClick={login}
                className="h-7 text-xs font-mono bg-neon-cyan text-background hover:bg-neon-cyan/90"
                data-ocid="header-login-btn"
              >
                Sign In to Bet
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="h-7 gap-1.5 text-xs border-border text-muted-foreground hover:text-foreground"
              data-ocid="refresh-btn"
            >
              <RefreshCw size={12} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 mb-3 text-xs font-mono text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="text-neon-green">▲</span> gaining rank
          </span>
          <span className="flex items-center gap-1">
            <span className="text-neon-red">▼</span> losing rank
          </span>
          <span className="flex items-center gap-1">
            <Lock size={10} className="text-muted-foreground" /> stakes locked
            until flip
          </span>
        </div>

        {/* Table */}
        <div className="rounded border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/60 border-b border-border">
                  <th className="text-left px-3 py-2.5 font-mono text-xs text-muted-foreground w-12">
                    #
                  </th>
                  <th className="text-left px-3 py-2.5 font-mono text-xs text-muted-foreground">
                    Coin
                  </th>
                  <th className="text-right px-3 py-2.5 font-mono text-xs text-muted-foreground">
                    Market Cap
                  </th>
                  <th className="text-right px-3 py-2.5 font-mono text-xs text-muted-foreground hidden lg:table-cell">
                    24h Rank
                  </th>
                  <th className="text-right px-3 py-2.5 font-mono text-xs text-muted-foreground hidden md:table-cell">
                    Total Staked
                  </th>
                  <th className="px-3 py-2.5 w-28" />
                </tr>
              </thead>
              <tbody>
                {isLoading
                  ? SKELETON_ROWS.map((id) => (
                      <tr key={id} className="border-b border-border/50">
                        <td className="px-3 py-2.5">
                          <Skeleton className="h-4 w-6" />
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2">
                            <Skeleton className="h-7 w-7 rounded-full" />
                            <div>
                              <Skeleton className="h-4 w-28 mb-1" />
                              <Skeleton className="h-3 w-10" />
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <Skeleton className="h-4 w-20 ml-auto" />
                        </td>
                        <td className="px-3 py-2.5 text-right hidden lg:table-cell">
                          <Skeleton className="h-4 w-8 ml-auto" />
                        </td>
                        <td className="px-3 py-2.5 text-right hidden md:table-cell">
                          <Skeleton className="h-4 w-16 ml-auto" />
                        </td>
                        <td className="px-3 py-2.5">
                          <Skeleton className="h-7 w-16 ml-auto" />
                        </td>
                      </tr>
                    ))
                  : (coins ?? MOCK_COINS).map((coin) => (
                      <CoinRow
                        key={coin.id}
                        coin={coin}
                        isAuthed={isAuthed}
                        onBet={() => setSelectedCoin(coin)}
                        onLogin={login}
                      />
                    ))}
              </tbody>
            </table>
          </div>
        </div>

        {!isLoading && !coins?.length && (
          <div
            className="py-16 text-center text-muted-foreground font-mono text-sm"
            data-ocid="empty-board"
          >
            <TrendingUp size={32} className="mx-auto mb-3 opacity-30" />
            <p>Market data loading… check back in a moment.</p>
          </div>
        )}

        {/* Disclaimer */}
        <p className="mt-4 text-xs text-muted-foreground font-mono text-center opacity-60">
          Rankings update every 5 min · Flips trigger proportional payouts ·
          Coins outside top 100 forfeit all bets
        </p>
      </div>

      {selectedCoin && (
        <BetModal coin={selectedCoin} onClose={() => setSelectedCoin(null)} />
      )}
    </Layout>
  );
}

// ── Coin Row ──────────────────────────────────────────────────────────────────

interface CoinRowProps {
  coin: Coin;
  isAuthed: boolean;
  onBet: () => void;
  onLogin: () => void;
}

function CoinRow({ coin, isAuthed, onBet, onLogin }: CoinRowProps) {
  const rank = Number(coin.rank);
  const { data: bets } = useBetsOnCoin(coin.id);

  const totalStaked =
    bets && bets.length > 0 ? bets.reduce((sum, b) => sum + b.amount, 0n) : 0n;

  const activeBetCount = bets
    ? bets.filter((b) => b.status === BetStatus.active).length
    : 0;

  // Mock rank change for visual — real data would come from snapshot delta
  const rankChange = MOCK_RANK_CHANGES[coin.id] ?? 0;

  return (
    <tr
      className="border-b border-border/40 table-row-hover cursor-default group"
      data-ocid={`coin-row-${coin.id}`}
    >
      {/* Rank */}
      <td className="px-3 py-2.5">
        <span className="text-data text-muted-foreground tabular-nums">
          {rank}
        </span>
      </td>

      {/* Coin identity */}
      <td className="px-3 py-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-muted border border-border flex items-center justify-center shrink-0">
            <span className="text-xs font-mono font-bold text-foreground leading-none">
              {coin.ticker.slice(0, 2)}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground truncate leading-tight">
              {coin.name}
            </p>
            <p className="text-ticker text-muted-foreground">{coin.ticker}</p>
          </div>
        </div>
      </td>

      {/* Market cap */}
      <td className="px-3 py-2.5 text-right">
        <span className="text-data text-foreground">
          {formatMarketCap(coin.marketCap)}
        </span>
      </td>

      {/* Rank change */}
      <td className="px-3 py-2.5 text-right hidden lg:table-cell">
        {rankChange !== 0 ? (
          <span
            className={`font-mono text-xs font-semibold ${rankChange > 0 ? "text-neon-green" : "text-neon-red"}`}
          >
            {rankChange > 0 ? "▲" : "▼"} {Math.abs(rankChange)}
          </span>
        ) : (
          <span className="font-mono text-xs text-muted-foreground/40">—</span>
        )}
      </td>

      {/* Total staked */}
      <td className="px-3 py-2.5 text-right hidden md:table-cell">
        {totalStaked > 0n ? (
          <div className="flex items-center justify-end gap-1">
            <Lock size={9} className="text-muted-foreground shrink-0" />
            <span className="font-mono text-xs text-neon-cyan tabular-nums">
              {formatSats(totalStaked)}
            </span>
            {activeBetCount > 0 && (
              <Badge
                variant="outline"
                className="font-mono text-[10px] h-4 px-1 border-neon-cyan/30 text-neon-cyan/70 ml-0.5"
              >
                {activeBetCount}
              </Badge>
            )}
          </div>
        ) : (
          <span className="font-mono text-xs text-muted-foreground/30">—</span>
        )}
      </td>

      {/* Bet button */}
      <td className="px-3 py-2.5 text-right">
        <Button
          size="sm"
          variant="outline"
          onClick={isAuthed ? onBet : onLogin}
          className="h-7 text-xs font-mono border-neon-cyan/40 text-neon-cyan hover:bg-neon-cyan/10 hover:border-neon-cyan/70 transition-smooth"
          data-ocid={`bet-btn-${coin.id}`}
        >
          {isAuthed ? "Bet" : "Sign in"}
        </Button>
      </td>
    </tr>
  );
}

// ── Constants ─────────────────────────────────────────────────────────────────

const SKELETON_ROWS = Array.from({ length: 20 }, (_, i) => `s${i + 1}`);

// Mock rank change data for visual demo (real data from backend snapshot delta)
const MOCK_RANK_CHANGES: Record<string, number> = {
  solana: 2,
  icp: 3,
  avalanche: -1,
  xrp: 1,
  steth: -2,
};

const MOCK_COINS: Coin[] = [
  {
    id: "bitcoin",
    name: "Bitcoin",
    ticker: "BTC",
    rank: 1n,
    marketCap: 1_280_000_000_000,
    updatedAt: BigInt(Date.now() * 1_000_000),
  },
  {
    id: "ethereum",
    name: "Ethereum",
    ticker: "ETH",
    rank: 2n,
    marketCap: 385_000_000_000,
    updatedAt: BigInt(Date.now() * 1_000_000),
  },
  {
    id: "tether",
    name: "Tether",
    ticker: "USDT",
    rank: 3n,
    marketCap: 116_000_000_000,
    updatedAt: BigInt(Date.now() * 1_000_000),
  },
  {
    id: "bnb",
    name: "BNB",
    ticker: "BNB",
    rank: 4n,
    marketCap: 87_000_000_000,
    updatedAt: BigInt(Date.now() * 1_000_000),
  },
  {
    id: "solana",
    name: "Solana",
    ticker: "SOL",
    rank: 5n,
    marketCap: 74_000_000_000,
    updatedAt: BigInt(Date.now() * 1_000_000),
  },
  {
    id: "xrp",
    name: "XRP",
    ticker: "XRP",
    rank: 6n,
    marketCap: 68_000_000_000,
    updatedAt: BigInt(Date.now() * 1_000_000),
  },
  {
    id: "usdc",
    name: "USD Coin",
    ticker: "USDC",
    rank: 7n,
    marketCap: 43_000_000_000,
    updatedAt: BigInt(Date.now() * 1_000_000),
  },
  {
    id: "steth",
    name: "Lido Staked ETH",
    ticker: "stETH",
    rank: 8n,
    marketCap: 32_000_000_000,
    updatedAt: BigInt(Date.now() * 1_000_000),
  },
  {
    id: "avalanche",
    name: "Avalanche",
    ticker: "AVAX",
    rank: 9n,
    marketCap: 18_000_000_000,
    updatedAt: BigInt(Date.now() * 1_000_000),
  },
  {
    id: "icp",
    name: "Internet Computer",
    ticker: "ICP",
    rank: 21n,
    marketCap: 5_400_000_000,
    updatedAt: BigInt(Date.now() * 1_000_000),
  },
];
