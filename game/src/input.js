// Emberfall Duels — mouse and keyboard input, selection and targeting.
// One clear job: turn clicks and keys into game actions.
'use strict';
var EF = window.EF;

EF.attachInput = function (canvas, G) {
  function toGameCoords(event) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (EF.W / rect.width),
      y: (event.clientY - rect.top) * (EF.H / rect.height)
    };
  }

  canvas.addEventListener('mousemove', function (event) {
    var pos = toGameCoords(event);
    G.mouse.x = pos.x;
    G.mouse.y = pos.y;
    G.hoverHand = null;
    if (G.screen === 'play') {
      for (var i = G.player.hand.length - 1; i >= 0; i--) {
        var r = EF.handCardRect(G, i);
        if (pos.x >= r.x && pos.x <= r.x + r.w &&
            pos.y >= r.y && pos.y <= r.y + r.h) {
          G.hoverHand = i;
          break;
        }
      }
    }
    canvas.style.cursor = G.hoverHand != null ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', function (event) {
    EF.audioStart();
    var pos = toGameCoords(event);
    G.mouse.x = pos.x;
    G.mouse.y = pos.y;
    // Topmost hit wins: hits are registered back-to-front.
    for (var i = G.hits.length - 1; i >= 0; i--) {
      var hit = G.hits[i];
      if (pos.x >= hit.x && pos.x <= hit.x + hit.w &&
          pos.y >= hit.y && pos.y <= hit.y + hit.h) {
        EF.handleAction(G, hit.action, hit.data);
        return;
      }
    }
    // Clicking empty table clears selection.
    if (G.screen === 'play') {
      G.selectedHand = null;
      G.selectedCreature = null;
    }
  });

  window.addEventListener('keydown', function (event) {
    EF.audioStart();
    EF.handleKey(G, event.key);
    if ([' ', 'ArrowUp', 'ArrowDown'].indexOf(event.key) >= 0) {
      event.preventDefault();
    }
  });
};

// ---------------------------------------------------------- actions
EF.handleAction = function (G, action, data) {
  switch (action) {
    case 'play': EF.startCampaign(G, 0); break;
    case 'continue': EF.startCampaign(G, Math.min(2, G.bestWarden)); break;
    case 'title': EF.toTitle(G); break;
    case 'rematch': EF.startDuel(G); break;
    case 'help': G.helpOpen = true; EF.sound('select'); break;
    case 'closeHelp': G.helpOpen = false; EF.sound('select'); break;
    case 'pause':
      if (G.screen === 'play') { G.paused = !G.paused; EF.sound('select'); }
      break;
    case 'mute': EF.audioToggleMute(); break;
    case 'endTurn': EF.endPlayerTurn(G); break;
    case 'reward': EF.pickReward(G, data.index); break;
    case 'hand': EF.clickHand(G, data.index); break;
    case 'lane': EF.clickLane(G, data.lane, data.side); break;
    case 'hero': EF.clickHero(G, data.side); break;
  }
};

EF.clickHand = function (G, index) {
  if (G.screen !== 'play' || G.turnSide !== 'player' || G.busy || G.paused) return;
  var card = EF.CARDS[G.player.hand[index]];
  if (!card) return;
  if (G.selectedHand === index) {
    // Second click casts a no-target spell; otherwise deselect.
    if (card.type === 'spell' && card.effect && card.effect.target === 'none') {
      if (EF.playCard(G, 'player', index, null, null)) {
        G.selectedHand = null;
        G.intent = EF.computeIntent(G);
      }
    } else {
      G.selectedHand = null;
      EF.sound('slide');
    }
    return;
  }
  if (!EF.cardPlayable(G, 'player', card)) {
    EF.sound('error');
    var why = !EF.canAfford(G, 'player', card)
      ? 'Need ' + EF.effectiveCost(G, 'player', card) + ' mana!'
      : (card.type === 'creature' ? 'All lanes full!' : 'No valid target!');
    EF.popText(G, 640, 470, why, '#ff8a7a', 24);
    return;
  }
  G.selectedHand = index;
  G.selectedCreature = null;
  EF.sound('select');
};

EF.clickLane = function (G, lane, side) {
  if (G.screen !== 'play' || G.turnSide !== 'player' || G.busy || G.paused) return;

  // Playing a selected card into / at this lane.
  if (G.selectedHand != null) {
    var card = EF.CARDS[G.player.hand[G.selectedHand]];
    if (!card) { G.selectedHand = null; return; }
    if (card.type === 'creature' && side === 'player') {
      if (EF.playCard(G, 'player', G.selectedHand, lane, null)) {
        G.selectedHand = null;
        G.intent = EF.computeIntent(G);
      } else {
        EF.sound('error');
        EF.popText(G, 640, 470, 'That lane is occupied!', '#ff8a7a', 24);
      }
      return;
    }
    if (card.type === 'spell' && side === 'enemy' && G.lanes[lane].enemy) {
      if (EF.playCard(G, 'player', G.selectedHand, null,
          { kind: 'creature', lane: lane })) {
        G.selectedHand = null;
        G.intent = EF.computeIntent(G);
      }
      return;
    }
    if (card.type === 'spell' && card.effect && card.effect.target === 'none') {
      if (EF.playCard(G, 'player', G.selectedHand, null, null)) {
        G.selectedHand = null;
        G.intent = EF.computeIntent(G);
      }
      return;
    }
  }

  // Attacking with a selected creature: click its lane foe.
  if (G.selectedCreature != null && side === 'enemy') {
    if (lane === G.selectedCreature) {
      EF.attack(G, 'player', lane);
      G.selectedCreature = null;
      G.intent = EF.computeIntent(G);
    } else {
      EF.sound('error');
      EF.popText(G, 640, 470, 'Creatures fight in their own lane!',
        '#ff8a7a', 23);
    }
    return;
  }

  // Selecting one of your ready creatures.
  if (side === 'player') {
    var creature = G.lanes[lane].player;
    if (creature && EF.creatureCanAttack(creature)) {
      G.selectedCreature = lane;
      G.selectedHand = null;
      EF.sound('select');
    } else if (creature) {
      EF.sound('error');
      var why = creature.rooted > 0 ? creature.card.name + ' is rooted!'
        : creature.sick ? creature.card.name + ' is summoning-sick (ZZZ).'
        : creature.card.name + ' already attacked.';
      EF.popText(G, 640, 470, why, '#ff8a7a', 23);
    }
  }
};

EF.clickHero = function (G, side) {
  if (G.screen !== 'play' || G.turnSide !== 'player' || G.busy || G.paused) return;
  if (side !== 'enemy') return;

  // Spell aimed at the Warden's face.
  if (G.selectedHand != null) {
    var card = EF.CARDS[G.player.hand[G.selectedHand]];
    if (card && card.type === 'spell' && card.effect &&
        card.effect.target === 'foe') {
      if (EF.playCard(G, 'player', G.selectedHand, null, { kind: 'hero' })) {
        G.selectedHand = null;
        G.intent = EF.computeIntent(G);
      }
      return;
    }
  }
  // Creature attacking the Warden through its open lane.
  if (G.selectedCreature != null) {
    var lane = G.selectedCreature;
    if (!G.lanes[lane].enemy) {
      EF.attack(G, 'player', lane);
      G.selectedCreature = null;
      G.intent = EF.computeIntent(G);
    } else {
      EF.sound('error');
      EF.popText(G, 640, 470, 'Lane ' + (lane + 1) + ' is blocked by ' +
        G.lanes[lane].enemy.card.name + '!', '#ff8a7a', 23);
    }
  }
};

// ------------------------------------------------------------ keyboard
EF.handleKey = function (G, key) {
  var k = key.toLowerCase();
  if (k === 'm') { EF.audioToggleMute(); return; }
  if (k === 'h') { G.helpOpen = !G.helpOpen; return; }
  if (G.helpOpen) {
    if (k === 'escape' || k === 'enter' || k === ' ') G.helpOpen = false;
    return;
  }
  if (G.screen === 'title') {
    if (k === 'enter' || k === ' ') EF.startCampaign(G, 0);
    return;
  }
  if (G.screen === 'win' && G.campaignWon) {
    if (k === 'enter' || k === ' ') EF.startCampaign(G, 0);
    return;
  }
  if (G.screen === 'loss') {
    if (k === 'enter' || k === 'r') EF.startDuel(G);
    return;
  }
  if (G.screen !== 'play') return;
  if (k === 'p') { G.paused = !G.paused; return; }
  if (G.paused) return;
  if (k === 'escape') {
    G.selectedHand = null;
    G.selectedCreature = null;
    return;
  }
  if (k === 'r') { EF.startDuel(G); return; }
  if (G.turnSide !== 'player' || G.busy) return;

  if (k >= '1' && k <= '7') {
    var index = Number(k) - 1;
    if (index < G.player.hand.length) EF.clickHand(G, index);
    return;
  }
  var laneKeys = { q: 0, w: 1, e: 2 };
  if (k in laneKeys) {
    var lane = laneKeys[k];
    if (G.selectedHand != null) {
      var card = EF.CARDS[G.player.hand[G.selectedHand]];
      if (card && card.type === 'spell' && G.lanes[lane].enemy) {
        EF.clickLane(G, lane, 'enemy');
      } else {
        EF.clickLane(G, lane, 'player');
      }
    } else if (G.selectedCreature != null) {
      EF.clickLane(G, lane, 'enemy');
    } else {
      EF.clickLane(G, lane, 'player');
    }
    return;
  }
  if (k === ' ' || k === 'enter') {
    if (G.selectedHand != null) {
      var sel = EF.CARDS[G.player.hand[G.selectedHand]];
      if (sel && sel.type === 'spell' && sel.effect &&
          sel.effect.target === 'none') {
        EF.clickHand(G, G.selectedHand);
        return;
      }
    }
    EF.endPlayerTurn(G);
  }
};
