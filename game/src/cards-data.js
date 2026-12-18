// Emberfall Duels — card definitions, starter decks and the three Wardens.
// One clear job: pure data. No rules, no drawing.
'use strict';
var EF = window.EF;

// Card fields:
//   id, name, suit, cost, type ('creature' | 'spell'),
//   power/health (creatures), keywords[], text (1-2 readable lines),
//   art (painted-by-code family key used by card-art.js),
//   effect (spells / on-play): {kind, amount, target}
//   mend/blast amounts for keyword creatures.
EF.CARDS = {
  // ---------------------------------------------------------- EMBER
  cinder_imp: {
    id: 'cinder_imp', name: 'Cinder Imp', suit: 'ember', cost: 1,
    type: 'creature', power: 2, health: 1, keywords: ['rush'],
    text: 'Rush. Fast, rude, flammable.',
    art: 'imp'
  },
  ash_hound: {
    id: 'ash_hound', name: 'Ash Hound', suit: 'ember', cost: 2,
    type: 'creature', power: 3, health: 2, keywords: ['pierce'],
    text: 'Pierce. Excess damage hits the hero.',
    art: 'hound'
  },
  ember_knight: {
    id: 'ember_knight', name: 'Ember Knight', suit: 'ember', cost: 3,
    type: 'creature', power: 3, health: 4, keywords: ['shield'],
    text: 'Shield. Blocks the first damage.',
    art: 'knight'
  },
  magma_brute: {
    id: 'magma_brute', name: 'Magma Brute', suit: 'ember', cost: 5,
    type: 'creature', power: 6, health: 5, keywords: ['pierce'],
    text: 'Pierce. The lane ends where he stands.',
    art: 'brute'
  },
  phoenix_scout: {
    id: 'phoenix_scout', name: 'Phoenix Scout', suit: 'ember', cost: 4,
    type: 'creature', power: 4, health: 3, keywords: ['rush', 'surge'],
    text: 'Rush. Surge: draw a card.',
    art: 'phoenix'
  },
  wildfire_bolt: {
    id: 'wildfire_bolt', name: 'Wildfire Bolt', suit: 'ember', cost: 2,
    type: 'spell', keywords: ['blast'],
    text: 'Blast: deal 3 damage to any foe.',
    art: 'bolt',
    effect: { kind: 'damage', amount: 3, target: 'foe' }
  },
  eruption: {
    id: 'eruption', name: 'Eruption', suit: 'ember', cost: 5,
    type: 'spell', keywords: ['blast'],
    text: 'Blast: deal 2 damage to ALL foes.',
    art: 'eruption',
    effect: { kind: 'damageAllFoes', amount: 2, target: 'none' }
  },

  // ----------------------------------------------------------- TIDE
  ripple_sprite: {
    id: 'ripple_sprite', name: 'Ripple Sprite', suit: 'tide', cost: 1,
    type: 'creature', power: 1, health: 3, keywords: ['surge'],
    text: 'Surge: draw a card when played.',
    art: 'sprite'
  },
  tide_guard: {
    id: 'tide_guard', name: 'Tide Guard', suit: 'tide', cost: 3,
    type: 'creature', power: 2, health: 6, keywords: ['shield'],
    text: 'Shield. A wall that hums like rain.',
    art: 'guard'
  },
  storm_eel: {
    id: 'storm_eel', name: 'Storm Eel', suit: 'tide', cost: 3,
    type: 'creature', power: 4, health: 3, keywords: ['rush'],
    text: 'Rush. It arrives with the thunder.',
    art: 'eel'
  },
  deep_leviathan: {
    id: 'deep_leviathan', name: 'Deep Leviathan', suit: 'tide', cost: 7,
    type: 'creature', power: 7, health: 8, keywords: ['shield'],
    text: 'Shield. The deep sends its regards.',
    art: 'leviathan'
  },
  mist_healer: {
    id: 'mist_healer', name: 'Mist Healer', suit: 'tide', cost: 2,
    type: 'creature', power: 2, health: 3, keywords: ['mend'],
    text: 'Mend: heal your hero for 3.',
    art: 'healer', mend: 3
  },
  undertow: {
    id: 'undertow', name: 'Undertow', suit: 'tide', cost: 2,
    type: 'spell', keywords: ['root'],
    text: 'Root a foe: it cannot attack next turn. Draw 1.',
    art: 'wave',
    effect: { kind: 'rootDraw', amount: 1, target: 'foeCreature' }
  },
  tidal_surge: {
    id: 'tidal_surge', name: 'Tidal Surge', suit: 'tide', cost: 3,
    type: 'spell', keywords: ['surge'],
    text: 'Draw 2 cards. The tide provides.',
    art: 'wave',
    effect: { kind: 'draw', amount: 2, target: 'none' }
  },

  // ---------------------------------------------------------- THORN
  briar_pup: {
    id: 'briar_pup', name: 'Briar Pup', suit: 'thorn', cost: 1,
    type: 'creature', power: 2, health: 2, keywords: [],
    text: 'Small. Sharp. Extremely loyal.',
    art: 'pup'
  },
  thorn_archer: {
    id: 'thorn_archer', name: 'Thorn Archer', suit: 'thorn', cost: 3,
    type: 'creature', power: 3, health: 3, keywords: ['blast'],
    text: 'Blast: deal 2 damage when played.',
    art: 'archer', blast: 2
  },
  rootbound_giant: {
    id: 'rootbound_giant', name: 'Rootbound Giant', suit: 'thorn', cost: 6,
    type: 'creature', power: 5, health: 9, keywords: ['root'],
    text: 'Root: the foe in this lane is stuck.',
    art: 'giant'
  },
  venom_bloom: {
    id: 'venom_bloom', name: 'Venom Bloom', suit: 'thorn', cost: 2,
    type: 'creature', power: 2, health: 4, keywords: ['root'],
    text: 'Root: the foe in this lane is stuck.',
    art: 'bloom'
  },
  grove_warden: {
    id: 'grove_warden', name: 'Grove Warden', suit: 'thorn', cost: 4,
    type: 'creature', power: 4, health: 6, keywords: ['mend', 'shield'],
    text: 'Shield. Mend: heal your hero for 2.',
    art: 'grove', mend: 2
  },
  strangling_vines: {
    id: 'strangling_vines', name: 'Strangling Vines', suit: 'thorn', cost: 3,
    type: 'spell', keywords: ['root'],
    text: 'Root a foe and deal 3 damage to it.',
    art: 'vines',
    effect: { kind: 'rootDamage', amount: 3, target: 'foeCreature' }
  },
  overgrowth: {
    id: 'overgrowth', name: 'Overgrowth', suit: 'thorn', cost: 4,
    type: 'spell', keywords: ['mend'],
    text: 'Mend: heal 5. Your creatures gain +1 Health.',
    art: 'vines',
    effect: { kind: 'mendBuff', amount: 5, target: 'none' }
  },

  // ----------------------------------------------------------- STAR
  star_moth: {
    id: 'star_moth', name: 'Star Moth', suit: 'star', cost: 1,
    type: 'creature', power: 1, health: 2, keywords: ['surge'],
    text: 'Surge: draw a card when played.',
    art: 'moth'
  },
  comet_rider: {
    id: 'comet_rider', name: 'Comet Rider', suit: 'star', cost: 4,
    type: 'creature', power: 5, health: 3, keywords: ['rush', 'pierce'],
    text: 'Rush. Pierce. Blink and bleed.',
    art: 'rider'
  },
  oracle_of_dawn: {
    id: 'oracle_of_dawn', name: 'Oracle of Dawn', suit: 'star', cost: 3,
    type: 'creature', power: 2, health: 4, keywords: ['echo'],
    text: 'Echo: repeat your last spell, weaker.',
    art: 'oracle'
  },
  astral_dragon: {
    id: 'astral_dragon', name: 'Astral Dragon', suit: 'star', cost: 8,
    type: 'creature', power: 8, health: 8, keywords: ['shield', 'pierce'],
    text: 'Shield. Pierce. The sky, weaponised.',
    art: 'dragon'
  },
  luck_fox: {
    id: 'luck_fox', name: 'Luck Fox', suit: 'star', cost: 2,
    type: 'creature', power: 3, health: 2, keywords: ['echo'],
    text: 'Echo: repeat your last spell, weaker.',
    art: 'fox'
  },
  falling_star: {
    id: 'falling_star', name: 'Falling Star', suit: 'star', cost: 4,
    type: 'spell', keywords: ['blast'],
    text: 'Blast: deal 5 damage to any foe.',
    art: 'fallingstar',
    effect: { kind: 'damage', amount: 5, target: 'foe' }
  },
  second_dawn: {
    id: 'second_dawn', name: 'Second Dawn', suit: 'star', cost: 3,
    type: 'spell', keywords: ['mend', 'surge'],
    text: 'Heal your hero for 4. Draw 1 card.',
    art: 'dawn',
    effect: { kind: 'mendDraw', amount: 4, target: 'none' }
  }
};

EF.cardList = function () {
  return Object.keys(EF.CARDS).map(function (k) { return EF.CARDS[k]; });
};

// The player's starter deck: a little of every suit so both combo
// pairs (Ember+Thorn Wildfire, Tide+Star Starfall) are reachable.
EF.STARTER_DECK = [
  'cinder_imp', 'cinder_imp', 'ash_hound', 'ember_knight', 'wildfire_bolt',
  'phoenix_scout', 'magma_brute', 'eruption',
  'ripple_sprite', 'tide_guard', 'storm_eel', 'mist_healer', 'undertow',
  'tidal_surge', 'deep_leviathan',
  'briar_pup', 'briar_pup', 'thorn_archer', 'venom_bloom', 'grove_warden',
  'strangling_vines', 'rootbound_giant',
  'star_moth', 'luck_fox', 'oracle_of_dawn', 'comet_rider', 'falling_star',
  'second_dawn'
];

// Reward pool offered after each won duel (1 of 3, added to the deck).
EF.REWARD_POOL = [
  'astral_dragon', 'deep_leviathan', 'magma_brute', 'comet_rider',
  'phoenix_scout', 'grove_warden', 'falling_star', 'eruption',
  'rootbound_giant', 'oracle_of_dawn', 'overgrowth', 'tidal_surge'
];

// Three Wardens, escalating: different decks, HP and aggression.
// aggression 0..1 — how often the AI prefers hero damage over trades.
EF.WARDENS = [
  {
    id: 'ash',
    name: 'Ash Warden',
    title: 'Keeper of the First Flame',
    suit: 'ember',
    hp: 26,
    aggression: 0.45,
    blurb: 'Burns lanes open.',
    deck: [
      'cinder_imp', 'cinder_imp', 'ash_hound', 'ash_hound', 'ember_knight',
      'ember_knight', 'wildfire_bolt', 'wildfire_bolt', 'phoenix_scout',
      'magma_brute', 'briar_pup', 'thorn_archer', 'venom_bloom',
      'strangling_vines', 'eruption', 'cinder_imp', 'ash_hound',
      'ember_knight', 'wildfire_bolt', 'phoenix_scout', 'briar_pup',
      'thorn_archer', 'magma_brute', 'grove_warden'
    ]
  },
  {
    id: 'tide',
    name: 'Tide Warden',
    title: 'Voice of the Drowned Bell',
    suit: 'tide',
    hp: 30,
    aggression: 0.3,
    blurb: 'Walls, roots, endless draw.',
    deck: [
      'ripple_sprite', 'ripple_sprite', 'tide_guard', 'tide_guard',
      'storm_eel', 'storm_eel', 'mist_healer', 'undertow', 'undertow',
      'tidal_surge', 'deep_leviathan', 'venom_bloom', 'grove_warden',
      'strangling_vines', 'rootbound_giant', 'ripple_sprite', 'tide_guard',
      'storm_eel', 'mist_healer', 'undertow', 'star_moth', 'oracle_of_dawn',
      'second_dawn', 'deep_leviathan'
    ]
  },
  {
    id: 'star',
    name: 'Star Warden',
    title: 'Last Light of Emberfall',
    suit: 'star',
    hp: 34,
    aggression: 0.65,
    blurb: 'Comets and echoes.',
    deck: [
      'star_moth', 'star_moth', 'luck_fox', 'luck_fox', 'oracle_of_dawn',
      'oracle_of_dawn', 'comet_rider', 'comet_rider', 'falling_star',
      'falling_star', 'second_dawn', 'astral_dragon', 'cinder_imp',
      'phoenix_scout', 'wildfire_bolt', 'ember_knight', 'storm_eel',
      'tidal_surge', 'star_moth', 'luck_fox', 'comet_rider', 'falling_star',
      'oracle_of_dawn', 'astral_dragon'
    ]
  }
];

EF.TIPS = [
  'Tip: two cards of one suit in a turn make the next one cheaper.',
  'Tip: Ember + Thorn in one turn triggers Wildfire on all foes.',
  'Tip: Tide + Star in one turn triggers Starfall: draw and heal.',
  'Tip: watch the Warden intent icons — counter before it happens.',
  'Tip: Pierce turns a blocked lane into hero damage anyway.',
  'Tip: Root the biggest foe the turn before it would attack.',
  'Tip: Shield eats the first hit — pop it with a small creature.',
  'Tip: hold a cheap card to finish a Suit Chain discount.'
];
