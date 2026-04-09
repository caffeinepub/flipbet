import Common "common";

module {
  public type CoinId = Text; // e.g. "bitcoin", "ethereum" (CoinGecko id)

  // A single coin entry in the top-100 ranking
  public type Coin = {
    id : CoinId;
    name : Text;
    ticker : Text;        // symbol, e.g. "BTC"
    rank : Nat;           // 1-based market cap rank
    marketCap : Float;    // USD market cap
    updatedAt : Common.Timestamp;
  };

  // A snapshot of the full top-100 ranking at a point in time
  public type RankingSnapshot = {
    coins : [Coin];
    takenAt : Common.Timestamp;
  };
};
