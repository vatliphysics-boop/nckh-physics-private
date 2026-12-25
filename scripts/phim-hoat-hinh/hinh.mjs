/** Lớp dưới của bộ hình: phép tính nhịp chuyển động và nét vẽ cơ bản. Mọi toạ độ tính trên khung 1280 × 720. Hình khối, nhân vật nằm ở khoi.mjs. */
export const W = 1280, H = 720;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, k) => a + (b - a) * k;
export const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export const out = k => 1 - (1 - clamp(k)) ** 3;
/** Nảy vượt đích rồi về, cho cảm giác hoạt hình. */
export const pop = k => { k = clamp(k); const s = 1.9; return k === 0 ? 0 : 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2; };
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
  text(str, x, y, { size = 34, color = "#22314a", align = "center", weight = 600, font = "BVP", alpha = 1, max } = {}) {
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
  wave(x1, y1, x2, y2, color, { amp = 10, width = 6, phase = 0, length = 26 } = {}) {
    const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), n = Math.max(2, Math.round(L / 4));
    this.path(Array.from({ length: n + 1 }, (_, i) => { const d = L * i / n, o = Math.sin(d / length * 6.283 + phase) * amp; return [x1 + Math.cos(a) * d - Math.sin(a) * o, y1 + Math.sin(a) * d + Math.cos(a) * o]; }), null, { line: color, width });
  }
}
