import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import BettingLib "../lib/betting";
import MarketLib "../lib/market";
import ProfileLib "../lib/profile";
import BettingTypes "../types/betting";
import MarketTypes "../types/market";
import ProfileTypes "../types/profile";
import Common "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  bets : List.List<BettingTypes.Bet>,
  profiles : Map.Map<Common.UserId, ProfileTypes.UserProfile>,
  coins : List.List<MarketTypes.Coin>,
) {
  // Convert internal Bet to public BetRecord, enriching with coin metadata
  func toBetRecord(b : BettingTypes.Bet) : BettingTypes.BetRecord {
    let (coinName, coinTicker) = switch (MarketLib.getCoin(coins, b.coinId)) {
      case (?c) (c.name, c.ticker);
      case (null) ("Unknown", "?");
    };
    {
      id = b.id;
      coinId = b.coinId;
      coinName = coinName;
      coinTicker = coinTicker;
      amount = b.amount;
      placedAt = b.placedAt;
      status = b.status;
      winnings = b.winnings;
    };
  };

  /// Place a bet on a coin; deducted from caller's resolved balance
  public shared ({ caller }) func placeBet(
    coinId : MarketTypes.CoinId,
    amount : Common.Satoshis,
  ) : async BettingTypes.BetRecord {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to place a bet");
    };
    if (amount == 0) {
      Runtime.trap("Bet amount must be greater than zero");
    };
    // Verify coin exists in top-100
    switch (MarketLib.getCoin(coins, coinId)) {
      case (null) Runtime.trap("Coin not found in top-100");
      case (?_) {};
    };
    // Debit balance — fails if insufficient
    let debited = ProfileLib.debitBalance(profiles, caller, amount);
    if (not debited) {
      Runtime.trap("Insufficient balance");
    };
    let betId = bets.size();
    let bet = BettingLib.placeBet(bets, betId, caller, coinId, amount, Time.now());
    toBetRecord(bet);
  };

  /// Return caller's full bet history
  public query ({ caller }) func getMyBets() : async [BettingTypes.BetRecord] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to view bets");
    };
    let userBets = BettingLib.betsForUser(bets, caller);
    userBets.map<BettingTypes.Bet, BettingTypes.BetRecord>(func(b) { toBetRecord(b) });
  };

  /// Return all active bets on a specific coin (public info)
  public query func getActiveBetsForCoin(coinId : MarketTypes.CoinId) : async [BettingTypes.BetRecord] {
    let activeBets = BettingLib.activeBetsForCoin(bets, coinId);
    activeBets.map<BettingTypes.Bet, BettingTypes.BetRecord>(func(b) { toBetRecord(b) });
  };
};
