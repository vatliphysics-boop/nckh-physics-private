/** Bộ hình dùng chung cho phim hoạt hình. Mọi toạ độ tính trên khung 1280 × 720. */
export const W = 1280, H = 720;
export const C = {
  plate: "#111b1f", plate2: "#1f2f35", paper: "#eff2f0", silver: "#dfe5e2", ink: "#15211f", white: "#ffffff", muted: "#a9b9b8", grey: "#9fb0b1",
  alpha: "#ff6f50", alphaDark: "#b8361d", beta: "#5fa2ff", betaDark: "#1f5fae", gamma: "#f6c652", gammaDark: "#8a5c00", neutron: "#b9c7c6", green: "#3aa676", skin: "#f3c9a5",
};
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, k) => a + (b - a) * k;
export const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export const out = k => 1 - (1 - clamp(k)) ** 3;
/** Nảy vượt đích rồi về, cho cảm giác hoạt hình. */
export const pop = k => { k = clamp(k); const s = 1.9; return k === 0 ? 0 : 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2; };
export const wob = (t, speed = 1, size = 1) => Math.sin(t * speed * 6.283) * size;
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export class Pen {
  constructor(g) { this.g = g; }
  at(x, y, draw, { scale = 1, sx = 1, sy = 1, turn = 0, alpha = 1 } = {}) {
    const { g } = this;
    if (alpha <= 0 || scale === 0) return;
    g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(scale * sx, scale * sy); g.globalAlpha *= clamp(alpha); draw(this); g.restore();
  }
  fill(color) { this.g.fillStyle = color; this.g.fillRect(0, 0, W, H); }
  rect(x, y, w, h, color, { r = 0, line, width = 4 } = {}) {
    const { g } = this; g.beginPath(); g.roundRect(x, y, w, h, r);
    if (color) { g.fillStyle = color; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = width; g.stroke(); }
  }
  circle(x, y, r, color, { line, width = 4 } = {}) {
    const { g } = this; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7);
    if (color) { g.fillStyle = color; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = width; g.stroke(); }
  }
  ellipse(x, y, a, b, color, { line, width = 4 } = {}) { const { g } = this; g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, 0, 7); if (color) { g.fillStyle = color; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = width; g.stroke(); } }
  path(points, color, { line, width = 4, close = false, dash } = {}) {
    const { g } = this; g.beginPath(); points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath();
    if (color) { g.fillStyle = color; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = width; g.lineCap = "round"; g.lineJoin = "round"; if (dash) g.setLineDash(dash); g.stroke(); g.setLineDash([]); }
  }
  curve(fn, a, b, color, width = 6, steps = 90) { this.path(Array.from({ length: steps + 1 }, (_, i) => fn(mix(a, b, i / steps))), null, { line: color, width }); }
  /** Chữ. ^(…) là chỉ số trên, _(…) là chỉ số dưới. */
  text(str, x, y, { size = 34, color = C.ink, align = "center", weight = 600, font = "BVP", alpha = 1, max } = {}) {
    const { g } = this;
    g.save(); g.globalAlpha *= clamp(alpha); g.fillStyle = color; g.textBaseline = "alphabetic"; g.textAlign = "left";
    const pieces = String(str).split(/(\^\([^)]*\)|_\([^)]*\))/).filter(Boolean).map(p => p[0] === "^" && p[1] === "(" ? { t: p.slice(2, -1), k: .62, dy: -.38 } : p[0] === "_" && p[1] === "(" ? { t: p.slice(2, -1), k: .62, dy: .18 } : { t: p, k: 1, dy: 0 });
    const setFont = k => { g.font = `${weight} ${size * k}px "${font}", "BVP", "Noto", "NotoMath"`; };
    let total = pieces.reduce((n, p) => { setFont(p.k); return n + g.measureText(p.t).width; }, 0), fit = 1;
    if (max && total > max) { fit = max / total; total = max; }
    let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
    for (const p of pieces) { setFont(p.k * fit); g.fillText(p.t, cx, y + p.dy * size * fit); cx += g.measureText(p.t).width; }
    g.restore(); return total;
  }
  /** Chữ kẻ biển, dùng khi cần nhấn. */
  shout(str, x, y, k, { size = 96, color = C.ink, back, turn = 0, align = "center", max, font = "Phudu" } = {}) {
    if (k <= 0) return;
    this.at(x, y, p => { const weight = font === "Phudu" ? 800 : 700; if (back) p.text(str, size * .05, size * .06, { size, color: back, weight, font, align, max }); p.text(str, 0, 0, { size, color, weight, font, align, max }); }, { scale: pop(k), turn });
  }
  /** Công thức luôn dùng phông có chữ thường, vì phông tiêu đề chỉ có chữ hoa. */
  formula(str, x, y, k, o = {}) { this.shout(str, x, y, k, { size: 80, font: "BVP", ...o }); }
  bubble(str, x, y, k, { w = 330, tail = 1, size = 30 } = {}) {
    if (k <= 0) return;
    const lines = str.split("\n"), h = lines.length * size * 1.32 + 34;
    this.at(x, y, p => {
      p.path([[tail * 34, h / 2 - 8], [tail * 74, h / 2 + 34], [tail * 82, h / 2 - 8]], C.white, { line: C.ink, close: true });
      p.rect(-w / 2, -h / 2, w, h, C.white, { r: 24, line: C.ink });
      p.path([[tail * 38, h / 2 - 3], [tail * 78, h / 2 - 3]], null, { line: C.white, width: 9 });
      lines.forEach((l, i) => p.text(l, 0, -h / 2 + 17 + size * (i + .95) * 1.3, { size, max: w - 34 }));
    }, { scale: pop(k) });
  }

  /** Gương mặt: mắt chớp, lông mày, miệng mở theo tiếng nói. */
  face(r, t, { talk = 0, look = 0, lookY = 0, mood = "vui", ink = C.ink, seed = 0, mute = false } = {}) {
    const blink = (t + seed * 1.7) % 3.7 < .13 ? .12 : 1, e = r * .23, gap = r * .36, ey = -r * .14;
    const wide = mood === "sung" ? 1.32 : mood === "ngu" ? .45 : 1;
    for (const s of [-1, 1]) {
      this.ellipse(s * gap, ey, e, e * 1.18 * blink * wide, C.white, { line: ink, width: r * .045 });
      if (blink > .5) { this.circle(s * gap + look * e * .42, ey + lookY * e * .42, e * .5, ink); this.circle(s * gap + look * e * .42 - e * .16, ey + lookY * e * .42 - e * .2, e * .15, C.white); }
      const by = ey - e * 1.75 * (mood === "sung" ? 1.25 : 1), tilt = mood === "gian" ? -s * .34 : mood === "lo" ? s * .3 : mood === "ranh" ? (s > 0 ? -.35 : .05) : -s * .05;
      this.path([[s * gap - e * .8, by - tilt * e], [s * gap + e * .8, by + tilt * e]], null, { line: ink, width: r * .07 });
    }
    if (mute) return;
    const my = r * .4, open = clamp(talk) * r * .3;
    const { g } = this;
    if (open > r * .035) { this.ellipse(0, my, r * (.17 + talk * .05), open * .62 + r * .03, ink); this.ellipse(0, my + open * .34, r * .1, open * .22, "#e5604a"); }
    else if (mood === "lo") { g.beginPath(); g.arc(0, my + r * .13, r * .18, 3.6, 5.8); g.strokeStyle = ink; g.lineWidth = r * .06; g.lineCap = "round"; g.stroke(); }
    else if (mood === "ngu" || mood === "ranh") this.path([[-r * .16, my], [r * .16, my - (mood === "ranh" ? r * .07 : 0)]], null, { line: ink, width: r * .06 });
    else { g.beginPath(); g.arc(0, my - r * .1, r * .22, .35, 2.8); g.strokeStyle = ink; g.lineWidth = r * .06; g.lineCap = "round"; g.stroke(); }
  }
  limbs(r, t, { arms = 0, walk = 0, ink = C.ink } = {}) {
    const w = r * .07, s = walk ? Math.sin(t * 13) : 0;
    this.path([[-r * .3, r * .9], [-r * .32 + s * r * .22, r * 1.28], [-r * .5 + s * r * .24, r * 1.31]], null, { line: ink, width: w });
    this.path([[r * .3, r * .9], [r * .32 - s * r * .22, r * 1.28], [r * .5 - s * r * .24, r * 1.31]], null, { line: ink, width: w });
    const up = arms * r * .75, sway = Math.sin(t * 5) * r * .05;
    this.path([[-r * .92, r * .12], [-r * 1.24, r * .3 - up * .6 + sway], [-r * 1.42, r * .12 - up]], null, { line: ink, width: w });
    this.path([[r * .92, r * .12], [r * 1.24, r * .3 - up * .6 - sway], [r * 1.42, r * .12 - up]], null, { line: ink, width: w });
  }
  /** Nhân vật tròn. kind: bi (hạt nhân), no (neutron), p (proton), an (α), be (β), ga (γ). */
  hero(kind, x, y, r, t, o = {}) {
    const bounce = o.still ? 0 : Math.sin(t * 5 + (o.seed ?? 0)) * .018 + (o.talk ?? 0) * .035, jump = o.jump ?? 0;
    this.at(x, y - jump, p => {
      if (o.shadow !== false) p.ellipse(0, r * 1.36 + jump, r * .8 * (1 - clamp(jump / 300) * .4), r * .1, "rgba(0,0,0,.18)");
      const ink = o.ink ?? C.ink;
      if (o.limbs !== false) p.limbs(r, t, { arms: o.arms ?? 0, walk: o.walk, ink: o.limb ?? ink });
      const { g } = p;
      if (kind === "bi") {
        const tint = o.tint ?? { base: C.alpha, proton: "#ff8b70", neutron: "#e9cfc4", face: "#ff7f62" };
        p.circle(0, 0, r, tint.base, { line: ink, width: r * .06 });
        g.save(); g.beginPath(); g.arc(0, 0, r * .97, 0, 7); g.clip();
        const n = 46; for (let i = 0; i < n; i++) { const a = i * 2.399963, d = Math.sqrt((i + .5) / n) * r; p.circle(Math.cos(a) * d, Math.sin(a) * d, r * .15, i % 5 < 2 ? tint.proton : tint.neutron, { line: "rgba(21,33,31,.16)", width: 1.5 }); }
        g.restore(); p.circle(0, 0, r * .72, tint.face);
      } else if (kind === "kin") {
        g.beginPath(); g.moveTo(-r, r * 1.1); g.lineTo(-r, -r * .1); g.arc(0, -r * .1, r, Math.PI, 0); g.lineTo(r, r * 1.1); for (let i = 0; i < 4; i++) { const x = r - (i + .5) * r / 2; g.quadraticCurveTo(x + r * .12, r * (.86 + .06 * Math.sin(t * 11 + i)), x - r * .25, r * 1.1); } g.closePath(); g.fillStyle = "#cfd8d6"; g.fill(); g.strokeStyle = ink; g.lineWidth = r * .06; g.stroke();
      } else if (kind === "ga") {
        g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, d = r * (1 + .1 * Math.sin(a * 8 + t * 9)); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.closePath(); g.fillStyle = C.gamma; g.fill(); g.strokeStyle = ink; g.lineWidth = r * .06; g.stroke();
      } else if (kind === "an") {
        for (const [a, b, q] of [[-.44, -.44, 1], [.44, -.44, 0], [-.44, .44, 0], [.44, .44, 1]]) p.circle(a * r, b * r, r * .62, q ? C.alpha : C.neutron, { line: ink, width: r * .06 });
        p.circle(0, 0, r * .8, "#ff7f62");
      } else p.circle(0, 0, r, o.color ?? { no: C.neutron, p: C.alpha, be: C.beta, th: "#c9a1e8" }[kind] ?? C.silver, { line: ink, width: r * .06 });
      p.ellipse(-r * .42, -r * .55, r * .2, r * .1, "rgba(255,255,255,.5)");
      p.face(r, t, { ...o, ink, mute: kind === "kin" });
      if (o.sign) { p.path([[-r * .15, r * .76], [r * .15, r * .76]], null, { line: ink, width: r * .085 }); if (o.sign === "+") p.path([[0, r * .61], [0, r * .91]], null, { line: ink, width: r * .085 }); }
    }, { sx: (o.flip ? -1 : 1) * (1 + bounce) * (o.sx ?? 1), sy: (1 - bounce) * (o.sy ?? 1), turn: o.turn ?? 0, alpha: o.alpha ?? 1, scale: o.scale ?? 1 });
  }
  /** Người: áo, tóc, có thể đội mũ. */
  human(x, y, s, t, { talk = 0, coat = C.white, hair = "#4a3a32", mood = "vui", look = 0, arms = 0, beard = false, glasses = false, hat, wild = false, helmet, alpha = 1 } = {}) {
    this.at(x, y, p => {
      if (wild) for (const [a, b, r] of [[-66, -20, 34], [-58, -58, 34], [-24, -82, 34], [20, -84, 34], [56, -60, 34], [68, -22, 32]]) p.circle(a, b, r, hair, { line: C.ink, width: 4 });
      p.path([[-78, 210], [-62, 60], [62, 60], [78, 210]], coat, { line: C.ink, close: true, width: 5 });
      const up = arms * 90; p.path([[-60, 82], [-104, 130 - up * .4], [-92, 176 - up * 1.5]], null, { line: C.ink, width: 26 }); p.path([[-60, 82], [-104, 130 - up * .4], [-92, 176 - up * 1.5]], null, { line: coat, width: 17 });
      p.path([[60, 82], [104, 130 - up * .4], [92, 176 - up * 1.5]], null, { line: C.ink, width: 26 }); p.path([[60, 82], [104, 130 - up * .4], [92, 176 - up * 1.5]], null, { line: coat, width: 17 });
      p.circle(0, -8, 66, C.skin, { line: C.ink, width: 5 });
      if (beard) { p.g.beginPath(); p.g.arc(0, 4, 62, .15, 3); p.g.fillStyle = hair; p.g.fill(); p.ellipse(0, 24, 30, 15, C.skin); }
      p.g.beginPath(); p.g.arc(0, -14, 68, 3.35, 6.08); p.g.fillStyle = hair; p.g.fill(); p.g.strokeStyle = C.ink; p.g.lineWidth = 5; p.g.stroke();
      p.at(0, 0, q => q.face(62, t, { talk, look, mood }));
      if (wild) p.path([[-26, 14], [0, 8], [26, 14], [14, 24], [0, 19], [-14, 24]], hair, { line: C.ink, close: true, width: 3 });
      if (helmet) { p.g.beginPath(); p.g.arc(0, -26, 74, Math.PI, 0); p.g.closePath(); p.g.fillStyle = helmet; p.g.fill(); p.g.strokeStyle = C.ink; p.g.lineWidth = 5; p.g.stroke(); p.rect(-88, -32, 176, 14, helmet, { r: 7, line: C.ink, width: 5 }); }
      if (glasses) { p.circle(-22, -9, 20, null, { line: C.ink, width: 4 }); p.circle(22, -9, 20, null, { line: C.ink, width: 4 }); }
      if (hat === "tham tu") { p.ellipse(0, -52, 92, 16, "#7a5a3c", { line: C.ink, width: 5 }); p.path([[-54, -56], [-44, -112], [44, -112], [54, -56]], "#7a5a3c", { line: C.ink, close: true, width: 5 }); }
    }, { scale: s, alpha, sy: 1 + talk * .012 + Math.sin(t * 2.4) * .006 });
  }
  /** Đám đông hạt: life là thời gian sống tính bằng chu kì. */
  crowd(lives, time, box, { cols, size, on = C.paper, off = "rgba(169,185,184,.35)", burst = C.alpha, flash = 1 }) {
    const rows = Math.ceil(lives.length / cols), cw = box.w / cols, ch = box.h / rows; let left = 0;
    lives.forEach((life, i) => {
      const x = box.x + (i % cols + .5) * cw, y = box.y + (Math.floor(i / cols) + .5) * ch, since = time - life;
      if (since < 0) { left++; this.circle(x, y, size, on); return; }
      this.circle(x, y, size * .75, null, { line: off, width: 1.4 });
      if (since < .12 && flash > 0) this.at(0, 0, q => q.circle(x, y, size * (1 + since / .12 * 2.6), null, { line: burst, width: 3 * (1 - since / .12) + .4 }), { alpha: flash });
    });
    return left;
  }
  nucleus(x, y, a, z, r, { seed = 0, jitter = 0, t = 0 } = {}) {
    const dot = Math.min(r * .3, r / Math.sqrt(a) * 1.02);
    for (let i = 0; i < a; i++) { const d = Math.sqrt((i + .5) / a) * (r - dot * .4), k = i * 2.399963 + seed, proton = Math.floor((i + 1) * z / a) > Math.floor(i * z / a); this.circle(x + Math.cos(k) * d + Math.sin(t * 31 + i) * jitter, y + Math.sin(k) * d + Math.cos(t * 27 + i * 2) * jitter, dot, proton ? C.alpha : C.neutron, { line: C.ink, width: Math.max(1, dot * .12) }); }
  }
  wave(x1, y1, x2, y2, color, { amp = 10, width = 6, phase = 0, length = 26 } = {}) {
    const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), n = Math.max(2, Math.round(L / 4));
    this.path(Array.from({ length: n + 1 }, (_, i) => { const d = L * i / n, o = Math.sin(d / length * 6.283 + phase) * amp; return [x1 + Math.cos(a) * d - Math.sin(a) * o, y1 + Math.sin(a) * d + Math.cos(a) * o]; }), null, { line: color, width });
  }
  trefoil(x, y, s, k = 1) {
    this.at(x, y, p => {
      p.rect(-60, -60, 120, 120, C.gamma, { r: 10, line: C.ink, width: 5 }); p.circle(0, 0, 10, C.ink);
      for (const turn of [-120, 0, 120]) { const a = (turn + 60) * Math.PI / 180, b = (turn + 120) * Math.PI / 180, { g } = p; g.beginPath(); g.arc(0, 0, 49, a, b); g.arc(0, 0, 15, b, a, true); g.closePath(); g.fillStyle = C.ink; g.fill(); }
    }, { scale: s * pop(k) });
  }
  board(x, y, w, h, k = 1) { this.at(x, y, p => { p.rect(-w / 2 + 8, -h / 2 + 10, w, h, "rgba(0,0,0,.16)", { r: 14 }); p.rect(-w / 2, -h / 2, w, h, C.white, { r: 14, line: C.ink, width: 5 }); }, { scale: pop(k) }); }
  bulb(x, y, s, on) { this.at(x, y, p => { if (on > 0) for (let i = 0; i < 10; i++) { const a = i * .628; p.path([[Math.cos(a) * 74, Math.sin(a) * 74 - 10], [Math.cos(a) * (84 + 34 * on), Math.sin(a) * (84 + 34 * on) - 10]], null, { line: C.gamma, width: 8 }); } p.circle(0, -10, 56, on > 0 ? "#ffe9a8" : C.silver, { line: C.ink, width: 5 }); p.rect(-24, 40, 48, 34, C.grey, { r: 5, line: C.ink, width: 5 }); }, { scale: s }); }
}
