// timeline.js — the single source of timing truth for the 1080x1080 14.0s NEON promo short,
// imported by the Three.js scene (browser) and the foley/music synth (Node).

export const DURATION = 14.0;

// 7 crisp zh-CN promo cues (0.0 → 14.0 s)
export const CUES = [
  { n: 1, start: 0.0,  end: 2.0,  text: "还在等传统数据库慢吞吞克隆？" },
  { n: 2, start: 2.1,  end: 3.9,  text: "换上 Neon，把 Postgres 做成无服务器" },
  { n: 3, start: 4.0,  end: 6.2,  text: "一拉秒开分支，像 Git 一样管数据" },
  { n: 4, start: 6.3,  end: 8.3,  text: "流量一到弹性扩容，闲置自动归零" },
  { n: 5, start: 8.4,  end: 10.3, text: "每条分支独立核验，随时秒级回滚" },
  { n: 6, start: 10.4, end: 12.2, text: "在满桌昂贵闲置的传统实例里" },
  { n: 7, start: 12.3, end: 14.0, text: "Neon，让你的 Postgres 真正立起来" },
];

// Every Chinese character drawn inside the 3D set (for Google Fonts subsetting)
export const LABEL_TEXT =
  "无服务器数据库新环境需求开一个测试数据库闲置账单等待中烧钱代码" +
  "极速分支弹性伸缩存算分离秒级回滚主库预发生产" +
  "克隆完成固定规格持续扣费备份缓慢秒开自动扩容省钱时光回溯归零正·、：“”，。！？";

// ---------------------------------------------------------------------------------------------
// Picture events (seconds) — tight 14.0s square promo choreography
export const T = {
  // B1 · clunky LEGACY DB machine, rejected (cue 1: 0.0–2.0s)
  sheetMove: 0.14, sheetOver: 0.36, sheetAbove: 0.58, sheetIn: 0.82,
  legacyRumble: [0.8, 1.32],
  pageOut: 1.02, pageFlop: 1.22, pageLand: 1.36,
  stampIn: 1.38, stampHit: 1.58, stampOut: 1.8,

  // B2 · Code + NEON → four Neon capability pages bound into charcoal/mint hardcover (cue 2: 2.1–3.9s)
  cardUp: [2.12, 2.24],
  bubble: [2.36, 2.58, 2.8, 3.02],
  bubbleFly: 3.12, flyStep: 0.07, flyDur: 0.22,
  coverClose: 3.46,
  tabsOut: 3.74, tabStep: 0.045,
  cardsDown: 3.78,

  // B3 · book opens; 4 Neon tabs fan out & stand up (cue 3 start: 4.0s)
  bookOpen: 4.02,
  fan: 4.32,
  tagsUp: 4.4, tagStep: 0.055,

  // B4–B8 · the four Neon pull-tabs (cues 3–5: 4.0–10.3s)
  pull: [4.68, 6.32, 7.25, 8.48],
  scroll: [4.75, 5.28],
  cloudLayer: 4.96, computeDeck: 5.08, elephant: 5.2,
  beam: 5.32,
  accRise: 5.42, accOpen: [5.52, 6.02], elephantHop: [5.5, 6.08],
  propIn: 6.42, propStep: 0.2,
  slats: 7.42, slatStep: 0.22, slatLag: 0.025, slatDur: 0.14,
  reelDeck: 8.62, pulse: 8.76,
  play: 8.92, dwell: [0.24, 0.2, 0.2, 0.28],
  checks: 9.25, checkStep: 0.09,

  // B9 · contrast tag & ≠ (9.7–10.3s)
  avgCard: 9.72, neq: 9.9,

  // B10 · flood of grey legacy bills (cue 6: 10.4–12.2s)
  spit: 10.42, spitStep: 0.042, spitCount: 24,
  labelsDown: 10.38, layersDown: 10.52, tabsIn: 10.6, coverDown: 10.7,

  // B11 · four Neon tabs poke through; pile trembles (11.35–12.32s)
  poke: 11.35, pokeStep: 0.16,
  tremble: [11.88, 12.34],

  // B12 · Neon pop-up book bursts open and stands tall (cue 7: 12.3–14.0s)
  burst: 12.36,
  spot: [12.68, 13.4],
};

// Camera keys calibrated specifically for 1080x1080 (1:1 square, fov = 34°)
export const SHOTS = [
  { t: 0.0,   tgt: [-7.55, 0.9, 2.0],  dist: 10.2, elev: 26,   azim: 14 },
  { t: 1.92,  tgt: [-7.55, 0.9, 2.0],  dist: 10.2, elev: 26,   azim: 14 },
  { t: 2.38,  tgt: [0, 0.95, 1.45],    dist: 16.4, elev: 28,   azim: 0 },
  { t: 3.85,  tgt: [0, 0.95, 1.45],    dist: 16.4, elev: 28,   azim: 0 },
  { t: 4.35,  tgt: [0, 1.0, 1.65],     dist: 13.8, elev: 25,   azim: -9 },
  { t: 5.3,   tgt: [0, 1.0, 1.65],     dist: 13.8, elev: 25,   azim: 4 },
  { t: 6.2,   tgt: [0, 1.0, 1.65],     dist: 13.8, elev: 25,   azim: 4 },
  { t: 6.75,  tgt: [0, 0.78, 1.95],    dist: 11.4, elev: 22,   azim: 2 },
  { t: 8.35,  tgt: [0, 0.78, 1.95],    dist: 11.4, elev: 22,   azim: 2 },
  { t: 8.85,  tgt: [0, 0.92, 1.8],     dist: 12.6, elev: 24,   azim: 2 },
  { t: 9.55,  tgt: [0, 0.92, 1.8],     dist: 12.6, elev: 24,   azim: 2 },
  { t: 9.95,  tgt: [-3.1, 0.72, 2.05], dist: 22.4, elev: 28,   azim: 3 },
  { t: 10.35, tgt: [-3.1, 0.72, 2.05], dist: 22.4, elev: 28,   azim: 3 },
  { t: 10.85, tgt: [-3.0, 0.6, 1.8],   dist: 22.8, elev: 33,   azim: 2 },
  { t: 11.4,  tgt: [-3.0, 0.6, 1.8],   dist: 22.8, elev: 33,   azim: 2 },
  { t: 11.9,  tgt: [0.0, 0.5, 1.85],   dist: 14.6, elev: 30,   azim: 2 },
  { t: 12.45, tgt: [0.0, 0.5, 1.85],   dist: 14.6, elev: 30,   azim: 2 },
  { t: 13.85, tgt: [0, 1.02, 1.65],    dist: 12.6, elev: 23,   azim: 2 },
];
