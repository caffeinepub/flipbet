import List "mo:core/List";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Types "../types/market";
import Common "../types/common";

module {
  // Store the latest top-100 coin list (sorted by rank ascending)
  public func updateCoins(
    coins : List.List<Types.Coin>,
    updated : [Types.Coin],
  ) {
    coins.clear();
    for (c in updated.values()) {
      coins.add(c);
    };
  };

  // Append a new snapshot and keep only the 2 most recent
  public func storeSnapshot(
    snapshots : List.List<Types.RankingSnapshot>,
    coins : List.List<Types.Coin>,
    now : Common.Timestamp,
  ) {
    let snap : Types.RankingSnapshot = {
      coins = coins.toArray();
      takenAt = now;
    };
    snapshots.add(snap);
    // Keep at most 2 snapshots — if we now have 3, drop the oldest (index 0)
    if (snapshots.size() > 2) {
      let sz = snapshots.size();
      let temp = List.empty<Types.RankingSnapshot>();
      var i : Nat = if (sz >= 2) sz - 2 else 0; // keep only the last 2
      while (i < sz) {
        temp.add(snapshots.at(i));
        i += 1;
      };
      snapshots.clear();
      snapshots.append(temp);
    };
  };

  // Return the most recent snapshot (last in list)
  public func latestSnapshot(snapshots : List.List<Types.RankingSnapshot>) : ?Types.RankingSnapshot {
    snapshots.last();
  };

  // Return the previous snapshot (first in list when size == 2)
  public func previousSnapshot(snapshots : List.List<Types.RankingSnapshot>) : ?Types.RankingSnapshot {
    if (snapshots.size() < 2) return null;
    snapshots.first();
  };

  // Return current coin list as immutable array sorted by rank ascending
  public func listCoins(coins : List.List<Types.Coin>) : [Types.Coin] {
    let arr = coins.toArray();
    arr.sort(func(a, b) = Nat.compare(a.rank, b.rank));
  };

  // Lookup a coin by id
  public func getCoin(coins : List.List<Types.Coin>, coinId : Types.CoinId) : ?Types.Coin {
    coins.find(func(c) { c.id == coinId });
  };

  // Detect which coinIds have "flipped" between two snapshots.
  // A flip = coin improved rank AND overtook at least one coin that was above it before.
  // Returns map: flippingCoinId -> [overtakenCoinId]
  public func detectFlips(
    prev : Types.RankingSnapshot,
    curr : Types.RankingSnapshot,
  ) : Map.Map<Types.CoinId, [Types.CoinId]> {
    let result = Map.empty<Types.CoinId, [Types.CoinId]>();

    // Build rank maps: coinId -> rank
    let prevRanks = Map.empty<Types.CoinId, Nat>();
    for (c in prev.coins.values()) {
      prevRanks.add(c.id, c.rank);
    };
    let currRanks = Map.empty<Types.CoinId, Nat>();
    for (c in curr.coins.values()) {
      currRanks.add(c.id, c.rank);
    };

    // For each coin in curr that improved rank, find all coins it overtook
    for (c in curr.coins.values()) {
      switch (prevRanks.get(c.id)) {
        case (null) {}; // new entrant, skip
        case (?prevRank) {
          if (c.rank < prevRank) {
            // Coin improved — find all coins it overtook
            let overtaken = List.empty<Types.CoinId>();
            for (other in prev.coins.values()) {
              // other was above c in prev (lower rank number = higher position)
              if (other.id != c.id and other.rank < prevRank) {
                switch (currRanks.get(other.id)) {
                  case (null) {}; // dropped out — not counted
                  case (?otherCurrRank) {
                    if (otherCurrRank > c.rank) {
                      overtaken.add(other.id);
                    };
                  };
                };
              };
            };
            if (overtaken.size() > 0) {
              result.add(c.id, overtaken.toArray());
            };
          };
        };
      };
    };
    result;
  };

  // Coins present in prev but absent from curr (dropped out of top-100)
  public func droppedCoins(
    prev : Types.RankingSnapshot,
    curr : Types.RankingSnapshot,
  ) : [Types.CoinId] {
    // Build a set of current coin ids using a Map for O(log n) lookup
    let currIds = Map.empty<Types.CoinId, Bool>();
    for (c in curr.coins.values()) {
      currIds.add(c.id, true);
    };
    let dropped = List.empty<Types.CoinId>();
    for (c in prev.coins.values()) {
      if (currIds.get(c.id) == null) {
        dropped.add(c.id);
      };
    };
    dropped.toArray();
  };
};
