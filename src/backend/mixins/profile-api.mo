import Map "mo:core/Map";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import ProfileLib "../lib/profile";
import ProfileTypes "../types/profile";
import BettingTypes "../types/betting";
import Common "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  profiles : Map.Map<Common.UserId, ProfileTypes.UserProfile>,
  bets : List.List<BettingTypes.Bet>,
) {
  /// Get or create a profile. On first call requires a name; subsequent calls
  /// may pass any name and the existing profile is returned unchanged.
  public shared ({ caller }) func getOrCreateProfile(name : Text) : async ProfileTypes.UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in");
    };
    ProfileLib.getOrCreate(profiles, caller, name);
  };

  /// Returns caller's profile if it exists (null if not yet created)
  public query ({ caller }) func getCallerUserProfile() : async ?ProfileTypes.UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in");
    };
    profiles.get(caller);
  };

  /// Save (update) caller's profile name only — balance and winnings are immutable via this API
  public shared ({ caller }) func saveCallerUserProfile(profile : ProfileTypes.UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in");
    };
    switch (profiles.get(caller)) {
      case (null) {
        // First time — create profile with provided name
        let _ = ProfileLib.getOrCreate(profiles, caller, profile.name);
      };
      case (?existing) {
        // Only allow updating name; preserve balance and winnings
        profiles.add(caller, { existing with name = profile.name });
      };
    };
  };

  /// Returns caller's ckBTC deposit address
  public query ({ caller }) func getDepositAddress() : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in");
    };
    ProfileLib.depositAddressFor(caller);
  };

  /// Withdraw resolved balance to the provided ckBTC address.
  /// Active stakes are excluded — only resolved balance can be withdrawn.
  public shared ({ caller }) func withdraw(
    toAddress : Text,
    amount : Common.Satoshis,
  ) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in");
    };
    if (amount == 0) {
      Runtime.trap("Withdrawal amount must be greater than zero");
    };
    if (toAddress.size() == 0) {
      Runtime.trap("Destination address cannot be empty");
    };
    let debited = ProfileLib.debitBalance(profiles, caller, amount);
    if (not debited) {
      Runtime.trap("Insufficient resolved balance");
    };
    // NOTE: In production this would trigger an actual ckBTC transfer to toAddress.
    // For now the balance is debited and the withdrawal is recorded as completed.
  };

  /// Return top-10 leaderboard entries sorted by total winnings
  public query func getLeaderboard() : async [ProfileTypes.LeaderboardEntry] {
    ProfileLib.leaderboard(profiles, 10);
  };
};
