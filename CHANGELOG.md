# Changelog

All notable changes to this project are documented here.
Format based on Keep a Changelog; versioning: SemVer.

## [0.4.0] - 2026-12-10

### Added
- The picker works with no server at all: it shows the current origin
  as the address and its role buttons link to `?role=…&sync=clock`.

### Fixed
- **Clock mode ignored the wall clock.** `localSource` anchored to page-load time, so
  two devices opened a minute apart sat on different beats — the documented
  epoch-anchored behaviour was never implemented. The beat is now derived from
  `TL.beatAt(Date.now())`, so any device agrees regardless of when it loaded or
  reloaded. Verified: screens opened 6 s apart stayed on the same beat
  (`Thank you`/`Complete`, then `Stand here`/`Ready`).
- In clock mode the footer no longer offers beat controls ("Measure me", "Back",
  "Done") that would silently do nothing without a shared clock.
- In clock mode, tapping a garment now opens its detail locally with a "Back to list"
  button. The selection clears when a new loop starts, not on every repaint
  (the first attempt cleared it immediately, which the test caught).
- Positioning guidance is distance-only now: the person faces the device, so the
  sequence is Stand here → Too far, 1 step forward → Too close, 1 step back →
  Almost there → Hold still. The Turn left / Turn right hints (and their cues,
  animations) are removed; `hintAt` now takes beat-elapsed directly instead of
  re-deriving it from global timeline time.
- The device no longer runs itself: attract, browse and positioning now wait
  indefinitely for the visitor (garment tap → "Measure me" → "I'm ready" once
  the distance cues settle, looping the too far / too close corrections while
  it waits instead of playing them once). Measuring plays its scan animation
  and continues to the result on its own; touches drive the figure but never
  skip the beat. Only the rest of the measurement chain — ready → countdown →
  measuring → result → thanks — advances on a timer, returning to the main
  page about 20 s after the result appears (result 14 s + thanks 6 s).
- Measuring figure replaced: the tape measure (`tape.js`) is gone; `scan.js`
  draws a person on the mat with a bright scan ring travelling up and down the
  body under the pointer, naming each zone (chest 96, waist 80, hip 98) in the
  read-out. Measured for 12 s to fit the up-and-down tour.
- Two-screen sync during positioning: elapsed is now measured on the server's
  clock (each state broadcast carries `serverNow`; clients apply it as an
  offset), so laptop clock skew no longer shifts hint boundaries apart. The UI
  tick also has a 200 ms interval fallback because `requestAnimationFrame`
  pauses on occluded/background windows, which froze the right screen's mini
  hint while the top screen kept advancing. Verified with two headless
  windows: both now step through the same hint sequence together.

### Removed
- Dead `nextName` helper left behind by the clock-mode rewrite.

## [0.3.0] - 2026-12-03

### Fixed
- **Two windows on one laptop could not work.** The client id lived in `localStorage`,
  which every tab shares, so opening the second screen closed the first one's event
  stream and froze it. The id now lives in `sessionStorage` (one per tab); an explicit
  `?cid=` still wins.
- The server printed its LAN address only at startup, so a hotspot turned on afterwards
  never appeared. It now watches the adapters and reprints on change.

### Added
- `/info` route and a **"For the other device"** box on the picker page, showing the
  exact address to type on the second device, refreshed every 4 s. The address is
  chosen by priority (hotspot `192.168.137.x` first, virtual adapters last).
- Pages now open straight from disk (`public\input.html?sync=clock`), so the prototype
  runs on two laptops with no network, no server and no firewall rule.

### Changed
- Asset paths in the three HTML files are relative, which makes both serving and
  file:// work from the same files.

### Verified
- Two tabs: both roles taken, both screens received the same beats for 13 s
  (`Measuring` → `Your size` / `Done`), no blocker, no offline badge.
- Served pages and file:// pages both render with stylesheet applied.
- Hairline figure opens from disk with no console error.
- Picker shows `http://192.168.1.100:8080` live.

## [0.2.1] - 2026-11-12

### Changed
- Garment page no longer advances on a stray tap anywhere on the screen; it moves only
  through its own buttons. Background touches on that page are inert.
- Garment page gained a **Back** button (secondary, bottom-left) beside **Measure me**,
  returning to the garment grid.

### Verified
- Tap on the product art and on empty page area both leave the beat at "Selection".
- Back → attract grid; pick → garment page; Measure me → positioning.

## [0.2.0] - 2026-11-12

### Added
- `server.js`: zero-dependency HTTP server with SSE state broadcast, server-enforced
  role arbitration (`input` / `top`), autoplay clock, and `/roles`, `/state`, `/event`.
- `public/`: role picker, right screen, top screen, shared client (`app.js`),
  shared timeline (`timeline.js`), token-based `styles.css`.
- `tape.js` + `public/hairline-tape.html`: Hairline measuring-tape figure, embedded in
  the measuring beat as an iframe; plays its tour on load and answers a touch.
- `docs/screens/`: reference screenshots for every surface at 1366×768 / 1920×1080.
- `README.md`: run instructions, role setup, fallbacks, figure rebuild steps.

### Changed
- Measuring beat extended from 5 s to 8 s to give the figure room; full loop is ~73 s.
- Catalog grid is auto-fill (min 260 px) with square art, replacing the fixed 2-column
  grid — the locked 2-column layout produced 900 px cards on a laptop screen.
- `?sync=clock` fallback now also engages automatically after 4 s without server state,
  with a small "Server offline · local clock" badge.

### Verified
- Role exclusivity (server-side) — second client on a taken role receives `role-taken`.
- Pick → select → measure flow via real taps; consent yes/no persists.
- Autoplay advances unattended; both screens render the same beat.
- Clock fallback drives the full flow with no server.
- Hairline figure: static validation passes; rest and active states checked visually.

## [0.1.1] - 2026-11-12

### Changed
- `docs/DESIGN_PRD.md` §3 rewritten as a three-tier token architecture
  (base → semantic → component) modeled on the Atlassian Design System's structure,
  with the project's own retail values. Added spacing/radius/motion tokens,
  selected-vs-focused rule, role-over-accent rule, and single-theme decision.
- `docs/DESIGN_PRD.md` §7 contrast rules restated as ADS-aligned thresholds (3:1 / 4.5:1).
- `AGENTS.md` token rules now enforce the tier model and forbid magic numbers.
- `REFERENCES.md` logs the Atlassian Design System evaluation and what was adopted.

### Decision
- Atlassian Design System adopted as **token architecture and state rules**, not as
  visual language or component library (React dependency and enterprise density
  rejected; retail archetype retained).

## [0.1.0] - 2026-11-12

### Added
- PRD (`docs/PRD.md`): problem, audience, rig, role arbitration, state machine,
  catalog scope, architecture, API contracts, acceptance checklist.
- Design PRD (`docs/DESIGN_PRD.md`): archetype, typography lock, color tokens,
  motion tier, kiosk geometry, two-screen composition rules.
- `AGENTS.md`: Karpathy guidelines, token rules, auditor checklist.
- `REFERENCES.md`: design inspiration log.
