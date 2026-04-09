import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { BetRecord, Coin, LeaderboardEntry, UserProfile } from "../types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyActor = Record<string, (...args: any[]) => Promise<any>>;

function useBackend() {
  return useActor(createActor);
}

// ── Top Coins ─────────────────────────────────────────────────────────────────
export function useTopCoins() {
  const { actor, isFetching } = useBackend();
  return useQuery<Coin[]>({
    queryKey: ["topCoins"],
    queryFn: async () => {
      if (!actor) return [];
      return (actor as unknown as AnyActor).getTopCoins() as Promise<Coin[]>;
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });
}

// ── User Profile ──────────────────────────────────────────────────────────────
export function useUserProfile() {
  const { actor, isFetching } = useBackend();
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return (
        actor as unknown as AnyActor
      ).getCallerUserProfile() as Promise<UserProfile | null>;
    },
    enabled: !!actor && !isFetching,
  });
}

// ── User Bets ─────────────────────────────────────────────────────────────────
export function useUserBets() {
  const { actor, isFetching } = useBackend();
  return useQuery<BetRecord[]>({
    queryKey: ["userBets"],
    queryFn: async () => {
      if (!actor) return [];
      return (actor as unknown as AnyActor).getMyBets() as Promise<BetRecord[]>;
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Bets On Coin ──────────────────────────────────────────────────────────────
export function useBetsOnCoin(coinId: string | null) {
  const { actor, isFetching } = useBackend();
  return useQuery<BetRecord[]>({
    queryKey: ["betsOnCoin", coinId],
    queryFn: async () => {
      if (!actor || !coinId) return [];
      return (actor as unknown as AnyActor).getActiveBetsForCoin(
        coinId,
      ) as Promise<BetRecord[]>;
    },
    enabled: !!actor && !isFetching && !!coinId,
  });
}

// ── Leaderboard ───────────────────────────────────────────────────────────────
export function useLeaderboard() {
  const { actor, isFetching } = useBackend();
  return useQuery<LeaderboardEntry[]>({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      if (!actor) return [];
      return (actor as unknown as AnyActor).getLeaderboard() as Promise<
        LeaderboardEntry[]
      >;
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 60_000,
  });
}

// ── Place Bet ─────────────────────────────────────────────────────────────────
export function usePlaceBet() {
  const { actor } = useBackend();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      coinId,
      amount,
    }: { coinId: string; amount: bigint }) => {
      if (!actor) throw new Error("Not connected");
      return (actor as unknown as AnyActor).placeBet(coinId, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userBets"] });
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
      queryClient.invalidateQueries({ queryKey: ["topCoins"] });
    },
  });
}

// ── Withdraw ──────────────────────────────────────────────────────────────────
export function useWithdraw() {
  const { actor } = useBackend();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      amount,
      address,
    }: { amount: bigint; address: string }) => {
      if (!actor) throw new Error("Not connected");
      return (actor as unknown as AnyActor).withdraw(address, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
}

// ── Save Profile ──────────────────────────────────────────────────────────────
export function useSaveProfile() {
  const { actor } = useBackend();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not connected");
      return (actor as unknown as AnyActor).saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
}
