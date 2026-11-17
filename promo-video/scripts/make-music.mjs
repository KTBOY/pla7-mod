import {writeFileSync, mkdirSync} from 'node:fs';

const SR = 44100;
const BPM = 120;
const BEAT = 60 / BPM;
const BEATS = 56;
const DUR = BEATS * BEAT;
const N = Math.ceil(SR * DUR);
const L = new Float64Array(N);
const R = new Float64Array(N);

let seed = 7;
const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;

function add(buf, start, samples, gain = 1, pan = 0) {
  const s0 = Math.floor(start * SR);
  const gl = gain * Math.sqrt(1 - pan * 0.5);
  const gr = gain * Math.sqrt(1 + pan * 0.5);
  for (let i = 0; i < samples.length; i++) {
    const j = s0 + i;
    if (j >= N) break;
    L[j] += samples[i] * gl;
    R[j] += samples[i] * gr;
  }
}

function pluck(freq, dur = 1.4, bright = 0.5) {
  const n = Math.floor(SR * dur);
  const period = Math.round(SR / freq);
  const buf = new Float64Array(period);
  for (let i = 0; i < period; i++) buf[i] = rnd() * 2 - 1;
  const out = new Float64Array(n);
  const damp = 0.996 - bright * 0.004;
  for (let i = 0; i < n; i++) {
    const idx = i % period;
    const nxt = (idx + 1) % period;
    const v = buf[idx];
    out[i] = v;
    buf[idx] = damp * 0.5 * (v + buf[nxt]);
  }
  const fade = Math.floor(SR * 0.05);
  for (let i = 0; i < fade; i++) out[n - 1 - i] *= i / fade;
  return out;
}

function kick(accent = 1) {
  const n = Math.floor(SR * 0.22);
  const out = new Float64Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 150 * Math.exp(-t * 28) + 46;
    ph += (2 * Math.PI * f) / SR;
    out[i] = Math.sin(ph) * Math.exp(-t * 16) * accent;
  }
  return out;
}

function hat() {
  const n = Math.floor(SR * 0.05);
  const out = new Float64Array(n);
  let prev = 0;
  for (let i = 0; i < n; i++) {
    const w = rnd() * 2 - 1;
    const hp = w - prev;
    prev = w;
    out[i] = hp * Math.exp(-(i / SR) * 90) * 0.5;
  }
  return out;
}

function snare() {
  const n = Math.floor(SR * 0.18);
  const out = new Float64Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * 190) / SR;
    out[i] = ((rnd() * 2 - 1) * 0.7 + Math.sin(ph) * 0.4) * Math.exp(-t * 22);
  }
  return out;
}

function boom() {
  const n = Math.floor(SR * 0.7);
  const out = new Float64Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 90 * Math.exp(-t * 6) + 38;
    ph += (2 * Math.PI * f) / SR;
    out[i] = (Math.sin(ph) + (rnd() * 2 - 1) * 0.25 * Math.exp(-t * 30)) * Math.exp(-t * 7);
  }
  return out;
}

function riser(dur) {
  const n = Math.floor(SR * dur);
  const out = new Float64Array(n);
  let lp = 0;
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const k = t / dur;
    const cutoff = 0.02 + k * k * 0.5;
    lp += cutoff * ((rnd() * 2 - 1) - lp);
    ph += (2 * Math.PI * (200 + 900 * k * k)) / SR;
    out[i] = (lp * 1.6 + Math.sin(ph) * 0.12) * k * k;
  }
  return out;
}

const P = {D4: 293.66, E4: 329.63, Fs4: 369.99, A4: 440, B4: 493.88, D5: 587.33, E5: 659.26, A3: 220, D3: 146.83};

// intro arpeggio b0-4
[P.D4, P.A4, P.B4, P.D5].forEach((f, i) => add(L, [0, 1.5, 3, 4.5][i] * BEAT, pluck(f, 1.6, 0.6), 0.5, i % 2 ? 0.3 : -0.3));
add(L, 0, riser(6 * BEAT), 0.25);
add(L, 6 * BEAT, boom(), 0.9);

// melody phrases (2-bar loop), enters at b4
const phrase = [
  [0, P.D5, 1], [1, P.B4, 0.5], [1.5, P.A4, 0.5], [2, P.Fs4, 1], [3, P.E4, 0.5], [3.5, P.D4, 0.5],
  [4, P.E4, 1], [5, P.Fs4, 0.5], [5.5, P.A4, 0.5], [6, P.B4, 1.5], [7.5, P.A4, 0.5],
];
for (let bar = 6; bar < 52; bar += 8) {
  for (const [b, f, len] of phrase) {
    const at = (bar + b) * BEAT;
    if (at >= 52 * BEAT) break;
    add(L, at, pluck(f, len * BEAT + 0.8, 0.55), 0.42, ((bar + b) % 2) ? 0.25 : -0.25);
  }
}
// harmony plucks an octave below on bar heads
for (let bar = 6; bar < 52; bar += 4) add(L, bar * BEAT, pluck(P.D3, 2, 0.3), 0.3);

// drums b4..b52
for (let b = 6; b < 52; b++) {
  add(L, b * BEAT, kick(b % 4 === 0 ? 1 : 0.8), 0.85);
  add(L, (b + 0.5) * BEAT, hat(), 0.3, 0.4);
  if (b % 4 === 2) add(L, b * BEAT, snare(), 0.4, -0.2);
  if (b % 8 === 7) add(L, (b + 0.75) * BEAT, hat(), 0.25, -0.4);
}

// outro resolve b52-56
[P.D5, P.A4, P.D4].forEach((f, i) => add(L, (52 + i) * BEAT, pluck(f, 2.4, 0.4), 0.5));
add(L, 52 * BEAT, pluck(P.D3, 3.5, 0.2), 0.35);
add(L, 52 * BEAT, boom(), 0.5);

// drone D2+A2 with kick dip
const d2 = 73.42, a2 = 110;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const beatPos = t / BEAT;
  const inDrums = beatPos >= 6 && beatPos < 52 ? 1 : 0.4;
  const dip = 1 - 0.35 * Math.exp(-((beatPos % 1)) * 6) * inDrums;
  const env = Math.min(1, t / 2) * Math.min(1, (DUR - t) / 1.5);
  const v = (Math.sin(2 * Math.PI * d2 * t) * 0.5 + Math.sin(2 * Math.PI * a2 * t) * 0.3) * 0.12 * dip * env;
  L[i] += v;
  R[i] += v;
}

// master soft clip + normalize
let peak = 0;
for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const g = 0.89 / peak;
const pcm = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  const l = Math.tanh(L[i] * g) * 0.95;
  const r = Math.tanh(R[i] * g) * 0.95;
  pcm.writeInt16LE(Math.round(l * 32767), i * 4);
  pcm.writeInt16LE(Math.round(r * 32767), i * 4 + 2);
}
const hdr = Buffer.alloc(44);
hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write('WAVE', 8);
hdr.write('fmt ', 12); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(2, 22);
hdr.writeUInt32LE(SR, 24); hdr.writeUInt32LE(SR * 4, 28); hdr.writeUInt16LE(4, 32); hdr.writeUInt16LE(16, 34);
hdr.write('data', 36); hdr.writeUInt32LE(pcm.length, 40);
mkdirSync(new URL('../public', import.meta.url), {recursive: true});
writeFileSync(new URL('../public/beat.wav', import.meta.url), Buffer.concat([hdr, pcm]));
console.log('beat.wav', DUR.toFixed(2) + 's', BEATS + ' beats @' + BPM + 'BPM');

function wavMono(name, s) {
  const n = s.length;
  const pcm = Buffer.alloc(n * 2);
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(s[i]));
  const g = 0.9 / (peak || 1);
  for (let i = 0; i < n; i++) pcm.writeInt16LE(Math.round(Math.tanh(s[i] * g) * 32767), i * 2);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  writeFileSync(new URL('../public/sfx/' + name, import.meta.url), Buffer.concat([h, pcm]));
}
mkdirSync(new URL('../public/sfx', import.meta.url), {recursive: true});
{
  const n = Math.floor(SR * 0.9);
  const imp = new Float64Array(n);
  const b = boom();
  const p = pluck(P.D5, 0.9, 0.7);
  for (let i = 0; i < n; i++) imp[i] = b[i] * 0.9 + (p[i] || 0) * 0.35;
  wavMono('impact.wav', imp);
}
{
  const n = Math.floor(SR * 0.4);
  const w = new Float64Array(n);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const k = i / n;
    const cut = 0.08 + 0.5 * Math.sin(Math.PI * k);
    lp += cut * ((rnd() * 2 - 1) - lp);
    w[i] = lp * Math.sin(Math.PI * k) * 1.4;
  }
  wavMono('whoosh.wav', w);
}
{
  const n = Math.floor(SR * 0.07);
  const t = new Float64Array(n);
  for (let i = 0; i < n; i++) t[i] = (Math.sin((2 * Math.PI * 2400 * i) / SR) * 0.7 + (rnd() * 2 - 1) * 0.3) * Math.exp(-(i / SR) * 90);
  wavMono('tick.wav', t);
}
{
  const n = Math.floor(SR * 1.2);
  const s = new Float64Array(n);
  [P.D5, P.A4 * 2, P.E5].forEach((f, i) => {
    const p = pluck(f, 1.1, 0.7);
    const off = Math.floor(i * 0.07 * SR);
    for (let j = 0; j < p.length && off + j < n; j++) s[off + j] += p[j] * 0.4;
  });
  wavMono('sparkle.wav', s);
}
console.log('sfx written: impact/whoosh/tick/sparkle');