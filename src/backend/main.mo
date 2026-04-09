import Map "mo:core/Map";
import List "mo:core/List";
import Timer "mo:core/Timer";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import MarketTypes "types/market";
import BettingTypes "types/betting";
import ProfileTypes "types/profile";
import Common "types/common";
import MarketApi "mixins/market-api";
import BettingApi "mixins/betting-api";
import ProfileApi "mixins/profile-api";

actor {
  // --- Authorization state ---
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // --- Market state ---
  let coins = List.empty<MarketTypes.Coin>();
  let snapshots = List.empty<MarketTypes.RankingSnapshot>();

  // --- Betting state ---
  let bets = List.empty<BettingTypes.Bet>();

  // --- Profile state ---
  let profiles = Map.empty<Common.UserId, ProfileTypes.UserProfile>();

  // --- Mixins ---
  include MarketApi(accessControlState, coins, snapshots, bets, profiles);
  include BettingApi(accessControlState, bets, profiles, coins);
  include ProfileApi(accessControlState, profiles, bets);

  // --- Start the 5-minute market settlement timer ---
  let _timerId = Timer.recurringTimer<system>(
    #seconds(300),
    func() : async () {
      await runSettlement();
    },
  );
};
