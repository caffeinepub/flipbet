import Common "common";

module {
  // User profile stored per principal
  public type UserProfile = {
    name : Text;
    depositAddress : Text;  // unique ckBTC deposit subaccount address (hex)
    balance : Common.Satoshis;  // resolved/withdrawable balance
    totalWinnings : Common.Satoshis; // all-time winnings (for leaderboard)
  };

  // Leaderboard entry
  public type LeaderboardEntry = {
    userId : Common.UserId;
    name : Text;
    totalWinnings : Common.Satoshis;
    rank : Nat;
  };
};
