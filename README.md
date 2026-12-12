# Smart Mirror Device — interactive prototype

Two-screen prototype for the Smart Mirror Device concept (Gambar 7 / Gambar 8 /
Tabel 7 of the IMKA report). Cardboard body, two browser screens, no real sensors.

- **Right screen** (touchscreen laptop): picks garments, shows the size result.
- **Top screen** (second laptop or monitor): giant guidance words only. It never
  shows sizes, results, or prices.

Guidance is visual only — the report forbids audio.

## Prerequisites

- **Node.js 18 or newer** — https://nodejs.org (the `.bat` launchers check for this)
- **Chrome or Edge** for both screens
- No packages to install. There are no npm dependencies; `npm install` is not needed.

## Get the code

```
git clone <this-repo-url>
cd imka
```

(Or download the ZIP from GitHub and unzip it — the folder name after unzipping
does not matter, the launchers always run from their own folder.)

## Run it — pick one mode

### Mode 1: One laptop, two tabs (solo) — rehearsal and development

Everything runs on this laptop. The server starts once, then opens two browser
tabs: the right screen and the top screen.

Double-click **`start-solo.bat`**, or run:

```
npm run solo
```

This opens:

```
http://localhost:8080/input.html?role=input   (right screen)
http://localhost:8080/top.html?role=top       (top screen)
```

Drag the tabs into separate windows and place them side by side if you want to
watch both at once. Both tabs stay in sync through the server.

Notes:

- Open **new** tabs (the launcher does this for you). Do not duplicate a tab:
  a duplicated tab copies the tab's session id, so the two screens clash over
  the same identity.
- Stop with `Ctrl+C` in the launcher window.
- Prefer doing it by hand? Start `node server.js`, open `http://localhost:8080/`
  twice, and choose **Right screen** in one tab and **Top screen** in the other.

### Mode 2: Two laptops (the demo rig) — unchanged, one server

The server lives on the touchscreen laptop (Laptop A, the right screen). The
top screen runs on the second laptop/monitor.

1. Put both laptops on the **same** Wi-Fi network, or turn on **Mobile hotspot**
   on the server laptop only. Two laptops on two different hotspots can never
   see each other — only one machine may be the hotspot.
2. On the server laptop, double-click **`start.bat`** (or run `node server.js`).
   The console prints the addresses, and the picker page shows them too, in a
   box labelled **"For the other device"**.
3. On the server laptop, open `http://localhost:8080/` and pick **Right screen**.
4. On the other laptop, type the address from the "For the other device" box
   (e.g. `http://192.168.137.1:8080`) and pick **Top screen**.
5. If the other laptop cannot connect, allow Node through the firewall on
   **Private** networks when Windows asks (or turn off McAfee/VPN firewall for
   the demo).

If the address box says "no network", the hotspot is not on yet — turn it on
and the box updates by itself within a few seconds.

### Mode 3: No server at all (emergency fallback)

Copy the whole folder to the second laptop (USB stick) and open these files
directly — no server, no pairing, no firewall:

```
public\input.html?role=input&sync=clock
public\top.html?role=top&sync=clock
```

Each screen runs the same timeline on its own clock. Both machines must have
roughly correct time; a minute of clock skew shows as the screens being on
different beats. This mode has no tap-to-sync: each screen advances on its own
and taps only change things locally on the right screen.

## The demo flow

The device does not run itself. The main page waits for a tap:

1. Pick a garment → **Measure me**
2. Follow the top screen's distance cues → **I'm ready**
3. Countdown runs automatically into measuring; the scan plays out (touches
   drive the figure but never skip the beat)
4. Size result appears on its own; about 20 s later the mirror returns to the
   main page, ready for the next customer.

## URLs and ports

| What | URL |
|---|---|
| Picker (choose a screen) | `http://localhost:8080/` |
| Right screen | `http://localhost:8080/input.html?role=input` |
| Top screen | `http://localhost:8080/top.html?role=top` |
| Fallback (no server on the hosting machine) | append `?sync=clock` to a screen URL |

Default port is 8080. If it is busy, pick another one:

```
set PORT=8081
node server.js
```

Solo mode uses the same variable: `set PORT=8081 && npm run solo`.

## Troubleshooting

| Situation | Do this |
|---|---|
| "This role is taken" / screen stuck "in use" | Close the stale tab, or press **Release** on the top screen, then choose the screen again. On one laptop, open a fresh tab instead of duplicating one. |
| Port busy | `set PORT=8081` then start again (see above) |
| Second laptop times out | Firewall: allow Node on **Private**; or turn off McAfee/VPN firewall for the demo |
| Hotspot disappears mid-demo | Windows turns Mobile hotspot off when idle — disable that timeout, and in Power settings stop the server laptop sleeping |
| Screens on different beats in clock mode | Check both machines' clocks are correct and roughly in sync |
| Address changed | Reload the picker page — the pair box re-reads the network |
| Node not found | Install Node 18+ from https://nodejs.org, then re-run the launcher |

## Project layout

```
server.js                  state machine, SSE sync, role registry, manual flow + auto measurement chain
solo.js                    one-laptop mode: starts server.js, then opens input + top tabs
start.bat                  two-laptop mode launcher (server only)
start-solo.bat             one-laptop mode launcher (server + two tabs)
scan.js                    Hairline figure source
public/                    the three pages, app.js, timeline.js, styles.css
public/hairline-scan.html  generated figure page (do not hand-edit)
docs/PRD.md                specs, API, acceptance checklist
docs/DESIGN_PRD.md         design tokens, typography, motion, figure rules
docs/screens/              screenshots of every surface
```

## Changing the figure

`public/hairline-scan.html` is generated — never hand-edit it. Edit `scan.js`,
rebuild, and re-validate:

```
node <skill>/build.mjs scan.js public/hairline-scan.html
node <skill>/validate.mjs public/hairline-scan.html
```
