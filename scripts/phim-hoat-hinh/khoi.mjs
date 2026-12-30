/**
 * Bộ hình khối cho phim: nền một tông màu tươi, vật không viền đen, có mặt sáng, mặt tối và bóng đổ.
 * Toạ độ tính trên khung 1280 × 720 như hinh.mjs. Hạt nhân là cụm cầu xếp trong không gian ba chiều, xoay được.
 */
import { H, Pen, W, clamp, mix, out, pop, rng, smooth } from "./hinh.mjs";
export { H, W, clamp, mix, out, pop, rng, smooth };

/** bg nền, deep đậm hơn nền, light nhạt hơn nền, ink chữ trên nền. */
export const NEN = {
  vang: { bg: "#ffd75e", deep: "#f7b93e", light: "#ffe896", pale: "#fff3c4", ink: "#4a2c0a" },
  tim: { bg: "#b9a7ff", deep: "#9a83f5", light: "#d6caff", pale: "#ece6ff", ink: "#2b1a66" },
  bacha: { bg: "#8fe3cb", deep: "#5fcbae", light: "#bff2e2", pale: "#e1faf2", ink: "#0d3f37" },
  troi: { bg: "#8ecdff", deep: "#5aaef2", light: "#bfe2ff", pale: "#e3f2ff", ink: "#0e2f57" },
  cat: { bg: "#ffcb8f", deep: "#f7a95b", light: "#ffe0b8", pale: "#fff0dc", ink: "#4d290d" },
  dem: { bg: "#1c2a5a", deep: "#141f47", light: "#2c3f7d", pale: "#93a6e8", ink: "#eef2ff" },
  toi: { bg: "#2b2350", deep: "#1f1940", light: "#3d3370", pale: "#b9aef0", ink: "#f3f0ff" },
};
export const M = { p: "#f4574a", n: "#7f93ad", e: "#2f7df0", g: "#ffc533", pos: "#ff8ac0", chi: "#6c7a89", vang: "#ffb92e", xanh: "#23a6e8", la: "#2fb87a", do: "#ef4b5b", trang: "#ffffff", ink: "#22314a", dat: "#f39a2d", tim: "#8d63e0" };
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const pha = (a, b, k) => { const x = rgb(a), y = rgb(b); return `#${x.map((v, i) => Math.round(mix(v, y[i], clamp(k))).toString(16).padStart(2, "0")).join("")}`; };
export const sang = (c, k) => pha(c, "#ffffff", k), toi = (c, k) => pha(c, "#1b1440", k);
export const mo = (c, a) => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${a})`; };
/** Dao động tắt dần quanh đích, dùng cho kim đồng hồ và vật rơi chạm sàn. */
export const lac = (t, dur = .9, n = 2.5) => t <= 0 ? 0 : t >= dur * 2 ? 1 : 1 - Math.exp(-4.6 * t / dur) * Math.cos(t / dur * 6.283 * n / 2);
/** Rơi xuống rồi nảy. */
export const roi = k => { k = clamp(k); const n = 7.5625, d = 2.75; return k < 1 / d ? n * k * k : k < 2 / d ? n * (k -= 1.5 / d) * k + .75 : k < 2.5 / d ? n * (k -= 2.25 / d) * k + .9375 : n * (k -= 2.625 / d) * k + .984375; };

/* ---------- Cụm nucleon ba chiều ---------- */
const CUM = new Map();
/** Vị trí A quả cầu ép sát trong một khối cầu, tính bằng cách cho chúng hút vào tâm và không chồng lên nhau. */
export function cum(A) {
  if (CUM.has(A)) return CUM.get(A);
  const r = rng(A * 31 + 7), P = Array.from({ length: A }, () => { const u = r() * 2 - 1, a = r() * 6.283, d = Math.cbrt(r()) * Math.cbrt(A) * 1.4, s = Math.sqrt(1 - u * u); return [d * s * Math.cos(a), d * u, d * s * Math.sin(a)]; });
  if (A === 1) P[0] = [0, 0, 0];
  if (A === 4) [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].forEach((v, i) => { P[i] = v.map(x => x * .68); });
  else for (let step = 0; step < 220; step++) {
    const pull = step < 190 ? .06 : 0;
    for (const q of P) { const d = Math.hypot(...q) || 1e-6, m = Math.min(pull, pull / d * 2); q[0] -= q[0] * m; q[1] -= q[1] * m; q[2] -= q[2] * m; }
    for (let i = 0; i < A; i++) for (let j = i + 1; j < A; j++) { const a = P[i], b = P[j], dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2], d2 = dx * dx + dy * dy + dz * dz; if (d2 < 3.6 && d2 > 1e-9) { const d = Math.sqrt(d2), m = (1.9 - d) / d * .5; a[0] += dx * m; a[1] += dy * m; a[2] += dz * m; b[0] -= dx * m; b[1] -= dy * m; b[2] -= dz * m; } }
  }
  const c = [0, 1, 2].map(k => P.reduce((s, q) => s + q[k], 0) / A); P.forEach(q => c.forEach((v, k) => { q[k] -= v; }));
  const R = A === 1 ? 1 : Math.max(...P.map(q => Math.hypot(...q))) + 1, order = P.map((_, i) => i).sort((a, b) => Math.sin(a * 91.7) - Math.sin(b * 91.7)), out = { P, R, order };
  CUM.set(A, out); return out;
}

export class But extends Pen {
  /** Máy quay: đưa điểm (x, y) về giữa khung, phóng z lần. */
  may(x, y, z, draw, turn = 0) { const { g } = this; g.save(); g.translate(W / 2, H / 2); if (turn) g.rotate(turn); g.scale(z, z); g.translate(-x, -y); draw(this); g.restore(); }
  doc(x1, y1, x2, y2, stops) { const l = this.g.createLinearGradient(x1, y1, x2, y2); stops.forEach((c, i) => Array.isArray(c) ? l.addColorStop(c[0], c[1]) : l.addColorStop(i / (stops.length - 1), c)); return l; }
  toa(x, y, r, stops, fx = x, fy = y) { const l = this.g.createRadialGradient(fx, fy, 0, x, y, Math.max(.01, r)); stops.forEach((c, i) => Array.isArray(c) ? l.addColorStop(c[0], c[1]) : l.addColorStop(i / (stops.length - 1), c)); return l; }
  hinh(draw, color) { const { g } = this; g.beginPath(); draw(g); g.fillStyle = color; g.fill(); }
  net(draw, color, width, { dash, cap = "round" } = {}) { const { g } = this; g.beginPath(); draw(g); g.strokeStyle = color; g.lineWidth = width; g.lineCap = cap; g.lineJoin = "round"; if (dash) g.setLineDash(dash); g.stroke(); if (dash) g.setLineDash([]); }

  /** Nền: mảng màu, vòng đồng tâm, lưới chấm, vạch kẻ; trôi rất chậm cho đỡ đứng yên. */
  nen(c, t = 0, seed = 1) {
    const { g } = this, r = rng(seed * 97 + 3), s = Math.sin(t * .22), k = Math.cos(t * .17);
    g.fillStyle = this.toa(W * .5, H * .42, W * .74, [pha(c.bg, c.light, .45), c.bg]); g.fillRect(-W, -H, W * 3, H * 3);
    const flip = r() < .5 ? 1 : -1, X = v => flip > 0 ? v : W - v;
    this.hinh(q => { q.moveTo(X(-60), -60); q.lineTo(X(300 + 14 * s), -60); q.bezierCurveTo(X(330 + 10 * k), 60, X(210), 70, X(196 + 8 * s), 138); q.bezierCurveTo(X(182), 210, X(70), 170, X(48), 250 + 10 * k); q.bezierCurveTo(X(30), 320, X(-60), 300, X(-60), 330); q.closePath(); }, mo(c.deep, .6));
    this.vong(X(270 + 10 * k), 70 + 6 * s, 128, c.deep, .38); this.circle(X(330 + 12 * s), 150 + 8 * k, 26, mo(c.light, .95));
    this.circle(X(1190 + 10 * s), 596 + 8 * k, 74, mo(c.deep, .42)); this.cham(X(1130 - 6 * s), 470, 7, 5, 15, c.deep, .55); this.vach(X(1250), 190 + 6 * s, 62, c.deep, .5);
    this.circle(X(86), 610 + 8 * s, 40, mo(c.light, .8)); this.cham(X(120), 640, 8, 4, 15, c.deep, .45); this.vong(X(1010), 720 + 6 * k, 96, c.deep, .3);
  }
  vong(x, y, r, color, a) { for (let i = 0; i < 9; i++) this.net(g => g.arc(x, y, r * (i + 1) / 9, 0, 7), mo(color, a), 1.4); }
  cham(x, y, nx, ny, d, color, a) { this.hinh(g => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { g.moveTo(x + i * d + 2, y + j * d); g.arc(x + i * d, y + j * d, 2 * (1 - .07 * (i + j)), 0, 7); } }, mo(color, a)); }
  vach(x, y, r, color, a) { this.net(g => { for (let i = -6; i < 7; i++) { const h = i * r / 7, w = Math.sqrt(r * r - h * h); g.moveTo(x - w, y + h); g.lineTo(x + w, y + h); } }, mo(color, a), 1.8, { cap: "butt" }); }
  /** Mặt bàn: dải bo tròn mọc dần ra, như trong phim mẫu của nhóm thiết kế đồ hoạ. */
  ban(x, y, w, h, c, k = 1) { if (k > 0) { this.rect(x, y, w * out(k), h, mo(c.deep, .75), { r: h / 2 }); } }
  bong(x, y, w, a = .22) { const { g } = this; g.save(); g.translate(x, y); g.scale(1, .16); g.fillStyle = this.toa(0, 0, w, [`rgba(40,20,60,${a})`, [.6, `rgba(40,20,60,${a * .5})`], [1, "rgba(40,20,60,0)"]]); g.beginPath(); g.arc(0, 0, w, 0, 7); g.fill(); g.restore(); }
  quang(x, y, r, color, a = 1) { if (a <= 0) return; const { g } = this; g.fillStyle = this.toa(x, y, r, [mo(color, .85 * clamp(a)), [.35, mo(color, .32 * clamp(a))], [1, mo(color, 0)]]); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }

  /** Hộp có bề dày: mặt trước sáng, cạnh phải và cạnh dưới tối. */
  hop(x, y, w, h, d, color, { r = 10, face } = {}) {
    const side = this.doc(x + w, y, x + w * .5, y + h + d, [toi(color, .2), toi(color, .3), toi(color, .46)]);
    for (let o = d; o > 0; o -= 1) this.rect(x + o, y + o * .7, w, h, side, { r });
    this.rect(x, y, w, h, face ?? this.doc(x, y, x + w * .3, y + h, [sang(color, .16), color, toi(color, .05)]), { r });
    this.net(g => { g.moveTo(x + r, y + 2); g.lineTo(x + w - r, y + 2); }, mo("#ffffff", .4), 3);
  }
  /** Trụ đứng. */
  tru(x, y, w, h, color, { e = .16 } = {}) {
    const ry = w * e / 2, body = this.doc(x, 0, x + w, 0, [toi(color, .12), sang(color, .3), color, toi(color, .3)]);
    this.hinh(g => { g.moveTo(x, y); g.lineTo(x, y + h); g.ellipse(x + w / 2, y + h, w / 2, ry, 0, Math.PI, 0, true); g.lineTo(x + w, y); g.closePath(); }, body); this.ellipse(x + w / 2, y, w / 2, ry, sang(color, .32));
  }
  /** Quả cầu bóng. */
  cau(x, y, r, color, { a = 1, dark = .34 } = {}) {
    const { g } = this; if (r <= 0) return;
    g.save(); if (a < 1) g.globalAlpha *= clamp(a); g.fillStyle = this.toa(x, y, r, [sang(color, .55), [.28, sang(color, .16)], [.68, color], [1, toi(color, dark)]], x - r * .34, y - r * .4); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    if (r > 7) { g.fillStyle = mo("#ffffff", .62); g.beginPath(); g.ellipse(x - r * .36, y - r * .5, r * .2, r * .11, -.6, 0, 7); g.fill(); }
    g.restore();
  }
  dau(x, y, r, sign, color = "#ffffff") { this.rect(x - r * .34, y - r * .09, r * .68, r * .18, color, { r: r * .07 }); if (sign === "+") this.rect(x - r * .09, y - r * .34, r * .18, r * .68, color, { r: r * .07 }); }
  /** Hạt nhân: A nucleon, Z proton, bán kính r, xoay theo quay (radian). tach > 0 thì các nucleon rời nhau ra. hien(i) từ 0 tới 1 để cho từng hạt hiện dần. */
  nhan(x, y, A, Z, r, { quay = 0, nghieng = .35, rung = 0, t = 0, tach = 0, hien, dau = false, a = 1, bong = 0, mauP = M.p, mauN = M.n } = {}) {
    const { P, R, order } = cum(A), u = r / R, cy = Math.cos(quay), sy = Math.sin(quay), cx = Math.cos(nghieng), sx = Math.sin(nghieng), isP = new Set(order.slice(0, Z));
    if (bong) this.bong(x, y + r * 1.18, r * 1.1, bong);
    const L = P.map(([a0, b0, c0], i) => { const s = 1 + tach, X = (a0 * cy + c0 * sy) * s, z0 = (-a0 * sy + c0 * cy) * s, Y = b0 * s * cx - z0 * sx, Zz = b0 * s * sx + z0 * cx; return [X * u + Math.sin(t * 37 + i * 1.9) * rung, Y * u + Math.cos(t * 33 + i * 2.7) * rung, Zz, i]; }).sort((p, q) => p[2] - q[2]);
    for (const [X, Y, z, i] of L) { const k = hien ? hien(i, isP.has(i)) : 1; if (k <= 0) continue; const depth = (z / (R * (1 + tach)) + 1) / 2, c = isP.has(i) ? mauP : mauN, rr = u * 1.04 * pop(k) * (.94 + .08 * depth); this.cau(x + X, y + Y, rr, toi(c, .3 * (1 - depth)), { a, dark: .4 }); if (dau && isP.has(i) && depth > .45) this.dau(x + X, y + Y, rr * .8, "+", mo("#ffffff", .9 * a)); }
  }
  /** Mặt cười kiểu hiện đại, gắn lên quả cầu hoặc cụm nucleon. */
  mat(x, y, r, t, { noi = 0, nhin = 0, nhinY = 0, vui = "vui", seed = 0, ink = "#2a1b3d" } = {}) {
    const chop = (t + seed * 1.37) % 3.4 < .12 ? .1 : 1, ex = r * .33, ey = -r * .08, er = r * (vui === "sung" ? .27 : .235), sqz = vui === "cuoi" ? .22 : 1;
    this.at(x, y, p => {
      for (const s of [-1, 1]) {
        if (sqz < 1) p.net(g => { g.arc(s * ex, ey + er * .35, er * .8, 3.5, 5.92); }, ink, r * .1);
        else { p.ellipse(s * ex, ey, er * .92, er * 1.14 * chop, "#ffffff"); if (chop > .5) { p.circle(s * ex + nhin * er * .32, ey + nhinY * er * .3 + er * .06, er * .66, ink); p.circle(s * ex + nhin * er * .32 - er * .2, ey + nhinY * er * .3 - er * .2, er * .22, "#ffffff"); p.circle(s * ex + nhin * er * .32 + er * .22, ey + nhinY * er * .3 + er * .28, er * .1, mo("#ffffff", .8)); } }
        p.ellipse(s * r * .58, r * .24, r * .12, r * .075, mo("#ff5d7a", .38));
        const by = ey - er * (vui === "sung" ? 1.75 : 1.5), ng = vui === "gian" ? -s * .3 : vui === "lo" ? s * .3 : 0; if (sqz === 1) p.net(g => { g.moveTo(s * ex - er * .62, by - ng * er * .8); g.quadraticCurveTo(s * ex, by - er * .24, s * ex + er * .62, by + ng * er * .8); }, ink, r * .055);
      }
      const my = r * .3, mo_ = clamp(noi);
      if (mo_ > .12) { p.hinh(g => { const w = r * (.17 + .05 * mo_), h = r * (.07 + .2 * mo_); g.moveTo(-w, my); g.quadraticCurveTo(0, my - r * .05, w, my); g.bezierCurveTo(w, my + h, -w, my + h, -w, my); }, "#7a1733"); p.ellipse(0, my + r * .13 * mo_, r * .09, r * .045 * mo_ + .1, "#ff7d8e"); }
      else if (vui === "lo") p.net(g => g.arc(0, my + r * .17, r * .14, 3.7, 5.72), ink, r * .07);
      else if (vui === "sung") p.ellipse(0, my + r * .05, r * .07, r * .1, "#7a1733");
      else p.net(g => g.arc(0, my - r * .1, r * .19, .45, 2.69), ink, r * .07);
    });
  }
  /** Hai bàn tay găng trắng bay bên cạnh thân, để không lẫn với các hạt. gio: 0 buông, 1 giơ cao. */
  tay(x, y, r, t, { gio = 0, seed = 0 } = {}) {
    for (const s of [-1, 1]) {
      const up = typeof gio === "number" ? gio : gio[s < 0 ? 0 : 1], q = r * .23, vay = up > .5 ? Math.sin(t * 9 + s + seed) * .3 : Math.sin(t * 2.6 + s + seed) * .08;
      this.at(x + s * r * (1.27 + .05 * up), y + r * (.42 - up * .95) + Math.sin(t * 3 + s + seed) * r * .035, p => {
        const w = p.toa(0, 0, q * 1.5, ["#ffffff", [.55, "#f4f1fb"], [1, "#c9c1de"]], -q * .4, -q * .5);
        p.rect(-q * .5, q * .55, q, q * .5, "#e3ddf0", { r: q * .2 }); p.hinh(g => { g.ellipse(0, 0, q * .82, q * .86, 0, 0, 7); }, w);
        for (const f of [-1, 0, 1]) p.hinh(g => { g.ellipse(f * q * .46, -q * (.86 - Math.abs(f) * .12), q * .27, q * (.36 + .28 * up), f * .22, 0, 7); }, w); p.hinh(g => { g.ellipse(-s * q * .84, q * .02, q * .25, q * .44, -s * -.9, 0, 7); }, w);
      }, { turn: s * (-.15 + .25 * up) + vay });
    }
  }
  /** Nhân vật hạt: p, n, e, an (α), nn (hạt nhân bất kì, thêm A và Z). */
  nv(kind, x, y, r, t, o = {}) {
    const k = o.k === undefined ? 1 : pop(o.k); if (k <= 0) return;
    const nay = o.yen ? 0 : Math.sin(t * 3.1 + (o.seed ?? 0)) * r * .045, dan = 1 + clamp(o.noi ?? 0) * .035, color = { p: M.p, n: M.n, e: M.e, an: M.p, nn: o.mau ?? M.p, g: M.g }[kind];
    if (o.bong !== 0) this.bong(x, y + r * 1.22, r * (.95 - nay / r), o.bong ?? .2);
    this.at(x, y + nay, p => {
      if (o.tay !== false) p.tay(0, 0, r, t, { gio: o.gio ?? 0, seed: o.seed });
      if (kind === "an") { const w = Math.sin(t * .9) * .05; for (const [a, b, q] of [[.4, -.42, 0], [-.42, .4, 0], [-.42, -.42, 1], [.42, .42, 1]]) p.cau((a + w * b) * r, (b - w * a) * r, r * .66, q ? M.p : M.n, { dark: .4 }); }
      else if (kind === "nn") p.nhan(0, 0, o.A, o.Z, r, { quay: t * .25 + (o.seed ?? 0), t, rung: o.rung ?? 0, mauP: o.mauP, mauN: o.mauN });
      else p.cau(0, 0, r, color);
      if (kind === "nn" || kind === "an") { const c = kind === "an" ? "#ff8674" : sang(color, .22), R = r * (kind === "an" ? .82 : .8), { g } = p; g.fillStyle = p.toa(0, 0, R, [mo(sang(c, .3), .9), [.5, mo(c, .88)], [.92, mo(toi(c, .1), .8)], [1, mo(toi(c, .15), .72)]], -R * .3, -R * .4); g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.fillStyle = mo("#ffffff", .55); g.beginPath(); g.ellipse(-R * .42, -R * .62, R * .2, R * .1, -.6, 0, 7); g.fill(); }
      p.mat(0, r * .02, r * (kind === "an" || kind === "nn" ? .84 : .98), t, o); if (o.dau) p.dau(0, r * .72, r * .3, o.dau, mo("#ffffff", .95));
    }, { scale: k * (o.co ?? 1), sx: 1 / dan * (o.sx ?? 1), sy: dan * (o.sy ?? 1), turn: o.nghieng ?? 0, alpha: o.a ?? 1 });
  }

  /** Nhãn trắng có đuôi chỉ vào vật. */
  nhan_(text, x, y, k, { chi, size = 26, color = M.ink, back = "#ffffff", dot } = {}) {
    if (k <= 0) return; const { g } = this; g.save(); g.font = `700 ${size}px "BVP", "Noto", "NotoMath"`; g.restore();
    const lines = text.split("\n"), w = Math.max(...lines.map(l => this.dai(l, size))) + 36 + (dot ? size * .9 : 0), h = lines.length * size * 1.28 + 20;
    if (chi) { const [cx, cy] = chi, a = Math.atan2(cy - y, cx - x), kk = clamp(k * 1.5 - .5), bx = clamp(x + Math.cos(a) * w, x - w / 2 + 20, x + w / 2 - 20), by = clamp(y + Math.sin(a) * h * 2, y - h / 2, y + h / 2); this.net(q => { q.moveTo(bx, by); q.lineTo(mix(bx, cx, out(kk)), mix(by, cy, out(kk))); }, back, 5); if (kk > .9) this.circle(cx, cy, 6.5, back); }
    this.at(x, y, p => { p.rect(-w / 2 + 3, -h / 2 + 7, w, h, "rgba(40,20,60,.16)", { r: 12 }); p.rect(-w / 2, -h / 2, w, h, back, { r: 12 }); if (dot) p.cau(-w / 2 + 14 + size * .45, 0, size * .34, dot); lines.forEach((l, i) => p.text(l, dot ? size * .45 : 0, -h / 2 + 10 + size * (i * 1.28 + .98), { size, weight: 700, color })); }, { scale: pop(k) });
  }
  dai(text, size, weight = 700) { const { g } = this; g.save(); let n = 0; for (const p of String(text).split(/(\^\([^)]*\)|_\([^)]*\))/).filter(Boolean)) { const s = /^[\^_]\(/.test(p); g.font = `${weight} ${size * (s ? .62 : 1)}px "BVP", "Noto", "NotoMath"`; n += g.measureText(s ? p.slice(2, -1) : p).width; } g.restore(); return n; }
  /** Công thức nhiều màu trên thẻ trắng. parts: [[chữ, màu], …]; hiện lần lượt theo k từ 0 tới 1. */
  the(parts, x, y, k, { size = 64, pad = 34, back = "#ffffff" } = {}) {
    if (k <= 0) return; const w = parts.reduce((n, [t]) => n + this.dai(t, size), 0), W2 = w + pad * 2, h = size * 1.62, grow = out(clamp(k * 3));
    this.at(x, y, p => { p.rect(-W2 / 2 * grow + 4, -h / 2 + 9, W2 * grow, h, "rgba(40,20,60,.16)", { r: 16 }); p.rect(-W2 / 2 * grow, -h / 2, W2 * grow, h, back, { r: 16 }); let cx = -w / 2; parts.forEach(([t, c], i) => { const q = clamp((k * 3 - .7) / 2.3 * (parts.length + 1) - i), ww = p.dai(t, size); if (q > 0) p.text(t, cx + ww / 2, size * .34 + (1 - out(q)) * 26, { size, weight: 700, color: c ?? M.ink, alpha: q }); cx += ww; }); });
  }
  /** Chữ lớn nảy lên từng chữ. */
  chu(text, x, y, k, { size = 92, color = M.ink, align = "center", font = "Phudu", bong } = {}) {
    if (k <= 0) return; const { g } = this; g.save(); g.font = `800 ${size}px "${font}", "BVP"`; const ws = text.split(" "), sp = g.measureText(" ").width, wd = ws.map(w => g.measureText(w).width), total = wd.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); g.restore();
    let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
    ws.forEach((w, i) => { const q = clamp(k * (1 + ws.length * .35) - i * .35); if (q > 0) this.at(cx + wd[i] / 2, y - size * .3, p => { if (bong) p.text(w, size * .045, size * .3 + size * .055, { size, weight: 800, font, color: bong }); p.text(w, 0, size * .3, { size, weight: 800, font, color }); }, { scale: .4 + .6 * pop(q), alpha: q * 2 }); cx += wd[i] + sp; });
  }
  /** Mũi tên đặc, mọc dần. */
  mui(x1, y1, x2, y2, k, { w = 11, color = M.ink } = {}) { if (k <= 0) return; const e = out(k), X = mix(x1, x2, e), Y = mix(y1, y2, e), a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(X - x1, Y - y1), h = Math.min(w * 2.7, L); this.at(x1, y1, p => { p.rect(0, -w / 2, Math.max(0, L - h * .8), w, color, { r: w / 2 }); p.hinh(g => { g.moveTo(L, 0); g.lineTo(L - h, -h * .62); g.quadraticCurveTo(L - h * .74, 0, L - h, h * .62); g.closePath(); }, color); }, { turn: a }); }
  duong(pts, k, color, width = 6, o = {}) { if (k <= 0) return pts[0]; const n = clamp(k) * (pts.length - 1), i = Math.floor(n), f = n - i, last = i + 1 < pts.length ? [mix(pts[i][0], pts[i + 1][0], f), mix(pts[i][1], pts[i + 1][1], f)] : pts.at(-1); this.net(g => { pts.slice(0, i + 1).forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineTo(...last); }, color, width, o); return last; }
  /** Đuôi sáng mờ dần sau một hạt bay. */
  vet(pts, color, width) { for (let i = 1; i < pts.length; i++) this.net(g => { g.moveTo(...pts[i - 1]); g.lineTo(...pts[i]); }, mo(color, i / pts.length * .8), width * (.25 + .75 * i / pts.length)); }
  loe(x, y, k, color, r = 34) { if (k <= 0 || k >= 1) return; this.quang(x, y, r * (1 + k), color, (1 - k) * 1.2); this.net(g => g.arc(x, y, r * (.3 + k), 0, 7), mo(color, 1 - k), 5 * (1 - k) + .5); }
  no(x, y, k, color, { n = 12, r = 120 } = {}) { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .2, d = r * out(k); this.cau(x + Math.cos(a) * d, y + Math.sin(a) * d, (i % 2 ? 9 : 6) * (1 - k), i % 3 ? color : "#ffffff"); } this.loe(x, y, k, color, r * .7); }
  bienPX(x, y, s, k = 1) { if (k <= 0) return; this.at(x, y, p => { p.hinh(g => { g.roundRect(-62 + 6, -62 + 8, 124, 124, 18); }, toi(M.g, .35)); p.rect(-62, -62, 124, 124, M.g, { r: 18 }); p.circle(0, 0, 9.5, "#2b2233"); for (const turn of [-120, 0, 120]) { const a = (turn + 60) * Math.PI / 180, b = (turn + 120) * Math.PI / 180; p.hinh(g => { g.arc(0, 0, 47, a, b); g.arc(0, 0, 15, b, a, true); g.closePath(); }, "#2b2233"); } }, { scale: s * pop(k) }); }

  /** Người, vẽ nửa thân. vong: đặt trong khung tròn. */
  nguoi(kind, x, y, s, t, { noi = 0, nhin = 0, vui = "vui", vong, k = 1, nghieng = 0 } = {}) {
    if (k <= 0) return; const D = NGUOI[kind], { g } = this, da = D.da ?? "#ffd2b0", daT = toi(da, .13), tho = Math.sin(t * 2.1) * 1.1;
    this.at(x, y, p => {
      if (vong) { p.circle(4, 9, 104, "rgba(40,20,60,.16)"); p.circle(0, 0, 104, "#ffffff"); p.circle(0, 0, 95, p.doc(0, -95, 0, 95, [sang(vong, .35), vong])); g.save(); g.beginPath(); g.rect(-130, -190, 260, 190); g.arc(0, 0, 95, 0, Math.PI); g.clip(); }
      p.at(0, tho, q => {
        if (D.toc === "bu") for (const [a, b, r] of [[-50, -26, 25], [-54, -54, 25], [-34, -80, 26], [-4, -90, 27], [28, -82, 26], [52, -56, 25], [50, -26, 24]]) q.cau(a, b, r, D.mauToc, { dark: .18 });
        if (D.toc === "dai" || D.toc === "bui") q.hinh(c => { c.moveTo(-47, -40); c.bezierCurveTo(-62, 0, -56, 40, -44, 48); c.lineTo(44, 48); c.bezierCurveTo(56, 40, 62, 0, 47, -40); c.closePath(); }, D.toc === "dai" ? toi(D.mauToc, .12) : "rgba(0,0,0,0)"); if (D.toc === "bui") q.cau(0, -88, 21, D.mauToc, { dark: .3 });
        // thân
        q.hinh(c => { c.moveTo(-98, 130); c.bezierCurveTo(-98, 78, -80, 60, -46, 50); c.quadraticCurveTo(0, 40, 46, 50); c.bezierCurveTo(80, 60, 98, 78, 98, 130); c.closePath(); }, q.doc(-98, 40, 98, 130, [sang(D.ao, .14), D.ao, toi(D.ao, .16)]));
        q.hinh(c => { c.moveTo(-17, 22); c.lineTo(-19, 50); c.quadraticCurveTo(0, 70, 19, 50); c.lineTo(17, 22); c.closePath(); }, daT);
        if (D.trong) { q.hinh(c => { c.moveTo(-22, 47); c.lineTo(0, 92); c.lineTo(22, 47); c.quadraticCurveTo(0, 66, -22, 47); }, D.trong); for (const u of [-1, 1]) q.hinh(c => { c.moveTo(u * 21, 45); c.lineTo(u * 40, 56); c.lineTo(u * 8, 104); c.lineTo(0, 90); c.closePath(); }, toi(D.ao, u > 0 ? .24 : .1)); if (D.ca) q.hinh(c => { c.moveTo(-6, 62); c.lineTo(6, 62); c.lineTo(9, 92); c.lineTo(0, 104); c.lineTo(-9, 92); c.closePath(); }, D.ca); }
        if (D.co) for (const u of [-1, 1]) q.hinh(c => { c.moveTo(u * 4, 58); c.lineTo(u * 20, 44); c.lineTo(u * 33, 60); c.lineTo(u * 14, 72); c.closePath(); }, D.co);
        if (D.ongnghe) { q.net(c => { c.moveTo(-26, 54); c.bezierCurveTo(-34, 90, -8, 104, 0, 104); c.bezierCurveTo(10, 104, 34, 92, 26, 54); }, "#41506b", 4.5); q.cau(0, 107, 8, "#8fa3bd"); }
        if (D.phanquang) for (const u of [-1, 1]) q.hinh(c => { c.moveTo(u * 40, 54); c.lineTo(u * 56, 62); c.lineTo(u * 50, 130); c.lineTo(u * 34, 130); c.closePath(); }, "#fff2a8");
        // đầu
        q.at(0, 0, h => {
          for (const u of [-1, 1]) { h.ellipse(u * 43, -14, 9, 12, u > 0 ? daT : da); h.ellipse(u * 42, -13, 4.5, 7, toi(da, .2)); }
          const mat = c => { c.moveTo(-42, -30); c.bezierCurveTo(-44, 6, -36, 34, 0, 38); c.bezierCurveTo(36, 34, 44, 6, 42, -30); c.bezierCurveTo(40, -72, -40, -72, -42, -30); c.closePath(); };
          h.hinh(mat, h.doc(-42, -60, 42, 38, [sang(da, .22), da, daT]));
          const mt = D.mauToc;
          if (D.rau === "ram") { h.hinh(c => { c.moveTo(-42, -20); c.bezierCurveTo(-48, 22, -34, 56, 0, 60); c.bezierCurveTo(34, 56, 48, 22, 42, -20); c.bezierCurveTo(37, 2, 28, 12, 18, 11); c.quadraticCurveTo(0, 6, -18, 11); c.bezierCurveTo(-28, 12, -37, 2, -42, -20); c.closePath(); }, h.doc(0, -20, 0, 60, [sang(D.mauRau ?? mt, .12), toi(D.mauRau ?? mt, .12)])); }
          // mắt, mũi, miệng
          const chop = (t + s * 3 + kind.length) % 3.9 < .12 ? .12 : 1, ey = -17;
          for (const u of [-1, 1]) { h.ellipse(u * 16, ey, 8.2, 9.4 * chop * (vui === "sung" ? 1.2 : 1), "#ffffff"); if (chop > .5) { h.circle(u * 16 + nhin * 2.6, ey + .8, 5.3, "#2b1e33"); h.circle(u * 16 + nhin * 2.6 - 1.7, ey - 1.3, 1.8, "#ffffff"); } const by = ey - (vui === "sung" ? 19 : 14.5), ng = vui === "lo" ? u * 3 : vui === "gian" ? -u * 3 : 0; h.net(c => { c.moveTo(u * 16 - 9, by - ng); c.quadraticCurveTo(u * 16, by - 4.5, u * 16 + 9, by + ng); }, D.mauMay ?? toi(mt, .12), 4.6); h.ellipse(u * 26, 4, 8, 4.6, "rgba(255,93,122,.24)"); }
          h.net(c => { c.moveTo(1, -10); c.quadraticCurveTo(7, 1, 0, 3); }, mo(toi(da, .4), .55), 3);
          const my = D.rau ? 21 : 17, m_ = clamp(noi); if (m_ > .12) { h.hinh(c => { const w = 9 + 3 * m_, z = 4 + 11 * m_; c.moveTo(-w, my); c.quadraticCurveTo(0, my - 2, w, my); c.bezierCurveTo(w, my + z, -w, my + z, -w, my); }, "#7a1733"); h.rect(-6, my - .5, 12, 2.6, "#ffffff", { r: 1.2 }); } else if (vui === "sung") h.ellipse(0, my + 4, 4.5, 6, "#7a1733"); else h.net(c => vui === "lo" ? c.arc(0, my + 10, 8, 3.8, 5.6) : c.arc(0, my - 7, 11, .5, 2.64), "#7a1733", 3.4);
          if (D.rau === "ria" || D.rau === "ram") h.hinh(c => { c.moveTo(0, 7); c.bezierCurveTo(8, 3, 20, 8, 24, 17); c.bezierCurveTo(14, 19, 5, 17, 0, 14); c.bezierCurveTo(-5, 17, -14, 19, -24, 17); c.bezierCurveTo(-20, 8, -8, 3, 0, 7); }, D.mauRau ?? mt);
          // tóc
          const tocS = h.doc(-40, -80, 40, -20, [sang(mt, .22), mt, toi(mt, .2)]);
          if (D.toc === "re") h.hinh(c => { c.moveTo(-45, -18); c.bezierCurveTo(-54, -84, 0, -92, 22, -80); c.bezierCurveTo(50, -74, 50, -40, 45, -18); c.bezierCurveTo(42, -40, 36, -52, 22, -54); c.bezierCurveTo(-2, -50, -22, -56, -28, -60); c.bezierCurveTo(-36, -46, -40, -36, -45, -18); }, tocS);
          if (D.toc === "ngan") h.hinh(c => { c.moveTo(-45, -20); c.bezierCurveTo(-52, -80, -14, -90, 8, -86); c.bezierCurveTo(46, -88, 52, -48, 45, -20); c.bezierCurveTo(42, -34, 40, -42, 34, -48); c.bezierCurveTo(14, -46, 6, -58, -4, -60); c.bezierCurveTo(-14, -48, -30, -44, -36, -44); c.bezierCurveTo(-40, -36, -42, -30, -45, -20); }, tocS);
          if (D.toc === "hoi") h.hinh(c => { c.moveTo(-45, -10); c.bezierCurveTo(-54, -58, -36, -76, -12, -78); c.bezierCurveTo(-30, -66, -36, -50, -38, -28); c.closePath(); c.moveTo(45, -10); c.bezierCurveTo(54, -58, 36, -76, 12, -78); c.bezierCurveTo(30, -66, 36, -50, 38, -28); c.closePath(); c.moveTo(-16, -78); c.bezierCurveTo(-6, -86, 10, -86, 18, -78); c.bezierCurveTo(8, -74, -6, -74, -16, -78); }, tocS);
          if (D.toc === "bu") h.hinh(c => { c.moveTo(-44, -26); c.bezierCurveTo(-46, -78, 46, -78, 44, -26); c.bezierCurveTo(34, -50, 16, -58, 0, -57); c.bezierCurveTo(-16, -58, -34, -50, -44, -26); }, tocS);
          if (D.toc === "dai" || D.toc === "bui") { h.hinh(c => { c.moveTo(-46, 2); c.bezierCurveTo(-56, -84, -8, -88, 2, -84); c.bezierCurveTo(54, -84, 54, -40, 46, 2); c.bezierCurveTo(44, -28, 40, -44, 30, -52); c.bezierCurveTo(10, -44, -20, -42, -34, -44); c.bezierCurveTo(-40, -34, -43, -20, -46, 2); }, tocS); if (D.kep) h.hinh(c => { c.ellipse(30, -58, 9, 5, .5, 0, 7); }, D.kep); }
          if (D.kinh) { for (const u of [-1, 1]) { h.circle(u * 16, ey, 13.5, "rgba(255,255,255,.18)", { line: "#2b3550", width: 3.4 }); } h.net(c => { c.moveTo(-3, ey); c.quadraticCurveTo(0, ey - 3, 3, ey); }, "#2b3550", 3.4); }
          if (D.mu === "tham tu") { h.ellipse(0, -51, 72, 13, toi(D.mauMu, .22)); h.hinh(c => { c.moveTo(-44, -54); c.bezierCurveTo(-44, -104, -22, -112, 0, -102); c.bezierCurveTo(22, -112, 44, -104, 44, -54); c.quadraticCurveTo(0, -42, -44, -54); }, h.doc(-44, -110, 44, -50, [sang(D.mauMu, .22), D.mauMu, toi(D.mauMu, .16)])); h.hinh(c => { c.moveTo(-44, -68); c.quadraticCurveTo(0, -54, 44, -68); c.lineTo(44, -56); c.quadraticCurveTo(0, -43, -44, -56); c.closePath(); }, toi(D.mauMu, .45)); h.ellipse(0, -49, 72, 9, h.doc(-72, 0, 72, 0, [sang(D.mauMu, .1), toi(D.mauMu, .1)])); h.hinh(c => { c.moveTo(-44, -57); c.quadraticCurveTo(0, -46, 44, -57); c.lineTo(44, -50); c.quadraticCurveTo(0, -40, -44, -50); c.closePath(); }, toi(D.mauMu, .45)); }
          if (D.mu === "bao ho") { h.hinh(c => { c.moveTo(-52, -40); c.bezierCurveTo(-54, -112, 54, -112, 52, -40); c.closePath(); }, h.doc(-50, -100, 50, -40, [sang(D.mauMu, .4), D.mauMu, toi(D.mauMu, .14)])); h.rect(-9, -100, 18, 58, toi(D.mauMu, .08), { r: 8 }); h.rect(-62, -47, 124, 12, toi(D.mauMu, .12), { r: 6 }); }
        }, { turn: nghieng + Math.sin(t * 1.3) * .015 + clamp(noi) * .02, sy: 1 + clamp(noi) * .012 });
      });
      if (vong) g.restore();
    }, { scale: s * pop(k) });
  }
}
/** Đặc điểm từng người. Các nhà khoa học vẽ phỏng theo ảnh tư liệu ở mức gợi nhớ, không phải chân dung chính xác. */
const NGUOI = {
  ruth: { ao: "#3f6b5c", trong: "#ffffff", ca: "#8c2f3a", toc: "re", mauToc: "#6b4327", rau: "ria" },
  gei: { ao: "#5a6b8c", trong: "#ffffff", ca: "#2f4a7a", toc: "re", mauToc: "#2f2a33", kinh: true },
  mar: { ao: "#b98a4d", trong: "#ffffff", toc: "ngan", mauToc: "#a9662f" },
  mari: { ao: "#3d3f63", co: "#6b6f9e", toc: "bui", mauToc: "#a5815c" },
  bec: { ao: "#4b4f6b", trong: "#ffffff", ca: "#2d2f45", toc: "hoi", mauToc: "#8f8a93", rau: "ram", mauRau: "#a39ea8" },
  ein: { ao: "#7a5fc4", trong: "#ffffff", toc: "bu", mauToc: "#f1eef6", rau: "ria", mauRau: "#d9d4e2", mauMay: "#b9b3c6" },
  tt: { ao: "#b5834a", trong: "#fff6e6", ca: "#7a3b2e", toc: "re", mauToc: "#4a3226", mu: "tham tu", mauMu: "#8a5a34" },
  hs: { ao: "#f5f8ff", co: "#ffffff", toc: "dai", mauToc: "#2a2230", kep: "#ff6f91" },
  co: { ao: "#e4607a", co: "#ffffff", toc: "dai", mauToc: "#4a2c2a" },
  bs: { ao: "#ffffff", trong: "#7fd3e0", toc: "bui", mauToc: "#3a2a2e", kinh: true, ongnghe: true },
  ks: { ao: "#ff8a3c", trong: "#2f4a7a", toc: "ngan", mauToc: "#2a2230", mu: "bao ho", mauMu: "#ffd23f", phanquang: true },
  thay: { ao: "#2f7df0", co: "#ffffff", toc: "ngan", mauToc: "#2b2230", kinh: true },
  ban: { ao: "#f5f8ff", co: "#ffffff", toc: "ngan", mauToc: "#2a2230" },
  dan: { ao: "#e08a3c", co: "#ffd9a8", toc: "ngan", mauToc: "#5a4636" },
  kt: { ao: "#3f5583", trong: "#ffffff", ca: "#c8283a", toc: "re", mauToc: "#2f2a33", kinh: true },
  mt: { ao: "#4fa868", co: "#d8f5c9", toc: "dai", mauToc: "#7a5238" },
  me: { ao: "#c85f8f", co: "#ffd0e0", toc: "bui", mauToc: "#3a2a2e" },
  ba: { ao: "#8a6ac0", co: "#e4d8ff", toc: "bui", mauToc: "#dcdbe6", mauMay: "#b9b6c6" },
};
