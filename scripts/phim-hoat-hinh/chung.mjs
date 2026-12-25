/** Các mảnh dùng chung của năm phim: pháo giấy, thẻ lật, thẻ kết. */
import { H, M, W, clamp, mo, pop, rng } from "./khoi.mjs";
export function phaoGiay(p, k, seed = 7) { if (k <= 0 || k >= 1) return; const r = rng(seed); for (let i = 0; i < 90; i++) { const x = r() * W, v = .7 + r() * .7, y = -40 + (H + 120) * k * v, a = r() * 6.28 + k * 9 * (r() - .5), c = [M.do, M.xanh, M.g, M.la, M.tim, "#ffffff"][i % 6]; p.at(x + Math.sin(k * 9 + i) * 22, y, q => q.rect(-8, -5, 16, 10, c, { r: 3 }), { turn: a, sy: Math.cos(k * 16 + i) }); } }
/** Thẻ nằm úp rồi lật. hien: 0–1 hiện ra; lat: 0–1 đang lật; mat: chữ trên lưng thẻ; truoc: vẽ mặt trước. */
export function theLat(p, x, y, w, h, { hien, lat, mau, mat = "?", scale = 1 }, truoc) {
  if (hien <= 0) return;
  p.at(x, y, q => {
    q.rect(-w / 2 + 6, -h / 2 + 12, w, h, "rgba(40,20,60,.16)", { r: 30 }); q.rect(-w / 2, -h / 2, w, h, lat < .5 ? mau : "#ffffff", { r: 30 });
    if (lat < .5) { q.circle(0, 0, 92, mo("#ffffff", .22)); q.text(mat, 0, 48, { size: 140, weight: 700, color: "#ffffff" }); } else truoc(q);
  }, { scale: pop(hien) * scale, sx: Math.max(.04, Math.abs(Math.cos(lat * Math.PI))) });
}
export function ketPhim(p, k, c, ten, dong) {
  if (k <= 0) return; const { g } = p; g.save(); g.globalAlpha = clamp(k * 1.6); p.nen(c, 0, 77); g.restore(); if (k < .4) return; const q = clamp((k - .4) / .6);
  let size = 118; g.save(); g.font = `800 ${size}px "Phudu"`; size = Math.min(size, size * (W - 150) / g.measureText(ten).width); g.restore();
  p.chu(ten, W / 2, 330, q, { size, color: c.ink }); p.nhan_(dong[0], W / 2, 410, clamp(q * 1.6 - .5), { size: 30 }); dong.slice(1).forEach((l, i) => p.text(l, W / 2, 500 + i * 36, { size: 21, weight: 600, color: mo(c.ink, .85), alpha: clamp(q * 2 - 1), max: 1120 }));
}
