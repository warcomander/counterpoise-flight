# COUNTERPOISE — every crate you drop moves her balance

[![make.fun competition](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/warcomander/counterpoise-flight/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/warcomander/counterpoise-flight/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)

You fly the valley freighter over Kestrel Ford: 16 strips × 5 load
plans × 3 winds = 240 approaches, 48 named contracts, 9 refits,
720 medals. The manifest is loaded nose-first, so every crate you
drop walks her centre of gravity aft — she pitches up, the stall
speed climbs, and the brass ballast sled on its belly rail is how
you buy the balance back. Thread the balance gates, answer the
priced call when the CG runs for the aft limit (sled full forward,
drop the tail crate early, or fly her aft on trim), then land her
inside the envelope and take the graded debrief with the full
CG trace of every drop.

## Play

Static files, no build step, no network. Serve the folder and open
the game, or open `game/index.html` in desktop Chrome:

```
node serve.ts --port 18201
# then open http://127.0.0.1:18201/
```

WASD / arrows fly, Shift/Ctrl throttle, Space drops the next
crate, Q/E slides the ballast sled, 1/2/3 answers the balance
call, C cockpit, H hangar board, mouse trims, Enter lands,
R restarts.

## Layout

- `game/src/cg-ledger.js` — 16 strips, 5 load plans, 3 winds,
  48 contracts, 9 refits, CG envelope maths, priced call, grade.
- `game/src/balance-flight-model.js` — pitch moment from CG,
  sled, trim, stall penalty, drop forecast.
- `game/src/valley-world.js` — river valley terrain, village,
  forest, marked runway with PAPI, hangar, gate rings.
- `game/src/cargoplane-airframe.js` — freighter with visible
  manifest crates and the sliding brass sled.
- `game/src/hud-balance-dashboard.js` — eight gauges, CG envelope
  plot, checklist, YOUR CALL, minimap, hangar ledger, debrief.
- `game/src/main.js` — sortie director.
- `main.ts` — hand-in program: copies `game/` and `screenshots/`
  to the output directory and writes `dossier.json`.
- `tests/logic.test.mjs` — ledger and balance-model checks.

MIT licensed. Three.js is vendored under `game/vendor/`.
