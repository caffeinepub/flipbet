import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Navigate } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowDownToLine,
  CheckCircle2,
  CircleDot,
  Copy,
  History,
  Lock,
  Pencil,
  User2,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BetStatus } from "../backend";
import { Layout } from "../components/Layout";
import {
  useSaveProfile,
  useUserBets,
  useUserProfile,
  useWithdraw,
} from "../hooks/useQueries";
import { formatRelativeTime, formatSats } from "../lib/format";
import type { BetRecord, UserProfile } from "../types";
// BetStatus imported as value from backend for enum comparisons

export default function ProfilePage() {
  const { loginStatus, identity } = useInternetIdentity();
  const isAuthed = loginStatus === "success";

  if (!isAuthed) return <Navigate to="/login" />;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <ProfileSection identity={identity?.getPrincipal().toString() ?? ""} />
        <WithdrawSection />
        <BetHistorySection />
      </div>
    </Layout>
  );
}

// ── Profile / Account ─────────────────────────────────────────────────────────

function ProfileSection({ identity }: { identity: string }) {
  const { data: profile, isLoading } = useUserProfile();
  const { mutate: saveProfile, isPending } = useSaveProfile();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");

  function handleSave() {
    if (!nameInput.trim() || !profile) return;
    const updatedProfile: UserProfile = {
      ...profile,
      name: nameInput.trim(),
    };
    saveProfile(updatedProfile, {
      onSuccess: () => {
        toast.success("Profile updated");
        setEditingName(false);
      },
      onError: () => toast.error("Failed to update profile"),
    });
  }

  function copyAddress() {
    if (profile?.depositAddress) {
      navigator.clipboard.writeText(profile.depositAddress);
      toast.success("Deposit address copied to clipboard");
    }
  }

  return (
    <section
      className="rounded-lg border border-border bg-card overflow-hidden"
      data-ocid="profile-section"
    >
      {/* Header */}
      <div className="px-5 py-3 border-b border-border flex items-center gap-2 bg-muted/20">
        <User2 size={14} className="text-neon-cyan" />
        <h2 className="font-mono text-sm font-semibold text-foreground">
          Account
        </h2>
      </div>

      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: identity + name */}
        <div className="space-y-4">
          <div>
            <p className="text-xs text-muted-foreground font-mono mb-1 uppercase tracking-wider">
              Principal ID
            </p>
            <p
              className="font-mono text-xs text-foreground/80 break-all leading-relaxed"
              data-ocid="principal-id"
            >
              {identity || <Skeleton className="h-4 w-40" />}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground font-mono mb-1.5 uppercase tracking-wider">
              Display Name
            </p>
            {editingName ? (
              <div className="flex gap-2 items-center">
                <Input
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSave()}
                  className="h-8 text-xs font-mono bg-input border-border focus:border-neon-cyan/50 flex-1"
                  placeholder="Satoshi"
                  autoFocus
                  data-ocid="name-input"
                />
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={isPending || !nameInput.trim()}
                  className="h-8 px-3 text-xs font-mono bg-neon-cyan text-background hover:bg-neon-cyan/90 shrink-0"
                  data-ocid="save-name-btn"
                >
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setEditingName(false)}
                  className="h-8 px-3 text-xs font-mono shrink-0"
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {isLoading ? (
                  <Skeleton className="h-5 w-28" />
                ) : (
                  <span
                    className="font-mono text-sm font-semibold text-foreground"
                    data-ocid="display-name"
                  >
                    {profile?.name || "—"}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setNameInput(profile?.name ?? "");
                    setEditingName(true);
                  }}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-neon-cyan transition-colors font-mono"
                  aria-label="Edit display name"
                  data-ocid="edit-name-btn"
                >
                  <Pencil size={11} />
                  Edit
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: balances + deposit address */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded border border-neon-cyan/20 bg-neon-cyan/5 p-3">
              <p className="text-xs text-muted-foreground font-mono mb-1 uppercase tracking-wider">
                Available Balance
              </p>
              {isLoading ? (
                <Skeleton className="h-6 w-28" />
              ) : (
                <p
                  className="text-lg font-mono font-bold text-neon-cyan tabular-nums"
                  data-ocid="profile-balance"
                >
                  {formatSats(profile?.balance ?? 0n)}
                </p>
              )}
            </div>
            <div className="rounded border border-border bg-muted/20 p-3">
              <p className="text-xs text-muted-foreground font-mono mb-1 uppercase tracking-wider">
                Total Winnings
              </p>
              {isLoading ? (
                <Skeleton className="h-6 w-24" />
              ) : (
                <p
                  className="text-lg font-mono font-bold text-neon-green tabular-nums"
                  data-ocid="profile-winnings"
                >
                  {formatSats(profile?.totalWinnings ?? 0n)}
                </p>
              )}
            </div>
          </div>

          <div>
            <p className="text-xs text-muted-foreground font-mono mb-1.5 uppercase tracking-wider">
              ckBTC Deposit Address
            </p>
            {isLoading ? (
              <Skeleton className="h-8 w-full" />
            ) : (
              <div className="flex items-center gap-2 rounded border border-border bg-input px-3 py-2">
                <p
                  className="font-mono text-xs text-foreground truncate flex-1 min-w-0"
                  data-ocid="deposit-address"
                >
                  {profile?.depositAddress || "Generating address…"}
                </p>
                <button
                  type="button"
                  onClick={copyAddress}
                  className="shrink-0 text-muted-foreground hover:text-neon-cyan transition-colors p-0.5 rounded"
                  aria-label="Copy deposit address"
                  data-ocid="copy-address-btn"
                >
                  <Copy size={13} />
                </button>
              </div>
            )}
            <p className="text-xs text-muted-foreground/60 font-mono mt-1.5">
              Send ckBTC to this address to fund your account.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Withdraw ──────────────────────────────────────────────────────────────────

function WithdrawSection() {
  const { data: profile } = useUserProfile();
  const { mutate: withdraw, isPending } = useWithdraw();
  const [amountSats, setAmountSats] = useState("");
  const [address, setAddress] = useState("");

  const balance = profile?.balance ?? 0n;
  const parsedAmount =
    amountSats && /^\d+$/.test(amountSats.trim())
      ? BigInt(amountSats.trim())
      : 0n;

  const hasBalance = balance > 0n;
  const isValid =
    parsedAmount > 0n && parsedAmount <= balance && address.trim().length > 10;

  const exceedsBalance = parsedAmount > balance && parsedAmount > 0n;

  function handleWithdraw() {
    if (!isValid) return;
    withdraw(
      { amount: parsedAmount, address: address.trim() },
      {
        onSuccess: () => {
          toast.success("Withdrawal submitted", {
            description: `${formatSats(parsedAmount)} sent to your address.`,
          });
          setAmountSats("");
          setAddress("");
        },
        onError: () => toast.error("Withdrawal failed. Please try again."),
      },
    );
  }

  return (
    <section
      className="rounded-lg border border-border bg-card overflow-hidden"
      data-ocid="withdraw-section"
    >
      {/* Header */}
      <div className="px-5 py-3 border-b border-border flex items-center gap-2 bg-muted/20">
        <ArrowDownToLine size={14} className="text-neon-cyan" />
        <h2 className="font-mono text-sm font-semibold text-foreground">
          Withdraw Winnings
        </h2>
      </div>

      <div className="p-5 space-y-4">
        {/* Locked stake notice */}
        <div className="flex items-start gap-2.5 rounded border border-amber-500/20 bg-amber-500/5 px-4 py-3">
          <Lock size={13} className="text-amber-400 mt-0.5 shrink-0" />
          <p className="text-xs font-mono text-amber-400/90 leading-relaxed">
            Active stakes on the board are{" "}
            <span className="font-semibold">locked</span> and cannot be
            withdrawn. Only your resolved balance (won bets) is available for
            withdrawal.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Amount in sats */}
          <div className="space-y-1.5">
            <Label
              htmlFor="withdraw-amount"
              className="text-xs font-mono text-muted-foreground uppercase tracking-wider"
            >
              Amount (satoshis)
            </Label>
            <div className="relative">
              <Input
                id="withdraw-amount"
                type="text"
                inputMode="numeric"
                placeholder="10000"
                value={amountSats}
                onChange={(e) =>
                  setAmountSats(e.target.value.replace(/\D/g, ""))
                }
                disabled={!hasBalance}
                className="font-mono text-sm pr-14 bg-input border-border focus:border-neon-cyan/50 disabled:opacity-40"
                data-ocid="withdraw-amount-input"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono pointer-events-none">
                sats
              </span>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-mono text-muted-foreground">
                Available:{" "}
                <button
                  type="button"
                  onClick={() => setAmountSats(String(balance))}
                  className="text-neon-cyan hover:underline cursor-pointer"
                  disabled={!hasBalance}
                  data-ocid="max-amount-btn"
                >
                  {formatSats(balance)}
                </button>
              </p>
              {exceedsBalance && (
                <p className="text-xs font-mono text-neon-red flex items-center gap-1">
                  <AlertCircle size={11} />
                  Exceeds balance
                </p>
              )}
            </div>
          </div>

          {/* Destination address */}
          <div className="space-y-1.5">
            <Label
              htmlFor="withdraw-address"
              className="text-xs font-mono text-muted-foreground uppercase tracking-wider"
            >
              ckBTC Destination Address
            </Label>
            <Input
              id="withdraw-address"
              placeholder="ckBTC account identifier"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              disabled={!hasBalance}
              className="font-mono text-xs bg-input border-border focus:border-neon-cyan/50 disabled:opacity-40"
              data-ocid="withdraw-address-input"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <Button
            onClick={handleWithdraw}
            disabled={!isValid || isPending}
            className="font-mono text-xs bg-neon-cyan text-background hover:bg-neon-cyan/90 disabled:opacity-30 h-9 px-5"
            data-ocid="withdraw-btn"
          >
            {isPending ? "Processing…" : "Withdraw"}
          </Button>
          {!hasBalance && (
            <p className="text-xs font-mono text-muted-foreground flex items-center gap-1.5">
              <AlertCircle size={12} className="shrink-0" />
              No available balance to withdraw
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

// ── Bet History ───────────────────────────────────────────────────────────────

function BetHistorySection() {
  const { data: bets, isLoading } = useUserBets();

  return (
    <section
      className="rounded-lg border border-border bg-card overflow-hidden"
      data-ocid="bet-history-section"
    >
      <div className="px-5 py-3 border-b border-border flex items-center gap-2 bg-muted/20">
        <History size={14} className="text-neon-cyan" />
        <h2 className="font-mono text-sm font-semibold text-foreground">
          Bet History
        </h2>
        {bets && bets.length > 0 && (
          <span className="ml-auto font-mono text-xs text-muted-foreground">
            {bets.length} bet{bets.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="p-5 space-y-2">
          {(["sk1", "sk2", "sk3"] as const).map((id) => (
            <Skeleton key={id} className="h-12 w-full rounded" />
          ))}
        </div>
      ) : !bets?.length ? (
        <div className="py-14 text-center" data-ocid="empty-bets">
          <History
            size={32}
            className="mx-auto mb-3 text-muted-foreground/20"
          />
          <p className="text-sm text-muted-foreground font-mono font-medium">
            No bets yet
          </p>
          <p className="text-xs text-muted-foreground/50 font-mono mt-1">
            Head to the Board and place your first ckBTC bet.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/30 border-b border-border">
                {(
                  [
                    ["Coin", "text-left"],
                    ["Staked", "text-right"],
                    ["Winnings", "text-right"],
                    ["Status", "text-center"],
                    ["Placed", "text-right hidden sm:table-cell"],
                  ] as const
                ).map(([label, cls]) => (
                  <th
                    key={label}
                    className={`${cls} px-4 py-2.5 font-mono text-xs text-muted-foreground uppercase tracking-wider`}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bets.map((bet) => (
                <BetRow key={String(bet.id)} bet={bet} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function StatusBadge({ status }: { status: BetStatus }) {
  if (status === BetStatus.won) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-neon-green/30 bg-neon-green/10 px-2 py-0.5 font-mono text-xs font-medium text-neon-green">
        <CheckCircle2 size={10} />
        Won
      </span>
    );
  }
  if (status === BetStatus.lost) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-neon-red/30 bg-neon-red/10 px-2 py-0.5 font-mono text-xs font-medium text-neon-red">
        <XCircle size={10} />
        Lost
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-xs font-medium text-amber-400">
      <CircleDot size={10} />
      Active
    </span>
  );
}

function BetRow({ bet }: { bet: BetRecord }) {
  return (
    <tr
      className="border-b border-border/40 hover:bg-muted/30 transition-colors duration-150"
      data-ocid={`bet-row-${String(bet.id)}`}
    >
      <td className="px-4 py-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground truncate">
            {bet.coinName}
          </p>
          <p className="font-mono text-xs text-muted-foreground uppercase tracking-wider mt-0.5">
            {bet.coinTicker}
          </p>
        </div>
      </td>
      <td className="px-4 py-3 text-right">
        <span className="font-mono text-sm font-semibold tabular-nums text-foreground">
          {formatSats(bet.amount)}
        </span>
      </td>
      <td className="px-4 py-3 text-right">
        {bet.status === BetStatus.won ? (
          <span className="font-mono text-sm font-semibold tabular-nums text-neon-green">
            +{formatSats(bet.winnings)}
          </span>
        ) : (
          <span className="font-mono text-xs text-muted-foreground/50">—</span>
        )}
      </td>
      <td className="px-4 py-3 text-center">
        <StatusBadge status={bet.status} />
      </td>
      <td className="px-4 py-3 text-right hidden sm:table-cell">
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {formatRelativeTime(bet.placedAt)}
        </span>
      </td>
    </tr>
  );
}
