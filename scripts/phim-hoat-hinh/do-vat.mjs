/** Đồ vật và phông cảnh dùng lại giữa các phim. */
import { C, H, W, clamp, mix, out, pop, smooth } from "./hinh.mjs";
export const WOOD = "#b98d5f", WOOD2 = "#94693f", WALL = "#e7dfce";

export function room(p, { wall = WALL, floor = "#cdb998", y = 575 } = {}) { p.fill(wall); p.rect(0, y, W, H - y, floor); p.rect(0, y - 14, W, 14, "rgba(21,33,31,.14)"); }
export function ground(p, y, color, line = C.ink) { p.rect(0, y, W, H - y, color); p.path([[0, y], [W, y]], null, { line, width: 5 }); }
export function glow(p, x, y, r, color, alpha = .5) { const { g } = p, a = g.createRadialGradient(x, y, 0, x, y, r); a.addColorStop(0, color); const n = parseInt(color.length === 4 ? [...color.slice(1)].map(c => c + c).join("") : color.slice(1), 16); a.addColorStop(1, `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},0)`); g.save(); g.globalAlpha *= clamp(alpha); g.fillStyle = a; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
export function stars(p, t, n = 70, color = C.silver) { for (let i = 0; i < n; i++) { const x = (i * 739.13) % W, y = (i * 311.7) % H, a = .25 + .3 * Math.sin(t * 1.3 + i * 2.1); p.at(0, 0, q => q.circle(x, y, 1.2 + (i % 4) * .7, color), { alpha: Math.max(.06, a) }); } }

export function parisWindow(p, x, y, t) {
  const w = 340, h = 300, { g } = p;
  g.save(); g.beginPath(); g.rect(x - w / 2, y - h / 2, w, h); g.clip();
  p.rect(x - w / 2, y - h / 2, w, h, "#a9b4b8");
  for (const [dx, dy, r] of [[-120, -90, 60], [-50, -110, 74], [40, -100, 66], [120, -84, 70]]) p.circle(x + dx + Math.sin(t * .3 + dx) * 14, y + dy, r, "#8e9a9f");
  p.path([[x + 38, y + 150], [x + 66, y + 40], [x + 76, y - 70], [x + 84, y + 40], [x + 112, y + 150]], "#5f6b70", { close: true }); p.rect(x + 56, y + 34, 38, 7, "#5f6b70"); p.rect(x + 46, y + 88, 58, 8, "#5f6b70");
  for (const [dx, hh, ww] of [[-170, 74, 90], [-84, 104, 70], [-10, 66, 60], [110, 84, 80]]) p.rect(x + dx, y + 150 - hh, ww, hh, "#717d82");
  for (let i = 0; i < 26; i++) { const rx = x - w / 2 + (i * 53) % w, ry = y - h / 2 + ((i * 97 + t * 330) % (h + 40)) - 20; p.path([[rx, ry], [rx - 5, ry + 20]], null, { line: "rgba(239,242,240,.55)", width: 2 }); }
  g.restore();
  p.rect(x - w / 2, y - h / 2, w, h, null, { line: WOOD2, width: 16 }); p.path([[x, y - h / 2], [x, y + h / 2]], null, { line: WOOD2, width: 9 }); p.path([[x - w / 2, y], [x + w / 2, y]], null, { line: WOOD2, width: 9 });
}
export function desk(p, x, y, w, open = 0) {
  p.rect(x + 26, y + 26, 30, 170, WOOD2, { line: C.ink, width: 5 }); p.rect(x + w - 56, y + 26, 30, 170, WOOD2, { line: C.ink, width: 5 });
  p.rect(x + 10, y + 20, w - 20, 104, WOOD, { line: C.ink, width: 5 });
  if (open > 0) p.rect(x + w * .3, y + 36, w * .4, 74, "#3c2b1c", { line: C.ink, width: 4 });
  p.rect(x + w * .3 - open * 12, y + 36 + open * 44, w * .4 + open * 24, 74, "#caa071", { r: 4, line: C.ink, width: 5 }); p.circle(x + w / 2, y + 73 + open * 44, 9, C.gammaDark, { line: C.ink, width: 3 });
  p.rect(x - 14, y, w + 28, 28, "#c99c6b", { r: 6, line: C.ink, width: 5 });
}
export function crystals(p, x, y, s = 1, glowT = 0) { p.at(x, y, q => { if (glowT) glow(q, 0, -14, 90, "#d9ec8a", .5 + .2 * Math.sin(glowT * 4)); for (const [a, b, c, d] of [[-34, 0, 24, 40], [-8, 0, 28, 58], [22, 0, 22, 36]]) q.path([[a, b], [a - 4, b - d * .6], [a + c / 2, b - d], [a + c + 4, b - d * .55], [a + c, b]], "#b9d06a", { line: C.ink, close: true, width: 4 }); }, { scale: s }); }
/** Tấm kính ảnh; k là mức hiện hình. */
export function plate(p, x, y, w, h, k, { wrapped = false } = {}) {
  const { g } = p;
  p.at(x, y, q => {
    q.rect(-w / 2, -h / 2, w, h, wrapped ? "#20262a" : "#dfe5e2", { r: 6, line: C.ink, width: 5 });
    if (wrapped) { q.path([[-w / 2, -h / 2], [0, 6], [w / 2, -h / 2]], null, { line: "#3a444a", width: 4 }); return; }
    if (k <= 0) return;
    g.save(); g.beginPath(); g.roundRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 5); g.clip();
    for (const [dx, dy, r] of [[-w * .2, -h * .02, h * .36], [w * .22, h * .04, h * .33]]) { const a = g.createRadialGradient(dx, dy, 0, dx, dy, r); a.addColorStop(0, `rgba(17,27,31,${.96 * k})`); a.addColorStop(.62, `rgba(17,27,31,${.85 * k})`); a.addColorStop(1, "rgba(17,27,31,0)"); g.fillStyle = a; g.fillRect(dx - r, dy - r, 2 * r, 2 * r); }
    g.globalAlpha *= .5 * k; q.rect(w * .22 - 9, h * .04 - h * .17, 18, h * .34, C.silver); q.rect(w * .22 - h * .17, h * .04 - 9, h * .34, 18, C.silver); g.restore();
  });
}
export function flame(p, x, y, s, t) { for (const [dx, h, c, k] of [[0, 150, "#f08a3c", 0], [-34, 104, "#f3a24a", 1], [36, 112, "#f3a24a", 2], [0, 84, "#ffd98a", 3]]) { const sway = Math.sin(t * 9 + k * 2) * 9; p.at(x + dx * s, y, q => { const { g } = q; g.beginPath(); g.moveTo(-28, 0); g.quadraticCurveTo(-38, -h * .45, sway, -h - Math.sin(t * 13 + k) * 10); g.quadraticCurveTo(38, -h * .45, 28, 0); g.closePath(); g.fillStyle = c; g.fill(); }, { scale: s }); } }
export function clock(p, x, y, r, k, { label, color = C.white } = {}) {
  p.circle(x, y, r, color, { line: C.ink, width: 6 });
  if (k > 0) { const { g } = p; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * .82, -Math.PI / 2, -Math.PI / 2 + clamp(k) * 6.2831); g.closePath(); g.fillStyle = "rgba(58,166,118,.32)"; g.fill(); }
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.path([[x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8], [x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9]], null, { line: C.ink, width: 4 }); }
  const a = -Math.PI / 2 + k * 6.2831; p.path([[x, y], [x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .72]], null, { line: C.ink, width: 7 }); p.circle(x, y, 7, C.ink);
  if (label) p.text(label, x, y + r + 40, { size: 30, weight: 700, color: C.paper });
}
export function arrow(p, x1, y1, x2, y2, color = C.ink, width = 7, k = 1) { const X = mix(x1, x2, k), Y = mix(y1, y2, k), a = Math.atan2(y2 - y1, x2 - x1), n = width * 2.6; if (k <= .02) return; p.path([[x1, y1], [X - Math.cos(a) * n * .6, Y - Math.sin(a) * n * .6]], null, { line: color, width }); p.path([[X, Y], [X - Math.cos(a - .5) * n, Y - Math.sin(a - .5) * n], [X - Math.cos(a + .5) * n, Y - Math.sin(a + .5) * n]], color, { close: true }); }
export function cross(p, x, y, r, k = 1, color = "#c23b22") { if (k <= 0) return; p.at(x, y, q => { q.path([[-r, -r], [r, r]], null, { line: color, width: r * .34 }); q.path([[r, -r], [-r, r]], null, { line: color, width: r * .34 }); }, { scale: pop(k) }); }
export function tick(p, x, y, r, k = 1, color = C.green) { if (k <= 0) return; p.at(x, y, q => q.path([[-r, 0], [-r * .3, r * .7], [r, -r * .8]], null, { line: color, width: r * .36 }), { scale: pop(k) }); }
/** Hạt nhân viết bằng kí hiệu: số khối ở trên, số proton ở dưới. */
export function nuclide(p, x, y, r, sym, a, z, k = 1, color = C.white) { if (k <= 0) return; p.at(x, y, q => { q.circle(0, 0, r, color, { line: C.ink, width: 6 }); const size = r * (sym.length > 1 ? .62 : .74); q.text(sym, r * .24, r * .22, { size, weight: 700 }); q.text(a, -r * (sym.length > 1 ? .2 : .1), -r * .1, { size: r * .27, weight: 700, align: "right" }); q.text(z, -r * (sym.length > 1 ? .2 : .1), r * .4, { size: r * .27, weight: 700, align: "right" }); }, { scale: pop(k) }); }
/** Thẻ chữ nhỏ có chấm màu. */
export function tag(p, str, x, y, k = 1, { color, size = 30, back = C.white, ink = C.ink, w } = {}) { if (k <= 0) return; p.at(x, y, q => { q.g.font = `700 ${size}px "BVP", "Noto", "NotoMath"`; const width = w ?? q.g.measureText(str.replace(/[\^_]\(|\)/g, "")).width + 44 + (color ? 30 : 0); q.rect(-width / 2, -size * .92, width, size * 1.84, back, { r: 12, line: C.ink, width: 4 }); if (color) q.circle(-width / 2 + 28, 0, 10, color, { line: C.ink, width: 3 }); q.text(str, color ? 14 : 0, size * .35, { size, weight: 700, color: ink }); }, { scale: pop(k) }); }
export function axes(p, x, y, w, h, { xs = [], ys = [], xLabel, yLabel, color = C.ink, size = 24 } = {}) {
  arrow(p, x, y, x + w + 34, y, color, 5); arrow(p, x, y, x, y - h - 34, color, 5);
  xs.forEach(([k, l]) => { p.path([[x + k * w, y - 7], [x + k * w, y + 7]], null, { line: color, width: 4 }); p.text(l, x + k * w, y + 36, { size, color }); });
  ys.forEach(([k, l]) => { p.path([[x - 7, y - k * h], [x + 7, y - k * h]], null, { line: color, width: 4 }); p.text(l, x - 16, y - k * h + 9, { size, color, align: "right" }); });
  if (xLabel) p.text(xLabel, x + w + 34, y + 70, { size, color, align: "right" }); if (yLabel) p.text(yLabel, x + 20, y - h - 14, { size, color, align: "left" });
}
/** Máy đếm có kim và đầu dò. */
export function counter(p, x, y, s, t, level = 0, { reading } = {}) {
  p.at(x, y, q => {
    q.rect(-120, -80, 240, 170, "#d9cfae", { r: 16, line: C.ink, width: 6 }); q.rect(-94, -58, 188, 92, C.paper, { r: 8, line: C.ink, width: 4 });
    const { g } = q; g.beginPath(); g.arc(0, 30, 66, Math.PI * 1.16, Math.PI * 1.84); g.strokeStyle = C.ink; g.lineWidth = 4; g.stroke();
    const a = Math.PI * mix(1.18, 1.8, clamp(level + Math.sin(t * 23) * .04 * level + Math.sin(t * 9) * .05 * level)); q.path([[0, 30], [Math.cos(a) * 60, 30 + Math.sin(a) * 60]], null, { line: C.alphaDark, width: 5 }); q.circle(0, 30, 7, C.ink);
    q.circle(-70, 62, 12, C.ink); q.circle(-34, 62, 12, C.grey, { line: C.ink, width: 4 }); if (reading) q.text(reading, 50, 74, { size: 26, weight: 700 });
    g.beginPath(); g.moveTo(-120, 30); g.bezierCurveTo(-190, 60, -180, 130, -240, 110); g.strokeStyle = C.ink; g.lineWidth = 7; g.stroke(); q.rect(-318, 92, 84, 34, C.grey, { r: 8, line: C.ink, width: 5 });
  }, { scale: s });
}
export function jar(p, x, y, s, { label = "500 Bq", t = 0, dots = 14, lit = 1 } = {}) {
  p.at(x, y, q => {
    q.rect(-78, -96, 156, 206, "rgba(223,229,226,.55)", { r: 26, line: C.ink, width: 6 }); q.rect(-66, -128, 132, 38, C.grey, { r: 8, line: C.ink, width: 6 });
    for (let i = 0; i < dots; i++) { const a = (i * 61) % 118 - 59, b = 96 - (i * 37) % 44; q.circle(a, b, 9, "#b9d06a", { line: C.ink, width: 2.5 }); }
    q.trefoil(0, -30, .54); if (label) { q.rect(-62, 14, 124, 42, C.white, { r: 6, line: C.ink, width: 4 }); q.text(label, 0, 45, { size: 27, weight: 700 }); }
  }, { scale: s });
}
export function confetti(p, k, seed = 1) { if (k <= 0 || k >= 1) return; for (let i = 0; i < 60; i++) { const a = i * 2.4 + seed, v = 260 + (i * 71) % 380, x = W / 2 + Math.cos(a) * v * out(k) * 1.4, y = H * .45 + Math.sin(a) * v * out(k) * .7 + 420 * k * k; p.at(x, y, q => q.rect(-7, -4, 14, 8, ["#3aa676", "#a9b9b8", "#c9a1e8", "#eff2f0"][i % 4]), { turn: k * 9 + i, alpha: 1 - k * k }); } }
export function endCard(p, k, title, note) {
  if (k <= 0) return; p.at(0, 0, q => { q.rect(0, 0, W, H, C.plate); stars(q, 1); q.text(title, W / 2, 300, { size: 84, weight: 800, font: "Phudu", color: C.paper, max: 1120 });
    note.forEach((l, i) => q.text(l, W / 2, 380 + i * 38, { size: 25, weight: 400, color: C.muted, max: 1100 })); }, { alpha: smooth(k) });
}
