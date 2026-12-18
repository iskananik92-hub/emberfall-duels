// Emberfall Duels — decks, shuffling, drawing and mana growth.
// One clear job: how cards move between deck, hand and discard.
'use strict';
var EF = window.EF;

EF.shuffle = function (arr, rng) {
  var rand = rng || Math.random;
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(rand() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
};

// A hero: life, mana, deck, hand, discard, fatigue counter.
EF.makeHero = function (name, hp, deckIds, rng) {
  return {
    name: name,
    hp: hp,
    maxHp: hp,
    mana: 0,
    maxMana: 0,
    deck: EF.shuffle(deckIds, rng),
    hand: [],
    discard: [],
    fatigue: 0,
    lastSpell: null
  };
};

// A creature on the board, built from a card definition.
EF.makeCreature = function (card, owner) {
  return {
    card: card,
    owner: owner,
    power: card.power,
    hp: card.health,
    maxHp: card.health,
    shield: card.keywords.indexOf('shield') >= 0,
    rooted: 0,               // turns of root remaining
    sick: card.keywords.indexOf('rush') < 0,
    attacked: false,
    bornTurn: 0,
    anim: 0,                 // summon snap animation 0..1
    lunge: 0,                // attack lunge animation 0..1
    flash: 0                 // damage flash 0..1
  };
};

EF.otherSide = function (side) {
  return side === 'player' ? 'enemy' : 'player';
};

EF.heroOf = function (G, side) {
  return side === 'player' ? G.player : G.enemy;
};

// Draw n cards. Empty deck = escalating fatigue damage, so games end.
EF.drawCards = function (G, side, n, quiet) {
  var hero = EF.heroOf(G, side);
  var drawn = [];
  for (var i = 0; i < n; i++) {
    if (hero.deck.length === 0) {
      hero.fatigue += 1;
      hero.hp -= hero.fatigue;
      if (!quiet) EF.logEvent(G, hero.name + ' takes ' + hero.fatigue + ' fatigue!');
      EF.heroPop(G, side, '-' + hero.fatigue, EF.PALETTE.hurt);
      continue;
    }
    var id = hero.deck.pop();
    if (hero.hand.length >= EF.RULES.maxHand) {
      hero.discard.push(id);
      if (!quiet) EF.logEvent(G, hero.name + ' burns ' + EF.CARDS[id].name + ' (hand full).');
    } else {
      hero.hand.push(id);
      drawn.push(id);
    }
  }
  return drawn;
};

// Mana grows 1..8, one crystal per own turn, and refills fully.
EF.growMana = function (hero) {
  hero.maxMana = Math.min(EF.RULES.manaCap, hero.maxMana + 1);
  hero.mana = hero.maxMana;
};

// Opening hands: player 5, Warden 5, no mulligan — combos reward keeping.
EF.dealOpeningHands = function (G) {
  EF.drawCards(G, 'player', EF.RULES.startHand, true);
  EF.drawCards(G, 'enemy', EF.RULES.startHand, true);
};

// Ready a side's creatures at the start of its turn: summoning
// sickness lifts, attack flags reset, roots tick down.
EF.readyCreatures = function (G, side) {
  for (var i = 0; i < EF.RULES.lanes; i++) {
    var c = G.lanes[i][side];
    if (!c) continue;
    c.sick = false;
    c.attacked = false;
    if (c.rooted > 0) c.rooted -= 1;
  }
};

EF.creatureCanAttack = function (c) {
  return !!c && !c.sick && !c.attacked && c.rooted <= 0 && c.power > 0;
};

// Count creatures a side has on the board.
EF.boardCount = function (G, side) {
  var n = 0;
  for (var i = 0; i < EF.RULES.lanes; i++) if (G.lanes[i][side]) n++;
  return n;
};

// Total power a side could swing with right now (lethal checks, AI).
EF.readyPower = function (G, side) {
  var total = 0;
  for (var i = 0; i < EF.RULES.lanes; i++) {
    var c = G.lanes[i][side];
    if (EF.creatureCanAttack(c)) total += c.power;
  }
  return total;
};

// The weakest / strongest creature of a side, for AI and Blast aim.
EF.pickCreature = function (G, side, strongest) {
  var best = -1;
  var bestScore = strongest ? -Infinity : Infinity;
  for (var i = 0; i < EF.RULES.lanes; i++) {
    var c = G.lanes[i][side];
    if (!c) continue;
    var score = c.power * 2 + c.hp + (c.shield ? 3 : 0);
    if (strongest ? score > bestScore : score < bestScore) {
      bestScore = score;
      best = i;
    }
  }
  return best;
};
