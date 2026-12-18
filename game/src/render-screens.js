// Emberfall Duels — title, help, reward, win, loss and pause screens.
// One clear job: every full-screen state that is not the duel itself.
'use strict';
var EF = window.EF;

function screenBackdrop(ctx, G, timeMs, tint) {
  var grad = ctx.createRadialGradient(640, 320, 80, 640, 360, 880);
  grad.addColorStop(0, tint || '#3a2f52');
  grad.addColorStop(0.6, '#241c38');
  grad.addColorStop(1, '#100c1a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, EF.W, EF.H);
  // Stone arch silhouettes.
  ctx.fillStyle = 'rgba(10,7,18,0.55)';
  [70, 1130].forEach(function (x) {
    ctx.fillRect(x, 120, 80, 600);
    ctx.beginPath();
    ctx.arc(x + 40, 120, 40, Math.PI, 0);
    ctx.fill();
  });
  EF.drawAmbientEmbers(ctx, timeMs);
}

function bigTitle(ctx, text, y, size, color) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 ' + size + 'px Georgia, serif';
  ctx.shadowColor = 'rgba(255,122,47,0.75)';
  ctx.shadowBlur = 26;
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(24,10,8,0.9)';
  ctx.strokeText(text, 640, y);
  var grad = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2);
  grad.addColorStop(0, '#fff3c4');
  grad.addColorStop(0.55, color || '#ffb35c');
  grad.addColorStop(1, '#e06a12');
  ctx.fillStyle = grad;
  ctx.fillText(text, 640, y);
  ctx.restore();
}

function suitRow(ctx, y, size) {
  EF.SUIT_ORDER.forEach(function (suit, i) {
    var x = 640 + (i - 1.5) * 74;
    EF.suitShape(ctx, suit, x, y, size, EF.SUITS[suit].light);
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '800 12px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(EF.SUITS[suit].name.toUpperCase(), x, y + size + 14);
  });
}

// -------------------------------------------------------------- title
EF.drawTitle = function (ctx, G, timeMs) {
  screenBackdrop(ctx, G, timeMs);
  bigTitle(ctx, 'EMBERFALL', 86, 92);
  bigTitle(ctx, 'D U E L S', 158, 54, '#ffd76a');
  ctx.save();
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '600 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('A lane card battler of four suits, three Wardens and one stubborn flame.',
    640, 202);
  ctx.restore();
  suitRow(ctx, 240, 17);

  // Four hero cards fanned large, one per suit.
  var heroCards = ['ember_knight', 'deep_leviathan', 'grove_warden', 'astral_dragon'];
  heroCards.forEach(function (id, i) {
    var angle = (i - 1.5) * 0.13;
    var x = 640 + (i - 1.5) * 168 - 82;
    var y = 292 + Math.abs(i - 1.5) * 16;
    EF.drawCardFace(ctx, EF.CARDS[id], x, y, 164, 226, { angle: angle, glow: i === 1 });
  });

  EF.drawButton(ctx, G, 520, 548, 240, 62, '▶  PLAY', 'play',
    { primary: true, fontSize: 27 });
  EF.drawButton(ctx, G, 780, 548, 200, 62, 'HOW TO PLAY', 'help', { fontSize: 18 });
  if (G.bestWarden > 0) {
    EF.drawButton(ctx, G, 300, 548, 200, 62,
      'CONTINUE · W' + (Math.min(3, G.bestWarden + 1)), 'continue', { fontSize: 16 });
  }

  // Warden ladder + how-to strip.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  EF.WARDENS.forEach(function (warden, i) {
    var x = 640 + (i - 1) * 270;
    ctx.fillStyle = 'rgba(24,20,36,0.88)';
    EF.roundRect(ctx, x - 122, 626, 244, 62, 12);
    ctx.fill();
    ctx.strokeStyle = EF.SUITS[warden.suit].color;
    ctx.lineWidth = 2.4;
    EF.roundRect(ctx, x - 122, 626, 244, 62, 12);
    ctx.stroke();
    EF.suitShape(ctx, warden.suit, x - 92, 657, 15, EF.SUITS[warden.suit].light);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 17px Georgia, serif';
    ctx.fillText((i + 1) + '. ' + warden.name, x + 14, 646);
    ctx.fillStyle = '#b8aad6';
    ctx.font = '600 12px Verdana, sans-serif';
    ctx.fillText(warden.hp + ' HP · ' + warden.blurb, x + 14, 670, 210);
  });
  ctx.fillStyle = '#9a8fb8';
  ctx.font = '600 13px Verdana, sans-serif';
  ctx.fillText('Summon into 3 lanes · chain suits for discounts · read the Warden intent · fell all three Wardens',
    640, 706);
  ctx.restore();
  EF.drawParticles(ctx, G);
};

// --------------------------------------------------------------- help
EF.drawHelp = function (ctx, G) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,5,16,0.78)';
  ctx.fillRect(0, 0, EF.W, EF.H);
  var x = 240, y = 56, w = 800, h = 608;
  ctx.fillStyle = '#221a36';
  EF.roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = EF.PALETTE.gold;
  ctx.lineWidth = 3;
  EF.roundRect(ctx, x, y, w, h, 18);
  ctx.stroke();
  ctx.fillStyle = EF.PALETTE.goldBright;
  ctx.font = '900 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HOW TO PLAY', 640, y + 40);
  suitRow(ctx, y + 82, 13);

  var sections = [
    ['THE DUEL', 'You and the Warden each have a hero, mana crystals that grow ' +
      '1 to 8, a deck and a hand. Reduce the Warden to 0 HP. Beat all three ' +
      'Wardens to win the campaign; after each duel pick 1 of 3 reward cards.'],
    ['LANES & COMBAT', 'Click a hand card, then a glowing lane to summon. ' +
      'Creatures are summoning-sick for a turn unless they have Rush. Click a ' +
      'ready (gold-rimmed) creature, then its lane foe — or the Warden if the ' +
      'lane is open — to attack. Defenders hit back.'],
    ['SUIT COMBOS', 'Two cards of one suit in a turn = Suit Chain: the next ' +
      'card of that suit costs 1 less. Ember + Thorn = Wildfire (1 damage to ' +
      'all foes). Tide + Star = Starfall (draw 1, heal 2). Watch the tracker.'],
    ['KEYWORDS', 'Shield blocks the first damage. Pierce spills excess into ' +
      'the hero. Surge draws. Mend heals. Blast damages on play. Root stops ' +
      'a foe attacking. Echo repeats your last spell, weaker.'],
    ['READ THE WARDEN', 'Intent icons telegraph the next Warden turn: sword ' +
      '= attacks your hero, shield = trades or summons a guard, spark = a ' +
      'spell is ready. Counter before it happens.'],
    ['KEYS', '1-7 select card · Q/W/E lane · Space end turn / cast · ' +
      'H help · P pause · M mute · R restart duel · Esc deselect.']
  ];
  var cy = y + 128;
  sections.forEach(function (section) {
    ctx.fillStyle = '#ffb35c';
    ctx.font = '900 16px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(section[0], x + 42, cy);
    ctx.fillStyle = '#efe6d2';
    ctx.font = '600 14.5px Verdana, sans-serif';
    var words = section[1].split(' ');
    var line = '';
    var ly = cy + 22;
    words.forEach(function (word) {
      var test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width > w - 84 && line) {
        ctx.fillText(line, x + 42, ly);
        ly += 19;
        line = word;
      } else line = test;
    });
    if (line) { ctx.fillText(line, x + 42, ly); ly += 19; }
    cy = ly + 14;
  });
  ctx.restore();
  EF.drawButton(ctx, G, 540, y + h - 62, 200, 46, 'CLOSE  [H]', 'closeHelp',
    { primary: true, fontSize: 18 });
};

// -------------------------------------------------------- win / reward
EF.drawWin = function (ctx, G, timeMs) {
  screenBackdrop(ctx, G, timeMs, '#4a3418');
  EF.drawParticles(ctx, G);
  var campaign = G.campaignWon;
  bigTitle(ctx, campaign ? 'CAMPAIGN WON!' : 'WARDEN FELLED!', 74, 64);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '600 19px Georgia, serif';
  ctx.fillText(campaign
    ? 'All three Wardens bow. The flame of Emberfall is yours.'
    : EF.WARDENS[G.wardenIdx].name + ' falls. Choose a reward card for your deck.',
    640, 122);
  ctx.restore();
  suitRow(ctx, 156, 14);

  // Trophy: gold cup with suit gems.
  ctx.save();
  var tx = 640, ty = 196;
  ctx.fillStyle = '#f2b63c';
  ctx.beginPath();
  ctx.moveTo(tx - 44, ty);
  ctx.lineTo(tx + 44, ty);
  ctx.bezierCurveTo(tx + 40, ty + 52, tx + 18, ty + 66, tx, ty + 66);
  ctx.bezierCurveTo(tx - 18, ty + 66, tx - 40, ty + 52, tx - 44, ty);
  ctx.fill();
  ctx.strokeStyle = '#f2b63c';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(tx - 52, ty + 18, 18, Math.PI * 0.4, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(tx + 52, ty + 18, 18, Math.PI * 1.5, Math.PI * 0.6);
  ctx.stroke();
  ctx.fillStyle = '#d99a16';
  ctx.fillRect(tx - 8, ty + 64, 16, 22);
  ctx.fillRect(tx - 30, ty + 86, 60, 10);
  EF.suitShape(ctx, 'ember', tx, ty + 30, 16, '#e23b2e');
  ctx.restore();

  // Final stats.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(24,20,36,0.88)';
  EF.roundRect(ctx, 350, 306, 580, 54, 12);
  ctx.fill();
  ctx.strokeStyle = EF.PALETTE.panelEdge;
  ctx.lineWidth = 2;
  EF.roundRect(ctx, 350, 306, 580, 54, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 17px Verdana, sans-serif';
  ctx.fillText('Your HP ' + Math.max(0, G.player.hp) + ' / ' + G.player.maxHp +
    '   ·   Turns ' + G.turn +
    '   ·   Cards played ' + G.stats.player.played +
    '   ·   Attacks ' + G.stats.player.attacks, 640, 333);
  ctx.restore();

  if (!campaign && G.rewardChoices.length) {
    ctx.save();
    ctx.fillStyle = EF.PALETTE.goldBright;
    ctx.font = '900 20px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CHOOSE 1 REWARD CARD', 640, 386);
    ctx.restore();
    G.rewardChoices.forEach(function (id, i) {
      var x = 640 + (i - 1) * 196 - 82;
      var hover = G.mouse.x >= x && G.mouse.x <= x + 164 &&
        G.mouse.y >= 404 && G.mouse.y <= 630;
      EF.drawCardFace(ctx, EF.CARDS[id], x, hover ? 392 : 404, 164, 226,
        { glow: hover });
      EF.hit(G, x, 404, 164, 226, 'reward', { index: i });
    });
  } else {
    EF.drawButton(ctx, G, 500, 430, 280, 64, 'PLAY AGAIN', 'play',
      { primary: true, fontSize: 24 });
    EF.drawButton(ctx, G, 500, 512, 280, 54, 'TITLE SCREEN', 'title',
      { fontSize: 18 });
    ctx.save();
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '600 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Best campaign: ' + (G.bestWarden >= 3 ? 'all 3 Wardens felled'
      : G.bestWarden + ' of 3 Wardens felled'), 640, 606);
    ctx.restore();
  }
  EF.drawPops(ctx, G);
};

// --------------------------------------------------------------- loss
EF.drawLoss = function (ctx, G, timeMs) {
  screenBackdrop(ctx, G, timeMs, '#2a1a2e');
  bigTitle(ctx, 'THE FLAME GUTTERS…', 80, 58, '#c9bde0');
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '600 19px Georgia, serif';
  ctx.fillText(EF.WARDENS[G.wardenIdx].name + ' still stands at ' +
    Math.max(0, G.enemy.hp) + ' HP. Your hero falls — but embers remember.',
    640, 130);
  ctx.restore();

  // Fallen hero left, standing Warden right.
  EF.drawPortrait(ctx, 'player', 330, 176, 240, 250, true);
  EF.drawPortrait(ctx, EF.WARDENS[G.wardenIdx].suit, 710, 176, 240, 250, false);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ff8a7a';
  ctx.font = '900 21px Georgia, serif';
  ctx.fillText('YOU · 0 HP', 450, 452);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(EF.WARDENS[G.wardenIdx].name.toUpperCase() + ' · ' +
    Math.max(0, G.enemy.hp) + ' HP', 830, 452);
  ctx.fillStyle = 'rgba(24,20,36,0.88)';
  EF.roundRect(ctx, 390, 478, 500, 50, 12);
  ctx.fill();
  ctx.strokeStyle = EF.PALETTE.panelEdge;
  ctx.lineWidth = 2;
  EF.roundRect(ctx, 390, 478, 500, 50, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 16px Verdana, sans-serif';
  ctx.fillText('Turns survived ' + G.turn + '   ·   Cards played ' +
    G.stats.player.played + '   ·   Attacks ' + G.stats.player.attacks, 640, 503);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '600 16px Georgia, serif';
  ctx.fillText(G.lossTip || EF.TIPS[0], 640, 556);
  ctx.restore();

  EF.drawButton(ctx, G, 420, 586, 220, 60, '↻  REMATCH', 'rematch',
    { primary: true, fontSize: 23 });
  EF.drawButton(ctx, G, 660, 586, 220, 60, 'TITLE SCREEN', 'title',
    { fontSize: 18 });
  EF.drawParticles(ctx, G);
};

// -------------------------------------------------------------- pause
EF.drawPause = function (ctx, G) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,5,16,0.72)';
  ctx.fillRect(0, 0, EF.W, EF.H);
  ctx.fillStyle = '#221a36';
  EF.roundRect(ctx, 440, 216, 400, 288, 18);
  ctx.fill();
  ctx.strokeStyle = EF.PALETTE.gold;
  ctx.lineWidth = 3;
  EF.roundRect(ctx, 440, 216, 400, 288, 18);
  ctx.stroke();
  ctx.fillStyle = EF.PALETTE.goldBright;
  ctx.font = '900 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PAUSED', 640, 268);
  ctx.fillStyle = '#b8aad6';
  ctx.font = '600 14px Verdana, sans-serif';
  ctx.fillText('The embers wait for you.', 640, 302);
  ctx.restore();
  EF.drawButton(ctx, G, 520, 330, 240, 54, 'RESUME  [P]', 'pause',
    { primary: true, fontSize: 20 });
  EF.drawButton(ctx, G, 520, 396, 240, 48, EF.audio.muted ? 'UNMUTE  [M]' : 'MUTE  [M]',
    'mute', { fontSize: 17 });
  EF.drawButton(ctx, G, 520, 454, 240, 48, 'QUIT TO TITLE', 'title',
    { fontSize: 17 });
};
