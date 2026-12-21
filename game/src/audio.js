// VANISHING VAULT — synthesized WebAudio sound, zero external files:
// weighted clicks, keypad beeps, dial ratchets, laser hum, alarm swell,

import { S } from './state.js';

let ctx = null, master = null;
function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  } catch { ctx = null; }
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.25, slideTo = null, delay = 0) {
  if (!S.sound || !ensureAudio()) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.02);
}
function noiseBurst(dur, vol = 0.2, freq = 900, delay = 0) {
  if (!S.sound || !ensureAudio()) return;
  const t = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master);
  src.start(t);
}

export const sfx = {
  unlock() { ensureAudio(); },
  click() { noiseBurst(0.05, 0.16, 2400); tone(660, 0.05, 'triangle', 0.08); },
  hover() { tone(980, 0.03, 'sine', 0.03); },
  keyBeep(n) { tone(720 + n * 60, 0.09, 'square', 0.07); },
  dialRatchet() { noiseBurst(0.04, 0.22, 1500); tone(190, 0.05, 'triangle', 0.12); },
  heavyClunk() { tone(85, 0.32, 'sine', 0.5, 45); noiseBurst(0.16, 0.3, 300); },
  drawerSlide() { noiseBurst(0.4, 0.16, 500); tone(140, 0.3, 'triangle', 0.1, 90); },
  paperFlip() { noiseBurst(0.14, 0.14, 3200); },
  pickup() { tone(880, 0.1, 'triangle', 0.16); tone(1320, 0.16, 'triangle', 0.14, null, 0.07); },
  coin() { tone(1560, 0.08, 'square', 0.06); tone(2090, 0.14, 'square', 0.05, null, 0.06); },
  error() { tone(220, 0.22, 'sawtooth', 0.16, 160); tone(185, 0.3, 'sawtooth', 0.14, 130, 0.1); },
  laserTrip() { tone(1400, 0.35, 'sawtooth', 0.12, 300); noiseBurst(0.2, 0.12, 4000); },
  laserOff() { tone(1200, 0.4, 'sine', 0.12, 240); },
  alarmSwell() { tone(520, 0.5, 'triangle', 0.2, 780); tone(780, 0.5, 'triangle', 0.18, 520, 0.5); },
  leverPull() { noiseBurst(0.25, 0.25, 700); tone(110, 0.35, 'sine', 0.4, 60, 0.08); },
  keyTurn() { noiseBurst(0.08, 0.25, 2000); tone(340, 0.12, 'triangle', 0.16, null, 0.06); tone(520, 0.18, 'triangle', 0.16, null, 0.16); },
  vaultOpen() {
    tone(60, 1.4, 'sine', 0.55, 42); noiseBurst(1.1, 0.18, 240);
    tone(523, 0.5, 'triangle', 0.14, null, 0.5); tone(659, 0.5, 'triangle', 0.14, null, 0.7);
    tone(784, 0.8, 'triangle', 0.16, null, 0.9);
  },
  success() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.42, 'triangle', 0.17, null, i * 0.13)); },
  hint() { tone(1046, 0.18, 'sine', 0.13); tone(1568, 0.3, 'sine', 0.1, null, 0.12); },
  doorCreak() { tone(180, 0.6, 'sawtooth', 0.05, 120); noiseBurst(0.5, 0.08, 600); },
};
