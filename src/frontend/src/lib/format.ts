/**
 * Format satoshis as a human-readable BTC/sats string.
 */
export function formatSats(sats: bigint | number): string {
  const n = typeof sats === "bigint" ? Number(sats) : sats;
  if (n === 0) return "0";
  if (n >= 100_000_000) {
    return `${(n / 100_000_000).toFixed(4)} BTC`;
  }
  if (n >= 1000) {
    return `${(n / 1000).toFixed(2)}K sat`;
  }
  return `${n.toString()} sat`;
}

/**
 * Format a large number (market cap) as abbreviated string.
 */
export function formatMarketCap(value: number): string {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  return `$${value.toLocaleString()}`;
}

/**
 * Format a timestamp (nanoseconds) as a relative time string.
 */
export function formatRelativeTime(timestamp: bigint | number): string {
  const ms =
    typeof timestamp === "bigint"
      ? Number(timestamp) / 1_000_000
      : timestamp / 1_000_000;
  const diffMs = Date.now() - ms;
  const diffSecs = Math.floor(diffMs / 1000);
  if (diffSecs < 60) return `${diffSecs}s ago`;
  const diffMins = Math.floor(diffSecs / 60);
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${Math.floor(diffHours / 24)}d ago`;
}

/**
 * Format a Principal/UserId for display (truncated).
 */
export function formatPrincipal(id: string): string {
  if (id.length <= 12) return id;
  return `${id.slice(0, 6)}…${id.slice(-4)}`;
}

/**
 * Get rank change class for coloring.
 */
export function rankChangeClass(change: number): string {
  if (change > 0) return "text-neon-green";
  if (change < 0) return "text-neon-red";
  return "text-muted-foreground";
}

/**
 * Get bet status color class.
 */
export function betStatusClass(status: string): string {
  if (status === "won") return "text-neon-green";
  if (status === "lost") return "text-neon-red";
  return "text-neon-cyan";
}
