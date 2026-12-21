# VANISHING VAULT: Bounty Heist — 5-Room Escape Room

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/micayuna/vanishing-vault-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/micayuna/vanishing-vault-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

**Ravenport, 1987.** The Broker has a contract: empty the Aurelian Bank vault before dawn.
Five locked rooms, one alarm that never sleeps, and every clue hidden in plain sight.
A complete 3D escape room (Three.js, realistic warm-metal bank interior) where each
room's answer is earned inside it and spent in the next.

## The five rooms (one chained escape)

1. **Bank Lobby** — a wall clock stopped at 11:47 and a guest ledger that agrees with
   it. Four digits open the desk-drawer keypad → **Brass Key (A-1)**.
2. **The Archive** — file four dated documents oldest→newest (1962, 1971, 1979, 1987)
   to decode the colour cipher GOLD·RED·GOLD·BLUE → **Sensor Card**.
3. **Sensor Hall** — replay the light pattern on the panel, then turn the beam-mirror
   dial until the laser grid dies → **Crank Handle**.
4. **Combination Room** — three brass dials want three numbers you already carry:
   47 (the stopped minute) · 19 · 87 (the founding year, split) → **Steel Key (A-2)**.
5. **The Main Vault** — both keys must turn in the same moment. Solo twist: pull the
   counterweight lever to hold the brass key, then turn the steel key inside an
   8-second window. Optional alarm-override keypad (the founding year) freezes the
   alarm for 30 s. Grab the money sacks, gold bars and diamonds, then escape.

## Systems that actually work

- **Alarm 0–100%** — rises with time, wrong codes, wrong patterns and tripped lasers;
  at 100% the run fails. Countdown timer per difficulty (Easy 14:00 / Normal 10:00 /
  Hard 7:00 with harsher alarm and +25% loot).
- **Hints, 3 tiers per room** — locked until you are genuinely stuck (~30 s in a room
  or 2 mistakes); each tier costs bonus at the debrief.
- **6-slot inventory** — click any item to examine it; keys and ledgers carry numbers
  you will need later.
- **Field notes** — Documents / Map / Log tabs that fill with real progress.
- **Bounty Board** — five side contracts (Ghost, Collector, Speed Runner, No Help,
  Clean Hands) tracked live and settled as bonuses.
- **Rank** Rookie → Pro → Veteran → Master → Legend from your total haul;
  five achievements; best haul saved in localStorage.
- **5 hidden side valuables**, one per room, for the Collector contract.
- Main menu, pause, how-to-play, settings (graphics quality, sound, difficulty),
  game-over and victory debrief screens. Synthesized WebAudio sound (keypad beeps,
  dial ratchets, laser trips, vault rumble) — zero external files, fully offline.

## Controls

Click glowing brass rings to examine and use objects. Move the mouse for camera
parallax. `H` = hint, `N` = notes, `Esc` = pause/close. Touch works too.

## Run it

```sh
node serve.ts        # http://localhost:8080
node main.ts         # hand-in: copies game/ + screenshots/, writes dossier.json
node scripts/capture-shots.mjs   # regenerate screenshots (?shot= states)
node scripts/qa-test.mjs         # full UI playthrough QA (headless Chromium)
```

Structure: `game/index.html`, `game/css/hud.css`, `game/src/` (`config`, `state`,
`audio`, `textures`, `props`, `rooms`, `panels`, `hud`, `puzzles`, `main` — one job
per file). Three.js is vendored under `game/vendor/`; all textures are procedural
canvas art, so the game runs completely offline.

## Roadmap (honest, not in this build)

Co-op two-key turns with a partner, versus race mode, premium contract packs and a
UE5 remake are design-roadmap items only — this entry is the complete solo escape:
five rooms, every puzzle solvable, no display-only buttons.

MIT licensed. Built for the make.fun Best Escape Room Game bounty.
