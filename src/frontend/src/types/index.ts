import type { Principal } from "@icp-sdk/core/principal";
import { BetStatus } from "../backend";
export { BetStatus };

export type UserId = Principal;
export type Timestamp = bigint;
export type Satoshis = bigint;
export type CoinId = string;
export type BetId = bigint;

export interface Coin {
  id: CoinId;
  name: string;
  ticker: string;
  rank: bigint;
  marketCap: number;
  updatedAt: Timestamp;
}

export interface RankingSnapshot {
  coins: Coin[];
  takenAt: Timestamp;
}

export interface Bet {
  id: BetId;
  userId: UserId;
  coinId: CoinId;
  amount: Satoshis;
  placedAt: Timestamp;
  status: BetStatus;
  winnings: Satoshis;
}

export interface BetRecord {
  id: BetId;
  coinId: CoinId;
  coinName: string;
  coinTicker: string;
  amount: Satoshis;
  placedAt: Timestamp;
  status: BetStatus;
  winnings: Satoshis;
}

export interface UserProfile {
  name: string;
  depositAddress: string;
  balance: Satoshis;
  totalWinnings: Satoshis;
}

export interface LeaderboardEntry {
  userId: UserId;
  name: string;
  totalWinnings: Satoshis;
  rank: bigint;
}
