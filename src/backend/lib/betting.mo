import List "mo:core/List";
import Types "../types/betting";
import Market "../types/market";
import Common "../types/common";

module {
  // Place a bet. Returns the new Bet. Caller must have already debited balance.
  public func placeBet(
    bets : List.List<Types.Bet>,
    nextId : Nat,
    userId : Common.UserId,
    coinId : Market.CoinId,
    amount : Common.Satoshis,
    now : Common.Timestamp,
  ) : Types.Bet {
    let bet : Types.Bet = {
      id = nextId;
      userId = userId;
      coinId = coinId;
      amount = amount;
      placedAt = now;
      status = #active;
      winnings = 0;
    };
    bets.add(bet);
    bet;
  };

  // Return all active bets for a specific coin
  public func activeBetsForCoin(
    bets : List.List<Types.Bet>,
    coinId : Market.CoinId,
  ) : [Types.Bet] {
    bets.filter(func(b) { b.coinId == coinId and b.status == #active }).toArray();
  };

  // Return all bets (any status) belonging to a user
  public func betsForUser(
    bets : List.List<Types.Bet>,
    userId : Common.UserId,
  ) : [Types.Bet] {
    bets.filter(func(b) { b.userId == userId }).toArray();
  };

  // Settle winning bets proportionally.
  // totalPool = sum of active bets on overtaken coins.
  // Winners are active bets on the flipping coin.
  // Proportional formula: winner_payout = (bet_amount / total_winning_bets) * totalPool
  // Any rounding dust goes to the largest winner.
  public func settleWinners(
    bets : List.List<Types.Bet>,
    winnerCoinId : Market.CoinId,
    totalPool : Common.Satoshis,
  ) : [Types.Bet] {
    // Collect indices and bets for active winner bets
    let winnerIndices = List.empty<Nat>();
    let winnerBets = List.empty<Types.Bet>();
    var i = 0;
    for (b in bets.values()) {
      if (b.coinId == winnerCoinId and b.status == #active) {
        winnerIndices.add(i);
        winnerBets.add(b);
      };
      i += 1;
    };

    if (winnerBets.size() == 0 or totalPool == 0) return [];

    // Total amount staked by all winners
    let totalWinnerStake = winnerBets.foldLeft(0, func(acc : Nat, b : Types.Bet) : Nat { acc + b.amount });

    if (totalWinnerStake == 0) return [];

    // Distribute pool proportionally; accumulate dust
    var distributed : Nat = 0;
    var largestIdx = winnerIndices.at(0);
    var largestAmount : Nat = 0;

    let settled = List.empty<Types.Bet>();

    let wArr = winnerIndices.toArray();
    let bArr = winnerBets.toArray();

    var j = 0;
    while (j < wArr.size()) {
      let listIdx = wArr[j];
      let wb = bArr[j];
      let payout = (wb.amount * totalPool) / totalWinnerStake;
      distributed += payout;
      let settledBet : Types.Bet = { wb with status = #won; winnings = payout };
      bets.put(listIdx, settledBet);
      settled.add(settledBet);
      if (wb.amount > largestAmount) {
        largestAmount := wb.amount;
        largestIdx := listIdx;
      };
      j += 1;
    };

    // Assign remaining dust to the largest winner
    let dust : Nat = if (distributed <= totalPool) totalPool - distributed else 0;
    if (dust > 0) {
      let largest = bets.at(largestIdx);
      let withDust : Types.Bet = { largest with winnings = largest.winnings + dust };
      bets.put(largestIdx, withDust);
      // Update settled list — find it and replace
      settled.mapInPlace(func(sb) {
        if (sb.id == withDust.id) withDust else sb
      });
    };

    settled.toArray();
  };

  // Mark all active bets on the given coins as lost (coin dropped out of top-100)
  public func forfeitBets(
    bets : List.List<Types.Bet>,
    coinIds : [Market.CoinId],
  ) {
    bets.mapInPlace(func(b) {
      let inSet = coinIds.any(func(id : Market.CoinId) : Bool { id == b.coinId });
      if (b.status == #active and inSet) { { b with status = #lost } } else { b }
    });
  };

  // Mark all active bets on overtaken coins as lost (their pool was distributed to winners)
  public func settleOvertakenBets(
    bets : List.List<Types.Bet>,
    overtakenCoinIds : [Market.CoinId],
  ) {
    bets.mapInPlace(func(b) {
      let inSet = overtakenCoinIds.any(func(id : Market.CoinId) : Bool { id == b.coinId });
      if (b.status == #active and inSet) { { b with status = #lost } } else { b }
    });
  };

  // Total active stake across all bets for a list of coinIds (the losing pool)
  public func totalActiveStake(
    bets : List.List<Types.Bet>,
    coinIds : [Market.CoinId],
  ) : Common.Satoshis {
    bets.foldLeft(0, func(acc : Nat, b : Types.Bet) : Nat {
      let inSet = coinIds.any(func(id : Market.CoinId) : Bool { id == b.coinId });
      if (b.status == #active and inSet) { acc + b.amount } else { acc }
    });
  };
};
