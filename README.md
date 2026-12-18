# emberfall-duels

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/iskananik92-hub/emberfall-duels/rank.svg)](https://make.fun/c/best-card-game-20261218-0000/leaderboard)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/iskananik92-hub/emberfall-duels/reward.svg)](https://make.fun/c/best-card-game-20261218-0000/leaderboard)

**Emberfall Duels** — an original lane card battler on an ember-lit stone
table. Four suits told apart by colour *and* shape (Ember flame, Tide drop,
Thorn leaf, Star), 28 hand-painted-by-code cards, three lanes, suit-chain
combos, a Warden AI whose intent you can read and counter, and a
three-Warden campaign with reward-card deck building between duels.

## How to play

- You and the Warden each have a hero (big HP total), mana crystals that
  grow 1→8 and refill each turn, a deck and a hand.
- Click a hand card, then a glowing lane to summon. Creatures are
  summoning-sick for a turn unless they have **Rush**.
- Click a ready (gold-rimmed) creature, then its lane foe — or the Warden
  if the lane is open — to attack. Defenders hit back.
- **Suit Chain:** two cards of one suit in a turn make the next card of
  that suit cost 1 less. **Ember + Thorn = Wildfire** (1 damage to all
  foes). **Tide + Star = Starfall** (draw 1, heal 2).
- Keywords: **Shield** blocks the first damage, **Pierce** spills excess
  into the hero, **Surge** draws, **Mend** heals, **Blast** damages on
  play, **Root** stops a foe attacking, **Echo** repeats your last spell
  weaker.
- Read the **Warden Intent** panel: sword = attacks your hero, shield =
  trades or summons a guard, spark = a spell is ready. Counter it.
- Beat the Ash, Tide and Star Wardens in order; after each duel choose
  1 of 3 reward cards to add to your deck. Lose and you can rematch.
- Keys: `1-7` select card · `Q/W/E` lane · `Space` end turn / cast ·
  `H` help · `P` pause · `M` mute · `R` restart duel · `Esc` deselect.

## Run it

No build, no dependencies, works offline. Either open `game/index.html`
directly in desktop Chrome, or serve it:

```sh
node serve.ts
# then open http://localhost:8080/
```

Screenshot frames are deterministic: append `?shot=play`, `?shot=title`,
`?shot=win` or `?shot=loss` to the page URL (see `shots.json`).

## Layout

- `game/index.html` — canvas shell, loads the modules below.
- `game/src/config.js` — layout, palette, suits.
- `game/src/cards-data.js` — 28 card definitions, decks, the 3 Wardens.
- `game/src/deck-and-draw.js` — shuffle, draw, mana growth.
- `game/src/combat-rules.js` — playing, attacking, combos, keywords.
- `game/src/warden-ai.js` — opponent decisions and readable intent.
- `game/src/card-art.js` — every card face, back and portrait, painted in code.
- `game/src/render-table.js` — stone table, lanes, heroes, HUD, battle log.
- `game/src/render-screens.js` — title, help, reward, win, loss, pause.
- `game/src/effects.js` — particles, damage pops, banners, ambient embers.
- `game/src/input.js` — mouse and keyboard.
- `game/src/audio.js` — WebAudio synth effects and ambient pad.
- `game/src/main.js` — state machine, turn flow, shot mode, main loop.
- `main.ts` — copies `game/` + `screenshots/` to the output dir and writes
  `dossier.json` via the kit in `vendor/makefun-game.ts`.
