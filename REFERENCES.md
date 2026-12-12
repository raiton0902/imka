# REFERENCES.md — UI Inspiration & Sources

## Inspected live (2026-11-12)

- UNIQLO US storefront — https://www.uniqlo.com/us/en/
  Primary template for the input screen: white canvas, single red accent,
  grotesque sans, category chip row, borderless 2-col product grid, bold price lines.
- ZARA US storefront — https://www.zara.com/us/
  Borrowed: uppercase tracked micro-labels for section headers.
  Negative lesson: editorial sparse layouts do not translate to standing kiosks.

## Consulted from brand knowledge (automated read blocked)

- H&M — https://www2.hm.com/
  Bold heading scale, red reserved for emphasis, price + struck-through original convention.

## Evaluated, partially adopted (2026-11-12)

- Atlassian Design System — https://atlassian.design/design-system
  Adopted: three-tier token architecture (base → semantic → component), color-role
  vocabulary (neutral/brand/information/success/warning/danger), selected-vs-focused
  rule, role-over-accent rule, 3:1 / 4.5:1 contrast thresholds.
  Rejected: `@atlaskit` React components, enterprise density, Atlassian blue brand,
  light+dark theming. Rationale: wrong archetype for a retail kiosk and incompatible
  with the no-build vanilla stack.

## Skill foundations

- UI/UX Pro Max rules: WCAG ≥ 4.5:1, touch ≥ 44px (raised to 64px kiosk-grade),
  CLS < 0.1, 4-state contract, SVG icons only.
- Apple design motion principles: interruptible transitions, restraint — informing
  the 250 ms / 30%-faster-exit spring tier.

## Source document

- `D:\tugas\IMKA_Kecerdasan Artifisial C_ AI in Hospitality.pdf`
  p.19 Gambar 7 (final sketch: monitor input ①, monitor arahan ②, pijakan ③, kamera ④),
  p.20 Gambar 8 (storyboard panels 1–4), p.21–22 Tabel 7 (feature table),
  p.17 & p.23 constraints (visual-only guidance; human-final size decision).
