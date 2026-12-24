/** Nhà máy điện hạt nhân và lõi lò, dùng cho phim bài 24, hình minh hoạ và mô phỏng trên web. */
import { C, H, W, clamp, mix } from "./hinh.mjs";
import { ground } from "./do-vat.mjs";
export const HOT = "#e58a3a", COOL = "#8fc1d3", NUOC = "#cfe6ee";
export const LOOP1 = [[290, 300], [465, 300], [505, 385], [465, 470], [290, 470]];
const LOOP2 = [[465, 236], [465, 196], [640, 196], [640, 300]], LOOP3 = [[700, 372], [700, 480], [530, 480]];
export function along(path, k) { const len = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i][0], q[1] - path[i][1])), total = len.reduce((a, b) => a + b); let d = clamp(k) * total; for (let i = 0; i < len.length; i++) { if (d <= len[i]) return [mix(path[i][0], path[i + 1][0], d / len[i]), mix(path[i][1], path[i + 1][1], d / len[i])]; d -= len[i]; } return path.at(-1); }
function pipe(p, path, color, t, on, n, dot) { p.path(path, null, { line: C.ink, width: 32 }); p.path(path, null, { line: color, width: 21 }); if (on > 0) for (let i = 0; i < n; i++) { const [x, y] = along(path, (i / n + t * .22) % 1); p.at(0, 0, q => q.circle(x, y, 6, dot), { alpha: on }); } }
/** Sơ đồ nhà máy: heat, steam, spin, power là mức hoạt động của từng khâu. */
export function plant(p, t, { heat = 1, steam = 1, spin = 1, power = 1, rods = .3 } = {}) {
  p.fill("#dfe8ea"); ground(p, 612, "#b9c8c6");
  p.rect(70, 215, 220, 380, NUOC, { r: 44, line: C.ink, width: 7 }); p.at(0, 0, q => q.rect(78, 300, 204, 250, "rgba(229,138,58,.5)", { r: 24 }), { alpha: heat });
  for (let i = 0; i < 5; i++) p.rect(104 + i * 35, 335, 17, 190, heat > .3 ? "#d9713c" : "#7d8a8b", { r: 3, line: C.ink, width: 3 }); for (let i = 0; i < 4; i++) { const b = 335 + rods * 185; p.rect(125 + i * 35, 185, 9, b - 185, "#3b4a51", { line: C.ink, width: 2 }); }
  if (heat > .2) for (let i = 0; i < 5; i++) { const x = 100 + i * 40, y = 320 - ((t * 26 + i * 13) % 40); p.at(0, 0, q => q.wave(x, y, x, y - 34, "#b9552b", { amp: 4, width: 4, length: 17, phase: t * 5 }), { alpha: .75 * heat }); }
  p.rect(400, 226, 130, 330, NUOC, { r: 34, line: C.ink, width: 7 }); pipe(p, LOOP1, heat > .4 ? HOT : COOL, t, heat, 11, "#ffe2bd"); pipe(p, LOOP2, "#eef4f5", t, steam, 8, "#9fb0b1"); pipe(p, LOOP3, COOL, t, steam, 7, "#eef4f5");
  if (steam > .1) for (let i = 0; i < 7; i++) { const k = (t * .8 + i * .21) % 1; p.circle(420 + (i * 29) % 90, 300 - k * 60, 8, `rgba(255,255,255,${.8 * steam * (1 - k)})`); }
  p.path([[760, 310], [832, 310]], null, { line: C.ink, width: 16 }); p.path([[640, 268], [764, 226], [764, 394], [640, 352]], "#b9c3c6", { line: C.ink, close: true, width: 7 }); for (let i = 0; i < 4; i++) { const x = 664 + i * 26, r = 30 + i * 12, a = t * 13 * spin + i; p.path([[x, 310 - r * Math.cos(a)], [x, 310 + r * Math.cos(a)]], null, { line: C.ink, width: 7 }); }
  p.rect(640, 436, 134, 88, NUOC, { r: 12, line: C.ink, width: 6 }); p.rect(832, 252, 120, 116, "#c98f3d", { r: 14, line: C.ink, width: 7 }); p.text("G", 892, 330, { size: 58, weight: 700 });
  p.path([[952, 310], [1020, 310], [1020, 330], [1090, 330]], null, { line: C.ink, width: 7 }); if (power > .3) for (let i = 0; i < 3; i++) { const [x, y] = along([[952, 310], [1020, 310], [1020, 330], [1090, 330]], (t * 1.4 + i / 3) % 1); p.circle(x, y, 7, C.gamma, { line: C.ink, width: 2 }); } p.bulb(1140, 320, 1, power);
  p.path([[774, 480], [860, 480], [860, 560], [920, 560]], null, { line: C.ink, width: 20 }); p.path([[774, 480], [860, 480], [860, 560], [920, 560]], null, { line: COOL, width: 11 }); p.path([[900, 608], [928, 520], [922, 462], [1008, 462], [1002, 520], [1030, 608]], "#dcdfd8", { line: C.ink, close: true, width: 6 });
  if (steam > .3) for (let i = 0; i < 6; i++) { const k = (t * .35 + i / 6) % 1; p.circle(965 + Math.sin(i * 2 + t) * 16 + k * 40, 452 - k * 90, 14 + k * 24, `rgba(255,255,255,${.95 * (1 - k)})`); }
}
export function neutrons(p, n, t, box, gone = 0) { for (let i = 0; i < n; i++) { const x = box.x + ((i * 137.5 + t * (90 + (i % 5) * 30) * (i % 2 ? 1 : -1)) % box.w + box.w) % box.w, y = box.y + ((i * 83.1 + t * (70 + (i % 4) * 26) * (i % 3 ? 1 : -1)) % box.h + box.h) % box.h; if (i < n * (1 - gone)) p.hero("no", x, y, 17, t, { limbs: false, shadow: false, seed: i, still: true }); } }
export function core(p, s, { n, rods, alarm, gauge }) {
  p.fill("#dfe8ea"); if (alarm && Math.floor(s.t * 4) % 2) p.rect(0, 0, W, H, "rgba(184,54,29,.2)"); ground(p, 612, "#b9c8c6"); p.rect(170, 190, 720, 400, NUOC, { r: 40, line: C.ink, width: 8 }); p.g.globalAlpha = gauge * .6; p.rect(180, 200, 700, 380, HOT, { r: 34 }); p.g.globalAlpha = 1;
  for (let i = 0; i < 5; i++) p.rect(230 + i * 135, 300, 44, 262, "#d9713c", { r: 6, line: C.ink, width: 5 }); neutrons(p, n, s.t, { x: 205, y: 240, w: 650, h: 320 }); for (let i = 0; i < 4; i++) p.rect(306 + i * 135, 150, 26, 60 + rods * 350, "#3b4a51", { r: 4, line: C.ink, width: 5 }); p.rect(290, 128, 470, 30, "#7d8a8b", { r: 8, line: C.ink, width: 5 });
  p.rect(935, 250, 58, 330, C.white, { r: 12, line: C.ink, width: 6 }); const h = 306 * gauge; p.rect(945, 570 - h, 38, h, gauge > .8 ? C.alphaDark : C.green, { r: 6 }); p.text("công suất", 964, 236, { size: 25, weight: 700 });
}
