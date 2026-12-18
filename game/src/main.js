// Emberfall Duels — state machine, turn flow, shot mode and main loop.
// One clear job: own the game state and drive everything else.
'use strict';
var EF = window.EF;

EF.newGame = function () {
  var G = {
    screen: 'title',          // title | play | win | loss
    shot: null,
    wardenIdx: 0,
    campaignDeck: EF.STARTER_DECK.slice(),
    campaignWon: false,
    bestWarden: 0,
    player: null,
    enemy: null,
    lanes: [{ player: null, enemy: null },
            { player: null, enemy: null },
            { player: null, enemy: null }],
    turn: 1,
    turnSide: 'player',
    busy: false,
    paused: false,
    helpOpen: false,
    selectedHand: null,
    selectedCreature: null,
    hoverHand: null,
    mouse: { x: -100, y: -100 },
    hits: [],
    log: [],
    intent: [],
    playedSuits: { player: [], enemy: [] },
    comboUsed: {
      player: { wildfire: false, starfall: false },
      enemy: { wildfire: false, starfall: false }
    },
    stats: {
      player: { played: 0, attacks: 0 },
      enemy: { played: 0, attacks: 0 }
    },
    rewardChoices: [],
    lossTip: EF.TIPS[0]
  };
  EF.initFx(G);
  try {
    G.bestWarden = Number(window.localStorage.getItem('emberfall-best') || 0) || 0;
  } catch (e) { G.bestWarden = 0; }
  return G;
};

EF.saveBest = function (G) {
  try {
    window.localStorage.setItem('emberfall-best', String(G.bestWarden));
  } catch (e) { /* private mode: campaign best simply is not kept */ }
};

EF.toTitle = function (G) {
  G.screen = 'title';
  G.paused = false;
  G.helpOpen = false;
  G.busy = false;
  EF.sound('slide');
};

EF.startCampaign = function (G, wardenIdx) {
  G.wardenIdx = wardenIdx || 0;
  G.campaignDeck = EF.STARTER_DECK.slice();
  G.campaignWon = false;
  EF.startDuel(G);
  EF.sound('turn');
};

EF.startDuel = function (G) {
  var warden = EF.WARDENS[G.wardenIdx];
  G.player = EF.makeHero('You', EF.RULES.startHp, G.campaignDeck);
  G.enemy = EF.makeHero(warden.name, warden.hp, warden.deck);
  G.lanes = [{ player: null, enemy: null },
             { player: null, enemy: null },
             { player: null, enemy: null }];
  G.turn = 1;
  G.turnSide = 'player';
  G.busy = false;
  G.paused = false;
  G.helpOpen = false;
  G.selectedHand = null;
  G.selectedCreature = null;
  G.log = [];
  G.playedSuits = { player: [], enemy: [] };
  G.comboUsed = {
    player: { wildfire: false, starfall: false },
    enemy: { wildfire: false, starfall: false }
  };
  G.stats = {
    player: { played: 0, attacks: 0 },
    enemy: { played: 0, attacks: 0 }
  };
  G.rewardChoices = [];
  EF.initFx(G);
  EF.dealOpeningHands(G);
  EF.growMana(G.player); // turn 1: 1 mana
  G.screen = 'play';
  EF.logEvent(G, warden.name + ' — ' + warden.title + '.');
  EF.logEvent(G, warden.blurb);
  EF.logEvent(G, 'Your move. Chain suits, read the intent, strike.');
  G.intent = EF.computeIntent(G);
  EF.showBanner(G, 'DUEL ' + (G.wardenIdx + 1) + ': ' +
    warden.name.toUpperCase(), EF.SUITS[warden.suit].light);
};

// ---------------------------------------------------------- turn flow
EF.endPlayerTurn = function (G) {
  if (G.screen !== 'play' || G.turnSide !== 'player' || G.busy || G.paused) return;
  G.selectedHand = null;
  G.selectedCreature = null;
  G.turnSide = 'enemy';
  G.busy = true;
  EF.sound('slide');
  EF.showBanner(G, G.enemy.name.toUpperCase() + "'S TURN",
    EF.SUITS[EF.WARDENS[G.wardenIdx].suit].light);
  // Warden turn begins: mana grows, creatures ready, draw a card.
  G.playedSuits.enemy = [];
  G.comboUsed.enemy = { wildfire: false, starfall: false };
  EF.growMana(G.enemy);
  EF.readyCreatures(G, 'enemy');
  EF.drawCards(G, 'enemy', 1);
  EF.checkDuelEnd(G);
  if (G.screen !== 'play') { G.busy = false; return; }
  window.setTimeout(function () { EF.runAiTurn(G); }, G.shot ? 0 : 850);
};

EF.runAiTurn = function (G) {
  if (G.screen !== 'play' || G.turnSide !== 'enemy') { G.busy = false; return; }
  if (G.paused) {
    window.setTimeout(function () { EF.runAiTurn(G); }, 300);
    return;
  }
  var more = EF.aiStep(G);
  G.intent = EF.computeIntent(G);
  if (G.screen !== 'play') { G.busy = false; return; }
  if (more) {
    window.setTimeout(function () { EF.runAiTurn(G); }, 780);
  } else {
    EF.beginPlayerTurn(G);
  }
};

EF.beginPlayerTurn = function (G) {
  G.turn += 1;
  G.turnSide = 'player';
  G.busy = false;
  G.playedSuits.player = [];
  G.comboUsed.player = { wildfire: false, starfall: false };
  EF.growMana(G.player);
  EF.readyCreatures(G, 'player');
  EF.drawCards(G, 'player', 1);
  EF.sound('turn');
  EF.showBanner(G, 'YOUR TURN · ' + G.player.mana + ' MANA', '#ffd76a');
  EF.logEvent(G, '— Turn ' + G.turn + ': you draw. ' +
    G.player.mana + ' mana. —');
  G.intent = EF.computeIntent(G);
  EF.checkDuelEnd(G);
};

// ------------------------------------------------------------ ending
EF.endDuel = function (G, won) {
  G.busy = false;
  G.selectedHand = null;
  G.selectedCreature = null;
  if (won) {
    G.screen = 'win';
    G.campaignWon = G.wardenIdx >= EF.WARDENS.length - 1;
    G.bestWarden = Math.max(G.bestWarden,
      G.campaignWon ? 3 : G.wardenIdx + 1);
    EF.saveBest(G);
    var pool = EF.shuffle(EF.REWARD_POOL);
    G.rewardChoices = G.campaignWon ? [] : pool.slice(0, 3);
    EF.confettiEmbers(G);
    EF.sound('win');
    EF.logEvent(G, EF.WARDENS[G.wardenIdx].name + ' is felled!');
  } else {
    G.screen = 'loss';
    G.lossTip = EF.TIPS[Math.floor(Math.random() * EF.TIPS.length)];
    EF.sound('loss');
    EF.logEvent(G, 'Your hero falls to ' + EF.WARDENS[G.wardenIdx].name + '.');
  }
};

EF.pickReward = function (G, index) {
  var id = G.rewardChoices[index];
  if (!id) return;
  G.campaignDeck.push(id);
  EF.sound('combo');
  G.wardenIdx = Math.min(EF.WARDENS.length - 1, G.wardenIdx + 1);
  EF.startDuel(G);
  EF.logEvent(G, EF.CARDS[id].name + ' joins your deck (' +
    G.campaignDeck.length + ' cards).');
};

// ----------------------------------------------------------- shot mode
// Deterministic frozen frames for screenshots: ?shot=play|title|win|loss
// No timers, no randomness, no animation drift — a flattering still.
function shotCreature(G, lane, side, cardId, tweaks) {
  var creature = EF.makeCreature(EF.CARDS[cardId], side);
  creature.anim = 1;
  creature.sick = false;
  if (tweaks) {
    Object.keys(tweaks).forEach(function (k) { creature[k] = tweaks[k]; });
  }
  G.lanes[lane][side] = creature;
  return creature;
}

EF.setupShot = function (G, shot) {
  G.shot = shot;
  var rng = EF.seeded(20261218);
  G.wardenIdx = 1; // Tide Warden for the cover duel
  G.campaignDeck = EF.STARTER_DECK.slice();
  G.player = EF.makeHero('You', 30, G.campaignDeck, rng);
  G.enemy = EF.makeHero(EF.WARDENS[1].name, 30, EF.WARDENS[1].deck, rng);
  G.lanes = [{ player: null, enemy: null },
             { player: null, enemy: null },
             { player: null, enemy: null }];
  G.turn = 6;
  G.turnSide = 'player';
  G.log = [];
  G.playedSuits = { player: [], enemy: [] };
  G.comboUsed = {
    player: { wildfire: false, starfall: false },
    enemy: { wildfire: false, starfall: false }
  };
  G.stats = {
    player: { played: 9, attacks: 5 },
    enemy: { played: 8, attacks: 4 }
  };
  EF.initFx(G);

  if (shot === 'title') {
    G.screen = 'title';
    G.bestWarden = 0;
    return;
  }
  if (shot === 'win') {
    G.wardenIdx = 0;
    G.enemy.name = EF.WARDENS[0].name;
    G.enemy.hp = 0;
    G.player.hp = 17;
    G.turn = 8;
    G.screen = 'win';
    G.campaignWon = false;
    G.bestWarden = 1;
    G.rewardChoices = ['astral_dragon', 'falling_star', 'grove_warden'];
    EF.confettiEmbers(G);
    G.particles.forEach(function (p) { p.y = (p.y + 460) % 720; });
    return;
  }
  if (shot === 'loss') {
    G.player.hp = 0;
    G.enemy.hp = 9;
    G.turn = 9;
    G.screen = 'loss';
    G.lossTip = 'Tip: Ember + Thorn in one turn triggers Wildfire on all foes.';
    return;
  }

  // shot=play — the cover: mid-duel vs the Tide Warden, everything on.
  G.screen = 'play';
  G.player.hp = 24;
  G.player.mana = 5;
  G.player.maxMana = 7;
  G.enemy.hp = 18;
  G.enemy.mana = 4;
  G.enemy.maxMana = 6;
  G.player.hand = ['ember_knight', 'wildfire_bolt', 'thorn_archer',
    'comet_rider', 'second_dawn'];
  G.enemy.hand = ['tide_guard', 'undertow', 'storm_eel', 'mist_healer'];
  G.player.deck = G.player.deck.slice(0, 14);
  G.enemy.deck = G.enemy.deck.slice(0, 12);
  G.player.discard = ['cinder_imp', 'briar_pup', 'star_moth'];
  G.enemy.discard = ['ripple_sprite', 'venom_bloom'];

  shotCreature(G, 0, 'enemy', 'tide_guard', { hp: 4, shield: true });
  shotCreature(G, 1, 'enemy', 'storm_eel', { hp: 2 });
  shotCreature(G, 2, 'enemy', 'rootbound_giant', { hp: 7 });
  shotCreature(G, 0, 'player', 'ash_hound', { hp: 2 });
  shotCreature(G, 1, 'player', 'grove_warden', { hp: 5, shield: true });
  shotCreature(G, 2, 'player', 'phoenix_scout', { hp: 3, rooted: 1 });

  G.selectedHand = 0; // Ember Knight lifted, lanes glowing
  G.forceLaneGlow = true;
  G.playedSuits.player = ['ember', 'ember'];
  G.intent = [
    { kind: 'sword', label: 'Attacks hero for 4' },
    { kind: 'spark', label: 'Spell ready' },
    { kind: 'shield', label: 'Summons a guard' }
  ];
  G.log = [
    'Tide Warden plays Storm Eel (3).',
    'You play Phoenix Scout (4). Surge: draw.',
    'Grove Warden heals you for 2.',
    'Ash Hound bites Tide Guard. Shield blocks!',
    'You start an Ember Chain!',
    'Rootbound Giant roots Phoenix Scout.'
  ];
  EF.showBanner(G, 'EMBER CHAIN x2 — next Ember -1', '#ff9a5c');
  G.banner.life = 0.55;
  var popAt = EF.creatureCenter(1, 'enemy');
  EF.popText(G, popAt.x + 52, popAt.y - 44, '-7', EF.PALETTE.hurt, 40);
  G.pops[0].life = 0.1;
  EF.burst(G, popAt.x + 40, popAt.y - 30, '#ff9a5c', 18);
  G.particles.forEach(function (p) { p.life = p.maxLife * 0.35; });
};

// --------------------------------------------------------------- loop
EF.boot = function () {
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var G = EF.newGame();
  window.EF_GAME = G;

  var params = new URLSearchParams(window.location.search);
  var shot = params.get('shot');
  if (shot) EF.setupShot(G, shot);

  EF.attachInput(canvas, G);

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    var timeMs = G.shot ? 1400 : now;
    if (!G.shot && !G.paused) EF.updateFx(G, dt);
    G.hits = [];
    ctx.save();
    if (G.shake > 0 && !G.shot) {
      ctx.translate((Math.random() - 0.5) * G.shake,
        (Math.random() - 0.5) * G.shake);
    }
    if (G.screen === 'title') EF.drawTitle(ctx, G, timeMs);
    else if (G.screen === 'win') EF.drawWin(ctx, G, timeMs);
    else if (G.screen === 'loss') EF.drawLoss(ctx, G, timeMs);
    else EF.drawDuel(ctx, G, timeMs);
    if (G.paused && G.screen === 'play') EF.drawPause(ctx, G);
    if (G.helpOpen) EF.drawHelp(ctx, G);
    ctx.restore();
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
};

document.addEventListener('DOMContentLoaded', EF.boot);
