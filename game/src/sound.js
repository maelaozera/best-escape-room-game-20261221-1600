// Procedural sound for The Moonlens Observatory: every click, clunk and chime is
// synthesised with WebAudio at the moment it is needed, so the game ships no
// audio files and stays silent until the player's first gesture.

let ctx = null;
let master = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startRoomTone();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

// A barely-there night hum: filtered brown noise plus a slow-breathing sine,
// quiet enough to feel like a room rather than hear like a track.
function startRoomTone() {
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 240;
  const noiseGain = ctx.createGain();
  noiseGain.gain.value = 0.035;
  noise.connect(lowpass).connect(noiseGain).connect(master);
  noise.start();

  const hum = ctx.createOscillator();
  hum.type = 'sine';
  hum.frequency.value = 58;
  const humGain = ctx.createGain();
  humGain.gain.value = 0.008;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.004;
  lfo.connect(lfoGain).connect(humGain.gain);
  hum.connect(humGain).connect(master);
  hum.start();
  lfo.start();
}

function tone({ freq = 440, end = null, type = 'sine', dur = 0.15, gain = 0.2, delay = 0 }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end) osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), t0 + dur);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.08, gain = 0.15, freq = 1200, q = 1, delay = 0 }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = freq;
  band.Q.value = q;
  const env = ctx.createGain();
  env.gain.value = gain;
  src.connect(band).connect(env).connect(master);
  src.start(t0);
}

// ---- the game's vocabulary of little noises ----

export function sfxClick() {
  tone({ freq: 660, end: 520, type: 'triangle', dur: 0.06, gain: 0.08 });
}

export function sfxHover() {
  tone({ freq: 980, type: 'sine', dur: 0.03, gain: 0.015 });
}

export function sfxPaper() {
  noiseBurst({ dur: 0.16, gain: 0.1, freq: 2600, q: 0.7 });
  noiseBurst({ dur: 0.12, gain: 0.06, freq: 1800, q: 0.7, delay: 0.07 });
}

export function sfxPickup() {
  tone({ freq: 523, type: 'triangle', dur: 0.12, gain: 0.14 });
  tone({ freq: 784, type: 'triangle', dur: 0.18, gain: 0.14, delay: 0.07 });
  tone({ freq: 1046, type: 'sine', dur: 0.22, gain: 0.08, delay: 0.14 });
}

export function sfxKeypadBeep(digit) {
  const scale = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];
  const semis = scale[digit % scale.length];
  tone({ freq: 440 * Math.pow(2, semis / 12), type: 'square', dur: 0.07, gain: 0.045 });
}

export function sfxDialTick() {
  noiseBurst({ dur: 0.03, gain: 0.12, freq: 3200, q: 4 });
  tone({ freq: 190, end: 140, type: 'triangle', dur: 0.05, gain: 0.1 });
}

export function sfxDenied() {
  tone({ freq: 196, type: 'sawtooth', dur: 0.16, gain: 0.07 });
  tone({ freq: 185, type: 'sawtooth', dur: 0.22, gain: 0.07, delay: 0.13 });
}

export function sfxUnlock() {
  noiseBurst({ dur: 0.05, gain: 0.18, freq: 2400, q: 3 });
  tone({ freq: 320, end: 180, type: 'triangle', dur: 0.14, gain: 0.18, delay: 0.03 });
  tone({ freq: 659, type: 'sine', dur: 0.3, gain: 0.12, delay: 0.12 });
  tone({ freq: 988, type: 'sine', dur: 0.42, gain: 0.1, delay: 0.2 });
}

export function sfxCreak() {
  tone({ freq: 140, end: 90, type: 'sawtooth', dur: 0.5, gain: 0.035 });
  noiseBurst({ dur: 0.45, gain: 0.05, freq: 700, q: 6 });
}

export function sfxClunk() {
  tone({ freq: 110, end: 55, type: 'sine', dur: 0.22, gain: 0.3 });
  noiseBurst({ dur: 0.06, gain: 0.14, freq: 500, q: 1 });
}

export function sfxWin() {
  const notes = [523, 659, 784, 1046, 1318, 1568];
  notes.forEach((freq, i) => {
    tone({ freq, type: 'triangle', dur: 0.55, gain: 0.14, delay: i * 0.13 });
    tone({ freq: freq * 2, type: 'sine', dur: 0.4, gain: 0.04, delay: i * 0.13 });
  });
  noiseBurst({ dur: 0.8, gain: 0.04, freq: 5200, q: 0.5, delay: 0.5 });
}
