import Common "common";
import Market "market";

module {
  public type BetId = Nat;
  public type BetStatus = { #active; #won; #lost };

  // A single user bet on a coin
  public type Bet = {
    id : BetId;
    userId : Common.UserId;
    coinId : Market.CoinId;
    amount : Common.Satoshis;   // ckBTC satoshis staked
    placedAt : Common.Timestamp;
    status : BetStatus;
    winnings : Common.Satoshis; // 0 while active; set on settlement
  };

  // Summary returned to the frontend (identical shape — all fields shared-safe)
  public type BetRecord = {
    id : BetId;
    coinId : Market.CoinId;
    coinName : Text;
    coinTicker : Text;
    amount : Common.Satoshis;
    placedAt : Common.Timestamp;
    status : BetStatus;
    winnings : Common.Satoshis;
  };
};
