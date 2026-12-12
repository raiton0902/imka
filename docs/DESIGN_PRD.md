# DESIGN PRD — Smart Mirror Device Prototype

Frontend Visual Constitution. Version 0.1.0. This document is authoritative:
components must not hardcode colors, fonts, or geometry outside these tokens.

## 1. Archetype (locked)

**Consumer & E-Commerce** (skill archetype d) for the input screen, modeled on the
Uniqlo storefront with H&M emphasis cues and Zara micro-label conventions.
The top screen is outside the retail system: a giant-word guidance display.

References inspected 2026-11-12: uniqlo.com/us/en (primary), zara.com/us (secondary),
hm.com (blocked to automated read; conventions applied from brand knowledge).

## 2. Typography (locked: system stack)

```
--font-body: "Helvetica Neue", Helvetica, Arial, sans-serif;
```

| Role | Size / weight | Usage |
|---|---|---|
| Top-screen words | 120–200px, 700, uppercase, letter-spacing 0.02em | `TURN LEFT`, `TOO CLOSE` |
| Top-screen sub | 40px, 500 | secondary line, max one |
| Input H1 | 32px, 700 | screen titles |
| Input H2 | 20px, 600 | section headers (uppercase, tracking 0.08em — Zara cue) |
| Body | 16px, 400 | descriptions |
| Price | 18px, 700 (H&M cue); strike-through original 16px muted | product cards |
| Result size | 160px, 700 | the `M` on the result screen |

## 3. Color & Token Architecture (locked: retail light, Atlassian-tiered)

Token shape follows the Atlassian Design System's three-tier model (evaluated
2026-11-12): **base → semantic → component**. The values are ours (Uniqlo retail),
not Atlassian's. Components may reference tier 2 or 3 only; tier 1 is private to
`styles.css`. Hardcoded values anywhere else are a build-blocking violation.

### Tier 1 — base (raw palette, never used directly in components)

| Token | Value |
|---|---|
| `--color-white` | `#FFFFFF` |
| `--color-black` | `#111111` |
| `--color-gray-500` | `#767676` |
| `--color-gray-200` | `#E5E5E5` |
| `--color-gray-50` | `#F7F7F7` |
| `--color-red-600` | `#D0021B` |
| `--color-green-700` | `#0A7A3D` |
| `--color-amber-700` | `#B8860B` |

### Tier 2 — semantic (roles: neutral, brand, information, success, warning, danger)

| Token | Maps to | Usage |
|---|---|---|
| `--bg-canvas` | white | both screens' background |
| `--bg-surface` | gray-50 | cards, dimmed panels, input fields |
| `--bg-surface-pressed` | gray-200 | pressed state on touch |
| `--bg-brand` | red-600 | primary action fill |
| `--text-primary` | black | body + top-screen words |
| `--text-secondary` | gray-500 | captions, size charts, hints |
| `--text-inverse` | white | text on brand fill |
| `--text-success` | green-700 | `READY`, `HOLD STILL`, consent confirmed |
| `--text-warning` | amber-700 | `TOO CLOSE`, `TOO FAR` |
| `--text-danger` | red-600 | `TURN LEFT/RIGHT` corrections |
| `--border-subtle` | gray-200 | hairlines where no card surface exists |
| `--border-strong` | black | selected outline on size selector |
| `--border-focused` | red-600 | focus ring (keyboard/debug only) |

### Tier 3 — component / state

| Token | Maps to | Usage |
|---|---|---|
| `--button-primary-bg` | bg-brand | primary CTA fill |
| `--button-primary-bg-pressed` | bg-brand @ 90% | pressed |
| `--card-bg` | bg-surface | product card |
| `--card-bg-selected` | bg-surface + 2px border-strong | selected garment |
| `--focus-ring` | 2px border-focused, 2px offset | focus-visible |

### Spacing, radius, motion (tier 2)

| Token | Value |
|---|---|
| `--space-100` / `200` / `300` / `400` / `500` / `600` / `800` | 4 / 8 / 12 / 16 / 24 / 32 / 48 px |
| `--gap-label` | `var(--space-400)` — the single label→control gap |
| `--radius-none` | `0` (retail-flat; cards and buttons are square) |
| `--radius-sm` | `2px` (inputs only) |
| `--duration-exit` | `175ms` |
| `--duration-base` | `250ms` |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` |
| `--loop-nudge` | `600ms` |

### Rules adopted from ADS

- **Selected ≠ focused.** Selection persists and carries a non-color cue
  (border + checkmark). Focus is a ring only. When both apply, keep selection and
  add the ring.
- **Role over accent.** Correction states use `danger`, confirmations `success`,
  distance errors `warning`; red is never decorative.
- **One theme.** Light only. ADS ships light + dark; we deliberately do not —
  a store mirror has one lighting condition and a second theme doubles the QA surface.
- **Top screen role-map:** words in `--text-primary` on `--bg-canvas`; `--text-success`
  for confirmation, `--text-warning`/`--text-danger` for corrections. It never uses
  `--bg-brand` or prices.

## 4. Motion Tier (locked: standard spring physics)

- Panel/card transitions: `--duration-base` with `--ease-standard`; exit `--duration-exit`.
- Directional cues (`TURN LEFT/RIGHT`, footprint pulse): repeating loop, `--loop-nudge`,
  translate 24px — never a static arrow for a motion instruction.
- Countdown ring, scan sweep, progress: CSS animation driven from state `startedAt`
  (pure function of time; safe across reload and screens).
- All animation respects `prefers-reduced-motion` (static word + arrow glyph instead of loop).
- No GSAP, no animation libraries.

## 5. Component Geometry & List Surfaces (locked: kiosk-grade)

- Touch targets ≥ **64px**; primary buttons full-width, bottom-anchored (thumb reach).
- Product cards: ~340px tall, 2-col grid, `--space-500` gutters; the whole card is the
  tap target; no hairline separators on card surfaces (gap separates).
- Section label → control vertical gap: `--gap-label` only, used everywhere.
- Icons: inline SVG only, 24px grid, stroke-based, platform-conventional (gear =
  settings, arrow = navigate). No text emoji as icons.
- No hover states (touchscreen); pressed state = `--bg-surface-pressed`.

## 6. Two-Screen Composition Rules

- Top screen: safe-area centered composition; at 16:9 fills the window; words
  occupy ≥ 60% of viewport height; never more than 2 text lines.
- Input screen: fixed header (brand + beat label), scrollable content, bottom
  action bar. Designed for 1920×1080-class laptop, readable at arm's length.
- The top screen never displays sizes, results, prices, or consent UI.

## 7. Accessibility

- Contrast thresholds (ADS-aligned): **3:1** minimum for UI and text ≥ 24px,
  **4.5:1** for text below 24px. Measured: `--text-primary` on `--bg-canvas` ≈ 17:1;
  `--text-inverse` on `--bg-brand` ≈ 5.9:1; `--text-success` and `--text-warning`
  on canvas ≥ 4.5:1.
- Selection always paired with a shape cue, never color alone.
- Focus/active states present even if focus is rarely used (keyboard debugging).
- `lang="en"`; guidance words avoid idiom ("STEP FORWARD", not "come closer a bit").

## 8. Hairline figure (measuring beat)

One isometric line figure, `scan`, on the right screen's measuring beat. It is a
vendored Hairline page (`public/hairline-scan.html`) embedded in an iframe — the
kernel and bench inside it are never edited, and the figure source is `scan.js`.

- **Object:** a person standing on the measuring mat. Pointer height sends a
  bright scan ring up and down the body on a spring; the read-out names the zone
  (chest 96, waist 80, hip 98).
- **Palette:** the figure's own (ink strokes on the plate's white ground). It does
  **not** take our tokens, and our CSS never overrides its colours, widths or fills.
  The plate reads as a framed instrument panel, not as a second app.
- **Text:** none inside the drawing. The plate's read-out ("rest", "34 cm") is the
  only text; the caption under the copy explains the gesture.
- **Sizing:** iframe 560 × 460 on wide screens, 460 × 380 below 1400 px. The crop
  hides the bench's slider and controls; only the plate is shown.
- **Motion:** the tour plays on load (`?play=1`) so the beat animates unattended;
  a touch inside the iframe drives the figure and does not advance the beat.
- **Rules followed:** 01 hit on the fixed ground plane, 03 clamped reach, 04 one
  bright stroke, 05 composed rest, 08 spring for the continuous pull.
- **Never restyle it** to match the retail tokens — the contrast between the
  line drawing and the retail UI is deliberate: the measuring moment should read
  as instrumentation, not as another product card.
