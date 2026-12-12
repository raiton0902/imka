# AGENTS.md — Smart Mirror Device Prototype

## Karpathy Guidelines (binding)

1. Think before coding; simplicity first; no speculative code.
2. Surgical edits: touch only what the task requires; leave adjacent code alone.
3. Verifiable success criteria over vibes; prefer the smallest change that works.
4. No orphaned imports, no dead code left behind.

## Frontend Token Rules (binding)

- All colors via CSS custom properties from `public/styles.css`, using the three-tier
  model in `docs/DESIGN_PRD.md` §3: **base → semantic → component**. Components may
  reference tier 2 or 3 only; tier 1 is private to `styles.css`. Hardcoded `#hex`,
  `rgb()`, or inline `style="..."` color attributes in HTML/JS are forbidden.
- All type via `--font-body` and the type scale in `docs/DESIGN_PRD.md`.
- Spacing, radius, and motion come from the same token block (`--space-*`,
  `--radius-*`, `--duration-*`, `--ease-*`). No magic numbers in layout CSS.
- Touch targets ≥ 64px; SVG icons only; no hover-only affordances.
- Selection must carry a non-color cue (border/checkmark); focus is a ring only.
- Animation timing from the shared token block; nothing animated off-`startedAt`
  for timeline beats (deterministic two-screen sync is a core feature).
- The top screen must never render sizes, results, prices, or consent UI.

## Hairline Figure (binding)

- `public/hairline-scan.html` is **generated**: kernel + bench + figure, assembled by
  the Hairline skill's `build.mjs` from `scan.js`. Never hand-edit it, and never edit
  the kernel or bench inside it.
- To change the figure, edit `scan.js`, rebuild, and re-run `validate.mjs`.
- Our CSS must not override the figure's colours, stroke widths or fills. Only the
  iframe's box size is ours.
- No second figure on the page: one object, one idea.

## Auditor Crosscheck Checklist (run before declaring done)

- [ ] Schema/contract: server routes match `docs/PRD.md` §8.
- [ ] Token compliance: zero hardcoded colors/fonts outside `styles.css`.
- [ ] Accessibility: icon buttons have `aria-label`; targets ≥ 64px.
- [ ] 4-state completeness: Default, Loading, Empty, Error exist per surface.
- [ ] Karpathy cleanliness: no unrelated files touched, no dead code.
- [ ] Two-screen sync: reload mid-beat restores the correct frame from `startedAt`.

## Demo-Day Operating Rules

- Server lives on the touchscreen laptop (Laptop A); input screen uses `localhost`.
- Fallback mode `?sync=clock` must keep working without any server.
- Guidance is visual-only (no audio) — report constraint, do not "improve" it.
