// Emberfall Duels — WebAudio synth sound effects and ambient pad.
// One clear job: every sound is generated, no audio files, no network.
'use strict';
var EF = window.EF;

EF.audio = {
  ctx: null,
  muted: false,
  started: false
};

// Browsers require a user gesture: start on first interaction.
EF.audioStart = function () {
  if (EF.audio.started) return;
  EF.audio.started = true;
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    EF.audio.ctx = new AC();
    EF.audioPad();
  } catch (e) {
    EF.audio.ctx = null;
  }
};

EF.audioToggleMute = function () {
  EF.audio.muted = !EF.audio.muted;
  return EF.audio.muted;
};

function tone(freq, dur, type, gain, slideTo, delay) {
  var a = EF.audio;
  if (!a.ctx || a.muted) return;
  var t0 = a.ctx.currentTime + (delay || 0);
  var osc = a.ctx.createOscillator();
  var g = a.ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain || 0.12, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(a.ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain, filterFreq, delay) {
  var a = EF.audio;
  if (!a.ctx || a.muted) return;
  var t0 = a.ctx.currentTime + (delay || 0);
  var len = Math.floor(a.ctx.sampleRate * dur);
  var buffer = a.ctx.createBuffer(1, len, a.ctx.sampleRate);
  var data = buffer.getChannelData(0);
  for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  var src = a.ctx.createBufferSource();
  src.buffer = buffer;
  var filter = a.ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq || 1200;
  var g = a.ctx.createGain();
  g.gain.setValueAtTime(gain || 0.1, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(a.ctx.destination);
  src.start(t0);
}

// Soft dark pad under everything: two detuned triangles through a
// slow gain LFO. Very quiet; mute kills it with everything else.
EF.audioPad = function () {
  var a = EF.audio;
  if (!a.ctx) return;
  var gain = a.ctx.createGain();
  gain.gain.value = 0.016;
  var filter = a.ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  [110, 164.8, 220].forEach(function (freq) {
    var osc = a.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    osc.connect(filter);
    osc.start();
  });
  filter.connect(gain);
  gain.connect(a.ctx.destination);
  var lfo = a.ctx.createOscillator();
  lfo.frequency.value = 0.07;
  var lfoGain = a.ctx.createGain();
  lfoGain.gain.value = 0.008;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  lfo.start();
};

// Named effects used across the game.
EF.sound = function (name) {
  if (!EF.audio.ctx || EF.audio.muted) return;
  switch (name) {
    case 'select': tone(660, 0.07, 'triangle', 0.06, 880); break;
    case 'slide': noiseBurst(0.14, 0.07, 2400); break;              // card slide
    case 'flip': noiseBurst(0.09, 0.09, 3200); tone(990, 0.06, 'triangle', 0.04); break;
    case 'summon': tone(140, 0.24, 'sine', 0.2, 62); noiseBurst(0.16, 0.08, 500); break;
    case 'spell': tone(880, 0.22, 'sine', 0.09, 1760); tone(1320, 0.18, 'triangle', 0.05, 1980, 0.05); break;
    case 'hit': noiseBurst(0.12, 0.16, 700); tone(180, 0.14, 'square', 0.07, 90); break;
    case 'blast': noiseBurst(0.3, 0.18, 380); tone(320, 0.3, 'sawtooth', 0.06, 60); break;
    case 'shield': tone(1240, 0.18, 'triangle', 0.1, 1860); tone(1860, 0.14, 'sine', 0.06, null, 0.04); break;
    case 'death': tone(420, 0.32, 'triangle', 0.1, 110); noiseBurst(0.22, 0.07, 900); break;
    case 'combo':
      tone(784, 0.14, 'triangle', 0.1);
      tone(988, 0.14, 'triangle', 0.1, null, 0.09);
      tone(1319, 0.24, 'triangle', 0.12, null, 0.18);
      break;
    case 'turn': tone(523, 0.12, 'triangle', 0.07); tone(784, 0.16, 'triangle', 0.07, null, 0.1); break;
    case 'error': tone(196, 0.16, 'square', 0.05, 147); break;
    case 'win':
      [523, 659, 784, 1047, 1319].forEach(function (f, i) {
        tone(f, 0.34, 'triangle', 0.12, null, i * 0.13);
      });
      noiseBurst(0.5, 0.04, 5000, 0.2);
      break;
    case 'loss':
      [392, 330, 262, 196].forEach(function (f, i) {
        tone(f, 0.42, 'triangle', 0.11, null, i * 0.2);
      });
      break;
  }
};
