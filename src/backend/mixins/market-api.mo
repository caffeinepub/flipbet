import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Timer "mo:core/Timer";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Runtime "mo:core/Runtime";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import AccessControl "mo:caffeineai-authorization/access-control";
import MarketLib "../lib/market";
import BettingLib "../lib/betting";
import ProfileLib "../lib/profile";
import MarketTypes "../types/market";
import BettingTypes "../types/betting";
import ProfileTypes "../types/profile";
import Common "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  coins : List.List<MarketTypes.Coin>,
  snapshots : List.List<MarketTypes.RankingSnapshot>,
  bets : List.List<BettingTypes.Bet>,
  profiles : Map.Map<Common.UserId, ProfileTypes.UserProfile>,
) {
  // Internal transform callback required by http-outcalls
  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  // Full settlement cycle: fetch market data, detect flips, settle bets
  func runSettlementCycle() : async () {
    let url = "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false";
    let responseText = await OutCall.httpGetRequest(url, [], transform);
    let now = Time.now();
    let parsed = parseCoingeckoResponse(responseText, now);
    if (parsed.size() == 0) return;

    // Store previous snapshot before updating
    MarketLib.storeSnapshot(snapshots, coins, now);
    MarketLib.updateCoins(coins, parsed);

    // Need at least 2 snapshots to detect flips
    let prev = MarketLib.previousSnapshot(snapshots);
    let curr = MarketLib.latestSnapshot(snapshots);
    switch (prev, curr) {
      case (?prevSnap, ?currSnap) {
        // Detect dropped coins and forfeit their bets
        let dropped = MarketLib.droppedCoins(prevSnap, currSnap);
        if (dropped.size() > 0) {
          BettingLib.forfeitBets(bets, dropped);
        };

        // Detect flips and settle bets proportionally
        let flips = MarketLib.detectFlips(prevSnap, currSnap);
        for ((flippingCoinId, overtakenCoinIds) in flips.entries()) {
          // Calculate pool from all active bets on overtaken coins
          let pool = BettingLib.totalActiveStake(bets, overtakenCoinIds);
          if (pool > 0) {
            // Settle winners (bets on the flipping coin)
            let winners = BettingLib.settleWinners(bets, flippingCoinId, pool);
            // Credit winnings to each winner's profile balance
            for (w in winners.values()) {
              ProfileLib.creditBalance(profiles, w.userId, w.winnings);
            };
            // Mark overtaken coin bets as lost
            BettingLib.settleOvertakenBets(bets, overtakenCoinIds);
          };
        };
      };
      case _ {}; // Not enough snapshots yet
    };
  };

  /// Run the full settlement cycle (fetch market data, detect flips, settle bets).
  /// Exposed so the actor can wire it to a timer.
  public func runSettlement() : async () {
    await runSettlementCycle();
  };

  /// Public query: return current top-100 coin list sorted by rank
  public query func getTopCoins() : async [MarketTypes.Coin] {
    MarketLib.listCoins(coins);
  };

  /// Admin-only update: manually trigger a market data refresh + settlement
  public shared ({ caller }) func refreshMarketData() : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can trigger manual refresh");
    };
    await runSettlementCycle();
  };

  // --- JSON parsing helpers ---
  func parseCoingeckoResponse(json : Text, now : Common.Timestamp) : [MarketTypes.Coin] {
    let result = List.empty<MarketTypes.Coin>();
    let parts = json.split(#text("},{")).toArray();
    for (part in parts.values()) {
      switch (parseCoin(part, now)) {
        case (?coin) { result.add(coin) };
        case (null) {};
      };
    };
    result.toArray();
  };

  func extractStringField(text : Text, fieldName : Text) : ?Text {
    let needle = "\"" # fieldName # "\":\"";
    switch (findSubstring(text, needle)) {
      case (null) null;
      case (?idx) {
        let after = textSlice(text, idx + needle.size(), text.size());
        switch (findChar(after, '\"')) {
          case (null) null;
          case (?e) ?textSlice(after, 0, e);
        };
      };
    };
  };

  func extractNumberField(text : Text, fieldName : Text) : ?Text {
    let needle = "\"" # fieldName # "\":";
    switch (findSubstring(text, needle)) {
      case (null) null;
      case (?idx) {
        let after = textSlice(text, idx + needle.size(), text.size());
        if (after.size() == 0) return null;
        // If starts with '"' it's a string, skip
        let firstChar = textAt(after, 0);
        if (firstChar == '\"') return null;
        // Extract until delimiter
        let arr = after.toArray();
        var end = 0;
        while (end < arr.size() and arr[end] != ',' and arr[end] != '}' and arr[end] != ']') {
          end += 1;
        };
        ?textSlice(after, 0, end);
      };
    };
  };

  func parseCoin(part : Text, now : Common.Timestamp) : ?MarketTypes.Coin {
    let maybeId = extractStringField(part, "id");
    let maybeName = extractStringField(part, "name");
    let maybeTicker = extractStringField(part, "symbol");
    let maybeRank = extractNumberField(part, "market_cap_rank");
    let maybeCap = extractNumberField(part, "market_cap");

    switch (maybeId, maybeName, maybeTicker, maybeRank, maybeCap) {
      case (?id, ?name, ?ticker, ?rankText, ?capText) {
        switch (parseNat(rankText), parseFloat(capText)) {
          case (?rank, ?cap) {
            ?{
              id = id;
              name = name;
              ticker = ticker;
              rank = rank;
              marketCap = cap;
              updatedAt = now;
            }
          };
          case _ null;
        };
      };
      case _ null;
    };
  };

  func findSubstring(haystack : Text, needle : Text) : ?Nat {
    let hArr = haystack.toArray();
    let nArr = needle.toArray();
    let hLen = hArr.size();
    let nLen = nArr.size();
    if (nLen == 0) return ?0;
    if (hLen < nLen) return null;
    var i = 0;
    while (i + nLen <= hLen) {
      var match = true;
      var j = 0;
      while (j < nLen and match) {
        if (hArr[i + j] != nArr[j]) { match := false };
        j += 1;
      };
      if (match) return ?i;
      i += 1;
    };
    null;
  };

  func textSlice(t : Text, from : Nat, to : Nat) : Text {
    let arr = t.toArray();
    let sz = arr.size();
    let f = if (from > sz) sz else from;
    let e = if (to > sz) sz else to;
    if (f >= e) return "";
    var result = "";
    var k = f;
    while (k < e) {
      result := result # Text.fromChar(arr[k]);
      k += 1;
    };
    result;
  };

  func textAt(t : Text, idx : Nat) : Char {
    t.toArray()[idx];
  };

  func findChar(t : Text, c : Char) : ?Nat {
    let arr = t.toArray();
    var i = 0;
    while (i < arr.size()) {
      if (arr[i] == c) return ?i;
      i += 1;
    };
    null;
  };

  func parseNat(s : Text) : ?Nat {
    let trimmed = s.trim(#predicate(func(c) { c == ' ' or c == '\n' or c == '\r' or c == '\t' }));
    if (trimmed == "null") return null;
    Nat.fromText(trimmed);
  };

  func parseFloat(s : Text) : ?Float {
    let trimmed = s.trim(#predicate(func(c) { c == ' ' or c == '\n' or c == '\r' or c == '\t' }));
    if (trimmed == "null") return null;
    // Split on 'e'/'E' for scientific notation
    let eParts = trimmed.split(#predicate(func(c) { c == 'e' or c == 'E' })).toArray();
    let mantissaText = eParts[0];
    // Split mantissa on '.'
    let dotParts = mantissaText.split(#char('.')).toArray();
    let intPart : Int = switch (Int.fromText(dotParts[0])) {
      case (?n) n;
      case (null) return null;
    };
    let fracVal : Float = if (dotParts.size() > 1) {
      let fracStr = dotParts[1];
      let fracLen = fracStr.size();
      switch (Nat.fromText(fracStr)) {
        case (?n) {
          var div : Float = 1.0;
          var k = 0;
          while (k < fracLen) { div := div * 10.0; k += 1 };
          n.toFloat() / div;
        };
        case (null) 0.0;
      };
    } else { 0.0 };

    let mantissa : Float = intPart.toFloat() + (if (intPart >= 0) fracVal else -fracVal);

    let expVal : Int = if (eParts.size() > 1) {
      switch (Int.fromText(eParts[1])) {
        case (?e) e;
        case (null) 0;
      };
    } else { 0 };

    var result = mantissa;
    if (expVal > 0) {
      var k = 0;
      let absE = expVal.toNat();
      while (k < absE) { result := result * 10.0; k += 1 };
    } else if (expVal < 0) {
      var k = 0;
      let absE = (-expVal).toNat();
      while (k < absE) { result := result / 10.0; k += 1 };
    };
    ?result;
  };
};
