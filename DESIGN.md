# Design Brief: CryptoFlip

**Tone**: Data-driven, high-energy, uncompromising. Trading-floor meets gaming UI — brutalist efficiency with neon accents for emotional feedback. Monospace for precision, geometric display face for headlines.

**Differentiation**: Neon cyan/green/red accents on near-black with monospace body typography creates unmistakable crypto trading aesthetic. Every UI element serves data density.

## Color Palette (Dark Mode Only)

| Token              | OKLCH          | Purpose                          |
| :----------------- | :------------- | :------------------------------- |
| `background`       | `0.08 0 0`     | Page background (near-black)     |
| `foreground`       | `0.92 0 0`     | Text on background               |
| `card`             | `0.12 0 0`     | Table rows, cards                |
| `primary`          | `0.65 0.19 260` | Interactive, gains, CTA          |
| `accent`           | `0.80 0.22 130` | Neon green for win states        |
| `destructive`      | `0.60 0.25 30`  | Neon red for losses, sell        |
| `muted`            | `0.20 0 0`     | Subtle backgrounds, secondary    |
| `border`           | `0.22 0 0`     | 1px dividers, table borders      |

## Typography

| Role      | Font                  | Scale | Weight     | Use Case                   |
| :-------- | :-------------------- | :---- | :--------- | :------------------------- |
| Display   | Bricolage Grotesque   | 2xl   | 700        | Page titles, CTAs          |
| Body      | Geist Mono            | sm    | 400        | Table data, balance text   |
| Data      | Geist Mono            | xs    | 600        | Market cap numbers, prices |

## Structural Zones

| Zone       | Background    | Border                | Depth  | Purpose                              |
| :--------- | :------------ | :-------------------- | :----- | :----------------------------------- |
| Navigation | `card`        | `border` bottom 1px   | subtle | Top bar, user profile                |
| Content    | `background`  | none                  | flat   | Main table, betting interface        |
| Cards      | `card`        | `accent/30` 1px       | shadow | Coin rows, bet cards                 |
| Footer     | `muted/20`    | `border` top 1px      | flat   | Status, historical data              |

## Component Patterns

- **Data Table Rows**: Monospace, alternating `card` + `card/60` background. Hover: `card/80`. Accent indicator on left edge (1px, cyan/green/red).
- **Buttons**: Primary: `bg-primary` full-width, `hover:opacity-90`. Secondary: `border-accent` outline. No border-radius softness.
- **Inputs**: Minimal styled, `bg-input` with `border-accent/20`. Focus: `border-accent` + `ring-accent`.
- **Betting Card**: Overlay on table row. Shows stake amount, odds. Neon green if profitable, red if losing.
- **Balance Display**: Large monospace, top-right. Cyan if above threshold, accent if below.

## Spacing & Density

- Rows: 44px height, 12px horizontal padding
- Cards: 8px gap, 0.25rem radius (sharp corners)
- Page padding: 16px on mobile, 24px on desktop
- Tight vertical rhythm — no unnecessary gaps

## Motion & Interaction

- Smooth fade-in for table rows on load (stagger 40ms per row)
- Accent color pulse on bet success (200ms)
- Destructive shake on failed bet (150ms)
- All transitions: cubic-bezier(0.4, 0, 0.2, 1)

## Constraints

- Dark mode only. High contrast for rapid scanning.
- Monospace throughout — no serif or display in body copy.
- Neon accents used sparingly: gains (green), losses (red), active states (cyan).
- No decorative gradients, glows, or shadows beyond `shadow-elevated`.
- Tables prioritize information density over whitespace.

## Signature Detail

**Accent borders on card rows**: Each active bet row has a thin left border in its outcome color (green/red/cyan). On hover, the border animates to full-width underline and opacity increases. This visual cue instantly communicates stake status and outcome without additional UI clutter.
