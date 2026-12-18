// Emberfall Duels — the stone table, lanes, heroes, HUD and log.
// One clear job: draw a duel in progress (and register click targets).
'use strict';
var EF = window.EF;

// Click targets are rebuilt every frame while drawing.
EF.hit = function (G, x, y, w, h, action, data) {
  G.hits.push({ x: x, y: y, w: w, h: h, action: action, data: data });
};

EF.drawButton = function (ctx, G, x, y, w, h, label, action, opts) {
  opts = opts || {};
  var hover = G.mouse.x >= x && G.mouse.x <= x + w &&
    G.mouse.y >= y && G.mouse.y <= y + h;
  ctx.save();
  ctx.fillStyle = 'rgba(5,3,10,0.5)';
  EF.roundRect(ctx, x + 2, y + 4, w, h, 12);
  ctx.fill();
  var grad = ctx.createLinearGradient(x, y, x, y + h);
  if (opts.disabled) {
    grad.addColorStop(0, '#4a4458');
    grad.addColorStop(1, '#2e2a3a');
  } else if (opts.primary) {
    grad.addColorStop(0, hover ? '#ffb35c' : '#f28c28');
    grad.addColorStop(1, hover ? '#e06a12' : '#c2520e');
  } else {
    grad.addColorStop(0, hover ? '#55497a' : '#423763');
    grad.addColorStop(1, hover ? '#3a3058' : '#2c2447');
  }
  ctx.fillStyle = grad;
  EF.roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = opts.primary ? '#ffd76a' : 'rgba(242,182,60,0.6)';
  ctx.lineWidth = 2.4;
  EF.roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
  ctx.fillStyle = opts.disabled ? '#9a92ad' : '#ffffff';
  ctx.font = '900 ' + (opts.fontSize || 20) + 'px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1, w - 14);
  ctx.restore();
  if (!opts.disabled) EF.hit(G, x, y, w, h, action, opts.data);
  return hover;
};

function heart(ctx, x, y, s, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, s * 0.85);
  ctx.bezierCurveTo(-s * 1.25, -s * 0.05, -s * 0.72, -s * 1.05, 0, -s * 0.42);
  ctx.bezierCurveTo(s * 0.72, -s * 1.05, s * 1.25, -s * 0.05, 0, s * 0.85);
  ctx.fill();
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-s * 0.36, -s * 0.42, s * 0.2, s * 0.3, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function manaCrystal(ctx, x, y, s, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.lineTo(s * 0.68, 0);
  ctx.lineTo(0, s);
  ctx.lineTo(-s * 0.68, 0);
  ctx.closePath();
  if (filled) {
    var grad = ctx.createLinearGradient(0, -s, 0, s);
    grad.addColorStop(0, '#9fd8ff');
    grad.addColorStop(1, '#2277c8');
    ctx.fillStyle = grad;
    ctx.shadowColor = '#3f9be0';
    ctx.shadowBlur = 7;
  } else {
    ctx.fillStyle = 'rgba(90,100,130,0.35)';
  }
  ctx.fill();
  ctx.strokeStyle = filled ? '#dbeeff' : 'rgba(160,170,200,0.5)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------- table
EF.drawTable = function (ctx, G, timeMs) {
  var grad = ctx.createRadialGradient(640, 330, 120, 640, 360, 900);
  grad.addColorStop(0, '#3d3654');
  grad.addColorStop(0.55, '#282238');
  grad.addColorStop(1, '#14111f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, EF.W, EF.H);

  // Stone tiles.
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 2;
  for (var x = 214; x <= 1066; x += 106) {
    ctx.beginPath(); ctx.moveTo(x, 10); ctx.lineTo(x, 710); ctx.stroke();
  }
  for (var y = 10; y <= 710; y += 100) {
    ctx.beginPath(); ctx.moveTo(214, y); ctx.lineTo(1066, y); ctx.stroke();
  }
  // Warm ember glow at the table heart.
  var glow = ctx.createRadialGradient(640, 293, 10, 640, 293, 330);
  glow.addColorStop(0, 'rgba(255,122,47,0.20)');
  glow.addColorStop(1, 'rgba(255,122,47,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(214, 10, 852, 700);
  // Wooden rim.
  ctx.strokeStyle = '#5a3d22';
  ctx.lineWidth = 7;
  EF.roundRect(ctx, 212, 8, 856, 704, 18);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(242,182,60,0.35)';
  ctx.lineWidth = 2;
  EF.roundRect(ctx, 217, 13, 846, 694, 15);
  ctx.stroke();

  EF.drawAmbientEmbers(ctx, timeMs);
};

// One lane column: glowing rune divider, slots for both creatures.
EF.drawLane = function (ctx, G, lane, timeMs) {
  var L = EF.LAYOUT;
  var x = L.laneXs[lane];
  var cx = x + L.laneW / 2;
  var selected = G.selectedHand != null && G.turnSide === 'player';
  var selCard = selected ? EF.CARDS[G.player.hand[G.selectedHand]] : null;
  var laneTargetable = selCard && selCard.type === 'creature' &&
    (!G.lanes[lane].player || G.forceLaneGlow);
  var pulse = 0.6 + 0.4 * Math.sin(timeMs / 260);

  // Lane column wash.
  ctx.save();
  var grad = ctx.createLinearGradient(x, 96, x, 492);
  grad.addColorStop(0, 'rgba(226,59,46,0.10)');
  grad.addColorStop(0.5, 'rgba(255,215,106,0.05)');
  grad.addColorStop(1, 'rgba(63,155,224,0.10)');
  ctx.fillStyle = grad;
  EF.roundRect(ctx, x + 6, 96, L.laneW - 12, 396, 16);
  ctx.fill();
  ctx.strokeStyle = laneTargetable
    ? 'rgba(255,215,106,' + (0.55 + pulse * 0.45) + ')'
    : 'rgba(255,255,255,0.10)';
  ctx.lineWidth = laneTargetable ? 3.6 : 1.6;
  if (laneTargetable) {
    ctx.shadowColor = '#ffd76a';
    ctx.shadowBlur = 16;
  }
  EF.roundRect(ctx, x + 6, 96, L.laneW - 12, 396, 16);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Rune divider with lane key.
  ctx.strokeStyle = 'rgba(242,182,60,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 18, L.runeY);
  ctx.lineTo(cx - 26, L.runeY);
  ctx.moveTo(cx + 26, L.runeY);
  ctx.lineTo(x + L.laneW - 18, L.runeY);
  ctx.stroke();
  ctx.fillStyle = '#241c38';
  ctx.beginPath();
  ctx.arc(cx, L.runeY, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = EF.PALETTE.gold;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  EF.suitShape(ctx, EF.SUIT_ORDER[lane % 4], cx, L.runeY - 2, 10,
    EF.SUITS[EF.SUIT_ORDER[lane % 4]].light);
  ctx.fillStyle = '#cfc4e8';
  ctx.font = '800 11px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LANE ' + (lane + 1) + '  [' + 'QWE'[lane] + ']', cx, L.runeY + 33);

  // Slots + creatures.
  ['enemy', 'player'].forEach(function (side) {
    var creature = G.lanes[lane][side];
    var slotY = side === 'enemy' ? L.enemyRowY : L.playerRowY;
    var slotX = cx - L.creatureW / 2;
    if (!creature) {
      ctx.strokeStyle = laneTargetable && side === 'player'
        ? 'rgba(255,215,106,0.95)' : 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([8, 7]);
      EF.roundRect(ctx, slotX, slotY, L.creatureW, L.creatureH, 12);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.3;
      EF.suitShape(ctx, EF.SUIT_ORDER[lane % 4], cx, slotY + L.creatureH / 2,
        30, EF.SUITS[EF.SUIT_ORDER[lane % 4]].light);
      ctx.globalAlpha = 1;
      if (laneTargetable && side === 'player') {
        ctx.fillStyle = '#ffd76a';
        ctx.font = '900 17px Verdana, sans-serif';
        ctx.fillText('SUMMON HERE', cx, slotY + L.creatureH / 2 + 52);
      }
    } else {
      var lungeDir = side === 'player' ? -1 : 1;
      var lungeY = Math.sin(Math.min(1, creature.lunge) * Math.PI) * 34 * lungeDir;
      var summonScale = 0.72 + EF.easeOut(creature.anim) * 0.28;
      var w = L.creatureW * summonScale;
      var h = L.creatureH * summonScale;
      var isSelected = G.selectedCreature === lane && side === 'player';
      var spellTarget = selCard && selCard.type === 'spell' && side === 'enemy';
      EF.drawCardFace(ctx, creature.card,
        cx - w / 2, slotY + (L.creatureH - h) / 2 + lungeY, w, h, {
          power: creature.power,
          hp: creature.hp,
          maxHp: creature.maxHp,
          shield: creature.shield,
          rooted: creature.rooted > 0,
          sick: creature.sick && side === 'player',
          ready: side === 'player' && G.turnSide === 'player' &&
            EF.creatureCanAttack(creature),
          glow: isSelected || spellTarget,
          flash: creature.flash
        });
    }
    EF.hit(G, slotX - 30, slotY, L.creatureW + 60, L.creatureH,
      'lane', { lane: lane, side: side });
  });
  ctx.restore();
};

// -------------------------------------------------------- hero panel
EF.drawHeroPanel = function (ctx, G, side) {
  var hero = EF.heroOf(G, side);
  var isPlayer = side === 'player';
  var x = 10;
  var y = isPlayer ? 442 : 10;
  var w = 196;
  var h = isPlayer ? 268 : 266;
  var portraitKind = isPlayer ? 'player' : EF.WARDENS[G.wardenIdx].suit;

  ctx.save();
  ctx.fillStyle = EF.PALETTE.panel;
  EF.roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = G.turnSide === side && G.screen === 'play'
    ? EF.PALETTE.goldBright : EF.PALETTE.panelEdge;
  ctx.lineWidth = G.turnSide === side && G.screen === 'play' ? 3.2 : 2;
  EF.roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();

  // Name + title.
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(hero.name, x + w / 2, y + 20, w - 14);
  ctx.fillStyle = '#b8aad6';
  ctx.font = '600 11px Verdana, sans-serif';
  ctx.fillText(isPlayer ? 'Challenger of Emberfall'
    : EF.WARDENS[G.wardenIdx].title, x + w / 2, y + 38, w - 12);

  EF.drawPortrait(ctx, portraitKind, x + 12, y + 46, w - 24, 92, hero.hp <= 0);
  if (G.heroFlash[side] > 0) {
    ctx.fillStyle = 'rgba(255,60,40,' + G.heroFlash[side] * 0.4 + ')';
    EF.roundRect(ctx, x + 12, y + 46, w - 24, 92, 12);
    ctx.fill();
  }

  // BIG life total.
  var hpY = y + 162;
  heart(ctx, x + 42, hpY, 21, hero.hp <= 8 ? '#ff5347' : '#e23b2e');
  ctx.fillStyle = hero.hp <= 8 ? '#ff8a7a' : '#ffffff';
  ctx.font = '900 44px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(String(Math.max(0, hero.hp)), x + 72, hpY + 2);
  ctx.fillStyle = '#b8aad6';
  ctx.font = '800 16px Verdana, sans-serif';
  ctx.fillText('/ ' + hero.maxHp + ' HP', x + 128, hpY + 8);
  // HP bar.
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  EF.roundRect(ctx, x + 14, hpY + 30, w - 28, 11, 6);
  ctx.fill();
  var frac = EF.clamp(hero.hp / hero.maxHp, 0, 1);
  ctx.fillStyle = frac > 0.45 ? '#57c46a' : (frac > 0.22 ? '#f2b63c' : '#ff5347');
  if (frac > 0) {
    EF.roundRect(ctx, x + 14, hpY + 30, (w - 28) * frac, 11, 6);
    ctx.fill();
  }

  // Mana crystals + count.
  var manaY = hpY + 62;
  for (var i = 0; i < EF.RULES.manaCap; i++) {
    manaCrystal(ctx, x + 26 + i * 17, manaY, 8, i < hero.mana);
  }
  ctx.fillStyle = '#bfe9ff';
  ctx.font = '900 19px Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(hero.mana + '/' + hero.maxMana, x + w - 12, manaY + 1);
  ctx.fillStyle = '#8fb8d8';
  ctx.font = '800 10px Verdana, sans-serif';
  ctx.fillText('MANA', x + w - 12, manaY - 17);

  // Deck / discard / hand counts.
  var countY = manaY + 26;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '800 13px Verdana, sans-serif';
  ctx.fillText('Deck ' + hero.deck.length, x + 14, countY);
  ctx.fillText('Hand ' + hero.hand.length, x + 82, countY);
  ctx.fillText('Used ' + hero.discard.length, x + 140, countY);
  ctx.restore();

  EF.hit(G, x, y, w, h, 'hero', { side: side });
};

// ------------------------------------------------------ combo tracker
EF.drawComboPanel = function (ctx, G) {
  var x = 10, y = 284, w = 196, h = 150;
  ctx.save();
  ctx.fillStyle = EF.PALETTE.panel;
  EF.roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = EF.PALETTE.panelEdge;
  ctx.lineWidth = 2;
  EF.roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = EF.PALETTE.goldBright;
  ctx.font = '900 15px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('COMBO TRACKER', x + w / 2, y + 18);

  // One chip per suit: shape, name, played-this-turn pips.
  EF.SUIT_ORDER.forEach(function (suit, idx) {
    var chipX = x + 10 + (idx % 2) * 90;
    var chipY = y + 34 + Math.floor(idx / 2) * 40;
    var count = G.playedSuits.player.filter(function (s) { return s === suit; }).length;
    var chained = count >= 2;
    ctx.fillStyle = chained ? EF.SUITS[suit].dark : 'rgba(255,255,255,0.07)';
    EF.roundRect(ctx, chipX, chipY, 86, 34, 9);
    ctx.fill();
    ctx.strokeStyle = chained ? EF.SUITS[suit].light : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = chained ? 2.6 : 1.4;
    EF.roundRect(ctx, chipX, chipY, 86, 34, 9);
    ctx.stroke();
    EF.suitShape(ctx, suit, chipX + 16, chipY + 17, 10, EF.SUITS[suit].light);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 12px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(EF.SUITS[suit].name, chipX + 30, chipY + 12);
    ctx.fillStyle = chained ? '#ffd76a' : '#b8aad6';
    ctx.font = '800 10.5px Verdana, sans-serif';
    ctx.fillText(chained ? 'CHAIN -1!' : 'played x' + count, chipX + 30, chipY + 26);
  });

  // Pair combos status.
  ctx.textAlign = 'left';
  ctx.font = '800 12px Verdana, sans-serif';
  var wf = G.comboUsed.player.wildfire;
  var sf = G.comboUsed.player.starfall;
  ctx.fillStyle = wf ? '#8a7f9e' : '#ffb35c';
  ctx.fillText((wf ? '✓ ' : '◆ ') + 'Ember+Thorn = WILDFIRE', x + 14, y + 122);
  ctx.fillStyle = sf ? '#8a7f9e' : '#ffe08a';
  ctx.fillText((sf ? '✓ ' : '◆ ') + 'Tide+Star = STARFALL', x + 14, y + 138 - 4);
  ctx.restore();
};

// ------------------------------------------------------------- intent
function intentIcon(ctx, kind, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  if (kind === 'sword') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.7, s * 0.7);
    ctx.lineTo(s * 0.55, -s * 0.55);
    ctx.stroke();
    poly(ctx, [[s * 0.35, -s * 0.85], [s * 0.85, -s * 0.85], [s * 0.85, -s * 0.35]], color);
    ctx.beginPath();
    ctx.moveTo(-s * 0.85, s * 0.35);
    ctx.lineTo(-s * 0.35, s * 0.85);
    ctx.stroke();
  } else if (kind === 'shield') {
    poly(ctx, [[-s * 0.7, -s * 0.8], [s * 0.7, -s * 0.8], [s * 0.6, s * 0.3],
      [0, s * 0.9], [-s * 0.6, s * 0.3]], color);
    ctx.fillStyle = 'rgba(20,16,32,0.85)';
    poly(ctx, [[-s * 0.42, -s * 0.55], [s * 0.42, -s * 0.55], [s * 0.36, s * 0.22],
      [0, s * 0.6], [-s * 0.36, s * 0.22]], 'rgba(20,16,32,0.85)');
  } else {
    EF.suitShape(ctx, 'star', 0, 0, s, color);
  }
  ctx.restore();
}

EF.drawIntentPanel = function (ctx, G) {
  var x = 1074, y = 118, w = 196, h = 118;
  ctx.save();
  ctx.fillStyle = 'rgba(64,22,28,0.88)';
  EF.roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,138,122,0.65)';
  ctx.lineWidth = 2.2;
  EF.roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = '#ffb3a3';
  ctx.font = '900 15px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WARDEN INTENT', x + w / 2, y + 19);
  var colors = { sword: '#ff8a7a', shield: '#9fd8ff', spark: '#ffd76a' };
  G.intent.forEach(function (item, i) {
    var rowY = y + 48 + i * 26;
    intentIcon(ctx, item.kind, x + 26, rowY, 11, colors[item.kind]);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 14px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(item.label, x + 46, rowY, w - 54);
  });
  ctx.restore();
};

// ------------------------------------------------- right column / log
EF.drawRightColumn = function (ctx, G) {
  var x = 1074, w = 196;
  ctx.save();
  ctx.fillStyle = EF.PALETTE.panel;
  EF.roundRect(ctx, x, 10, w, 100, 14);
  ctx.fill();
  ctx.strokeStyle = EF.PALETTE.panelEdge;
  ctx.lineWidth = 2;
  EF.roundRect(ctx, x, 10, w, 100, 14);
  ctx.stroke();
  ctx.fillStyle = EF.PALETTE.goldBright;
  ctx.font = '900 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EMBERFALL DUELS', x + w / 2, 30);
  // Warden ladder pips.
  EF.WARDENS.forEach(function (warden, i) {
    var px = x + 52 + i * 46;
    var done = i < G.wardenIdx || G.campaignWon;
    var current = i === G.wardenIdx && !G.campaignWon;
    ctx.fillStyle = done ? '#57c46a' : (current ? EF.SUITS[warden.suit].color : '#3a3350');
    ctx.beginPath();
    ctx.arc(px, 58, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = current ? '#ffd76a' : 'rgba(255,255,255,0.3)';
    ctx.lineWidth = current ? 3 : 1.6;
    ctx.stroke();
    EF.suitShape(ctx, warden.suit, px, 58, 9, '#ffffff');
    ctx.fillStyle = '#b8aad6';
    ctx.font = '800 9.5px Verdana, sans-serif';
    ctx.fillText(warden.name.split(' ')[0].toUpperCase(), px, 84);
  });
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 13px Verdana, sans-serif';
  ctx.fillText('Turn ' + G.turn + ' · ' +
    (G.turnSide === 'player' ? 'YOUR MOVE' : 'WARDEN…'), x + w / 2, 100 - 2);
  ctx.restore();

  EF.drawIntentPanel(ctx, G);

  // Battle log, last events.
  var logY = 244, logH = 196;
  ctx.save();
  ctx.fillStyle = EF.PALETTE.panel;
  EF.roundRect(ctx, x, logY, w, logH, 14);
  ctx.fill();
  ctx.strokeStyle = EF.PALETTE.panelEdge;
  ctx.lineWidth = 2;
  EF.roundRect(ctx, x, logY, w, logH, 14);
  ctx.stroke();
  ctx.fillStyle = EF.PALETTE.goldBright;
  ctx.font = '900 14px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BATTLE LOG', x + w / 2, logY + 18);
  ctx.textAlign = 'left';
  ctx.font = '600 11.5px Verdana, sans-serif';
  var lines = [];
  G.log.slice(-7).forEach(function (entry) {
    var words = entry.split(' ');
    var line = '';
    words.forEach(function (word) {
      var test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width > w - 24 && line) {
        lines.push(line);
        line = word;
      } else line = test;
    });
    if (line) lines.push(line);
  });
  lines = lines.slice(-11);
  lines.forEach(function (line, i) {
    ctx.fillStyle = i === lines.length - 1 ? '#ffffff' : '#c9bde0';
    ctx.fillText(line, x + 12, logY + 42 + i * 14.5);
  });
  ctx.restore();

  // Small controls + End Turn.
  EF.drawButton(ctx, G, x, 452, 60, 42, 'HELP', 'help', { fontSize: 13 });
  EF.drawButton(ctx, G, x + 68, 452, 60, 42, G.paused ? 'PLAY' : 'PAUSE',
    'pause', { fontSize: 13 });
  EF.drawButton(ctx, G, x + 136, 452, 60, 42, EF.audio.muted ? 'MUTED' : 'SOUND',
    'mute', { fontSize: 12 });
  var canEnd = G.screen === 'play' && G.turnSide === 'player' && !G.busy;
  EF.drawButton(ctx, G, x, 506, w, 66,
    G.turnSide === 'player' ? 'END TURN ▸' : 'WARDEN TURN…', 'endTurn',
    { primary: canEnd, disabled: !canEnd, fontSize: 23 });
  ctx.save();
  ctx.fillStyle = '#9a8fb8';
  ctx.font = '600 11px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('1-7 card · Q/W/E lane · Space end', x + w / 2, 592);
  ctx.fillText('H help · P pause · M mute · R restart', x + w / 2, 610);
  ctx.fillText('Click a ready creature, then', x + w / 2, 638);
  ctx.fillText('its lane foe or the Warden to attack.', x + w / 2, 656);
  ctx.restore();
};

// -------------------------------------------------------------- hands
EF.drawEnemyHand = function (ctx, G) {
  var L = EF.LAYOUT;
  var n = G.enemy.hand.length;
  var spacing = Math.min(58, 420 / Math.max(1, n));
  var startX = 640 - ((n - 1) * spacing) / 2 - L.enemyBackW / 2;
  ctx.save();
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '900 15px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (var i = 0; i < n; i++) {
    var angle = (i - (n - 1) / 2) * 0.05;
    EF.drawCardBack(ctx, startX + i * spacing,
      L.enemyHandY + Math.abs(i - (n - 1) / 2) * 3,
      L.enemyBackW, L.enemyBackH, angle);
  }
  var label = G.enemy.name + "'s hand · " + n + ' cards';
  ctx.font = '900 14px Verdana, sans-serif';
  var labelW = ctx.measureText(label).width + 24;
  ctx.fillStyle = 'rgba(18,12,24,0.92)';
  EF.roundRect(ctx, 640 - labelW / 2, 88, labelW, 24, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,182,60,0.6)';
  ctx.lineWidth = 1.6;
  EF.roundRect(ctx, 640 - labelW / 2, 88, labelW, 24, 12);
  ctx.stroke();
  ctx.fillStyle = '#e8dcc0';
  ctx.fillText(label, 640, 101);
  ctx.restore();
};

EF.handCardRect = function (G, i) {
  var L = EF.LAYOUT;
  var n = G.player.hand.length;
  var spacing = Math.min(127, 800 / Math.max(1, n));
  var cx = L.handCenterX + (i - (n - 1) / 2) * spacing;
  var lift = 0;
  if (G.selectedHand === i) lift = 90;
  else if (G.hoverHand === i) lift = 30;
  var arc = Math.abs(i - (n - 1) / 2) * 7;
  return {
    x: cx - L.handCardW / 2,
    y: L.handY + arc - lift,
    w: L.handCardW,
    h: L.handCardH,
    angle: (i - (n - 1) / 2) * 0.038,
    cx: cx
  };
};

EF.drawPlayerHand = function (ctx, G) {
  var n = G.player.hand.length;
  // Draw unselected first, selected/hover last so they sit on top.
  var order = [];
  for (var i = 0; i < n; i++) order.push(i);
  order.sort(function (a, b) {
    var score = function (idx) {
      return (G.selectedHand === idx ? 2 : 0) + (G.hoverHand === idx ? 1 : 0);
    };
    return score(a) - score(b);
  });
  order.forEach(function (idx) {
    var card = EF.CARDS[G.player.hand[idx]];
    var r = EF.handCardRect(G, idx);
    var playable = G.turnSide === 'player' && EF.cardPlayable(G, 'player', card);
    EF.drawCardFace(ctx, card, r.x, r.y, r.w, r.h, {
      cost: EF.effectiveCost(G, 'player', card),
      glow: G.selectedHand === idx || (playable && G.hoverHand === idx),
      dim: G.turnSide === 'player' && !playable && G.selectedHand !== idx,
      angle: G.selectedHand === idx ? 0 : r.angle
    });
    // Number key badge.
    ctx.save();
    ctx.fillStyle = 'rgba(20,16,32,0.9)';
    ctx.beginPath();
    ctx.arc(r.x + r.w / 2, r.y + r.h - 4, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = EF.PALETTE.gold;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.font = '900 12px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(idx + 1), r.x + r.w / 2, r.y + r.h - 3);
    ctx.restore();
    EF.hit(G, r.x, r.y, r.w, r.h, 'hand', { index: idx });
  });
  if (n === 0) {
    ctx.save();
    ctx.fillStyle = '#b8aad6';
    ctx.font = '800 17px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Hand empty — end the turn to draw.', 640, 610);
    ctx.restore();
  }
};

// Selection hint strip above the hand.
EF.drawSelectionHint = function (ctx, G) {
  if (G.screen !== 'play' || G.turnSide !== 'player' || G.shot) return;
  var text = null;
  if (G.selectedHand != null) {
    var card = EF.CARDS[G.player.hand[G.selectedHand]];
    if (!card) return;
    if (card.type === 'creature') {
      text = card.name + ': click a glowing lane to summon (Q/W/E). Esc cancels.';
    } else if (card.effect && card.effect.target === 'foeCreature') {
      text = card.name + ': click an enemy creature to target it.';
    } else if (card.effect && card.effect.target === 'foe') {
      text = card.name + ': click an enemy creature or the Warden.';
    } else {
      text = card.name + ': click the card again (or press Space) to cast.';
    }
  } else if (G.selectedCreature != null) {
    var c = G.lanes[G.selectedCreature].player;
    if (c) {
      text = c.card.name + ' ready: click the lane foe or the Warden to attack.';
    }
  }
  if (!text) return;
  ctx.save();
  ctx.font = '800 15px Verdana, sans-serif';
  var w = ctx.measureText(text).width + 36;
  ctx.fillStyle = 'rgba(18,12,24,0.92)';
  EF.roundRect(ctx, 640 - w / 2, 500, w, 30, 15);
  ctx.fill();
  ctx.strokeStyle = EF.PALETTE.gold;
  ctx.lineWidth = 2;
  EF.roundRect(ctx, 640 - w / 2, 500, w, 30, 15);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 640, 516);
  ctx.restore();
};

// Whole duel frame.
EF.drawDuel = function (ctx, G, timeMs) {
  EF.drawTable(ctx, G, timeMs);
  for (var i = 0; i < 3; i++) EF.drawLane(ctx, G, i, timeMs);
  EF.drawEnemyHand(ctx, G);
  EF.drawHeroPanel(ctx, G, 'enemy');
  EF.drawComboPanel(ctx, G);
  EF.drawHeroPanel(ctx, G, 'player');
  EF.drawRightColumn(ctx, G);
  EF.drawSelectionHint(ctx, G);
  EF.drawPlayerHand(ctx, G);
  EF.drawParticles(ctx, G);
  EF.drawPops(ctx, G);
  EF.drawBanner(ctx, G);
};
