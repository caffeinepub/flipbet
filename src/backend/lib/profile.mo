import Map "mo:core/Map";
import List "mo:core/List";
import Types "../types/profile";
import Common "../types/common";

module {
  // Get or create a user profile. Generates deposit address on first call.
  public func getOrCreate(
    profiles : Map.Map<Common.UserId, Types.UserProfile>,
    userId : Common.UserId,
    name : Text,
  ) : Types.UserProfile {
    switch (profiles.get(userId)) {
      case (?p) p;
      case (null) {
        let profile : Types.UserProfile = {
          name = name;
          depositAddress = depositAddressFor(userId);
          balance = 0;
          totalWinnings = 0;
        };
        profiles.add(userId, profile);
        profile;
      };
    };
  };

  // Credit resolved winnings to a user's balance
  public func creditBalance(
    profiles : Map.Map<Common.UserId, Types.UserProfile>,
    userId : Common.UserId,
    amount : Common.Satoshis,
  ) {
    switch (profiles.get(userId)) {
      case (null) {}; // no profile, nothing to credit
      case (?p) {
        profiles.add(userId, {
          p with
          balance = p.balance + amount;
          totalWinnings = p.totalWinnings + amount
        });
      };
    };
  };

  // Debit from resolved balance (for betting or withdrawal). Returns false if insufficient.
  public func debitBalance(
    profiles : Map.Map<Common.UserId, Types.UserProfile>,
    userId : Common.UserId,
    amount : Common.Satoshis,
  ) : Bool {
    switch (profiles.get(userId)) {
      case (null) false;
      case (?p) {
        if (p.balance < amount) return false;
        let newBalance : Nat = if (p.balance >= amount) p.balance - amount else 0;
        profiles.add(userId, { p with balance = newBalance });
        true;
      };
    };
  };

  // Return top-N users sorted by totalWinnings descending
  public func leaderboard(
    profiles : Map.Map<Common.UserId, Types.UserProfile>,
    topN : Nat,
  ) : [Types.LeaderboardEntry] {
    // Collect all entries
    let entries = List.empty<{ userId : Common.UserId; profile : Types.UserProfile }>();
    for ((userId, profile) in profiles.entries()) {
      entries.add({ userId; profile });
    };

    // Sort by totalWinnings descending
    let sorted = entries.sort(func(a, b) {
      if (a.profile.totalWinnings > b.profile.totalWinnings) #less   // #less means a comes first (higher wins)
      else if (a.profile.totalWinnings < b.profile.totalWinnings) #greater
      else #equal
    });

    // Take top N and assign ranks
    let result = List.empty<Types.LeaderboardEntry>();
    var rankNum : Nat = 1;
    for (entry in sorted.values()) {
      if (rankNum <= topN) {
        result.add({
          userId = entry.userId;
          name = entry.profile.name;
          totalWinnings = entry.profile.totalWinnings;
          rank = rankNum;
        });
        rankNum += 1;
      };
    };
    result.toArray();
  };

  // Derive a deterministic ckBTC deposit sub-account address for a principal
  public func depositAddressFor(userId : Common.UserId) : Text {
    // Use the principal's text representation as a unique deposit address identifier.
    // In production this would derive a real ckBTC subaccount.
    "deposit:" # userId.toText();
  };
};
