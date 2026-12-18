// Emberfall Duels — particles, damage pops, banners, floating embers.
// One clear job: juice. Nothing here changes game state.
'use strict';
var EF = window.EF;

// Board geometry shared by rules (pop positions) and rendering.
EF.creatureCenter = function (lane, side) {
  var L = EF.LAYOUT;
  var x = L.laneXs[lane] + L.laneW / 2;
  var y = (side === 'enemy' ? L.enemyRowY : L.playerRowY) + L.creatureH / 2;
  return { x: x, y: y };
};

EF.initFx = function (G) {
  G.particles = [];
  G.pops = [];
  G.banner = null;
  G.heroFlash = { player: 0, enemy: 0 };
  G.shake = 0;
};

// A burst of sparks. Frozen solid in shot mode (seeded, no motion).
EF.burst = function (G, x, y, color, count) {
  var rng = G.shot ? EF.seeded(x * 7 + y * 13 + count) : Math.random;
  for (var i = 0; i < count; i++) {
    var angle = rng() * Math.PI * 2;
    var speed = 40 + rng() * 160;
    G.particles.push({
      x: x, y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0, maxLife: 0.5 + rng() * 0.6,
      size: 2 + rng() * 4,
      color: color,
      gravity: 220
    });
  }
  if (G.particles.length > 420) {
    G.particles.splice(0, G.particles.length - 420);
  }
};

// Expanding ring when a creature is summoned.
EF.ringBurst = function (G, x, y, color) {
  G.particles.push({
    x: x, y: y, vx: 0, vy: 0, life: 0, maxLife: 0.55,
    size: 8, color: color, ring: true, gravity: 0
  });
  EF.burst(G, x, y + 60, color, 16);
};

// Floating combat text: damage numbers, SHIELD!, ROOTED, PIERCE.
EF.popText = function (G, x, y, text, color, size) {
  G.pops.push({
    x: x, y: y, text: text, color: color,
    size: size || 26, life: 0, maxLife: 1.15
  });
};

EF.heroPop = function (G, side, text, color) {
  var y = side === 'player' ? 500 : 36;
  EF.popText(G, 108, y, text, color, 34);
  if (text.charAt(0) === '-') G.shake = Math.max(G.shake, 5);
};

// Centre banner sweep: combos, turn changes, Echo.
EF.showBanner = function (G, text, color) {
  G.banner = { text: text, color: color || EF.PALETTE.goldBright, life: 0, maxLife: 1.9 };
};

// Win confetti: a rain of embers in all four suit colours.
EF.confettiEmbers = function (G) {
  var colors = ['#ff7a2f', '#7fd0ff', '#9be15d', '#ffd76a', '#ffffff'];
  var rng = G.shot ? EF.seeded(4242) : Math.random;
  for (var i = 0; i < 160; i++) {
    G.particles.push({
      x: rng() * EF.W,
      y: -20 - rng() * 320,
      vx: (rng() - 0.5) * 60,
      vy: 70 + rng() * 130,
      life: G.shot ? rng() * 1.6 : 0,
      maxLife: 3.4,
      size: 2.5 + rng() * 4.5,
      color: colors[Math.floor(rng() * colors.length)],
      gravity: 26,
      confetti: true
    });
  }
};

// Advance all effects by dt seconds (never called in shot mode).
EF.updateFx = function (G, dt) {
  var i, p;
  for (i = G.particles.length - 1; i >= 0; i--) {
    p = G.particles[i];
    p.life += dt;
    if (p.life >= p.maxLife) { G.particles.splice(i, 1); continue; }
    p.vy += (p.gravity || 0) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  for (i = G.pops.length - 1; i >= 0; i--) {
    G.pops[i].life += dt;
    if (G.pops[i].life >= G.pops[i].maxLife) G.pops.splice(i, 1);
  }
  if (G.banner) {
    G.banner.life += dt;
    if (G.banner.life >= G.banner.maxLife) G.banner = null;
  }
  G.heroFlash.player = Math.max(0, G.heroFlash.player - dt * 2.2);
  G.heroFlash.enemy = Math.max(0, G.heroFlash.enemy - dt * 2.2);
  G.shake = Math.max(0, G.shake - dt * 26);
  for (i = 0; i < EF.RULES.lanes; i++) {
    ['player', 'enemy'].forEach(function (side) {
      var c = G.lanes[i][side];
      if (!c) return;
      c.anim = Math.min(1, c.anim + dt * 3.2);
      c.lunge = Math.max(0, c.lunge - dt * 3.4);
      c.flash = Math.max(0, c.flash - dt * 3);
    });
  }
};

EF.drawParticles = function (ctx, G) {
  for (var i = 0; i < G.particles.length; i++) {
    var p = G.particles[i];
    var t = p.life / p.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - t);
    if (p.ring) {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 4 * (1 - t) + 1;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 62, 20 + t * 74, 8 + t * 26, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (p.confetti ? 1 : 1 - t * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
};

EF.drawPops = function (ctx, G) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (var i = 0; i < G.pops.length; i++) {
    var p = G.pops[i];
    var t = p.life / p.maxLife;
    var rise = EF.easeOut(Math.min(1, t * 1.6)) * 44;
    var scale = t < 0.16 ? 0.6 + (t / 0.16) * 0.55 : 1.15 - Math.max(0, t - 0.16) * 0.18;
    ctx.globalAlpha = t > 0.72 ? Math.max(0, 1 - (t - 0.72) / 0.28) : 1;
    ctx.font = '900 ' + Math.round(p.size * scale) + 'px Verdana, sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(20,10,16,0.9)';
    ctx.strokeText(p.text, p.x, p.y - rise);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y - rise);
  }
  ctx.restore();
};

EF.drawBanner = function (ctx, G) {
  if (!G.banner) return;
  var b = G.banner;
  var t = b.life / b.maxLife;
  var slide = t < 0.16 ? EF.easeOut(t / 0.16) : (t > 0.82 ? 1 - (t - 0.82) / 0.18 : 1);
  var y = EF.LAYOUT.bannerY;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, slide));
  var w = Math.max(420, b.text.length * 15.5 + 64);
  var x = EF.W / 2 - (w / 2) * slide;
  ctx.fillStyle = 'rgba(18,12,24,0.92)';
  ctx.strokeStyle = b.color;
  ctx.lineWidth = 3;
  EF.roundRect(ctx, x, y - 23, w * slide, 46, 14);
  ctx.fill();
  ctx.stroke();
  if (slide > 0.55) {
    ctx.fillStyle = b.color;
    ctx.font = '900 27px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.text, EF.W / 2, y + 1);
  }
  ctx.restore();
};

// Ambient floating embers over the stone table. Position is a pure
// function of time + index, so a frozen shot time freezes them too.
EF.drawAmbientEmbers = function (ctx, timeMs) {
  var rng = EF.seeded(777);
  ctx.save();
  for (var i = 0; i < 46; i++) {
    var baseX = rng() * EF.W;
    var speed = 9 + rng() * 20;
    var size = 1.2 + rng() * 2.6;
    var sway = 14 + rng() * 30;
    var phase = rng() * Math.PI * 2;
    var y = EF.H - ((timeMs / 1000 * speed + phase * 90) % (EF.H + 40));
    var x = baseX + Math.sin(timeMs / 1400 + phase) * sway;
    ctx.globalAlpha = 0.16 + 0.3 * (0.5 + 0.5 * Math.sin(timeMs / 500 + phase * 3));
    ctx.fillStyle = i % 5 === 0 ? '#ffd76a' : '#ff8a3c';
    ctx.shadowColor = '#ff7a2f';
    ctx.shadowBlur = 7;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
};
