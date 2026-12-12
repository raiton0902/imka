# PRD — Smart Mirror Device Interactive Prototype

Project: IMKA Kecerdasan Artifisial C — Kelompok 5 — Smart Mirror Device
Version: 0.1.0 — Status: APPROVED (2026-11-12)

## 1. Problem Statement

Shoppers in clothing stores (Uniqlo/H&M-style tenants) struggle to (1) pick the right
size without a fitting room and (2) position themselves correctly for automated body
measurement. This prototype demonstrates the Smart Mirror Device concept from the
group report (Gambar 7, Gambar 8, Tabel 7) as an interactive two-screen UI so the
concept can be presented, understood, and critiqued without working hardware.

## 2. Audience & Success Criteria

- **Primary audience:** course lecturer + classmates (decision locked, Phase 1a).
- Success = the demo visibly implements every Tabel 7 feature, maps 1:1 to the
  storyboard panels in Gambar 8, and runs hands-free on the physical carton rig.
- Non-goal: real computer vision, real size prediction, purchase flows, accounts.

## 3. Hardware Rig (locked)

| Role | Device | URL |
|---|---|---|
| Right screen (input, touch) | Laptop A (touchscreen) — also runs the server | `http://localhost:8080` |
| Top screen (guidance) | Laptop B (ordinary monitor aspect 16:9) | `http://<laptopA-ip>:8080` |

Transport-agnostic: LAN, Windows mobile hotspot, or `cloudflared` tunnel all work;
the server binds `0.0.0.0` and prints reachable URLs at startup.

## 4. Role Arbitration (locked, user requirement)

- Every client that opens `/` without `?role=` sees a role picker: RIGHT SCREEN / TOP SCREEN.
- Server enforces exclusivity: a role taken by a live client is shown as taken and
  not selectable; other clients can only take the free role.
- Roles release automatically when a client disconnects (SSE close or 3 s heartbeat loss).
- `?role=input` / `?role=top` deep-links bypass the picker; if the role is taken the
  client shows a "role in use" screen, never silently takes over.
- The top screen exposes a "release role" action in its overflow menu.

## 5. Flow & State Machine (locked: autoplay loop + tap-to-advance)

Single server-owned state machine. Each state broadcast carries `startedAt` (ms
epoch); all client animation is a pure function of `startedAt` (one-clock sync).

| # | Beat | Right screen (input) | Top screen (guidance) |
|---|---|---|---|
| 0 | `attract` | "Pick a garment" + category chips + product grid | `STAND HERE` + pulsing footprint mark, down-arrow |
| 1 | `browse` | Product detail: photo, name, price, size chart teaser, [MEASURE ME] | idle: `PICK ON THE SCREEN` |
| 2 | `positioning` | Dimmed: "Follow the top screen" + [Cancel] | one instruction at a time: `TURN LEFT` / `TURN RIGHT` / `STEP FORWARD` / `STEP BACK` / `TOO CLOSE` / `TOO FAR` |
| 3 | `ready` | "Hold still" | `READY ✓` |
| 4 | `countdown` | Ring 3-2-1 | `3` → `2` → `1` (giant) |
| 5 | `measuring` | Progress bar + product summary + interactive tape figure | `MEASURING` + sweep animation |
| 6 | `result` | Big size `M`, fit note, S/M/L selector, measurement details, size chart, consent card | `DONE ✓` / `SEE SCREEN` (points toward input) |
| 7 | `thanks` | "Thank you" — resets to attract after 5 s | idle |

- Autoplay: ~73 s full loop (12 + 12 + 12 + 2 + 3 + 8 + 18 + 6), server-timed. A touch
  on the input screen advances to the next beat, **except on the garment page**, which
  advances only through its own buttons (Back / Measure me). Untouched → loops forever.
- Guidance is visual only, no audio (report p.17/p.20).
- Recommendation is advisory; the S/M/L selector always remains interactive (p.23).
- Consent is a separate opt-in on the result screen; declining changes nothing (p.22).
- Error beats (demoable): `no-person` (pad empty), `off-center`, `too-close`, `too-far`.

## 6. Catalog (locked: mixed, 8–9 products)

Fictional "Store A" brand; ~4 men's + ~4 women's across Tops / Shirts / Outerwear /
Bottoms. Each product: name, price, inline-SVG garment illustration, per-product size
chart (S/M/L: chest, waist, length). The autoplay script features one men's product.

## 7. Architecture

```
smart-mirror/
  server.js        Node built-in http. Static serve + SSE /events + POST /event
                   + role registry + state machine + autoplay clock. No deps.
  scan.js          Hairline figure source (the body-scan figure)
  public/
    index.html     role picker
    input.html     right screen
    top.html       top screen
    app.js         shared: SSE client, clock-synced renderer, timeline
    timeline.js    beat durations + guidance hints (shared with server.js)
    styles.css     design tokens (single source of truth)
    hairline-scan.html   generated figure page, embedded in the measuring beat
  start.bat        starts server, prints localhost + LAN URLs
  docs/screens/    reference screenshots of every surface
```

- Sync: SSE push of `{beat, product, hint, startedAt, size}`; clients re-sync on reconnect.
- Fallback: `?sync=clock` runs the same timeline client-side (wall-clock anchored) so
  the demo survives total network loss with ≤1 s drift.

## 8. API Route Contracts

| Method | Route | Body / Query | Response |
|---|---|---|---|
| GET | `/` | — | role picker HTML |
| GET | `/input`, `/top` | `?role=` optional | screen HTML |
| GET | `/events` | `cid`, `role` | SSE stream: `state` and `role-taken` events |
| POST | `/event` | `{type, payload, cid}` | `{ok}` or 409 when illegal for current beat |
| GET | `/state` | — | current state JSON (debug) |
| GET | `/roles` | — | `{input: boolean, top: boolean}` taken flags |

Event types: `pick`, `cancel`, `touch-advance`, `consent`, `size-override`, `release-role`, `heartbeat`.

## 9. Acceptance Checklist

- [ ] Both screens always render the same beat within 250 ms of each other.
- [ ] Role exclusivity enforced server-side; free on disconnect; overridable via `?role=`.
- [ ] Full autoplay loop runs ≥ 10 consecutive cycles without manual input.
- [ ] Tap on input screen advances a beat; top screen follows instantly.
- [ ] All Tabel 7 features demonstrable: garment pick, posture guidance, standing mark,
      size recommendation, data consent, mirror surface framing (attract screen carries
      a subtle mirror motif).
- [ ] Works over hotspot AND with `?sync=clock` fallback with no server.
- [ ] Measuring beat shows the Hairline tape figure, plays its tour unattended, and
      answers a touch without advancing the beat.
- [ ] No network dependency beyond the local rig.
