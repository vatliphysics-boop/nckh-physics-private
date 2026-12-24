import { createDecaySample } from "./radioactive-decay-model";

/** Hình dạng gợi lại tấm phim của Becquerel năm 1896: hai vệt đen, vệt dưới có bóng chữ thập.
 * Vị trí hạt chỉ để vẽ; chỉ có thời điểm phân rã là tuân theo quy luật. */
export type PlateDot = { x: number; y: number; r: number; life: number };

function hash(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function density(x: number, y: number) {
  const blob = (cx: number, cy: number, w: number, h: number, tilt: number) => {
    const dx = x - cx, dy = y - cy;
    const u = dx * Math.cos(tilt) + dy * Math.sin(tilt), v = -dx * Math.sin(tilt) + dy * Math.cos(tilt);
    return Math.exp(-((u / w) ** 6 + (v / h) ** 6));
  };
  const upper = blob(0.43, 0.27, 0.32, 0.165, -0.1);
  const lower = blob(0.55, 0.71, 0.33, 0.2, 0.07);
  // Bóng chữ thập đồng Becquerel đặt giữa muối uranium và tấm phim.
  const dx = Math.abs(x - 0.55), dy = Math.abs(y - 0.71);
  const cross = (dx < 0.03 + dy * 0.2 && dy < 0.15) || (dy < 0.03 + dx * 0.2 && dx < 0.15);
  return Math.max(upper, cross ? 0 : lower) + 0.006;
}
/** Thời gian sống tính theo đơn vị chu kì bán rã. */
export function buildPlate(count: number, seed: number): PlateDot[] {
  const random = hash(seed * 7919 + 17);
  const sample = createDecaySample({ initialCount: count, halfLifeSeconds: 1, seed });
  const dots: PlateDot[] = [];
  let guard = 0;
  while (dots.length < count && guard++ < 400000) {
    const x = 0.03 + random() * 0.94, y = 0.03 + random() * 0.94;
    if (random() > density(x, y)) continue;
    const near = dots.some(d => (d.x - x) ** 2 + (d.y - y) ** 2 < 0.00024);
    if (near && guard < 300000) continue;
    dots.push({ x, y, r: 0.6 + random() * 0.45, life: sample.lifetimes[dots.length] });
  }
  return dots;
}
export function remainingAt(dots: readonly PlateDot[], time: number) {
  return dots.reduce((n, d) => n + (d.life > time ? 1 : 0), 0);
}
