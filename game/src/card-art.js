// Emberfall Duels — painted-by-code card faces, backs and portraits.
// One clear job: how a card looks. No images, no emoji, only shapes.
'use strict';
var EF = window.EF;

EF.roundRect = function (ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
};

function ell(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}
function circ(ctx, x, y, r, color) { ell(ctx, x, y, r, r, color); }
function tri(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}
function poly(ctx, pts, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
}

// The four suit shapes: flame-triangle, wave-drop, leaf, 4-point star.
EF.suitShape = function (ctx, suit, x, y, size, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.translate(x, y);
  var s = size;
  ctx.beginPath();
  if (suit === 'ember') {
    // Flame: teardrop leaning right with a licked tip.
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.75, -s * 0.25, s * 0.8, s * 0.45, s * 0.42, s * 0.8);
    ctx.bezierCurveTo(s * 0.15, s * 1.02, -s * 0.45, s * 1.0, -s * 0.62, s * 0.55);
    ctx.bezierCurveTo(-s * 0.8, s * 0.05, -s * 0.35, -s * 0.35, 0, -s);
  } else if (suit === 'tide') {
    // Drop with a wave notch.
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.72, -s * 0.1, s * 0.82, s * 0.35, s * 0.6, s * 0.72);
    ctx.bezierCurveTo(s * 0.3, s * 1.05, -s * 0.3, s * 1.05, -s * 0.6, s * 0.72);
    ctx.bezierCurveTo(-s * 0.82, s * 0.35, -s * 0.72, -s * 0.1, 0, -s);
  } else if (suit === 'thorn') {
    // Leaf with a pointed tip and curved belly.
    ctx.moveTo(s * 0.75, -s * 0.9);
    ctx.bezierCurveTo(s * 0.85, s * 0.25, s * 0.2, s * 0.85, -s * 0.7, s * 0.9);
    ctx.bezierCurveTo(-s * 0.8, -s * 0.2, -s * 0.1, -s * 0.8, s * 0.75, -s * 0.9);
  } else {
    // Four-point star.
    for (var i = 0; i < 8; i++) {
      var r = i % 2 === 0 ? s : s * 0.34;
      var a = -Math.PI / 2 + i * Math.PI / 4;
      var px = Math.cos(a) * r;
      var py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  ctx.fill();
  // Inner highlight so the shape reads at thumbnail size.
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-s * 0.22, -s * 0.28, s * 0.2, s * 0.34, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

// Suit motif backdrop inside the art window.
function suitBackdrop(ctx, suit, x, y, w, h, rng) {
  var S = EF.SUITS[suit];
  var grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, S.dark);
  grad.addColorStop(0.55, S.color);
  grad.addColorStop(1, S.light);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  var i;
  if (suit === 'ember') {
    for (i = 0; i < 9; i++) {
      var fx = x + (i / 8) * w + (rng() - 0.5) * 8;
      var fh = h * (0.35 + rng() * 0.5);
      ctx.globalAlpha = 0.28 + rng() * 0.3;
      EF.suitShape(ctx, 'ember', fx, y + h - fh / 2, fh * 0.42,
        i % 2 ? '#ffd76a' : '#ff7a2f');
    }
  } else if (suit === 'tide') {
    for (i = 0; i < 5; i++) {
      ctx.globalAlpha = 0.22 + i * 0.07;
      ctx.strokeStyle = i % 2 ? '#bfe9ff' : '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (var px = 0; px <= w; px += 6) {
        var py = y + h * (0.25 + i * 0.17) + Math.sin(px / 16 + i * 1.7) * 5;
        if (px === 0) ctx.moveTo(x + px, py); else ctx.lineTo(x + px, py);
      }
      ctx.stroke();
    }
    circ(ctx, x + w * 0.78, y + h * 0.24, h * 0.16, 'rgba(255,255,255,0.75)');
  } else if (suit === 'thorn') {
    for (i = 0; i < 12; i++) {
      ctx.globalAlpha = 0.25 + rng() * 0.35;
      EF.suitShape(ctx, 'thorn', x + rng() * w, y + rng() * h,
        6 + rng() * 10, i % 2 ? '#c9f29b' : '#1d5c30');
    }
    ctx.globalAlpha = 0.5;
    ell(ctx, x + w / 2, y + h + 6, w * 0.72, h * 0.34, '#14502a');
  } else {
    for (i = 0; i < 26; i++) {
      ctx.globalAlpha = 0.35 + rng() * 0.6;
      EF.suitShape(ctx, 'star', x + rng() * w, y + rng() * h * 0.85,
        2.5 + rng() * 5, '#fff3c4');
    }
    ctx.globalAlpha = 0.9;
    circ(ctx, x + w * 0.8, y + h * 0.26, h * 0.17, '#ffeeb0');
    circ(ctx, x + w * 0.8 + h * 0.09, y + h * 0.2, h * 0.14, S.color);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// Creature / spell silhouettes, painted per art family. Dark body,
// suit-light rim and glowing eyes so they read small.
function paintArt(ctx, card, x, y, w, h) {
  var S = EF.SUITS[card.suit];
  var rng = EF.seeded(card.id.length * 131 + card.cost * 17);
  suitBackdrop(ctx, card.suit, x, y, w, h, rng);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  var cx = x + w / 2;
  var cy = y + h * 0.56;
  var u = h / 62; // unit scale
  var body = '#241a2e';
  var rim = S.light;
  var eye = '#ffe9a8';

  function eyes(ex, ey, gap, r) {
    circ(ctx, ex - gap, ey, r, eye);
    circ(ctx, ex + gap, ey, r, eye);
  }
  function wings(spread, lift, color) {
    poly(ctx, [[cx - 6 * u, cy - 6 * u], [cx - spread * u, cy - lift * u],
      [cx - (spread - 8) * u, cy + 8 * u], [cx - 8 * u, cy + 10 * u]], color);
    poly(ctx, [[cx + 6 * u, cy - 6 * u], [cx + spread * u, cy - lift * u],
      [cx + (spread - 8) * u, cy + 8 * u], [cx + 8 * u, cy + 10 * u]], color);
  }
  function horns(len, color) {
    tri(ctx, cx - 10 * u, cy - 20 * u, cx - (10 + len) * u, cy - (20 + len) * u,
      cx - 3 * u, cy - 24 * u, color);
    tri(ctx, cx + 10 * u, cy - 20 * u, cx + (10 + len) * u, cy - (20 + len) * u,
      cx + 3 * u, cy - 24 * u, color);
  }
  function quadruped(headR, earLen) {
    ell(ctx, cx, cy + 8 * u, 24 * u, 13 * u, body);                 // body
    circ(ctx, cx + 24 * u, cy - 4 * u, headR * u, body);            // head
    tri(ctx, cx + 18 * u, cy - 12 * u, cx + 16 * u, cy - (12 + earLen) * u,
      cx + 24 * u, cy - 12 * u, body);                              // ear
    tri(ctx, cx - 22 * u, cy + 2 * u, cx - 38 * u, cy - 12 * u,
      cx - 18 * u, cy + 12 * u, body);                              // tail
    [-16, -6, 12, 20].forEach(function (lx) {
      ctx.fillStyle = body;
      ctx.fillRect(cx + lx * u - 2.4 * u, cy + 14 * u, 4.8 * u, 14 * u);
    });
    circ(ctx, cx + 28 * u, cy - 6 * u, 2.2 * u, eye);
    ctx.strokeStyle = rim; ctx.lineWidth = 2 * u;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 6 * u, 24 * u, 13 * u, 0, Math.PI * 1.05, Math.PI * 1.75);
    ctx.stroke();
  }
  function humanoid(shieldSide) {
    poly(ctx, [[cx - 13 * u, cy + 28 * u], [cx - 9 * u, cy - 8 * u],
      [cx + 9 * u, cy - 8 * u], [cx + 13 * u, cy + 28 * u]], body); // robe
    circ(ctx, cx, cy - 16 * u, 9.5 * u, body);                       // head
    ctx.strokeStyle = rim; ctx.lineWidth = 2.4 * u;
    ctx.beginPath();
    ctx.moveTo(cx - 9 * u, cy - 6 * u);
    ctx.lineTo(cx - 15 * u, cy + 12 * u);
    ctx.moveTo(cx + 9 * u, cy - 6 * u);
    ctx.lineTo(cx + 15 * u, cy + 12 * u);
    ctx.stroke();
    if (shieldSide) {
      poly(ctx, [[cx + 12 * u, cy - 12 * u], [cx + 30 * u, cy - 8 * u],
        [cx + 28 * u, cy + 14 * u], [cx + 20 * u, cy + 24 * u],
        [cx + 12 * u, cy + 14 * u]], S.dark);
      EF.suitShape(ctx, card.suit, cx + 20 * u, cy + 2 * u, 7 * u, rim);
    }
    eyes(cx, cy - 16 * u, 3.6 * u, 1.7 * u);
  }
  function serpent(big) {
    ctx.strokeStyle = body;
    ctx.lineWidth = (big ? 15 : 10) * u;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 8 * u, y + h - 8 * u);
    ctx.bezierCurveTo(cx - 26 * u, cy + 16 * u, cx + 24 * u, cy + 20 * u,
      cx - 6 * u, cy - 2 * u);
    ctx.bezierCurveTo(cx - 22 * u, cy - 16 * u, cx + 10 * u, cy - 20 * u,
      cx + 18 * u, cy - 14 * u);
    ctx.stroke();
    circ(ctx, cx + 20 * u, cy - 15 * u, (big ? 10 : 8) * u, body);
    tri(ctx, cx + 14 * u, cy - 22 * u, cx + 8 * u, cy - 34 * u,
      cx + 20 * u, cy - 24 * u, rim);                               // fin
    circ(ctx, cx + 23 * u, cy - 17 * u, 2 * u, eye);
  }

  switch (card.art) {
    case 'imp':
      horns(9, rim);
      ell(ctx, cx, cy + 6 * u, 13 * u, 16 * u, body);
      circ(ctx, cx, cy - 14 * u, 10 * u, body);
      tri(ctx, cx - 12 * u, cy + 2 * u, cx - 30 * u, cy - 8 * u, cx - 12 * u, cy + 14 * u, S.dark);
      tri(ctx, cx + 12 * u, cy + 2 * u, cx + 30 * u, cy - 8 * u, cx + 12 * u, cy + 14 * u, S.dark);
      eyes(cx, cy - 14 * u, 4 * u, 2 * u);
      EF.suitShape(ctx, 'ember', cx, cy + 8 * u, 7 * u, '#ffb35c');
      break;
    case 'hound': quadruped(10, 8); EF.suitShape(ctx, 'ember', cx - 2 * u, cy + 4 * u, 7 * u, '#ff9a5c'); break;
    case 'pup': quadruped(11, 12); EF.suitShape(ctx, 'thorn', cx, cy + 4 * u, 7 * u, '#9be15d'); break;
    case 'fox':
      quadruped(10, 14);
      tri(ctx, cx - 22 * u, cy + 4 * u, cx - 44 * u, cy - 6 * u, cx - 20 * u, cy + 14 * u, S.dark);
      EF.suitShape(ctx, 'star', cx + 2 * u, cy + 2 * u, 7 * u, '#ffe08a');
      break;
    case 'knight':
      humanoid(true);
      poly(ctx, [[cx - 3 * u, cy - 26 * u], [cx + 12 * u, cy - 34 * u],
        [cx + 4 * u, cy - 20 * u]], '#ff7a2f');                      // plume
      ctx.strokeStyle = '#e8eef7'; ctx.lineWidth = 3.4 * u;
      ctx.beginPath();
      ctx.moveTo(cx - 15 * u, cy + 12 * u);
      ctx.lineTo(cx - 26 * u, cy - 16 * u);
      ctx.stroke();
      break;
    case 'guard': humanoid(true); break;
    case 'grove':
      humanoid(false);
      for (var gi = 0; gi < 7; gi++) {
        EF.suitShape(ctx, 'thorn', cx + (gi - 3) * 8 * u,
          cy - 26 * u - Math.abs(gi - 3) * -2 * u, 7 * u, gi % 2 ? '#2e9e4f' : '#9be15d');
      }
      break;
    case 'healer':
      humanoid(false);
      ctx.strokeStyle = '#d9c9a8'; ctx.lineWidth = 3 * u;
      ctx.beginPath();
      ctx.moveTo(cx + 16 * u, cy + 26 * u);
      ctx.lineTo(cx + 16 * u, cy - 22 * u);
      ctx.stroke();
      EF.suitShape(ctx, 'tide', cx + 16 * u, cy - 27 * u, 7 * u, '#bfe9ff');
      break;
    case 'oracle':
      humanoid(false);
      EF.suitShape(ctx, 'star', cx, cy - 30 * u, 9 * u, '#ffe08a');
      circ(ctx, cx, cy + 10 * u, 7 * u, 'rgba(255,224,138,0.9)');
      break;
    case 'archer':
      humanoid(false);
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3.4 * u;
      ctx.beginPath();
      ctx.arc(cx + 18 * u, cy, 20 * u, -1.25, 1.25);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4 * u;
      ctx.beginPath();
      ctx.moveTo(cx + 18 * u + Math.cos(-1.25) * 20 * u, cy + Math.sin(-1.25) * 20 * u);
      ctx.lineTo(cx + 18 * u + Math.cos(1.25) * 20 * u, cy + Math.sin(1.25) * 20 * u);
      ctx.stroke();
      break;
    case 'brute':
      horns(12, '#e8d3a8');
      ell(ctx, cx, cy + 10 * u, 22 * u, 20 * u, body);
      circ(ctx, cx, cy - 14 * u, 12 * u, body);
      ell(ctx, cx - 24 * u, cy + 8 * u, 9 * u, 16 * u, body);
      ell(ctx, cx + 24 * u, cy + 8 * u, 9 * u, 16 * u, body);
      ctx.strokeStyle = '#ffb35c'; ctx.lineWidth = 2.6 * u;
      ctx.beginPath();
      ctx.moveTo(cx - 12 * u, cy - 2 * u); ctx.lineTo(cx - 4 * u, cy + 8 * u);
      ctx.lineTo(cx - 10 * u, cy + 18 * u);
      ctx.moveTo(cx + 8 * u, cy); ctx.lineTo(cx + 14 * u, cy + 12 * u);
      ctx.stroke();
      eyes(cx, cy - 14 * u, 4.6 * u, 2.2 * u);
      break;
    case 'giant':
      ell(ctx, cx, cy + 12 * u, 20 * u, 19 * u, body);
      circ(ctx, cx, cy - 14 * u, 11 * u, body);
      for (var ti = 0; ti < 6; ti++) {
        EF.suitShape(ctx, 'thorn', cx + (ti - 2.5) * 10 * u, cy - 28 * u,
          8 * u, ti % 2 ? '#2e9e4f' : '#9be15d');
      }
      ctx.strokeStyle = '#5a3d22'; ctx.lineWidth = 4 * u;
      ctx.beginPath();
      ctx.moveTo(cx - 18 * u, cy); ctx.lineTo(cx - 30 * u, cy + 24 * u);
      ctx.moveTo(cx + 18 * u, cy); ctx.lineTo(cx + 30 * u, cy + 24 * u);
      ctx.stroke();
      eyes(cx, cy - 14 * u, 4.2 * u, 2 * u);
      break;
    case 'phoenix':
      wings(40, 26, S.dark);
      ell(ctx, cx, cy + 4 * u, 11 * u, 17 * u, body);
      circ(ctx, cx, cy - 16 * u, 8 * u, body);
      tri(ctx, cx - 3 * u, cy - 14 * u, cx + 12 * u, cy - 11 * u, cx - 2 * u, cy - 8 * u, '#ffd76a');
      for (var pi = -2; pi <= 2; pi++) {
        EF.suitShape(ctx, 'ember', cx + pi * 7 * u, cy + 24 * u, 8 * u,
          pi % 2 ? '#ff7a2f' : '#ffd76a');
      }
      eyes(cx, cy - 17 * u, 3.2 * u, 1.8 * u);
      break;
    case 'dragon':
      wings(46, 34, S.dark);
      wings(38, 24, '#8a5d08');
      tri(ctx, cx - 12 * u, cy + 14 * u, cx - 44 * u, cy + 26 * u, cx - 8 * u, cy + 24 * u, body);
      ell(ctx, cx, cy + 8 * u, 18 * u, 16 * u, body);
      ell(ctx, cx + 2 * u, cy + 12 * u, 10 * u, 11 * u, '#d99a16');
      circ(ctx, cx + 16 * u, cy - 14 * u, 11 * u, body);
      poly(ctx, [[cx + 20 * u, cy - 10 * u], [cx + 34 * u, cy - 6 * u],
        [cx + 21 * u, cy - 2 * u]], body);
      tri(ctx, cx + 10 * u, cy - 22 * u, cx + 4 * u, cy - 36 * u, cx + 16 * u, cy - 24 * u, '#ffe08a');
      tri(ctx, cx + 20 * u, cy - 23 * u, cx + 18 * u, cy - 37 * u, cx + 25 * u, cy - 24 * u, '#ffe08a');
      EF.suitShape(ctx, 'star', cx + 2 * u, cy + 8 * u, 8 * u, '#fff3c4');
      circ(ctx, cx + 19 * u, cy - 16 * u, 2.4 * u, eye);
      break;
    case 'moth':
      ell(ctx, cx - 20 * u, cy - 6 * u, 19 * u, 11 * u, 'rgba(255,224,138,0.85)');
      ell(ctx, cx + 20 * u, cy - 6 * u, 19 * u, 11 * u, 'rgba(255,224,138,0.85)');
      ell(ctx, cx - 16 * u, cy + 12 * u, 14 * u, 8 * u, 'rgba(217,154,22,0.8)');
      ell(ctx, cx + 16 * u, cy + 12 * u, 14 * u, 8 * u, 'rgba(217,154,22,0.8)');
      ell(ctx, cx, cy + 4 * u, 7 * u, 16 * u, body);
      circ(ctx, cx, cy - 14 * u, 7 * u, body);
      eyes(cx, cy - 14 * u, 3 * u, 1.8 * u);
      break;
    case 'sprite':
      wings(30, 18, 'rgba(127,208,255,0.75)');
      ell(ctx, cx, cy + 4 * u, 10 * u, 15 * u, body);
      circ(ctx, cx, cy - 14 * u, 9 * u, body);
      EF.suitShape(ctx, 'tide', cx, cy - 28 * u, 8 * u, '#bfe9ff');
      eyes(cx, cy - 14 * u, 3.6 * u, 1.9 * u);
      break;
    case 'eel': serpent(false); break;
    case 'leviathan': serpent(true); break;
    case 'bloom':
      ctx.strokeStyle = '#176332'; ctx.lineWidth = 5 * u;
      ctx.beginPath();
      ctx.moveTo(cx, y + h - 4 * u);
      ctx.quadraticCurveTo(cx - 8 * u, cy + 14 * u, cx, cy + 2 * u);
      ctx.stroke();
      for (var bi = 0; bi < 6; bi++) {
        var ba = bi * Math.PI / 3;
        ell(ctx, cx + Math.cos(ba) * 15 * u, cy - 8 * u + Math.sin(ba) * 13 * u,
          10 * u, 7 * u, bi % 2 ? '#e23b2e' : '#ff7a2f');
      }
      circ(ctx, cx, cy - 8 * u, 9 * u, '#ffd76a');
      eyes(cx, cy - 8 * u, 3.4 * u, 1.8 * u);
      EF.suitShape(ctx, 'thorn', cx - 16 * u, cy + 20 * u, 8 * u, '#9be15d');
      EF.suitShape(ctx, 'thorn', cx + 16 * u, cy + 24 * u, 8 * u, '#2e9e4f');
      break;
    case 'rider':
      quadruped(9, 10);
      ell(ctx, cx - 2 * u, cy - 14 * u, 8 * u, 13 * u, body);
      circ(ctx, cx - 2 * u, cy - 30 * u, 7 * u, body);
      ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 3 * u;
      ctx.beginPath();
      ctx.moveTo(cx + 4 * u, cy - 18 * u);
      ctx.lineTo(cx + 30 * u, cy - 34 * u);
      ctx.stroke();
      EF.suitShape(ctx, 'star', cx + 32 * u, cy - 36 * u, 8 * u, '#ffe08a');
      break;
    case 'bolt':
      poly(ctx, [[cx + 8 * u, y + 4 * u], [cx - 16 * u, cy + 4 * u],
        [cx - 2 * u, cy + 4 * u], [cx - 10 * u, y + h - 4 * u],
        [cx + 18 * u, cy - 6 * u], [cx + 3 * u, cy - 6 * u]], '#ffd76a');
      break;
    case 'eruption':
      poly(ctx, [[cx - 38 * u, y + h], [cx - 12 * u, cy - 6 * u],
        [cx + 12 * u, cy - 6 * u], [cx + 38 * u, y + h]], '#3a2b3f');
      ell(ctx, cx, cy - 8 * u, 14 * u, 6 * u, '#ff7a2f');
      for (var ei = -2; ei <= 2; ei++) {
        EF.suitShape(ctx, 'ember', cx + ei * 11 * u, cy - 24 * u - Math.abs(ei) * -4 * u,
          9 * u, ei % 2 ? '#ffd76a' : '#ff7a2f');
      }
      break;
    case 'wave':
      ctx.strokeStyle = '#eaf7ff'; ctx.lineWidth = 7 * u; ctx.lineCap = 'round';
      for (var wi = 0; wi < 3; wi++) {
        ctx.beginPath();
        ctx.arc(cx - 14 * u + wi * 14 * u, cy + 6 * u - wi * 8 * u, 20 * u,
          Math.PI * 1.05, Math.PI * 1.95);
        ctx.stroke();
      }
      EF.suitShape(ctx, 'tide', cx + 24 * u, cy - 22 * u, 10 * u, '#bfe9ff');
      break;
    case 'vines':
      ctx.strokeStyle = '#14502a'; ctx.lineWidth = 5 * u; ctx.lineCap = 'round';
      for (var vi = -2; vi <= 2; vi++) {
        ctx.beginPath();
        ctx.moveTo(cx + vi * 14 * u, y + h);
        ctx.bezierCurveTo(cx + vi * 22 * u, cy + 12 * u,
          cx + vi * 4 * u, cy - 8 * u, cx + vi * 12 * u, y + 8 * u);
        ctx.stroke();
        EF.suitShape(ctx, 'thorn', cx + vi * 13 * u, cy - 6 * u, 7 * u, '#9be15d');
      }
      break;
    case 'fallingstar':
      ctx.strokeStyle = 'rgba(255,224,138,0.8)'; ctx.lineWidth = 5 * u;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 12 * u, y + 8 * u);
      ctx.lineTo(cx + 8 * u, cy + 4 * u);
      ctx.stroke();
      EF.suitShape(ctx, 'star', cx + 14 * u, cy + 8 * u, 18 * u, '#ffe08a');
      circ(ctx, cx + 14 * u, cy + 8 * u, 6 * u, '#ffffff');
      break;
    case 'dawn':
      circ(ctx, cx, cy + 16 * u, 22 * u, '#ffd76a');
      ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 4 * u; ctx.lineCap = 'round';
      for (var di = 0; di < 7; di++) {
        var da = Math.PI + di * Math.PI / 6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(da) * 28 * u, cy + 16 * u + Math.sin(da) * 28 * u);
        ctx.lineTo(cx + Math.cos(da) * 38 * u, cy + 16 * u + Math.sin(da) * 38 * u);
        ctx.stroke();
      }
      ell(ctx, cx, y + h + 8 * u, w * 0.7, 18 * u, '#8a5d08');
      break;
    default:
      ell(ctx, cx, cy + 6 * u, 16 * u, 18 * u, body);
      circ(ctx, cx, cy - 14 * u, 10 * u, body);
      eyes(cx, cy - 14 * u, 4 * u, 2 * u);
  }
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  var words = text.split(' ');
  var lines = [];
  var line = '';
  for (var i = 0; i < words.length; i++) {
    var test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

// Draw a full card face. opts: {cost, dim, glow, lift, power, hp,
// maxHp, shield, rooted, sick, ready, angle}
EF.drawCardFace = function (ctx, card, x, y, w, h, opts) {
  opts = opts || {};
  var S = EF.SUITS[card.suit];
  var k = w / 128; // scale unit; base card is 128x176
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (opts.angle) ctx.rotate(opts.angle);
  ctx.translate(-w / 2, -h / 2);

  // Shadow + frame.
  ctx.fillStyle = 'rgba(5,3,10,0.55)';
  EF.roundRect(ctx, 3 * k, 6 * k, w, h, 12 * k);
  ctx.fill();
  var frameGrad = ctx.createLinearGradient(0, 0, 0, h);
  frameGrad.addColorStop(0, S.light);
  frameGrad.addColorStop(0.35, S.frame);
  frameGrad.addColorStop(1, S.dark);
  ctx.fillStyle = frameGrad;
  EF.roundRect(ctx, 0, 0, w, h, 12 * k);
  ctx.fill();
  if (opts.glow) {
    ctx.strokeStyle = EF.PALETTE.goldBright;
    ctx.lineWidth = 4 * k;
    ctx.shadowColor = EF.PALETTE.goldBright;
    ctx.shadowBlur = 18 * k;
    EF.roundRect(ctx, 1.5 * k, 1.5 * k, w - 3 * k, h - 3 * k, 11 * k);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  // Cream inner face.
  ctx.fillStyle = EF.PALETTE.cream;
  EF.roundRect(ctx, 5 * k, 5 * k, w - 10 * k, h - 10 * k, 9 * k);
  ctx.fill();

  // Name banner.
  ctx.fillStyle = S.dark;
  EF.roundRect(ctx, 8 * k, 8 * k, w - 16 * k, 24 * k, 6 * k);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  var nameSize = 14.5 * k;
  ctx.font = '800 ' + Math.round(nameSize) + 'px Georgia, serif';
  while (ctx.measureText(card.name).width > w - 60 * k && nameSize > 9 * k) {
    nameSize -= 0.7 * k;
    ctx.font = '800 ' + Math.round(nameSize) + 'px Georgia, serif';
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.name, w / 2 + 3 * k, 20.5 * k);

  // Cost gem (top-left, overlapping the banner).
  var cost = opts.cost != null ? opts.cost : card.cost;
  var discounted = cost < card.cost;
  circ(ctx, 17 * k, 19 * k, 14.5 * k, discounted ? '#2e9e4f' : '#31549e');
  ctx.strokeStyle = '#dbe9ff';
  ctx.lineWidth = 2.4 * k;
  ctx.beginPath();
  ctx.arc(17 * k, 19 * k, 14.5 * k, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 ' + Math.round(19 * k) + 'px Verdana, sans-serif';
  ctx.fillText(String(cost), 17 * k, 20 * k);

  // Suit shape (top-right).
  EF.suitShape(ctx, card.suit, w - 17 * k, 20 * k, 10.5 * k, S.light);

  // Art window.
  var ax = 9 * k, ay = 35 * k, aw = w - 18 * k, ah = 54 * k;
  ctx.save();
  EF.roundRect(ctx, ax, ay, aw, ah, 6 * k);
  ctx.clip();
  paintArt(ctx, card, ax, ay, aw, ah);
  ctx.restore();
  ctx.strokeStyle = S.dark;
  ctx.lineWidth = 2 * k;
  EF.roundRect(ctx, ax, ay, aw, ah, 6 * k);
  ctx.stroke();

  // Type line.
  ctx.fillStyle = S.dark;
  ctx.font = '800 ' + Math.round(10.5 * k) + 'px Verdana, sans-serif';
  ctx.textAlign = 'left';
  var typeLine = S.name.toUpperCase() + ' ' +
    (card.type === 'creature' ? 'CREATURE' : 'SPELL') +
    (card.keywords.length ? ' · ' + card.keywords.join(' · ').toUpperCase() : '');
  ctx.fillText(typeLine, 11 * k, 99 * k, w - 20 * k);

  // Rules text box.
  ctx.fillStyle = EF.PALETTE.creamDim;
  EF.roundRect(ctx, 9 * k, 105 * k, w - 18 * k, 44 * k, 5 * k);
  ctx.fill();
  ctx.fillStyle = EF.PALETTE.ink;
  ctx.font = '600 ' + Math.round(11 * k) + 'px Verdana, sans-serif';
  var textWidth = card.type === 'creature' ? w - 62 * k : w - 30 * k;
  var lines = wrapText(ctx, card.text, textWidth);
  for (var i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], 14 * k, (116 + i * 12.5) * k);
  }

  // Power / Health badges, or a suit medallion for spells.
  if (card.type === 'creature') {
    var power = opts.power != null ? opts.power : card.power;
    var hp = opts.hp != null ? opts.hp : card.health;
    var hurt = opts.maxHp != null && hp < opts.maxHp;
    // Power: red sword disc, bottom-left.
    circ(ctx, 19 * k, h - 17 * k, 15.5 * k, '#c22e22');
    ctx.strokeStyle = '#ffd9d2'; ctx.lineWidth = 2.4 * k;
    ctx.beginPath(); ctx.arc(19 * k, h - 17 * k, 15.5 * k, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 ' + Math.round(20 * k) + 'px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(power), 19 * k, h - 21 * k);
    ctx.font = '800 ' + Math.round(8 * k) + 'px Verdana, sans-serif';
    ctx.fillText('PWR', 19 * k, h - 8 * k);
    // Health: green heart disc, bottom-right.
    circ(ctx, w - 19 * k, h - 17 * k, 15.5 * k, hurt ? '#b02a1e' : '#2e8f47');
    ctx.strokeStyle = '#d8ffd9';
    ctx.beginPath(); ctx.arc(w - 19 * k, h - 17 * k, 15.5 * k, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 ' + Math.round(20 * k) + 'px Verdana, sans-serif';
    ctx.fillText(String(hp), w - 19 * k, h - 21 * k);
    ctx.font = '800 ' + Math.round(8 * k) + 'px Verdana, sans-serif';
    ctx.fillText('HP', w - 19 * k, h - 8 * k);
  } else {
    circ(ctx, w / 2, h - 17 * k, 14 * k, S.frame);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2 * k;
    ctx.beginPath(); ctx.arc(w / 2, h - 17 * k, 14 * k, 0, Math.PI * 2); ctx.stroke();
    EF.suitShape(ctx, card.suit, w / 2, h - 17 * k, 9 * k, '#ffffff');
  }

  // Status pips on board creatures.
  if (opts.shield) {
    poly(ctx, [[w / 2 - 13 * k, 34 * k], [w / 2 + 13 * k, 34 * k],
      [w / 2 + 11 * k, 52 * k], [w / 2, 60 * k], [w / 2 - 11 * k, 52 * k]],
      'rgba(159,216,255,0.95)');
    ctx.fillStyle = '#124a82';
    ctx.font = '900 ' + Math.round(10 * k) + 'px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SHD', w / 2, 45 * k);
  }
  if (opts.rooted) {
    ctx.fillStyle = 'rgba(23,99,50,0.95)';
    EF.roundRect(ctx, w / 2 - 30 * k, 92 * k, 60 * k, 17 * k, 8 * k);
    ctx.fill();
    ctx.fillStyle = '#dff5c9';
    ctx.font = '900 ' + Math.round(11 * k) + 'px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ROOTED', w / 2, 100.5 * k);
  }
  if (opts.sick) {
    ctx.fillStyle = 'rgba(29,20,32,0.72)';
    EF.roundRect(ctx, w / 2 - 26 * k, 92 * k, 52 * k, 17 * k, 8 * k);
    ctx.fill();
    ctx.fillStyle = '#cfc4e8';
    ctx.font = '900 ' + Math.round(11 * k) + 'px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ZZZ…', w / 2, 100.5 * k);
  }
  if (opts.ready) {
    ctx.strokeStyle = 'rgba(255,215,106,0.95)';
    ctx.lineWidth = 3.4 * k;
    ctx.shadowColor = '#ffd76a';
    ctx.shadowBlur = 12 * k;
    EF.roundRect(ctx, 2 * k, 2 * k, w - 4 * k, h - 4 * k, 11 * k);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  if (opts.flash > 0) {
    ctx.fillStyle = 'rgba(255,60,40,' + (opts.flash * 0.45) + ')';
    EF.roundRect(ctx, 0, 0, w, h, 12 * k);
    ctx.fill();
  }
  if (opts.dim) {
    ctx.fillStyle = 'rgba(16,12,24,0.52)';
    EF.roundRect(ctx, 0, 0, w, h, 12 * k);
    ctx.fill();
  }
  ctx.restore();
};

// Card back: deep indigo, gold ring, four suit shapes around a flame.
EF.drawCardBack = function (ctx, x, y, w, h, angle) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (angle) ctx.rotate(angle);
  ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = 'rgba(5,3,10,0.55)';
  EF.roundRect(ctx, 2, 4, w, h, w * 0.09);
  ctx.fill();
  var grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#3b2a5e');
  grad.addColorStop(0.55, '#241a3f');
  grad.addColorStop(1, '#171126');
  ctx.fillStyle = grad;
  EF.roundRect(ctx, 0, 0, w, h, w * 0.09);
  ctx.fill();
  ctx.strokeStyle = EF.PALETTE.gold;
  ctx.lineWidth = Math.max(1.6, w * 0.025);
  EF.roundRect(ctx, w * 0.07, h * 0.05, w * 0.86, h * 0.9, w * 0.07);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, w * 0.31, 0, Math.PI * 2);
  ctx.stroke();
  EF.suitShape(ctx, 'ember', w / 2, h / 2, w * 0.2, '#ff7a2f');
  var spots = [[0.2, 0.16, 'tide'], [0.8, 0.16, 'star'],
    [0.2, 0.84, 'thorn'], [0.8, 0.84, 'ember']];
  for (var i = 0; i < spots.length; i++) {
    EF.suitShape(ctx, spots[i][2], w * spots[i][0], h * spots[i][1],
      w * 0.085, EF.SUITS[spots[i][2]].light);
  }
  ctx.restore();
};

// Hero / Warden portrait: hooded silhouette in suit colours with a
// big suit emblem. kind: 'player' or a suit id.
EF.drawPortrait = function (ctx, kind, x, y, w, h, fallen) {
  var suit = kind === 'player' ? null : EF.SUITS[kind];
  ctx.save();
  EF.roundRect(ctx, x, y, w, h, 12);
  ctx.clip();
  var grad = ctx.createLinearGradient(x, y, x, y + h);
  if (suit) {
    grad.addColorStop(0, suit.dark);
    grad.addColorStop(1, suit.color);
  } else {
    grad.addColorStop(0, '#2c3e63');
    grad.addColorStop(1, '#5a7ec2');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  var rng = EF.seeded(kind.length * 97 + 13);
  for (var i = 0; i < 18; i++) {
    ctx.globalAlpha = 0.14 + rng() * 0.3;
    circ(ctx, x + rng() * w, y + rng() * h, 1.5 + rng() * 3,
      suit ? suit.light : '#cfe0ff');
  }
  ctx.globalAlpha = 1;
  var cx = x + w / 2;
  var base = y + h;
  if (fallen) {
    // Slumped silhouette: cloak mound, bowed hood, one last ember.
    poly(ctx, [[cx - w * 0.4, base], [cx - w * 0.18, base - h * 0.34],
      [cx + w * 0.16, base - h * 0.3], [cx + w * 0.4, base]], '#1c1426');
    circ(ctx, cx - w * 0.2, base - h * 0.38, h * 0.16, '#1c1426');
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx - w * 0.2, base - h * 0.38, h * 0.16, Math.PI * 0.9, Math.PI * 1.9);
    ctx.stroke();
    EF.suitShape(ctx, 'ember', cx + w * 0.24, base - h * 0.14, h * 0.07, '#ff7a2f');
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.4, base - 6);
    ctx.lineTo(cx + w * 0.4, base - 6);
    ctx.stroke();
  } else {
    // Cloak, hood, glowing eyes, emblem.
    poly(ctx, [[cx - w * 0.36, base], [cx - w * 0.2, y + h * 0.34],
      [cx + w * 0.2, y + h * 0.34], [cx + w * 0.36, base]], '#1c1426');
    circ(ctx, cx, y + h * 0.32, h * 0.24, '#1c1426');
    ctx.strokeStyle = suit ? suit.light : '#ffd76a';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(cx, y + h * 0.32, h * 0.24, Math.PI * 0.95, Math.PI * 2.05);
    ctx.stroke();
    circ(ctx, cx - h * 0.09, y + h * 0.33, 3.4, suit ? suit.light : '#ffd76a');
    circ(ctx, cx + h * 0.09, y + h * 0.33, 3.4, suit ? suit.light : '#ffd76a');
    if (suit) {
      EF.suitShape(ctx, kind, cx, y + h * 0.68, h * 0.15, suit.light);
    } else {
      EF.suitShape(ctx, 'ember', cx - w * 0.13, y + h * 0.68, h * 0.1, '#ff9a5c');
      EF.suitShape(ctx, 'star', cx + w * 0.13, y + h * 0.68, h * 0.1, '#ffe08a');
    }
    // Shoulder guards, low and wide so they read as armour, not ears.
    ell(ctx, cx - w * 0.3, y + h * 0.62, w * 0.14, h * 0.09, '#2c2138');
    ell(ctx, cx + w * 0.3, y + h * 0.62, w * 0.14, h * 0.09, '#2c2138');
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(242,182,60,0.65)';
  ctx.lineWidth = 2.4;
  EF.roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
};
