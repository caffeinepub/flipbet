module {
  // Shared primitive aliases
  public type UserId = Principal;
  public type Timestamp = Int; // nanoseconds from Time.now()
  public type Satoshis = Nat; // ckBTC in satoshis (1 BTC = 100_000_000 satoshis)
};
