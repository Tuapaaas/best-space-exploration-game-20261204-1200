# Starlight Cartographer

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Tuapaaas/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Tuapaaas/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)

Chart all 8 worlds of the Veil Reach. Gather 500 Helium-3 before the mission clock runs out — or chart every world and win outright.

You fly the survey ship SS Cartographer across a hand-drawn star map. Thrust burns fuel, so every route is a decision: depots at Emberfall, Mossvale and Halo Prime refill your tanks, the outer worlds are richer but costlier to reach, and some worlds refuse a landing until you scan them first. A scan answers with what is really there — sometimes an anomaly that points you at the next rich site.

## How to play

- **WASD / Arrow keys** — thrust (burns fuel, ship drifts with inertia)
- **Space** — brake
- **E** — scan the nearest world in range (costs 2 fuel)
- **L** — land on a nearby world and chart it (+Helium-3, +score)
- **Click a planet** — set a course line to it
- **P** — pause · **R** — restart · **Enter** — launch

Win by charting all 8 worlds or collecting 500 Helium-3 before the 12-minute mission clock ends. Lose by running out of fuel adrift in deep space, or by letting the clock run out.

## How to run

Serve `game/` with any static HTTP server and open it in a desktop browser:

```
node serve.ts
```

then open http://localhost:8080 — no build step, no network requests, everything is drawn in code and every sound is synthesized with WebAudio.

## Structure

- `game/src/config.js` — world data: planets, resources, tuning
- `game/src/input.js` — keyboard and mouse input
- `game/src/world.js` — state, physics, scanning, discovery, win/lose
- `game/src/render.js` — canvas drawing, HUD, discovery log
- `game/src/audio.js` — synthesized WebAudio blips
- `game/src/main.js` — game loop and screen flow
- `game/src/shots.js` — deterministic demo states for screenshots
- `main.ts` — make.fun entry program: copies the game and screenshots to `/output` and writes `dossier.json`
