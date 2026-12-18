// Emberfall Duels — the Warden AI and its readable intent.
// One clear job: decide what the opponent does, and telegraph it.
'use strict';
var EF = window.EF;

// ------------------------------------------------------------- intent
// Intent icons above the Warden, refreshed whenever the state changes,
// so the player can counter: sword = will attack your hero,
// shield = will defend / trade, spark = a spell is coming.
EF.computeIntent = function (G) {
  var warden = EF.WARDENS[G.wardenIdx];
  var intent = [];
  var ready = EF.readyPower(G, 'enemy');
  var openLanePower = 0;
  for (var i = 0; i < EF.RULES.lanes; i++) {
    var c = G.lanes[i].enemy;
    if (EF.creatureCanAttack(c) && !G.lanes[i].player) openLanePower += c.power;
  }
  if (openLanePower > 0 || (ready > 0 && warden.aggression > 0.55)) {
    intent.push({
      kind: 'sword',
      label: 'Attacks hero' + (openLanePower ? ' for ' + openLanePower : '')
    });
  } else if (ready > 0) {
    intent.push({ kind: 'shield', label: 'Trades in lanes' });
  }

  var hasSpell = false;
  var hasCreature = false;
  var nextMana = Math.min(EF.RULES.manaCap, G.enemy.maxMana + 1);
  for (var j = 0; j < G.enemy.hand.length; j++) {
    var card = EF.CARDS[G.enemy.hand[j]];
    if (card.cost <= nextMana) {
      if (card.type === 'spell') hasSpell = true;
      else hasCreature = true;
    }
  }
  if (hasSpell) intent.push({ kind: 'spark', label: 'Spell ready' });
  if (hasCreature && EF.boardCount(G, 'enemy') < 3) {
    intent.push({ kind: 'shield', label: 'Summons a guard' });
  }
  if (intent.length === 0) {
    intent.push({ kind: 'shield', label: 'Gathering strength' });
  }
  return intent.slice(0, 3);
};

// --------------------------------------------------------- card choice
// Score a card the Warden could play: removal and big bodies first,
// draw when hand is thin, healing only when hurt.
EF.aiCardScore = function (G, card) {
  var score = card.cost * 2;
  if (card.type === 'creature') {
    score += card.power * 1.6 + card.health;
    if (card.keywords.indexOf('shield') >= 0) score += 2;
    if (card.keywords.indexOf('rush') >= 0) score += 2;
    if (card.keywords.indexOf('surge') >= 0) score += 2;
    if (card.keywords.indexOf('mend') >= 0) {
      score += G.enemy.hp < G.enemy.maxHp - 4 ? 3 : 0;
    }
  } else if (card.effect) {
    var kind = card.effect.kind;
    if (kind === 'damage' || kind === 'damageAllFoes' || kind === 'rootDamage') {
      score += EF.boardCount(G, 'player') > 0 ? 6 : 2;
      // Lethal burn to the hero outranks everything.
      if (kind === 'damage' && card.effect.amount >= G.player.hp) score += 100;
    }
    if (kind === 'draw' || kind === 'rootDraw') {
      score += G.enemy.hand.length <= 3 ? 5 : 2;
    }
    if (kind === 'mendBuff' || kind === 'mendDraw') {
      score += G.enemy.hp < G.enemy.maxHp - 6 ? 5 : -2;
    }
  }
  return score;
};

// Best lane for a new Warden creature: block the scariest open lane,
// else an empty lane opposite nothing, else any free lane.
EF.aiBestLane = function (G) {
  var best = -1;
  var bestThreat = -1;
  for (var i = 0; i < EF.RULES.lanes; i++) {
    if (G.lanes[i].enemy) continue;
    var foe = G.lanes[i].player;
    var threat = foe ? foe.power * 2 + (foe.card.keywords.indexOf('pierce') >= 0 ? 3 : 0) : 1;
    if (threat > bestThreat) { bestThreat = threat; best = i; }
  }
  return best;
};

// Target for a Warden spell: kill the biggest threat, else the hero
// when it is lethal or the board is empty.
EF.aiSpellTarget = function (G, card) {
  if (!card.effect) return null;
  if (card.effect.target === 'none') return null;
  if (card.effect.kind === 'damage' && card.effect.amount >= G.player.hp) {
    return { kind: 'hero' };
  }
  var lane = EF.pickCreature(G, 'player', true);
  if (lane >= 0) return { kind: 'creature', lane: lane };
  return card.effect.target === 'foe' ? { kind: 'hero' } : null;
};

// ------------------------------------------------------------ one step
// Perform ONE Warden action. Returns true while more actions remain,
// so main.js can pace the turn with timers and the player can watch.
EF.aiStep = function (G) {
  if (G.screen !== 'play') return false;
  var warden = EF.WARDENS[G.wardenIdx];

  // 1) Lethal first: if ready power through open lanes kills, swing.
  var openPower = 0;
  var i, c;
  for (i = 0; i < EF.RULES.lanes; i++) {
    c = G.lanes[i].enemy;
    if (EF.creatureCanAttack(c) && !G.lanes[i].player) openPower += c.power;
  }
  if (openPower >= G.player.hp) {
    for (i = 0; i < EF.RULES.lanes; i++) {
      c = G.lanes[i].enemy;
      if (EF.creatureCanAttack(c) && !G.lanes[i].player) {
        EF.attack(G, 'enemy', i);
        return G.screen === 'play';
      }
    }
  }

  // 2) Play the best affordable card, if any.
  var bestIdx = -1;
  var bestScore = 0;
  for (i = 0; i < G.enemy.hand.length; i++) {
    var card = EF.CARDS[G.enemy.hand[i]];
    if (!EF.cardPlayable(G, 'enemy', card)) continue;
    var s = EF.aiCardScore(G, card);
    if (s > bestScore) { bestScore = s; bestIdx = i; }
  }
  if (bestIdx >= 0) {
    var chosen = EF.CARDS[G.enemy.hand[bestIdx]];
    var lane = chosen.type === 'creature' ? EF.aiBestLane(G) : null;
    var target = chosen.type === 'spell' ? EF.aiSpellTarget(G, chosen) : null;
    if (EF.playCard(G, 'enemy', bestIdx, lane, target)) {
      G.intent = EF.computeIntent(G);
      return G.screen === 'play';
    }
  }

  // 3) Attack with each ready creature, sensibly:
  //    open lane -> hero; favourable trade -> trade; hopeless trade
  //    -> hold as a blocker unless this Warden is aggressive.
  for (i = 0; i < EF.RULES.lanes; i++) {
    c = G.lanes[i].enemy;
    if (!EF.creatureCanAttack(c)) continue;
    var defender = G.lanes[i].player;
    if (!defender) {
      EF.attack(G, 'enemy', i);
      return G.screen === 'play';
    }
    var killsDefender = c.power >= defender.hp && !defender.shield;
    var survives = defender.power < c.hp || c.shield;
    var favourable = killsDefender && (survives || defender.power >= 3);
    var desperate = G.enemy.hp <= 8 && defender.power >= 4;
    if (favourable || desperate || Math.random() < warden.aggression * 0.35) {
      EF.attack(G, 'enemy', i);
      return G.screen === 'play';
    }
    c.attacked = true; // holds the lane as a blocker
    EF.logEvent(G, c.card.name + ' holds lane ' + (i + 1) + '.');
    return true;
  }

  return false; // nothing left: end the Warden turn
};
