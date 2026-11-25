// art.js — procedural cut-paper illustrations for the 1080x1080 NEON Serverless Postgres pop-up book.
// Pure functions with fixed seeds, optimized for rapid deterministic build-time texture synthesis.
import { canvas, paperFill, cutPath, label, FONT, stampDistress } from "./paper.js";
import { stream } from "./handmade.js";

export const C = {
  ink: "#161a18", cream: "#f3eee2", sticker: "#fbf7ee",
  gray: "#b4b2ac", grayMid: "#9c9a95", grayDark: "#7d7b77",
  charcoal: "#141819", mint: "#00e599", mintDark: "#00b87a",
  branch: "#00c886", scale: "#2ea8e6", zero: "#e69d2e", pitr: "#b856e8",
  red: "#d84339", gold: "#e5c15d",
};
export const K = [C.branch, C.scale, C.zero, C.pitr];
export const K_LABEL = ["极速分支", "弹性伸缩", "存算分离", "秒级回滚"];
export const BRANCH_TITLES = ["主库", "分支", "预发", "生产"];
export const BRANCH_CODES = ["MAIN", "PR#42", "STAGE", "PROD"];
export const BADGE_NAMES = ["秒开", "弹性", "归零", "回滚"];
const LOOK_KEYS = ["instant", "autoscale", "zero", "pitr"];

// ------------------------------------------------------------------ helpers
function rr(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function poly(g, pts) {
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
}
function shadowed(g, fn, { blur = 10, dx = 4, dy = 5, a = 0.32 } = {}) {
  g.save();
  g.shadowColor = `rgba(10,14,12,${a})`; g.shadowBlur = blur; g.shadowOffsetX = dx; g.shadowOffsetY = dy;
  fn();
  g.restore();
}
function cutFill(g, build, color, seed = 1, { shadow = true } = {}) {
  g.beginPath(); build(g);
  if (shadow) shadowed(g, () => { g.fillStyle = color; g.fill(); });
  else { g.fillStyle = color; g.fill(); }
  g.save(); g.beginPath(); build(g); g.clip();
  const r = stream(seed);
  for (let i = 0; i < 120; i++) {
    g.strokeStyle = r() < 0.5 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)";
    g.lineWidth = 0.8 + r();
    const x = r() * g.canvas.width, y = r() * g.canvas.height, a = r() * Math.PI, l = 6 + r() * 14;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  g.restore();
}
function stickerMargin(g, builders, margin) {
  g.save();
  g.lineJoin = "round"; g.lineCap = "round";
  g.strokeStyle = C.sticker; g.fillStyle = C.sticker; g.lineWidth = margin * 2;
  shadowed(g, () => {
    for (const b of builders) { g.beginPath(); b(g); g.stroke(); g.fill(); }
  }, { blur: 6, dx: 0, dy: 2, a: 0.25 });
  g.restore();
}

// ------------------------------------------------------------------ table (dark walnut drafting desk)
export function drawTable(size = 1024) {
  const c = canvas(size, size), g = c.getContext("2d"), r = stream(4444);
  g.fillStyle = "#4c392c"; g.fillRect(0, 0, size, size);
  for (let i = 0; i < 190; i++) {
    const y0 = r() * size, k = 1 + Math.floor(r() * 3), amp = 2 + r() * 10, ph = r() * 6.283;
    const dark = r() < 0.62;
    g.strokeStyle = dark ? `rgba(26,16,10,${0.08 + r() * 0.16})` : `rgba(136,102,72,${0.05 + r() * 0.12})`;
    g.lineWidth = 1 + r() * (dark ? 4 : 2.5);
    for (const off of [-size, 0, size]) {
      g.beginPath();
      for (let x = 0; x <= size; x += 24) {
        const y = y0 + off + Math.sin((x / size) * 6.283 * k + ph) * amp;
        if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    }
  }
  for (let i = 0; i < 3000; i++) {
    g.fillStyle = `rgba(18,12,8,${r() * 0.12})`;
    g.fillRect(r() * size, r() * size, 1 + r() * 2, 1);
  }
  return c;
}

// ------------------------------------------------------------------ Neon charcoal cloth cover + electric mint foil
export function drawCover(w = 1280, h = 612, withTitle = true) {
  const c = canvas(w, h), g = c.getContext("2d"), r = stream(99);
  g.fillStyle = C.charcoal; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(255,255,255,${0.015 + r() * 0.025})`; g.fillRect(0, y, w, 1); }
  for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.04})`; g.fillRect(x, 0, 1, h); }
  if (withTitle) {
    g.strokeStyle = C.mint; g.lineWidth = 4; g.strokeRect(54, 54, w - 108, h - 108);
    g.strokeStyle = "rgba(0,229,153,0.45)"; g.lineWidth = 2; g.strokeRect(68, 68, w - 136, h - 136);
    // geometric Neon mark on left of title
    g.save();
    g.translate(w / 2 - 265, h / 2 - 46);
    g.strokeStyle = C.mint; g.lineWidth = 14; g.lineJoin = "round"; g.lineCap = "round";
    g.beginPath(); rr(g, -54, -54, 108, 108, 18); g.stroke();
    g.lineWidth = 13;
    g.beginPath(); g.moveTo(-24, 26); g.lineTo(-24, -26); g.lineTo(24, 26); g.lineTo(24, -26); g.stroke();
    g.restore();
    // bold NEON title + subtitle
    label(g, "NEON", w / 2 + 54, h / 2 - 42, { font: FONT.type(158), color: C.mint, spacing: 18 });
    label(g, "SERVERLESS POSTGRES · 无服务器数据库", w / 2, h / 2 + 74, { font: FONT.serif(900, 38), color: "#d7eee4", spacing: 4 });
    // 4 capability color dots
    for (let i = 0; i < 4; i++) {
      g.beginPath(); g.arc(w / 2 + (i - 1.5) * 62, h / 2 + 150, 10, 0, 6.283);
      g.fillStyle = K[i]; g.fill();
      g.strokeStyle = C.mint; g.lineWidth = 2.5; g.stroke();
    }
    stampDistress(g, 0, 0, w, h, 14, 0.08);
  }
  return c;
}
export function drawPaperSheet(w, h, color, seed) {
  const c = canvas(w, h), g = c.getContext("2d");
  paperFill(g, w, h, color, { seed, fibres: 1.0 });
  return c;
}

// ------------------------------------------------------------------ LEGACY DB cardboard box
function cardboard(g, w, h, seed, base = "#a3a19b") {
  const r = stream(seed);
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 10) { g.fillStyle = `rgba(0,0,0,${0.035 + r() * 0.03})`; g.fillRect(x, 0, 4, h); }
  paperFill(g, w, h, "rgba(0,0,0,0)", { seed: seed + 1, fibres: 0.6, mottle: 0.06, speck: 1.2 });
}
export function drawLegacyFront(w = 640, h = 500) {
  const c = canvas(w, h), g = c.getContext("2d");
  cardboard(g, w, h, 31);
  label(g, "LEGACY", w / 2, 152, { font: FONT.type(128), color: "#23201d", spacing: 10 });
  stampDistress(g, 60, 70, w - 120, 160, 8, 0.45);
  label(g, "FIXED INSTANCE DB", w / 2, 256, { font: FONT.type(36), color: "#3a3632", spacing: 5 });
  g.fillStyle = "#171411"; g.beginPath(); rr(g, 106, 348, w - 212, 46, 10); g.fill();
  g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(118, 396, w - 236, 4);
  g.fillStyle = "#6e6b66";
  for (const [x, y] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) {
    g.beginPath(); g.arc(x, y, 10, 0, 6.283); g.fill();
  }
  return c;
}
export function drawLegacyTop(w = 640, h = 460) {
  const c = canvas(w, h), g = c.getContext("2d");
  cardboard(g, w, h, 41);
  g.fillStyle = "#171411"; g.beginPath(); rr(g, 68, h / 2 - 22, w - 136, 44, 9); g.fill();
  label(g, "NEW ENV IN", w / 2, h / 2 + 78, { font: FONT.type(42), color: "#3a3632", spacing: 6 });
  return c;
}
export function drawLegacySide(w = 460, h = 500) {
  const c = canvas(w, h), g = c.getContext("2d");
  cardboard(g, w, h, 51);
  return c;
}
export function drawDial(w = 200) {
  const c = canvas(w, w), g = c.getContext("2d");
  g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 5, 0, 6.283); g.fillStyle = C.cream; g.fill();
  g.lineWidth = 6; g.strokeStyle = "#2a2622"; g.stroke();
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * (0.8 + (1.4 * i) / 8);
    g.beginPath();
    g.moveTo(w / 2 + Math.cos(a) * 62, w / 2 + Math.sin(a) * 62);
    g.lineTo(w / 2 + Math.cos(a) * 82, w / 2 + Math.sin(a) * 82);
    g.lineWidth = 5; g.stroke();
  }
  return c;
}

// ------------------------------------------------------------------ prompt sheet · legacy bill · stamp · contrast tags
export function drawPromptSheet(w = 640, h = 400) {
  const c = canvas(w, h), g = c.getContext("2d");
  cutPath(g, [[6, 6], [w - 6, 6], [w - 6, h - 6], [6, h - 6]], { seed: 21, wobble: 1.2 });
  g.save(); g.clip(); paperFill(g, w, h, "#f6f0e4", { seed: 22 }); g.restore();
  label(g, "新环境需求", 44, 58, { font: FONT.serif(500, 36), color: "#6d655c", align: "left" });
  g.strokeStyle = "rgba(109,101,92,0.35)"; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(44, 88); g.lineTo(w - 44, 88); g.stroke();
  label(g, "开一个测试数据库", w / 2, 214, { font: FONT.hand(68), color: "#1f1b17" });
  g.strokeStyle = "#4b4640"; g.lineWidth = 3; g.lineCap = "round";
  g.beginPath(); g.moveTo(76, 278); g.bezierCurveTo(220, 292, 420, 268, 564, 282); g.stroke();
  return c;
}
export function drawAveragePage(w = 560, h = 394, seed = 61) {
  const c = canvas(w, h), g = c.getContext("2d");
  cutPath(g, [[5, 5], [w - 5, 5], [w - 5, h - 5], [5, h - 5]], { seed, wobble: 0.8 });
  g.save(); g.clip(); paperFill(g, w, h, "#bdbbb5", { seed: seed + 1, fibres: 0.7, mottle: 0.03 });
  g.fillStyle = "#a5a39d"; g.beginPath(); rr(g, 38, 34, w - 76, 58, 10); g.fill();
  label(g, "闲置账单 · 等待中", w / 2, 65, { font: FONT.serif(900, 34), color: "#5e5c57" });
  // grey stalled progress bar + dull invoice lines
  g.fillStyle = "#9d9b95"; g.fillRect(42, 122, w - 84, 28);
  g.fillStyle = "#85837e"; g.fillRect(42, 122, (w - 84) * 0.28, 28);
  for (let i = 0; i < 4; i++) {
    const y = 182 + i * 44;
    g.fillStyle = "#918f8a"; g.fillRect(42, y, (w - 110) * (0.9 - i * 0.14), 16);
    label(g, "$$$", w - 68, y + 8, { font: FONT.type(24), color: "#787671" });
  }
  g.restore();
  return c;
}
export function drawStampMark(w = 384) {
  const c = canvas(w, w), g = c.getContext("2d");
  g.strokeStyle = "#c8302a"; g.lineCap = "round"; g.lineWidth = 26;
  g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 30, 0, 6.283); g.stroke();
  g.lineWidth = 40;
  g.beginPath();
  g.moveTo(w * 0.3, w * 0.3); g.lineTo(w * 0.7, w * 0.7);
  g.moveTo(w * 0.7, w * 0.3); g.lineTo(w * 0.3, w * 0.7);
  g.stroke();
  stampDistress(g, 0, 0, w, w, 12, 0.85);
  return c;
}
export function drawAvgTag(w = 560, h = 216) {
  const c = canvas(w, h), g = c.getContext("2d");
  const pts = [[58, 8], [w - 8, 8], [w - 8, h - 8], [58, h - 8], [8, h / 2]];
  cutPath(g, pts, { seed: 71, wobble: 1.1 });
  g.save(); g.clip(); paperFill(g, w, h, "#e9e4da", { seed: 72 }); g.restore();
  g.beginPath(); g.arc(52, h / 2, 13, 0, 6.283); g.fillStyle = "#5a5550"; g.fill();
  label(g, "闲置烧钱", w / 2 + 26, h / 2 + 4, { font: FONT.serif(900, 92), color: "#3b3834", spacing: 6 });
  return c;
}
export function drawNeq(w = 384) {
  const c = canvas(w, w), g = c.getContext("2d");
  const bars = [
    (g) => rr(g, 52, 112, 280, 52, 14),
    (g) => rr(g, 52, 220, 280, 52, 14),
    (g) => poly(g, [[224, 38], [270, 52], [160, 346], [114, 332]]),
  ];
  stickerMargin(g, bars, 14);
  for (const b of bars) cutFill(g, b, C.red, 91, { shadow: false });
  return c;
}
export function drawCheck(w = 200) {
  const c = canvas(w, w), g = c.getContext("2d");
  const b = (g) => poly(g, [[26, 100], [60, 70], [88, 108], [154, 26], [184, 58], [88, 168]]);
  stickerMargin(g, [b], 11);
  cutFill(g, b, C.branch, 93, { shadow: false });
  return c;
}

// ------------------------------------------------------------------ tent cards, 4 Neon icons, bubbles, tally
export function drawTentCard(which, w = 560, h = 350) {
  const c = canvas(w, h), g = c.getContext("2d");
  cutPath(g, [[5, 5], [w - 5, 5], [w - 5, h - 5], [5, h - 5]], { seed: which === "code" ? 101 : 102, wobble: 1 });
  g.save(); g.clip();
  paperFill(g, w, h, which === "code" ? "#f5efe3" : C.charcoal, { seed: 103 });
  g.fillStyle = which === "code" ? C.scale : C.mint;
  g.fillRect(0, h - 30, w, 30);
  g.restore();
  if (which === "code") {
    label(g, "代码", w / 2, h / 2 - 10, { font: FONT.hand(185), color: C.ink });
  } else {
    label(g, "NEON", w / 2 + 12, h / 2 - 6, { font: FONT.type(132), color: C.mint, spacing: 10 });
  }
  return c;
}

const ICONS = [
  (g, s) => { // 0: Git-style branching
    g.beginPath(); g.moveTo(-s * 0.45, -s * 0.72); g.lineTo(-s * 0.45, s * 0.72); g.stroke();
    g.beginPath(); g.moveTo(-s * 0.45, s * 0.15); g.quadraticCurveTo(s * 0.45, s * 0.15, s * 0.45, -s * 0.35); g.stroke();
    for (const [x, y] of [[-s * 0.45, -s * 0.72], [-s * 0.45, s * 0.72], [s * 0.45, -s * 0.45]]) {
      g.beginPath(); g.arc(x, y, s * 0.22, 0, 6.283); g.fill();
    }
  },
  (g, s) => { // 1: Autoscaling lightning bolt
    g.beginPath();
    poly(g, [[s * 0.12, -s * 0.88], [-s * 0.52, s * 0.08], [s * 0.02, s * 0.08], [-s * 0.16, s * 0.88], [s * 0.54, -s * 0.12], [0, -s * 0.12]]);
    g.fill();
  },
  (g, s) => { // 2: Separated compute/storage layers (scale-to-zero)
    g.beginPath(); poly(g, [[0, -s * 0.82], [s * 0.82, -s * 0.36], [0, s * 0.08], [-s * 0.82, -s * 0.36]]); g.stroke();
    g.beginPath(); g.moveTo(-s * 0.82, s * 0.18); g.lineTo(0, s * 0.62); g.lineTo(s * 0.82, s * 0.18); g.stroke();
    g.beginPath(); g.moveTo(-s * 0.82, s * 0.52); g.lineTo(0, s * 0.94); g.lineTo(s * 0.82, s * 0.52); g.stroke();
  },
  (g, s) => { // 3: PITR rewind clock
    g.beginPath(); g.arc(0, 0, s * 0.76, -0.5, Math.PI * 1.45); g.stroke();
    g.beginPath(); g.moveTo(-s * 0.38, -s * 0.84); g.lineTo(-s * 0.78, -s * 0.58); g.lineTo(-s * 0.44, -s * 0.26); g.stroke();
    g.beginPath(); g.moveTo(0, -s * 0.42); g.lineTo(0, 0); g.lineTo(s * 0.36, s * 0.2); g.stroke();
  },
];
export function drawIcon(g, k, x, y, s, color) {
  g.save(); g.translate(x, y); g.strokeStyle = color; g.fillStyle = color;
  g.lineWidth = Math.max(4, s * 0.15); g.lineCap = "round"; g.lineJoin = "round";
  ICONS[k](g, s);
  g.restore();
}
export function drawBubble(k, side, w = 384, h = 316) {
  const c = canvas(w, h), g = c.getContext("2d");
  const tailX = side === "code" ? 112 : w - 112, tailTip = side === "code" ? 60 : w - 60;
  const body = (g) => { g.ellipse(w / 2, 132, 164, 112, 0, 0, 6.283); };
  const tail = (g) => poly(g, [[tailX - 30, 218], [tailX + 30, 218], [tailTip, 300]]);
  stickerMargin(g, [body, tail], 11);
  cutFill(g, body, K[k], 110 + k, { shadow: false });
  cutFill(g, tail, K[k], 120 + k, { shadow: false });
  drawIcon(g, k, w / 2, 132, 54, C.charcoal);
  return c;
}
export function drawTally(n, w = 320) {
  const c = canvas(w, w), g = c.getContext("2d"), r = stream(131);
  const S = [[[70, 70], [250, 70]], [[160, 70], [160, 256]], [[160, 158], [238, 158]], [[88, 158], [88, 256]], [[56, 256], [264, 256]]];
  g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const [[x0, y0], [x1, y1]] = S[i];
    for (let k = 0; k < 4; k++) {
      g.strokeStyle = `rgba(0,229,153,${0.4 + r() * 0.35})`; g.lineWidth = 5 + r() * 5;
      g.beginPath(); g.moveTo(x0 + (r() - 0.5) * 6, y0 + (r() - 0.5) * 6);
      g.quadraticCurveTo((x0 + x1) / 2 + (r() - 0.5) * 12, (y0 + y1) / 2 + (r() - 0.5) * 12, x1 + (r() - 0.5) * 6, y1 + (r() - 0.5) * 6);
      g.stroke();
    }
  }
  return c;
}

// ------------------------------------------------------------------ 4 pull-tabs & tags
export function drawTab(k, w = 96, h = 384) {
  const c = canvas(w, h), g = c.getContext("2d");
  paperFill(g, w, h, K[k], { seed: 140 + k, fibres: 0.9, mottle: 0.06 });
  g.fillStyle = "rgba(255,255,255,0.22)"; g.fillRect(0, 0, 8, h);
  return c;
}
export function drawTag(k, w = 640, h = 250) {
  const c = canvas(w, h), g = c.getContext("2d");
  cutPath(g, [[8, 8], [w - 8, 8], [w - 8, h - 8], [8, h - 8]], { seed: 150 + k, wobble: 1.2 });
  g.save(); g.clip();
  paperFill(g, w, h, "#f6f1e6", { seed: 160 + k });
  g.fillStyle = K[k]; g.fillRect(0, 0, w, 24);
  g.restore();
  drawIcon(g, k, 96, h / 2 + 10, 44, K[k]);
  label(g, K_LABEL[k], w / 2 + 64, h / 2 + 12, { font: FONT.serif(900, 96), color: C.charcoal });
  return c;
}

// ------------------------------------------------------------------ Neon Serverless Cloud & Branch Tree Backdrop
export function drawNeonWorld(w = 1280, h = 600) {
  const c = canvas(w, h), g = c.getContext("2d"), r = stream(207);
  const sky = g.createLinearGradient(0, 0, 0, 440);
  sky.addColorStop(0, "#0a1718"); sky.addColorStop(0.55, "#113331"); sky.addColorStop(0.88, "#1e5b4e"); sky.addColorStop(1, "#7cc4a8");
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  paperFill(g, w, h, "rgba(0,0,0,0)", { seed: 208, fibres: 0.7, mottle: 0.04 });

  // drafting grid
  g.strokeStyle = "rgba(0,229,153,0.1)"; g.lineWidth = 1.5;
  for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 420); g.stroke(); }
  for (let y = 0; y < 420; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }

  // glowing Neon Mint Copy-on-Write branching tree across the night sky
  g.save();
  g.strokeStyle = C.mint; g.shadowColor = C.mint; g.shadowBlur = 14; g.lineWidth = 6; g.lineCap = "round";
  // main trunk
  g.beginPath(); g.moveTo(110, 290); g.lineTo(940, 290); g.stroke();
  // upper branches
  const branches = [
    [[260, 290], [340, 180], [560, 180], C.scale],
    [[440, 290], [520, 115], [760, 115], C.mint],
    [[640, 290], [720, 200], [920, 200], C.pitr],
  ];
  for (const [p0, p1, p2, col] of branches) {
    g.strokeStyle = col; g.shadowColor = col;
    g.beginPath(); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(p0[0] + 40, p1[1], p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke();
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(p2[0], p2[1], 10, 0, 6.283); g.fill();
  }
  for (const x of [110, 260, 440, 640, 940]) {
    g.fillStyle = C.mint; g.beginPath(); g.arc(x, 290, 11, 0, 6.283); g.fill();
  }
  g.restore();

  // glowing mint moon / serverless ring
  cutFill(g, (g) => g.arc(240, 145, 76, 0, 6.283), "#d9f7ea", 209);
  g.strokeStyle = C.mint; g.lineWidth = 5; g.beginPath(); g.arc(240, 145, 92, 0, 6.283); g.stroke();

  // serverless storage floor
  cutFill(g, (g) => g.rect(0, 390, w, h - 390), "#102826", 215, { shadow: false });
  // left cut-paper compute pods with glowing mint windows
  const pods = [
    [34, 72, 118, C.branch], [118, 64, 96, C.scale], [194, 80, 134, C.pitr],
    [288, 66, 108, C.zero], [366, 76, 88, C.branch], [454, 62, 112, C.scale],
  ];
  for (const [x, pw, ph, cap] of pods) {
    const base = 396;
    cutFill(g, (g) => g.rect(x, base - ph, pw, ph), "#243033", 220 + x);
    cutFill(g, (g) => g.rect(x - 4, base - ph - 14, pw + 8, 16), cap, 230 + x);
    g.fillStyle = C.mint;
    for (let wy = base - ph + 16; wy < base - 14; wy += 24) {
      for (let wx = x + 12; wx < x + pw - 14; wx += 20) {
        if (r() < 0.78) g.fillRect(wx, wy, 9, 11);
      }
    }
  }

  // right pedestal + Neon Mint Beacon Tower
  cutFill(g, (g) => poly(g, [[935, 600], [935, 385], [1005, 315], [1180, 295], [1280, 288], [1280, 600]]), "#1f2729", 240);
  cutFill(g, (g) => poly(g, [[1005, 315], [1180, 295], [1280, 288], [1280, 316], [1180, 322], [1016, 338]]), "#1b6b53", 241);
  const tx = 1106;
  cutFill(g, (g) => poly(g, [[tx - 38, 300], [tx + 38, 300], [tx + 24, 118], [tx - 24, 118]]), "#f4efe4", 242);
  g.save(); g.beginPath(); poly(g, [[tx - 38, 300], [tx + 38, 300], [tx + 24, 118], [tx - 24, 118]]); g.clip();
  g.fillStyle = C.charcoal; for (let y = 136; y < 300; y += 54) g.fillRect(tx - 46, y, 92, 24);
  g.restore();
  cutFill(g, (g) => g.rect(tx - 30, 84, 60, 34), C.mint, 243);
  g.fillStyle = "rgba(0,229,153,0.4)"; g.beginPath(); g.arc(tx, 100, 48, 0, 6.283); g.fill();
  cutFill(g, (g) => poly(g, [[tx - 36, 86], [tx, 54], [tx + 36, 86]]), C.charcoal, 244);
  return c;
}

// mid-layer 1: scalloped serverless storage cloud ridge
export function drawCloudLayer(w = 1280, h = 165) {
  const c = canvas(w, h), g = c.getContext("2d");
  const build = (g) => {
    g.moveTo(0, h); g.lineTo(0, 82);
    for (let x = 0; x < w; x += 160) {
      g.bezierCurveTo(x + 25, 28, x + 95, 22, x + 115, 62);
      g.bezierCurveTo(x + 128, 82, x + 146, 88, x + 160, 82);
    }
    g.lineTo(w, h); g.closePath();
  };
  cutFill(g, build, "#1a594b", 250);
  g.save(); g.beginPath(); build(g); g.clip();
  g.strokeStyle = C.mint; g.lineWidth = 8; g.lineCap = "round";
  g.beginPath(); for (let x = 0; x < w; x += 160) { g.moveTo(x + 16, 74); g.bezierCurveTo(x + 38, 38, x + 90, 34, x + 110, 64); } g.stroke();
  g.restore();
  return c;
}

// mid-layer 2: autoscaling compute deck
export function drawComputeDeck(w = 1280, h = 120) {
  const c = canvas(w, h), g = c.getContext("2d");
  const top = (g) => {
    g.moveTo(0, h); g.lineTo(0, 46);
    g.lineTo(220, 46); g.lineTo(240, 26); g.lineTo(420, 26); g.lineTo(440, 46);
    g.lineTo(840, 46); g.lineTo(860, 24); g.lineTo(1060, 24); g.lineTo(1080, 46);
    g.lineTo(w, 46); g.lineTo(w, h); g.closePath();
  };
  cutFill(g, top, "#d8b480", 260);
  for (let i = 0; i < 8; i++) {
    const x = 42 + i * 152;
    g.fillStyle = i % 2 === 0 ? C.mint : C.scale;
    g.fillRect(x, 66, 94, 14);
    g.fillStyle = "#243033";
    g.fillRect(x, 86, 62, 10);
  }
  return c;
}

export function drawBeam(w = 640, h = 160) {
  const c = canvas(w, h), g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, "rgba(0,229,153,0.82)"); gr.addColorStop(1, "rgba(0,229,153,0)");
  g.fillStyle = gr; g.beginPath(); poly(g, [[0, h / 2 - 8], [w, 0], [w, h], [0, h / 2 + 8]]); g.fill();
  return c;
}

// ------------------------------------------------------------------ hero standee: Cut-paper Neon Postgres Elephant!
export function drawElephantStandee(w = 420, h = 480) {
  const c = canvas(w, h), g = c.getContext("2d");
  const parts = [];
  const P = (color, build, seed) => parts.push({ color, build, seed });

  // legs
  P("#0f7a5a", (g) => { rr(g, 112, 340, 56, 98, 16); rr(g, 224, 340, 56, 98, 16); }, 601);
  // body
  P(C.branch, (g) => { g.ellipse(196, 286, 114, 96, 0, 0, 6.283); }, 602);
  // head
  P(C.mint, (g) => { g.arc(268, 198, 86, 0, 6.283); }, 603);
  // playful curved trunk pointing right-up
  P(C.mint, (g) => {
    g.moveTo(324, 196);
    g.bezierCurveTo(386, 206, 396, 294, 352, 314);
    g.bezierCurveTo(332, 322, 316, 306, 326, 288);
    g.bezierCurveTo(348, 276, 344, 240, 312, 238);
    g.closePath();
  }, 604);
  // big floppy paper ear
  P("#169b72", (g) => { g.ellipse(208, 198, 54, 72, -0.22, 0, 6.283); }, 605);
  // cream tusk
  P(C.cream, (g) => { poly(g, [[306, 240], [362, 258], [326, 278]]); }, 606);
  // tiny scarf
  P(C.charcoal, (g) => rr(g, 192, 266, 128, 22, 10), 607);
  // glowing golden spark above trunk
  P(C.gold, (g) => g.arc(366, 152, 22, 0, 6.283), 608);

  stickerMargin(g, parts.map((p) => p.build), 16);
  for (const p of parts) cutFill(g, p.build, p.color, p.seed, { shadow: false });

  // expressive eye + rosy cheek
  g.fillStyle = C.charcoal; g.beginPath(); g.arc(294, 180, 12, 0, 6.283); g.fill();
  g.fillStyle = "#ffffff"; g.beginPath(); g.arc(298, 176, 4, 0, 6.283); g.fill();
  g.fillStyle = "rgba(255,120,110,0.45)"; g.beginPath(); g.arc(278, 212, 14, 0, 6.283); g.fill();
  return c;
}

// ------------------------------------------------------------------ 4 branch panels: legacy draft vs Neon live telemetry
export function drawBranchShot(step, mode, W = 640, H = 370) {
  const c = canvas(W, H), g = c.getContext("2d");

  if (mode === "draft") {
    paperFill(g, W, H, "#ebe5d8", { seed: 310 + step, fibres: 0.7 });
    g.strokeStyle = "rgba(35,32,28,0.16)"; g.lineWidth = 2;
    for (let y = 52; y < H; y += 38) { g.beginPath(); g.moveTo(28, y); g.lineTo(W - 28, y); g.stroke(); }
    const msgs = ["等待克隆", "固定规格", "持续扣费", "备份缓慢"];
    const sub = ["20 min ...", "CPU 100%", "$420 / mo", "MANUAL"];
    g.strokeStyle = "#8a857c"; g.lineWidth = 4; g.strokeRect(52, 54, W - 104, H - 108);
    label(g, sub[step], W / 2, 148, { font: FONT.type(58), color: "#8a847b" });
    label(g, msgs[step], W / 2, 242, { font: FONT.serif(900, 56), color: "#68645d" });
    return c;
  }

  if (mode === "instant") {
    // Look 0 (秒开): dark charcoal card + electric mint Copy-on-Write branch tree
    g.fillStyle = "#0e1917"; g.fillRect(0, 0, W, H);
    g.strokeStyle = C.mint; g.lineWidth = 6; g.strokeRect(18, 18, W - 36, H - 36);
    g.save();
    g.strokeStyle = C.mint; g.shadowColor = C.mint; g.shadowBlur = 16; g.lineWidth = 9; g.lineCap = "round";
    g.beginPath(); g.moveTo(76, 250); g.lineTo(540, 250); g.stroke();
    g.beginPath(); g.moveTo(190, 250); g.quadraticCurveTo(250, 155, 310, 155); g.lineTo(520, 155); g.stroke();
    g.fillStyle = "#ffffff";
    for (const [x, y] of [[76, 250], [190, 250], [540, 250], [520, 155]]) { g.beginPath(); g.arc(x, y, 13, 0, 6.283); g.fill(); }
    g.restore();
    label(g, "< 1s", 160, 118, { font: FONT.type(86), color: C.mint });
    label(g, "克隆完成", 448, 312, { font: FONT.serif(900, 44), color: "#dffcf0" });
    return c;
  }

  if (mode === "autoscale") {
    // Look 1 (弹性): crisp cyan-blue halftone autoscaling compute curve
    g.fillStyle = "#0f2033"; g.fillRect(0, 0, W, H);
    for (let y = 14; y < H; y += 22) for (let x = 14; x < W; x += 22) {
      g.fillStyle = "rgba(46,168,230,0.12)"; g.beginPath(); g.arc(x, y, 3, 0, 6.283); g.fill();
    }
    const heights = [48, 92, 160, 224, 180, 118, 60];
    heights.forEach((hh, i) => {
      g.fillStyle = i === 3 ? C.mint : C.scale;
      g.beginPath(); rr(g, 66 + i * 74, H - 56 - hh, 52, hh, 10); g.fill();
    });
    label(g, "0 → 16 CU", 230, 74, { font: FONT.type(58), color: "#8ee6ff" });
    label(g, "自动扩容", 500, 74, { font: FONT.serif(900, 42), color: "#ffffff" });
    return c;
  }

  if (mode === "zero") {
    // Look 2 (归零): crisp pixel-art power meter dropping to $0
    const pix = 8;
    const d = canvas(W / pix, H / pix), gd = d.getContext("2d");
    gd.scale(1 / pix, 1 / pix);
    gd.fillStyle = "#1c1814"; gd.fillRect(0, 0, W, H);
    gd.fillStyle = "#e69d2e"; gd.fillRect(40, 44, W - 80, 24);
    gd.fillStyle = "#00e599"; gd.fillRect(40, H - 68, W - 80, 24);
    // stepped power drop bars
    [160, 120, 80, 40, 16, 16].forEach((hh, i) => {
      gd.fillStyle = i >= 4 ? "#00e599" : "#e69d2e";
      gd.fillRect(68 + i * 86, 260 - hh, 58, hh);
    });
    g.imageSmoothingEnabled = false;
    g.drawImage(d, 0, 0, W, H);
    label(g, "$0 IDLE", 448, 128, { font: FONT.type(70), color: C.mint });
    label(g, "闲置省钱", 448, 210, { font: FONT.serif(900, 46), color: "#f6efe1" });
    return c;
  }

  // Look 3 (回滚 / pitr): midnight neon time-travel rewind arc
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#190f2e"); bg.addColorStop(1, "#0b0818");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.save();
  g.shadowColor = C.pitr; g.shadowBlur = 18; g.strokeStyle = C.pitr; g.lineWidth = 10; g.lineCap = "round";
  g.beginPath(); g.arc(W / 2, H / 2 + 12, 118, Math.PI * 0.25, Math.PI * 1.65); g.stroke();
  g.strokeStyle = C.mint; g.shadowColor = C.mint;
  g.beginPath(); g.moveTo(W / 2 - 42, H / 2 - 96); g.lineTo(W / 2 - 94, H / 2 - 74); g.lineTo(W / 2 - 58, H / 2 - 28); g.stroke();
  g.restore();
  label(g, "PITR", W / 2, H / 2 - 6, { font: FONT.type(72), color: C.mint });
  label(g, "时光回溯", W / 2, H / 2 + 64, { font: FONT.serif(900, 40), color: "#f3e6ff" });
  return c;
}
export const branchLook = (i) => LOOK_KEYS[i];

// ------------------------------------------------------------------ accordion panel frame + verified badge
export function drawPanelFrame(i, w = 720, h = 604) {
  const c = canvas(w, h), g = c.getContext("2d");
  paperFill(g, w, h, "#f4efe4", { seed: 400 + i, fibres: 0.9 });
  g.save(); g.globalCompositeOperation = "destination-out";
  for (let k = 0; k < 10; k++) {
    g.beginPath(); rr(g, 28 + k * 68, 10, 30, 22, 9); g.fill();
    g.beginPath(); rr(g, 28 + k * 68, h - 32, 30, 22, 9); g.fill();
  }
  g.restore();
  label(g, BRANCH_TITLES[i], 42, 78, { font: FONT.serif(900, 56), color: C.charcoal, align: "left" });
  label(g, BRANCH_CODES[i], w - 40, 82, { font: FONT.type(68), color: K[i], align: "right" });
  g.strokeStyle = C.charcoal; g.lineWidth = 5; g.strokeRect(40, 124, 640, 370);
  return c;
}
export function drawVerifyLabel(i, w = 320, h = 98) {
  const c = canvas(w, h), g = c.getContext("2d");
  cutPath(g, [[4, 4], [w - 4, 4], [w - 4, h - 4], [4, h - 4]], { seed: 430 + i, wobble: 1 });
  g.save(); g.clip();
  paperFill(g, w, h, K[i], { seed: 440 + i, fibres: 0.65 });
  g.strokeStyle = C.sticker; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  g.restore();
  label(g, BADGE_NAMES[i], w / 2, h / 2 + 2, { font: FONT.serif(900, 58), color: i === 3 ? "#fbf7ee" : C.charcoal, spacing: 10 });
  return c;
}

// ------------------------------------------------------------------ 4 cut-paper Neon infrastructure props
export function drawNeonProp(i, w = 440, h = 360) {
  const c = canvas(w, h), g = c.getContext("2d");
  const parts = [];
  const P = (color, build, seed) => parts.push({ color, build, seed });
  if (i === 0) {
    // 0: glowing mint Git Branch Tree standee
    P(C.charcoal, (g) => { rr(g, 198, 120, 44, 210, 14); }, 501);
    P(C.branch, (g) => { poly(g, [[210, 230], [116, 130], [146, 108], [234, 204]]); poly(g, [[226, 210], [312, 118], [340, 142], [250, 236]]); }, 502);
    P(C.mint, (g) => { g.arc(130, 118, 42, 0, 6.283); g.arc(326, 128, 42, 0, 6.283); g.arc(220, 96, 46, 0, 6.283); }, 503);
  } else if (i === 1) {
    // 1: Autoscaling Compute Gauge
    P(C.charcoal, (g) => rr(g, 82, 66, 276, 248, 22), 511);
    P(C.cream, (g) => rr(g, 108, 92, 224, 136, 14), 512);
    P(C.scale, (g) => g.arc(220, 212, 84, Math.PI, 0, false), 513);
    P(C.cream, (g) => g.arc(220, 212, 54, Math.PI, 0, false), 514);
    P(C.mint, (g) => poly(g, [[214, 212], [226, 212], [278, 122], [268, 116]]), 515);
    P(C.gold, (g) => { g.arc(154, 268, 18, 0, 6.283); g.arc(220, 268, 18, 0, 6.283); g.arc(286, 268, 18, 0, 6.283); }, 516);
  } else if (i === 2) {
    // 2: Scale-to-Zero eco toggle switch
    P(C.charcoal, (g) => rr(g, 92, 110, 256, 152, 76), 521);
    P(C.zero, (g) => g.arc(168, 186, 58, 0, 6.283), 522);
    P(C.mint, (g) => rr(g, 246, 160, 68, 52, 12), 523);
  } else {
    // 3: Point-in-Time Recovery hourglass
    P(C.charcoal, (g) => { rr(g, 116, 44, 208, 28, 10); rr(g, 116, 292, 208, 28, 10); }, 531);
    P(C.pitr, (g) => { poly(g, [[138, 72], [302, 72], [220, 184]]); poly(g, [[220, 184], [302, 292], [138, 292]]); }, 532);
    P(C.mint, (g) => poly(g, [[174, 278], [266, 278], [220, 224]]), 533);
  }
  stickerMargin(g, parts.map((p) => p.build), 12);
  for (const p of parts) cutFill(g, p.build, p.color, p.seed, { shadow: false });
  return c;
}

// ------------------------------------------------------------------ time-travel storage reel deck + pulse + flag
export function drawReelBody(w = 320, h = 320) {
  const c = canvas(w, h), g = c.getContext("2d");
  paperFill(g, w, h, C.charcoal, { seed: 700, fibres: 0.8 });
  g.strokeStyle = C.pitr; g.lineWidth = 10; g.strokeRect(18, 18, w - 36, h - 36);
  g.fillStyle = "#261c30"; g.beginPath(); rr(g, 36, 176, w - 72, 100, 12); g.fill();
  g.fillStyle = C.mint;
  for (let i = 0; i < 4; i++) { g.beginPath(); rr(g, 52 + i * 58, 208, 40, 38, 8); g.fill(); }
  return c;
}
export function drawTapeReel(w = 180) {
  const c = canvas(w, w), g = c.getContext("2d");
  g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 6, 0, 6.283); g.fillStyle = "#f4efe4"; g.fill();
  g.lineWidth = 8; g.strokeStyle = C.charcoal; g.stroke();
  g.fillStyle = C.pitr;
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    g.beginPath(); g.arc(w / 2 + Math.cos(a) * 40, w / 2 + Math.sin(a) * 40, 18, 0, 6.283); g.fill();
  }
  g.fillStyle = C.mint; g.beginPath(); g.arc(w / 2, w / 2, 16, 0, 6.283); g.fill();
  return c;
}
export function drawPulseRibbon(w = 640, h = 200) {
  const c = canvas(w, h), g = c.getContext("2d"), r = stream(715);
  const bars = [];
  for (let k = 0; k < 20; k++) {
    const a = 0.25 + 0.75 * Math.abs(Math.sin(k * 0.85)) * (0.6 + r() * 0.4);
    bars.push([22 + k * 30, a]);
  }
  const build = (g) => { for (const [x, a] of bars) rr(g, x, h / 2 - (a * h) / 2 + 8, 18, a * h - 16, 9); };
  stickerMargin(g, [build], 8);
  cutFill(g, build, C.mint, 716, { shadow: false });
  return c;
}
export function drawFlag(w = 200, h = 200) {
  const c = canvas(w, h), g = c.getContext("2d");
  const b = (g) => poly(g, [[16, 24], [182, 72], [16, 120]]);
  stickerMargin(g, [b], 8);
  cutFill(g, b, C.mint, 720, { shadow: false });
  return c;
}
