import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, Lock, TrendingUp, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useBetsOnCoin,
  usePlaceBet,
  useUserProfile,
} from "../hooks/useQueries";
import { formatMarketCap, formatSats } from "../lib/format";
import { BetStatus, type Coin } from "../types";

interface BetModalProps {
  coin: Coin;
  onClose: () => void;
}

export function BetModal({ coin, onClose }: BetModalProps) {
  const { data: profile } = useUserProfile();
  const { data: existingBets } = useBetsOnCoin(coin.id);
  const { mutate: placeBet, isPending } = usePlaceBet();
  const [amountBtc, setAmountBtc] = useState("");

  const balance = profile?.balance ?? 0n;
  const rank = Number(coin.rank);

  // Parse BTC input to sats
  const parsedAmount: bigint = (() => {
    const v = Number.parseFloat(amountBtc);
    if (Number.isNaN(v) || v <= 0) return 0n;
    return BigInt(Math.floor(v * 100_000_000));
  })();

  const isValid = parsedAmount > 0n && parsedAmount <= balance;
  const isOverBalance = parsedAmount > 0n && parsedAmount > balance;

  // Aggregate active stakes on this coin
  const activeBets =
    existingBets?.filter((b) => b.status === BetStatus.active) ?? [];
  const totalStaked = activeBets.reduce((s, b) => s + b.amount, 0n);

  function handleBet() {
    if (!isValid) return;
    placeBet(
      { coinId: coin.id, amount: parsedAmount },
      {
        onSuccess: () => {
          toast.success(`Bet placed on ${coin.name}!`, {
            description: `${formatSats(parsedAmount)} staked on ${coin.ticker} flipping up.`,
          });
          onClose();
        },
        onError: () => {
          toast.error("Bet failed", { description: "Please try again." });
        },
      },
    );
  }

  function setMax() {
    const maxBtc = Number(balance) / 100_000_000;
    setAmountBtc(maxBtc.toFixed(8));
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        className="bg-card border-border max-w-sm"
        data-ocid="bet-modal"
      >
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <Zap size={16} className="text-neon-cyan" />
            Bet on {coin.name}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-xs font-mono">
            Stake ckBTC that{" "}
            <span className="text-neon-cyan font-semibold">{coin.ticker}</span>{" "}
            will flip (overtake in market cap) any coin ranked above it.
          </DialogDescription>
        </DialogHeader>

        {/* Coin info card */}
        <div className="rounded border border-border bg-muted/30 p-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-muted border border-border flex items-center justify-center shrink-0">
                <span className="text-xs font-mono font-bold text-foreground">
                  {coin.ticker.slice(0, 2)}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {coin.name}
                </p>
                <p className="text-ticker text-muted-foreground">
                  {coin.ticker}
                </p>
              </div>
            </div>
            <div className="text-right">
              <Badge
                variant="outline"
                className="font-mono text-xs border-neon-cyan/40 text-neon-cyan mb-1"
              >
                #{rank}
              </Badge>
              <p className="text-data text-muted-foreground text-xs">
                {formatMarketCap(coin.marketCap)}
              </p>
            </div>
          </div>

          {/* What a flip means for this coin */}
          {rank > 1 && (
            <div className="mt-2.5 pt-2.5 border-t border-border/60">
              <p className="text-xs font-mono text-muted-foreground flex items-center gap-1">
                <TrendingUp size={10} className="text-neon-green" />A flip =
                overtaking any of the{" "}
                <span className="text-foreground font-semibold">
                  {rank - 1}
                </span>{" "}
                coins ranked above
              </p>
            </div>
          )}
          {rank === 1 && (
            <div className="mt-2.5 pt-2.5 border-t border-border/60">
              <p className="text-xs font-mono text-neon-red flex items-center gap-1">
                <AlertCircle size={10} />
                Already #1 — cannot flip higher. No bets possible.
              </p>
            </div>
          )}
        </div>

        {/* Active stakes info */}
        {activeBets.length > 0 && (
          <div className="rounded border border-neon-cyan/20 bg-neon-cyan/5 px-3 py-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
              <Lock size={10} className="text-neon-cyan" />
              <span>
                {activeBets.length} active stake
                {activeBets.length !== 1 ? "s" : ""} — locked until flip
              </span>
            </div>
            <span className="text-xs font-mono text-neon-cyan font-semibold tabular-nums">
              {formatSats(totalStaked)}
            </span>
          </div>
        )}

        <Separator className="bg-border/60" />

        {/* Amount input */}
        <div className="space-y-2">
          <Label
            htmlFor="bet-amount"
            className="text-xs font-mono text-muted-foreground"
          >
            Bet Amount
          </Label>
          <div className="relative">
            <Input
              id="bet-amount"
              type="number"
              min="0"
              step="0.00001"
              placeholder="0.00100"
              value={amountBtc}
              onChange={(e) => setAmountBtc(e.target.value)}
              disabled={rank === 1}
              className="font-mono text-sm pr-14 bg-input border-border focus:border-neon-cyan/50 disabled:opacity-40"
              data-ocid="bet-amount-input"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono pointer-events-none">
              BTC
            </span>
          </div>

          {/* Balance row */}
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-muted-foreground">
              Available:{" "}
              <span className="text-neon-cyan tabular-nums">
                {formatSats(balance)}
              </span>
            </span>
            <button
              type="button"
              onClick={setMax}
              disabled={balance === 0n || rank === 1}
              className="text-neon-cyan/70 hover:text-neon-cyan transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              data-ocid="bet-max-btn"
            >
              MAX
            </button>
          </div>

          {/* Sats preview */}
          {parsedAmount > 0n && (
            <p className="text-[11px] font-mono text-muted-foreground/60">
              ≈ {parsedAmount.toLocaleString()} sats
            </p>
          )}
        </div>

        {/* Validation error */}
        {isOverBalance && (
          <div
            className="flex items-center gap-2 text-xs text-neon-red font-mono"
            data-ocid="bet-error"
          >
            <AlertCircle size={12} />
            Insufficient balance — deposit more ckBTC on your profile page
          </div>
        )}

        {/* Lock notice */}
        <div className="flex items-start gap-2 rounded bg-muted/30 px-3 py-2">
          <Lock size={11} className="text-muted-foreground mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground font-mono leading-relaxed">
            Stakes are <span className="text-foreground">locked</span> until a
            flip is detected. Winnings are credited to your balance — active
            stakes cannot be withdrawn.
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          <Button
            variant="outline"
            className="flex-1 font-mono text-xs"
            onClick={onClose}
            data-ocid="bet-cancel-btn"
          >
            Cancel
          </Button>
          <Button
            className="flex-1 font-mono text-xs bg-neon-cyan text-background hover:bg-neon-cyan/90 disabled:opacity-40"
            onClick={handleBet}
            disabled={!isValid || isPending || rank === 1}
            data-ocid="bet-confirm-btn"
          >
            {isPending
              ? "Placing…"
              : `Stake ${parsedAmount > 0n ? formatSats(parsedAmount) : "ckBTC"}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
