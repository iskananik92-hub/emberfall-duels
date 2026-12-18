// Emberfall Duels — playing cards, attacking, combos and keywords.
// One clear job: the rules of a duel. Rendering and AI call into here.
'use strict';
var EF = window.EF;

// ------------------------------------------------------------ logging
EF.logEvent = function (G, text) {
  G.log.push(text);
  if (G.log.length > 40) G.log.shift();
};

// ------------------------------------------------------- suit chains
// Playing 2+ cards of the same suit in one turn makes the NEXT card
// of that suit cost 1 less. Tracked per side, reset each turn.
EF.chainDiscount = function (G, side, suit) {
  var played = G.playedSuits[side];
  var count = 0;
  for (var i = 0; i < played.length; i++) if (played[i] === suit) count++;
  return count >= 2 ? EF.RULES.chainDiscount : 0;
};

EF.effectiveCost = function (G, side, card) {
  return Math.max(0, card.cost - EF.chainDiscount(G, side, card.suit));
};

EF.canAfford = function (G, side, card) {
  return EF.heroOf(G, side).mana >= EF.effectiveCost(G, side, card);
};

// Is there a legal way to play this card right now?
EF.cardPlayable = function (G, side, card) {
  if (!EF.canAfford(G, side, card)) return false;
  if (card.type === 'creature') {
    for (var i = 0; i < EF.RULES.lanes; i++) {
      if (!G.lanes[i][side]) return true;
    }
    return false;
  }
  var target = card.effect ? card.effect.target : 'none';
  if (target === 'foeCreature') {
    return EF.boardCount(G, EF.otherSide(side)) > 0;
  }
  return true; // 'foe' can always hit the hero; 'none' always works
};

// ------------------------------------------------------------ damage
EF.damageHero = function (G, side, amount, source) {
  if (amount <= 0) return;
  var hero = EF.heroOf(G, side);
  hero.hp -= amount;
  G.heroFlash[side] = 1;
  EF.heroPop(G, side, '-' + amount, EF.PALETTE.hurt);
  EF.burst(G, side === 'player' ? 108 : 108, side === 'player' ? 527 : 103,
    EF.PALETTE.hurt, 14);
  if (source) EF.logEvent(G, source + ' hits ' + hero.name + ' for ' + amount + '.');
};

EF.healHero = function (G, side, amount) {
  if (amount <= 0) return;
  var hero = EF.heroOf(G, side);
  var before = hero.hp;
  hero.hp = Math.min(hero.maxHp, hero.hp + amount);
  var gained = hero.hp - before;
  if (gained > 0) {
    EF.heroPop(G, side, '+' + gained, EF.PALETTE.heal);
    EF.logEvent(G, hero.name + ' heals ' + gained + '.');
  }
};

// Damage a creature. Shield eats the whole first hit. Returns the
// excess (for Pierce) when the creature dies.
EF.damageCreature = function (G, lane, side, amount, source) {
  var c = G.lanes[lane][side];
  if (!c || amount <= 0) return 0;
  var pos = EF.creatureCenter(lane, side);
  if (c.shield) {
    c.shield = false;
    c.flash = 1;
    EF.popText(G, pos.x, pos.y - 60, 'SHIELD!', '#9fd8ff', 22);
    EF.burst(G, pos.x, pos.y, '#9fd8ff', 16);
    EF.sound('shield');
    EF.logEvent(G, c.card.name + "'s Shield blocks " + (source || 'the hit') + '.');
    return 0;
  }
  c.hp -= amount;
  c.flash = 1;
  EF.popText(G, pos.x, pos.y - 60, '-' + amount, EF.PALETTE.hurt, 30);
  EF.burst(G, pos.x, pos.y, EF.SUITS[c.card.suit].light, 12);
  var excess = c.hp < 0 ? -c.hp : 0;
  if (c.hp <= 0) EF.killCreature(G, lane, side);
  return excess;
};

EF.killCreature = function (G, lane, side) {
  var c = G.lanes[lane][side];
  if (!c) return;
  var pos = EF.creatureCenter(lane, side);
  EF.burst(G, pos.x, pos.y, EF.SUITS[c.card.suit].color, 30);
  EF.burst(G, pos.x, pos.y, '#ffd76a', 14);
  EF.popText(G, pos.x, pos.y - 20, 'FALLEN', '#ffffff', 18);
  EF.logEvent(G, c.card.name + ' falls in lane ' + (lane + 1) + '.');
  EF.heroOf(G, side).discard.push(c.card.id);
  G.lanes[lane][side] = null;
  EF.sound('death');
};

// ------------------------------------------------------------- combos
// After each card played: check Suit Chain banner, Wildfire
// (Ember+Thorn) and Starfall (Tide+Star), each once per turn.
EF.afterCardPlayed = function (G, side, card) {
  var played = G.playedSuits[side];
  played.push(card.suit);
  var suitCount = played.filter(function (s) { return s === card.suit; }).length;
  var who = side === 'player' ? 'You' : G.enemy.name;

  if (suitCount === 2) {
    var label = EF.SUITS[card.suit].name.toUpperCase() + ' CHAIN x2 — next ' +
      EF.SUITS[card.suit].name + ' -1';
    EF.showBanner(G, label, EF.SUITS[card.suit].color);
    EF.logEvent(G, who + ' start' + (side === 'player' ? '' : 's') + ' a ' +
      EF.SUITS[card.suit].name + ' Chain!');
    EF.sound('combo');
  }

  var has = function (s) { return played.indexOf(s) >= 0; };
  if (!G.comboUsed[side].wildfire && has('ember') && has('thorn')) {
    G.comboUsed[side].wildfire = true;
    EF.showBanner(G, 'WILDFIRE! +1 to all foes', EF.PALETTE.emberGlow);
    EF.logEvent(G, 'Wildfire scorches every foe for 1.');
    EF.sound('combo');
    var foe = EF.otherSide(side);
    for (var i = 0; i < EF.RULES.lanes; i++) {
      if (G.lanes[i][foe]) EF.damageCreature(G, i, foe, EF.RULES.wildfireDamage, 'Wildfire');
    }
    if (EF.boardCount(G, foe) === 0) EF.damageHero(G, foe, 1, 'Wildfire');
  }
  if (!G.comboUsed[side].starfall && has('tide') && has('star')) {
    G.comboUsed[side].starfall = true;
    EF.showBanner(G, 'STARFALL! Draw 1, heal 2', EF.PALETTE.goldBright);
    EF.logEvent(G, 'Starfall: ' + who.toLowerCase() + ' draw and mend.');
    EF.sound('combo');
    EF.drawCards(G, side, EF.RULES.starfallDraw);
    EF.healHero(G, side, EF.RULES.starfallHeal);
  }
};

// --------------------------------------------------------- spell fx
// Resolve a spell effect. target: {kind:'hero'} | {kind:'creature',lane}
EF.resolveSpell = function (G, side, card, target, weaker) {
  var foe = EF.otherSide(side);
  var fx = card.effect;
  if (!fx) return;
  var amount = weaker ? Math.max(1, fx.amount - 2) : fx.amount;
  switch (fx.kind) {
    case 'damage':
      if (target && target.kind === 'creature' && G.lanes[target.lane][foe]) {
        EF.damageCreature(G, target.lane, foe, amount, card.name);
      } else {
        EF.damageHero(G, foe, amount, card.name);
      }
      EF.sound('blast');
      break;
    case 'damageAllFoes':
      for (var i = 0; i < EF.RULES.lanes; i++) {
        if (G.lanes[i][foe]) EF.damageCreature(G, i, foe, amount, card.name);
      }
      EF.sound('blast');
      break;
    case 'draw':
      EF.drawCards(G, side, weaker ? 1 : amount);
      EF.logEvent(G, EF.heroOf(G, side).name + ' draws ' + (weaker ? 1 : amount) + '.');
      break;
    case 'rootDraw':
      if (target && G.lanes[target.lane][foe]) {
        G.lanes[target.lane][foe].rooted = 2;
        EF.popText(G, EF.creatureCenter(target.lane, foe).x,
          EF.creatureCenter(target.lane, foe).y - 60, 'ROOTED', '#9be15d', 20);
        EF.logEvent(G, G.lanes[target.lane][foe].card.name + ' is rooted.');
      }
      EF.drawCards(G, side, 1);
      break;
    case 'rootDamage':
      if (target && G.lanes[target.lane][foe]) {
        G.lanes[target.lane][foe].rooted = 2;
        EF.logEvent(G, G.lanes[target.lane][foe].card.name + ' is rooted.');
        EF.damageCreature(G, target.lane, foe, amount, card.name);
      }
      break;
    case 'mendBuff':
      EF.healHero(G, side, amount);
      for (var j = 0; j < EF.RULES.lanes; j++) {
        var c = G.lanes[j][side];
        if (c) { c.hp += 1; c.maxHp += 1; }
      }
      break;
    case 'mendDraw':
      EF.healHero(G, side, amount);
      EF.drawCards(G, side, 1);
      break;
  }
};

// Echo: repeat your last spell with reduced numbers.
EF.resolveEcho = function (G, side, card) {
  var hero = EF.heroOf(G, side);
  if (!hero.lastSpell) {
    EF.logEvent(G, card.name + ' echoes silence. (No spell cast yet.)');
    return;
  }
  var last = EF.CARDS[hero.lastSpell];
  EF.logEvent(G, card.name + ' echoes ' + last.name + ', weaker.');
  EF.showBanner(G, 'ECHO: ' + last.name, EF.PALETTE.goldBright);
  var foe = EF.otherSide(side);
  var lane = EF.pickCreature(G, foe, true);
  var target = lane >= 0 ? { kind: 'creature', lane: lane } : { kind: 'hero' };
  EF.resolveSpell(G, side, last, target, true);
};

// ---------------------------------------------------------- playing
// Play hand[handIdx] for a side. Creatures need a free lane; spells
// need a target when their effect says so. Returns true on success.
EF.playCard = function (G, side, handIdx, lane, target) {
  var hero = EF.heroOf(G, side);
  var foe = EF.otherSide(side);
  var cardId = hero.hand[handIdx];
  if (!cardId) return false;
  var card = EF.CARDS[cardId];
  var cost = EF.effectiveCost(G, side, card);
  if (hero.mana < cost) return false;

  if (card.type === 'creature') {
    if (lane == null || lane < 0 || lane > 2 || G.lanes[lane][side]) return false;
  }
  if (card.type === 'spell' && card.effect && card.effect.target === 'foeCreature') {
    if (!target || target.kind !== 'creature' || !G.lanes[target.lane][foe]) return false;
  }

  hero.mana -= cost;
  hero.hand.splice(handIdx, 1);
  var who = side === 'player' ? 'You play' : hero.name + ' plays';
  EF.logEvent(G, who + ' ' + card.name + ' (' + cost + ').');
  G.stats[side].played += 1;

  if (card.type === 'creature') {
    var creature = EF.makeCreature(card, side);
    creature.bornTurn = G.turn;
    G.lanes[lane][side] = creature;
    var pos = EF.creatureCenter(lane, side);
    EF.ringBurst(G, pos.x, pos.y, EF.SUITS[card.suit].color);
    EF.sound('summon');

    // On-play keywords, in a fixed readable order.
    if (card.keywords.indexOf('surge') >= 0) {
      EF.drawCards(G, side, 1);
      EF.popText(G, pos.x, pos.y - 80, 'SURGE +1 card', '#7fd0ff', 18);
    }
    if (card.keywords.indexOf('mend') >= 0 && card.mend) {
      EF.healHero(G, side, card.mend);
    }
    if (card.keywords.indexOf('blast') >= 0 && card.blast) {
      var blastLane = EF.pickCreature(G, foe, false);
      if (blastLane >= 0) {
        EF.damageCreature(G, blastLane, foe, card.blast, card.name);
      } else {
        EF.damageHero(G, foe, card.blast, card.name);
      }
      EF.sound('blast');
    }
    if (card.keywords.indexOf('root') >= 0 && G.lanes[lane][foe]) {
      G.lanes[lane][foe].rooted = 2;
      var fp = EF.creatureCenter(lane, foe);
      EF.popText(G, fp.x, fp.y - 60, 'ROOTED', '#9be15d', 20);
      EF.logEvent(G, G.lanes[lane][foe].card.name + ' is rooted by ' + card.name + '.');
    }
    if (card.keywords.indexOf('echo') >= 0) {
      EF.resolveEcho(G, side, card);
    }
  } else {
    hero.discard.push(cardId);
    hero.lastSpell = cardId;
    EF.sound('spell');
    EF.resolveSpell(G, side, card, target, false);
  }

  EF.afterCardPlayed(G, side, card);
  EF.checkDuelEnd(G);
  return true;
};

// --------------------------------------------------------- attacking
// A ready creature attacks the foe in its lane, or the hero if the
// lane is open. Pierce spills excess into the hero. Defenders hit back.
EF.attack = function (G, side, lane) {
  var foe = EF.otherSide(side);
  var attacker = G.lanes[lane][side];
  if (!EF.creatureCanAttack(attacker)) return false;
  attacker.attacked = true;
  attacker.lunge = 1;
  var defender = G.lanes[lane][foe];
  EF.sound('hit');
  G.stats[side].attacks += 1;

  if (!defender) {
    EF.logEvent(G, attacker.card.name + ' strikes ' + EF.heroOf(G, foe).name +
      ' for ' + attacker.power + '!');
    EF.damageHero(G, foe, attacker.power, null);
  } else {
    EF.logEvent(G, attacker.card.name + ' (' + attacker.power + '/' + attacker.hp +
      ') attacks ' + defender.card.name + ' (' + defender.power + '/' + defender.hp + ').');
    var excess = EF.damageCreature(G, lane, foe, attacker.power, attacker.card.name);
    if (excess > 0 && attacker.card.keywords.indexOf('pierce') >= 0) {
      EF.popText(G, EF.creatureCenter(lane, foe).x,
        EF.creatureCenter(lane, foe).y - 100, 'PIERCE ' + excess + '!', '#ffb35c', 22);
      EF.damageHero(G, foe, excess, 'Pierce');
    }
    // Defender strikes back if it survived (rooted foes still defend).
    if (G.lanes[lane][foe] && G.lanes[lane][side]) {
      EF.damageCreature(G, lane, side, defender.power, defender.card.name);
    }
  }
  EF.checkDuelEnd(G);
  return true;
};

// ------------------------------------------------------------ ending
EF.checkDuelEnd = function (G) {
  if (G.screen !== 'play') return;
  if (G.enemy.hp <= 0 && G.player.hp > 0) {
    EF.endDuel(G, true);
  } else if (G.player.hp <= 0) {
    EF.endDuel(G, false);
  }
};
