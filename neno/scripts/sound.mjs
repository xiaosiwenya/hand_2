#!/usr/bin/env node
// sound.mjs — deterministic paper foley + sparkling Neon music-box score for the 14.0s promo short,
// synthesized directly from src/timeline.js. Pure Node, zero dependencies, seeded noise.
//
//   node scripts/sound.mjs            → assets/audio/{foley,musicbox,mix}.wav
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { T, DURATION } from "../src/timeline.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SR = 48000, N = Math.ceil(DURATION * SR), TAU = Math.PI * 2;

let seed = 0x5e0a9c3;
const rand = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; };
const nz = () => rand() * 2 - 1;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, u) => a + (b - a) * u;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

class BQ {
  constructor(type = "bp", f = 1000, q = 1) { this.z1 = this.z2 = 0; this.set(type, f, q); }
  set(type, f, q) {
    f = clamp(f, 20, SR * 0.45); q = Math.max(0.1, q);
    const w = (TAU * f) / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q);
    let b0, b1, b2;
    if (type === "lp") { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; }
    else if (type === "hp") { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
    else { b0 = al; b1 = 0; b2 = -al; }
    const a0 = 1 + al;
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = (-2 * c) / a0; this.a2 = (1 - al) / a0;
    this.type = type;
  }
  p(x) { const y = this.b0 * x + this.z1; this.z1 = this.b1 * x - this.a1 * y + this.z2; this.z2 = this.b2 * x - this.a2 * y; return y; }
}

const stem = () => ({ L: new Float32Array(N), R: new Float32Array(N) });
const foley = stem(), music = stem();
const panLR = (p) => { const a = ((clamp(p, -1, 1) + 1) * Math.PI) / 4; return [Math.cos(a), Math.sin(a)]; };
function place(st, t0, buf, pan = 0, gain = 1) {
  const [gl, gr] = panLR(pan), s0 = Math.round(t0 * SR);
  for (let i = 0; i < buf.length; i++) { const k = s0 + i; if (k < 0 || k >= N) continue; st.L[k] += buf[i] * gl * gain; st.R[k] += buf[i] * gr * gain; }
}

function paper({ dur = 0.24, f0 = 1800, f1 = 3200, q = 1.2, attack = 0.015, decay = 0.6, grit = 0.5, amp = 0.5 }) {
  const n = Math.max(1, Math.floor(dur * SR)), out = new Float32Array(n), bq = new BQ("bp", f0, q);
  let g = 1;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    if ((i & 31) === 0) { bq.set("bp", f0 * Math.pow(f1 / f0, u), q); g = 1 - grit + grit * rand() * 1.6; }
    const env = Math.min(1, i / (attack * SR + 1)) * Math.pow(1 - u, decay * 3);
    out[i] = bq.p(nz()) * env * g * amp * 3.2;
  }
  return out;
}
function thump({ dur = 0.26, f0 = 110, f1 = 50, amp = 0.5, drive = 1.8, noise = 0.25 }) {
  const n = Math.floor(dur * SR), out = new Float32Array(n), lp = new BQ("lp", 900, 0.7);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    ph += (TAU * f0 * Math.pow(f1 / f0, Math.min(1, u * 2.5))) / SR;
    const body = Math.tanh(Math.sin(ph) * drive) * Math.exp(-u * 6) * (1 - Math.exp(-i / 50));
    out[i] = (body + lp.p(nz()) * noise * Math.exp(-i / (0.012 * SR))) * amp;
  }
  return out;
}
function knock({ f = 220, amp = 0.5, decay = 0.06 }) {
  const n = Math.floor(0.22 * SR), out = new Float32Array(n);
  const modes = [[1, 1], [2.3, 0.5], [3.9, 0.25]];
  for (const [r, a] of modes) { let ph = rand() * TAU; const w = (TAU * f * r) / SR; for (let i = 0; i < n; i++) { ph += w; out[i] += Math.sin(ph) * a * Math.exp(-i / (decay * SR / r)); } }
  for (let i = 0; i < 180; i++) out[i] += nz() * 0.6 * Math.exp(-i / 36);
  for (let i = 0; i < n; i++) out[i] *= amp;
  return out;
}
function click({ f = 2600, amp = 0.3, decay = 0.011 }) {
  const n = Math.floor(0.055 * SR), out = new Float32Array(n), bq = new BQ("bp", f, 4);
  for (let i = 0; i < n; i++) out[i] = (bq.p(nz()) * 3 + Math.sin((TAU * f * 0.5 * i) / SR) * 0.3) * Math.exp(-i / (decay * SR)) * amp;
  return out;
}
function pop({ amp = 0.5, pitch = 1 }) {
  const a = paper({ dur: 0.08, f0: 900 * pitch, f1: 4200 * pitch, q: 1.4, attack: 0.004, decay: 0.3, grit: 0.3, amp: amp * 0.8 });
  const b = knock({ f: 340 * pitch, amp: amp * 0.55, decay: 0.028 });
  const out = new Float32Array(Math.max(a.length, b.length + 2000));
  a.forEach((v, i) => (out[i] += v)); b.forEach((v, i) => (out[i + 2000] += v));
  return out;
}
function ratchet({ dur = 0.5, rate = 18, amp = 0.4, f = 1500 }) {
  const n = Math.floor(dur * SR), out = new Float32Array(n);
  const bq1 = new BQ("bp", f, 6), bq2 = new BQ("bp", f * 1.62, 7), hum = new BQ("lp", 180, 0.8);
  let next = 0, ph = 0;
  for (let i = 0; i < n; i++) {
    let x = 0;
    if (i >= next) { x = 1; next = i + Math.floor((SR / rate) * (0.85 + rand() * 0.3)); }
    const imp = x * (0.6 + rand() * 0.8);
    ph += (TAU * 58) / SR;
    const motor = hum.p(((ph / TAU) % 1) * 2 - 1) * 0.5;
    const env = Math.min(1, i / (0.025 * SR)) * Math.min(1, (n - i) / (0.05 * SR));
    out[i] = (bq1.p(imp + nz() * 0.02) * 2.2 + bq2.p(imp) * 1.6 + motor) * env * amp;
  }
  return out;
}
function crackle({ dur = 0.6, density = 40, amp = 0.16 }) {
  const n = Math.floor(dur * SR), out = new Float32Array(n), hp = new BQ("hp", 1800, 0.7);
  for (let i = 0; i < n; i++) { const hit = rand() < density / SR ? (0.3 + rand()) : 0; out[i] = hp.p(hit * (rand() < 0.5 ? -1 : 1)) * amp; }
  return out;
}
function chime({ f = 1318, dur = 0.14, amp = 0.12 }) {
  const n = Math.floor(dur * SR), out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const env = Math.min(1, i / 40) * Math.exp(-i / (0.045 * SR));
    out[i] = (Math.sin((TAU * f * i) / SR) + 0.35 * Math.sin((TAU * f * 2 * i) / SR)) * env * amp;
  }
  return out;
}
function riser({ dur = 0.46, amp = 0.3 }) {
  const n = Math.floor(dur * SR), out = new Float32Array(n), bq = new BQ("bp", 300, 1.2);
  for (let i = 0; i < n; i++) { const u = i / n; if ((i & 31) === 0) bq.set("bp", lerp(300, 4000, u * u), 1.3); out[i] = bq.p(nz()) * Math.pow(u, 1.7) * amp * 3; }
  return out;
}
function tine(midi, { amp = 0.2, decay = 1.3, bright = 1.1, detune = 0 }) {
  const f = hz(midi) * Math.pow(2, detune / 1200), dur = Math.min(3.2, decay * 2.4), n = Math.floor(dur * SR), out = new Float32Array(n);
  const parts = [[1, 1, decay], [2.0, 0.24 * bright, decay * 0.45], [3.0, 0.07 * bright, decay * 0.28], [5.9, 0.08 * bright, decay * 0.1]];
  for (const [r, a, d] of parts) {
    const fr = f * r; if (fr > 16000) continue;
    const w = (TAU * fr) / SR; let ph = rand() * TAU;
    for (let i = 0; i < n; i++) { ph += w; out[i] += Math.sin(ph) * a * Math.exp(-i / (d * SR)); }
  }
  for (let i = 0; i < 75; i++) out[i] += nz() * 0.16 * Math.exp(-i / 14);
  for (let i = 0; i < n; i++) out[i] *= amp * Math.min(1, i / 36);
  return out;
}
const note = (t, midi, o = {}) => place(music, t, tine(midi, o), clamp((midi - 72) / 30, -0.5, 0.5), 1);

// ================================================================= foley score (14.0s)
const F = (t, buf, pan = 0, gain = 1) => place(foley, t, buf, pan, gain);

// B1 · LEGACY DB → slow grey bill → ✗
F(T.sheetMove - 0.02, paper({ dur: 0.22, f0: 1400, f1: 2600, amp: 0.25, decay: 0.8 }), 0.35);
F(T.sheetAbove + 0.08, paper({ dur: 0.2, f0: 2600, f1: 900, q: 1.6, amp: 0.4, decay: 0.4 }), -0.1);
F(T.sheetIn - 0.02, click({ f: 1700, amp: 0.3 }), -0.1);
F(T.legacyRumble[0], ratchet({ dur: T.legacyRumble[1] - T.legacyRumble[0], rate: 17, amp: 0.34 }), -0.15);
F(T.pageOut + 0.02, paper({ dur: 0.2, f0: 1200, f1: 2400, amp: 0.3, grit: 0.8 }), -0.1);
F(T.pageLand - 0.02, paper({ dur: 0.08, f0: 900, f1: 600, amp: 0.4, decay: 0.2 }), 0);
F(T.stampHit, knock({ f: 145, amp: 0.56, decay: 0.08 }), 0);
F(T.stampHit, thump({ dur: 0.24, f0: 92, f1: 46, amp: 0.55 }), 0);

// B2 · Code + NEON → bound hardcover
T.cardUp.forEach((t, k) => F(t + 0.06, pop({ amp: 0.3, pitch: 0.92 + k * 0.14 }), k ? 0.55 : -0.55));
T.bubble.forEach((t, k) => {
  F(t + 0.02, pop({ amp: 0.28, pitch: k % 2 ? 1.24 : 1.0 }), k % 2 ? 0.55 : -0.55);
  F(t + 0.07, chime({ f: 1175 + k * 140, amp: 0.08 }), k % 2 ? 0.35 : -0.35);
});
for (let i = 0; i < 4; i++) {
  const fly = T.bubbleFly + i * T.flyStep, land = fly + T.flyDur + 0.06;
  F(fly, paper({ dur: 0.18, f0: 700, f1: 2400, q: 0.9, amp: 0.1 }), i % 2 ? 0.3 : -0.3);
  F(land - 0.02, paper({ dur: 0.07, f0: 1100, f1: 700, amp: 0.32, decay: 0.2 }), 0);
}
F(T.coverClose, paper({ dur: 0.24, f0: 400, f1: 1200, q: 0.7, amp: 0.3, grit: 0.2 }), 0);
F(T.coverClose + 0.24, thump({ dur: 0.3, f0: 120, f1: 45, amp: 0.6 }), 0);
for (let i = 0; i < 4; i++) F(T.tabsOut + i * T.tabStep, paper({ dur: 0.15, f0: 1600, f1: 2800, q: 2, amp: 0.14, grit: 0.9 }), (i - 1.5) * 0.25);

// B3 · open book + fan 4 tags
F(T.bookOpen, paper({ dur: 0.32, f0: 300, f1: 900, q: 0.8, amp: 0.3, grit: 0.4 }), 0);
F(T.bookOpen + 0.32, thump({ dur: 0.2, f0: 100, f1: 60, amp: 0.28 }), 0);
F(T.fan, paper({ dur: 0.24, f0: 1400, f1: 3600, q: 1.6, amp: 0.2, grit: 1 }), 0);
for (let i = 0; i < 4; i++) F(T.tagsUp + i * T.tagStep + 0.06, pop({ amp: 0.26, pitch: 0.92 + i * 0.1 }), (i - 1.5) * 0.3);

// B4–B8 · four Neon pull-tabs
T.pull.forEach((t, i) => {
  F(t, paper({ dur: 0.16, f0: 1500, f1: 2800, q: 2.2, amp: 0.34, grit: 1 }), (i - 1.5) * 0.3);
  F(t + 0.14, click({ f: 2400, amp: 0.22 }), (i - 1.5) * 0.3);
});
F(T.scroll[0], paper({ dur: T.scroll[1] - T.scroll[0], f0: 900, f1: 1700, q: 0.9, amp: 0.22, grit: 0.6, decay: 0.2 }), 0);
F(T.cloudLayer + 0.06, pop({ amp: 0.28, pitch: 0.88 }), -0.1);
F(T.computeDeck + 0.06, pop({ amp: 0.26, pitch: 0.98 }), 0.1);
F(T.elephant + 0.06, pop({ amp: 0.32, pitch: 1.22 }), 0.1);
F(T.accRise + 0.05, pop({ amp: 0.28, pitch: 0.9 }), -0.35);
[0, 1, 2].forEach((k) => F(T.accOpen[0] + 0.06 + k * 0.14, paper({ dur: 0.1, f0: 1100 + k * 300, f1: 2200 + k * 400, q: 1.4, amp: 0.28, decay: 0.35 }), -0.3 + k * 0.3));
[0.33, 0.67, 1.0].forEach((u) => F(lerp(T.elephantHop[0], T.elephantHop[1], u), knock({ f: 580, amp: 0.12, decay: 0.02 }), 0.45));

// 4 branch cards & props
for (let i = 0; i < 4; i++) {
  const t0 = T.propIn + i * T.propStep, pan = -0.45 + i * 0.3;
  F(t0, paper({ dur: 0.14, f0: 2400, f1: 1400, amp: 0.24 }), pan);
  F(t0 + 0.14, pop({ amp: 0.28, pitch: 1.0 + i * 0.07 }), pan);
  F(t0 + 0.16, chime({ f: 1046 + i * 180, amp: 0.07 }), pan);
}
// 24 venetian slats flip to glowing Neon metrics
for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) F(T.slats + i * T.slatStep + k * T.slatLag + 0.06, click({ f: 2700 + k * 140, amp: 0.12, decay: 0.008 }), -0.45 + i * 0.3);
for (let i = 0; i < 4; i++) F(T.slats + i * T.slatStep + 0.22, pop({ amp: 0.18, pitch: 1.35 }), -0.45 + i * 0.3);

// time-travel reel + playhead hits + checks
F(T.reelDeck + 0.06, pop({ amp: 0.28, pitch: 0.8 }), -0.6);
F(T.reelDeck + 0.1, crackle({ dur: 1.5, density: 14, amp: 0.05 }), -0.6);
F(T.pulse + 0.06, pop({ amp: 0.2, pitch: 1.25 }), -0.55);
const HITS = []; let ht = T.play; for (const d of T.dwell) { HITS.push(ht); ht += d; }
HITS.forEach((t, k) => F(t, knock({ f: 660 + (k % 4) * 55, amp: 0.24, decay: 0.03 }), -0.45 + (k % 4) * 0.3));
for (let i = 0; i < 4; i++) F(T.checks + i * T.checkStep, chime({ f: 1318 + i * 165, amp: 0.1 }), (i - 1.5) * 0.3);

// B9 · contrast + B10 flood
F(T.avgCard + 0.05, thump({ dur: 0.14, f0: 140, f1: 90, amp: 0.2, noise: 0.45 }), -0.5);
F(T.neq + 0.06, pop({ amp: 0.34, pitch: 1.14 }), -0.2);
F(T.spit - 0.04, ratchet({ dur: T.spitCount * T.spitStep + 0.15, rate: 24, amp: 0.3 }), -0.5);
for (let i = 0; i < T.spitCount; i++) {
  const t0 = T.spit + i * T.spitStep, pan = clamp(-0.6 + (i % 7) * 0.2 - 0.1, -0.7, 0.7);
  F(t0 + 0.02, paper({ dur: 0.22, f0: 800 + (i % 5) * 300, f1: 2400, q: 0.9, amp: 0.09, grit: 0.8 }), pan);
  F(t0 + 0.32 + (i % 3) * 0.03, paper({ dur: 0.06, f0: 1200, f1: 800, amp: 0.18, decay: 0.2 }), pan * 0.6);
}
F(T.coverDown, paper({ dur: 0.22, f0: 400, f1: 1200, q: 0.7, amp: 0.26 }), 0.2);
F(T.coverDown + 0.22, thump({ dur: 0.28, f0: 115, f1: 45, amp: 0.55 }), 0.2);

// B11 · four Neon tabs poke through + tremble
for (let i = 0; i < 4; i++) {
  const t = T.poke + i * T.pokeStep, pan = (i - 1.5) * 0.3;
  F(t, paper({ dur: 0.18, f0: 1500, f1: 2900, q: 2.2, amp: 0.28, grit: 1 }), pan);
  F(t + 0.18, pop({ amp: 0.22, pitch: 1.0 + i * 0.09 }), pan);
}
F(T.tremble[0], crackle({ dur: T.tremble[1] - T.tremble[0] + 0.06, density: 170, amp: 0.14 }), 0);
F(T.tremble[1] - 0.45, riser({ dur: 0.46, amp: 0.24 }), 0);

// B12 · Neon pop-up burst!
F(T.burst, thump({ dur: 0.44, f0: 84, f1: 38, amp: 0.64 }), 0);
F(T.burst, paper({ dur: 0.52, f0: 400, f1: 2600, q: 0.6, amp: 0.42, grit: 0.4, decay: 0.3 }), 0);
for (let i = 0; i < 12; i++) F(T.burst + 0.02 + i * 0.028, paper({ dur: 0.22, f0: 900 + (i % 4) * 400, f1: 2600, q: 0.9, amp: 0.1, grit: 0.9 }), ((i % 7) - 3) * 0.2);
[0.14, 0.18, 0.22, 0.28, 0.34, 0.4, 0.46, 0.5].forEach((d, k) => F(T.burst + d + 0.04, pop({ amp: 0.22, pitch: 0.88 + k * 0.05 }), ((k % 5) - 2) * 0.25));

// ================================================================= music-box score (E major bright electric chime)
const CALL = [71, 76, 80, 83];
T.bubble.forEach((t, k) => note(t + 0.01, CALL[k], { amp: 0.15, decay: 1.0 }));
[64, 68, 71, 76].forEach((m, i) => note(T.bubbleFly + i * T.flyStep + T.flyDur + 0.05, m, { amp: 0.12, decay: 0.9 }));
note(T.coverClose + 0.24, 40, { amp: 0.14, decay: 1.6, bright: 0.4 });
note(T.coverClose + 0.24, 52, { amp: 0.1, decay: 1.6, bright: 0.5 });

[64, 66, 68, 71, 73, 76].forEach((m, i) => note(T.bookOpen + 0.04 + i * 0.048, m, { amp: 0.08, decay: 0.8 }));
[64, 68, 71, 76].forEach((m, i) => note(T.tagsUp + i * T.tagStep + 0.06, m, { amp: 0.13, decay: 1.1 }));

const STEP = 0.21, START = T.pull[0] + 0.04, STOP = 10.4;
const CHORDS = [
  { from: 0,         arp: [64, 68, 71, 68], bass: 40, top: [76, 80] },
  { from: T.pull[1], arp: [61, 64, 68, 64], bass: 37, top: [73, 76] },
  { from: T.pull[2], arp: [69, 73, 76, 73], bass: 45, top: [80, 83] },
  { from: T.pull[3], arp: [71, 75, 78, 75], bass: 47, top: [83, 88] },
];
const chordAt = (t) => { let c = CHORDS[0]; for (const k of CHORDS) if (t >= k.from) c = k; return c; };
let windStep = STEP, idx = 0;
for (let t = START; t < STOP + 0.8; idx++) {
  const c = chordAt(t);
  let amp = 0.09, det = 0;
  if (t >= STOP) { const u = (t - STOP) / 0.8; amp *= 1 - u; det = -140 * u * u; }
  if (amp > 0.004) {
    note(t, c.arp[idx % 4], { amp, decay: 0.9, detune: det });
    if (t >= T.pull[1] && idx % 4 === 0) note(t, c.bass + (idx % 8 === 0 ? 12 : 0), { amp: amp * 1.1, decay: 1.4, bright: 0.4, detune: det });
    if (t >= T.pull[2] && idx % 2 === 1) note(t, c.top[(idx >> 1) % 2], { amp: amp * 0.55, decay: 0.8, detune: det });
  }
  t += t >= STOP ? (windStep *= 1.14) : STEP;
}
HITS.forEach((t, k) => note(t, [88, 85, 83, 80][k % 4], { amp: 0.08, decay: 0.7, bright: 1.4 }));
note(T.avgCard + 0.05, 51, { amp: 0.09, decay: 0.45, bright: 0.2, detune: -38 });
[83, 88].forEach((m, i) => note(T.neq + 0.06 + i * 0.04, m, { amp: 0.07, decay: 0.8 }));

// B11 · four rising chimes
[64, 68, 71, 76].forEach((m, i) => note(T.poke + i * T.pokeStep + 0.16, m, { amp: 0.12 + i * 0.015, decay: 1.0 }));

// B12 · radiant E-major Neon finale chord + sparkle
[40, 52, 59, 64, 68, 71, 76].forEach((m, i) => note(T.burst + 0.02 + i * 0.02, m, { amp: m < 55 ? 0.14 : 0.12, decay: 2.2, bright: m < 55 ? 0.5 : 1.1 }));
[76, 78, 80, 83, 85, 88, 90, 92].forEach((m, i) => note(T.burst + 0.1 + i * 0.042, m, { amp: 0.055, decay: 0.85, bright: 1.3 }));
note(13.15, 80, { amp: 0.11, decay: 1.0 });
note(13.38, 78, { amp: 0.1, decay: 1.0 });
note(13.58, 76, { amp: 0.13, decay: 1.6 });
note(13.58, 64, { amp: 0.09, decay: 1.6 });

// ================================================================= room + mastering
function reverb(st, { wet = 0.25, size = 1, damp = 0.35, fb = 0.83 }) {
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map((l) => Math.round(l * size));
  const aps = [556, 441, 341, 225].map((l) => Math.round(l * size));
  for (const [ch, off] of [["L", 0], ["R", 23]]) {
    const x = st[ch], y = new Float32Array(N);
    const cb = combs.map((l) => ({ b: new Float32Array(l + off), i: 0, f: 0 }));
    const ap = aps.map((l) => ({ b: new Float32Array(l + off), i: 0 }));
    for (let n = 0; n < N; n++) {
      let acc = 0;
      for (const c of cb) { const o = c.b[c.i]; c.f = o * (1 - damp) + c.f * damp; c.b[c.i] = x[n] * 0.015 + c.f * fb; c.i = (c.i + 1) % c.b.length; acc += o; }
      for (const a of ap) { const bo = a.b[a.i]; const o = -acc + bo; a.b[a.i] = acc + bo * 0.5; a.i = (a.i + 1) % a.b.length; acc = o; }
      y[n] = acc;
    }
    for (let n = 0; n < N; n++) x[n] += y[n] * wet * 8;
  }
}
reverb(music, { wet: 0.3, size: 1.1, damp: 0.3, fb: 0.83 });
reverb(foley, { wet: 0.08, size: 0.55, damp: 0.45, fb: 0.7 });

const peakOf = (st) => { let m = 0; for (let i = 0; i < N; i++) m = Math.max(m, Math.abs(st.L[i]), Math.abs(st.R[i])); return m; };
const rmsOf = (st) => { let s = 0; for (let i = 0; i < N; i++) s += st.L[i] * st.L[i] + st.R[i] * st.R[i]; return Math.sqrt(s / (2 * N)); };
const scale = (st, g) => { for (let i = 0; i < N; i++) { st.L[i] *= g; st.R[i] *= g; } };
const db = (d) => Math.pow(10, d / 20), todb = (v) => (20 * Math.log10(Math.max(1e-9, v))).toFixed(1);
scale(foley, db(-5.5) / peakOf(foley));
scale(music, db(-31.5) / rmsOf(music));
for (const st of [foley, music]) {
  for (let i = Math.round((DURATION - 0.45) * SR); i < N; i++) {
    const g = 0.5 + 0.5 * Math.cos((Math.PI * (i / SR - (DURATION - 0.45))) / 0.45);
    st.L[i] *= g; st.R[i] *= g;
  }
}
const mix = stem();
for (let i = 0; i < N; i++) { mix.L[i] = foley.L[i] + music.L[i]; mix.R[i] = foley.R[i] + music.R[i]; }
const mp = peakOf(mix);
if (mp > db(-1)) scale(mix, db(-1) / mp);

function writeWav(file, st) {
  const bytes = 44 + N * 4, b = Buffer.alloc(bytes);
  b.write("RIFF", 0); b.writeUInt32LE(bytes - 8, 4); b.write("WAVE", 8); b.write("fmt ", 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34);
  b.write("data", 36); b.writeUInt32LE(N * 4, 40);
  let o = 44;
  for (let i = 0; i < N; i++) {
    const d1 = (rand() - rand()) / 32768, d2 = (rand() - rand()) / 32768;
    b.writeInt16LE(Math.round(clamp(st.L[i] + d1, -1, 1) * 32767), o);
    b.writeInt16LE(Math.round(clamp(st.R[i] + d2, -1, 1) * 32767), o + 2);
    o += 4;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, b);
}
const out = path.join(ROOT, "assets", "audio");
writeWav(path.join(out, "foley.wav"), foley);
writeWav(path.join(out, "musicbox.wav"), music);
writeWav(path.join(out, "mix.wav"), mix);
console.log(`foley peak ${todb(peakOf(foley))} dBFS · music rms ${todb(rmsOf(music))} dBFS · mix peak ${todb(peakOf(mix))} dBFS`);
console.log(`wrote ${path.relative(ROOT, out)}/{foley,musicbox,mix}.wav  (${DURATION}s, ${SR} Hz)`);
