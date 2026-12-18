# Emberfall Duels

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
![rank](https://make.fun/badge/best-card-game-20261218-0000/iskananik92-hub/emberfall-duels/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/iskananik92-hub/emberfall-duels/reward.svg)

A complete, original dueling card game in a single static HTML file — no build
step, no network requests, no external assets. You are the **Ember Knight**;
across the ember-lit table sits **the Ash Warden**, an AI opponent that checks
for lethal, takes favourable trades, respects Taunt, and plays its curve.

## How to play

Open `game/index.html` in desktop Chrome (or serve the folder statically).

- Both heroes start at **30 life** with a 30-card deck. First to 0 loses.
- Mana grows by one crystal each turn (up to 10). Click a glowing card in your
  hand to play it; targeted spells then ask you to click a target.
- Click a glowing minion, then an enemy minion or the Warden, to attack.
  Minions are summoning-sick the turn they arrive; **Taunt** guardians must be
  felled before anything behind them can be touched.
- 20 distinct cards across four elemental suits — 🔥 Ember, 🌊 Tide, 🌿 Thorn,
  ⚡ Storm — with rarity frames, readable cost/attack/health, and effects:
  targeted damage, board-wide Cinder Rain, healing, card draw, +2/+2 buffs,
  mana surge, and a legendary phoenix that scorches the enemy hero.
- Empty deck? Fatigue bites 1, then 2, then 3… every draw.
- Keyboard: `1`–`9` play a card, `Space` ends the turn, `Esc` cancels
  targeting, `R` restarts. Sound is synthesised with WebAudio oscillators.

## Entry layout

- `game/index.html` — the whole game (inline CSS/JS, original art via CSS/emoji).
- `screenshots/` — real browser renders: title, mid-duel table, victory, defeat.
- `main.ts` — copies `game/` and `screenshots/` to `/output` (or
  `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via the vendored library.
- `vendor/makefun-game.ts` — the kit's copy, unchanged.

Run locally: `MAKEFUN_OUTPUT_DIR=/tmp/card-out node main.ts` (Node 22+).

MIT licensed — see `LICENSE`.
