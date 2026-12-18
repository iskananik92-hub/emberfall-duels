// Emberfall Duels — layout, palette and suit definitions.
// One clear job: every constant the rest of the game reads lives here.
'use strict';
var EF = window.EF || (window.EF = {});

EF.W = 1280;
EF.H = 720;

EF.PALETTE = {
  ink: '#1d1420',
  inkSoft: '#3a2b3f',
  cream: '#fff6e3',
  creamDim: '#f3e4c2',
  parchment: '#e8d3a8',
  slate: '#23202e',
  slateDeep: '#14121d',
  stone: '#353044',
  stoneLight: '#4a4260',
  gold: '#f2b63c',
  goldBright: '#ffd76a',
  emberGlow: '#ff7a2f',
  red: '#e23b2e',
  green: '#57c46a',
  blue: '#3f9be0',
  purple: '#9a6ae0',
  white: '#ffffff',
  shadow: 'rgba(8,5,14,0.55)',
  panel: 'rgba(24,20,36,0.88)',
  panelEdge: 'rgba(242,182,60,0.45)',
  laneGlow: 'rgba(255,215,106,0.85)',
  hurt: '#ff5347',
  heal: '#6fe08a'
};

// Four original suits, told apart by colour AND shape:
// EMBER red flame-triangle, TIDE blue wave-drop, THORN green leaf,
// STAR gold four-point star.
EF.SUITS = {
  ember: {
    id: 'ember',
    name: 'Ember',
    shape: 'flame',
    color: '#e23b2e',
    dark: '#8f1d14',
    light: '#ff9a5c',
    frame: '#b02a1e',
    motto: 'Burn first, ask later',
    comboWith: 'thorn',
    comboName: 'Wildfire'
  },
  tide: {
    id: 'tide',
    name: 'Tide',
    shape: 'drop',
    color: '#2277c8',
    dark: '#124a82',
    light: '#7fd0ff',
    frame: '#1a5f9e',
    motto: 'The river always returns',
    comboWith: 'star',
    comboName: 'Starfall'
  },
  thorn: {
    id: 'thorn',
    name: 'Thorn',
    shape: 'leaf',
    color: '#2e9e4f',
    dark: '#176332',
    light: '#9be15d',
    frame: '#22753c',
    motto: 'Roots remember every step',
    comboWith: 'ember',
    comboName: 'Wildfire'
  },
  star: {
    id: 'star',
    name: 'Star',
    shape: 'star',
    color: '#d99a16',
    dark: '#8a5d08',
    light: '#ffe08a',
    frame: '#b57e10',
    motto: 'Luck favours the prepared',
    comboWith: 'tide',
    comboName: 'Starfall'
  }
};
EF.SUIT_ORDER = ['ember', 'tide', 'thorn', 'star'];

EF.LAYOUT = {
  // Left hero column.
  leftPanel: { x: 10, y: 10, w: 196, h: 700 },
  enemyPortrait: { x: 22, y: 44, w: 172, h: 118 },
  playerPortrait: { x: 22, y: 468, w: 172, h: 118 },
  comboPanel: { x: 22, y: 300, w: 172, h: 150 },
  // Right log / controls column.
  rightPanel: { x: 1074, y: 10, w: 196, h: 700 },
  logPanel: { x: 1086, y: 118, w: 172, h: 196 },
  endTurnButton: { x: 1086, y: 560, w: 172, h: 64 },
  // Central table.
  table: { x: 214, y: 10, w: 852, h: 700 },
  laneXs: [252, 522, 792],
  laneW: 238,
  enemyRowY: 104,
  playerRowY: 306,
  creatureW: 128,
  creatureH: 176,
  runeY: 293,
  // Opponent hand backs across the top.
  enemyHandY: 14,
  enemyBackW: 56,
  enemyBackH: 80,
  // Player hand fanned along the bottom.
  handY: 536,
  handCardW: 128,
  handCardH: 176,
  handCenterX: 640,
  // Banner strip between board and hand.
  bannerY: 518
};

EF.RULES = {
  startHp: 30,
  startHand: 5,
  maxHand: 7,
  manaCap: 8,
  lanes: 3,
  chainDiscount: 1,
  wildfireDamage: 1,
  starfallHeal: 2,
  starfallDraw: 1,
  fatigueStart: 1
};

EF.KEYWORDS = {
  shield: 'Shield: blocks the first damage this takes.',
  pierce: 'Pierce: excess damage hits the hero.',
  surge: 'Surge: draw a card when played.',
  rush: 'Rush: can attack the turn it is played.',
  mend: 'Mend: heal your hero when played.',
  blast: 'Blast: deal damage when played.',
  root: 'Root: the foe in this lane cannot attack next turn.',
  echo: 'Echo: repeat your last spell, weaker.'
};

EF.FONTS = {
  logo: '900 92px Georgia, "Times New Roman", serif',
  title: '800 44px Georgia, serif',
  heading: '800 24px Georgia, serif',
  big: '800 30px Verdana, Geneva, sans-serif',
  body: '600 15px Verdana, Geneva, sans-serif',
  small: '600 12px Verdana, Geneva, sans-serif',
  tiny: '600 10px Verdana, Geneva, sans-serif',
  cardName: '800 15px Georgia, serif',
  cardText: '600 11px Verdana, Geneva, sans-serif',
  numeral: '900 26px Verdana, Geneva, sans-serif'
};

// Deterministic pseudo-random from a seed, so shot mode and ambient
// embers never depend on Math.random timing.
EF.seeded = function (seed) {
  var s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

EF.clamp = function (v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
};

EF.lerp = function (a, b, t) {
  return a + (b - a) * t;
};

EF.easeOut = function (t) {
  return 1 - Math.pow(1 - t, 3);
};

EF.easeInOut = function (t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
};
