import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface LeaderboardEntry {
    userId: UserId;
    name: string;
    rank: bigint;
    totalWinnings: Satoshis;
}
export type Timestamp = bigint;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type CoinId = string;
export type Satoshis = bigint;
export interface Coin {
    id: CoinId;
    ticker: string;
    marketCap: number;
    name: string;
    rank: bigint;
    updatedAt: Timestamp;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface BetRecord {
    id: BetId;
    status: BetStatus;
    winnings: Satoshis;
    coinTicker: string;
    placedAt: Timestamp;
    coinName: string;
    coinId: CoinId;
    amount: Satoshis;
}
export type UserId = Principal;
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface UserProfile {
    balance: Satoshis;
    name: string;
    depositAddress: string;
    totalWinnings: Satoshis;
}
export type BetId = bigint;
export enum BetStatus {
    won = "won",
    active = "active",
    lost = "lost"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getActiveBetsForCoin(coinId: CoinId): Promise<Array<BetRecord>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDepositAddress(): Promise<string>;
    getLeaderboard(): Promise<Array<LeaderboardEntry>>;
    getMyBets(): Promise<Array<BetRecord>>;
    getOrCreateProfile(name: string): Promise<UserProfile>;
    getTopCoins(): Promise<Array<Coin>>;
    isCallerAdmin(): Promise<boolean>;
    placeBet(coinId: CoinId, amount: Satoshis): Promise<BetRecord>;
    refreshMarketData(): Promise<void>;
    runSettlement(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    withdraw(toAddress: string, amount: Satoshis): Promise<void>;
}
