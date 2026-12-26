"use client";

import { useRef, useState } from "react";
import { clamp, M, mix, NEN, rng, type Point } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { plasma } from "../../../../scripts/phim-hoat-hinh/dung-cu.mjs";
import { backdrop, Stage, type Draw } from "@/components/lesson/sims/Stage";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { fusionsPerSecond, reactivity } from "@/lib/library/sims";
import { vn } from "@/lib/library/items";

type Ball = { x: number; y: number; vx: number; vy: number; tri: boolean; wait: number };
type Event = { a: number; b: number; at: number; x: number; y: number; angle: number };
const PRESETS = [{ t: 15, name: "Lõi Mặt Trời, 15" }, { t: 60, name: "60" }, { t: 150, name: "Lò tổng hợp, 150" }], MeV = 17.6;
/** Deuterium và tritium trong plasma: càng nóng càng lao vào nhau mạnh, số phản ứng tăng theo đúng tỉ lệ đo được. */
export function Fusion() {
  const [heat, setHeat] = useState(15), [count, setCount] = useState(0), [guess, setGuess] = useState<string | null>(null), [seen, setSeen] = useState<Record<number, boolean>>({});
  const world = useRef<{ balls: Ball[]; events: Event[]; last: number; random: () => number } | null>(null);
  const set = (value: number) => { setHeat(value); setSeen(s => ({ ...s, [PRESETS.find(p => Math.abs(p.t - value) < 8)?.t ?? 0]: true })); };
  const draw: Draw = (p, frame) => {
    const { t, now, w, h } = frame;
    if (!world.current) { const random = rng(7); world.current = { random, last: now, events: [], balls: Array.from({ length: 22 }, (_, i) => { const a = random() * 6.283; return { x: random(), y: random(), vx: Math.cos(a), vy: Math.sin(a), tri: i % 2 === 1, wait: 0 }; }) }; }
    const W = world.current, dt = Math.min(.05, Math.max(0, now - W.last)), speed = 46 + 330 * Math.sqrt(heat / 200), r = 17; W.last = now;
    backdrop(p, NEN.toi, frame, 7); p.at(0, 0, q => plasma(q, t * (1 + heat / 60), { ...NEN.toi, light: heat > 90 ? "#ff9d5c" : "#8d7bff", deep: heat > 90 ? "#ff5d3c" : "#5b46d8" }), { scale: Math.max(w / 1280, h / 720) });
    for (const b of W.balls) if (b.wait <= 0) { b.x += b.vx * speed * dt / w; b.y += b.vy * speed * dt / h; if (b.x < .04 || b.x > .96) { b.vx *= -1; b.x = clamp(b.x, .04, .96); } if (b.y < .06 || b.y > .94) { b.vy *= -1; b.y = clamp(b.y, .06, .94); } } else b.wait -= dt;
    /* Lực đẩy tĩnh điện: hai hạt nhân tới gần thì bật ra, trừ khi đủ nhanh để chạm nhau. */
    for (let i = 0; i < W.balls.length; i++) for (let j = i + 1; j < W.balls.length; j++) { const a = W.balls[i], b = W.balls[j]; if (a.wait > 0 || b.wait > 0) continue; const dx = (b.x - a.x) * w, dy = (b.y - a.y) * h, d = Math.hypot(dx, dy); if (d < r * 3 && d > 0) { const nx = dx / d, ny = dy / d, rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rel < 0) { a.vx += rel * nx; a.vy += rel * ny; b.vx -= rel * nx; b.vy -= rel * ny; for (const c of [a, b]) { const v = Math.hypot(c.vx, c.vy) || 1; c.vx /= v; c.vy /= v; } } } }
    if (dt > 0 && W.random() < fusionsPerSecond(heat) * dt) {
      let best: [number, number, number] | null = null;
      W.balls.forEach((a, i) => { if (!a.tri && a.wait <= 0) W.balls.forEach((b, j) => { if (b.tri && b.wait <= 0) { const d = Math.hypot((a.x - b.x) * w, (a.y - b.y) * h); if (!best || d < best[2]) best = [i, j, d]; } }); });
      if (best) { const [i, j] = best as [number, number, number], a = W.balls[i], b = W.balls[j]; W.events.push({ a: i, b: j, at: now, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, angle: W.random() * 6.283 }); a.wait = b.wait = 2.2; setCount(n => n + 1); }
    }
    const nucleus = (x: number, y: number, tri: boolean) => { p.nhan(x, y, tri ? 3 : 2, 1, tri ? r * 1.35 : r * 1.2, { dau: true, mauN: "#9fb3cf" }); };
    W.balls.forEach((b, i) => { const e = W.events.find(x => (x.a === i || x.b === i) && now - x.at < .35); if (b.wait > 0 && !e) return; const k = e ? clamp((now - e.at) / .35) : 0; nucleus(mix(b.x, e?.x ?? 0, k) * w, mix(b.y, e?.y ?? 0, k) * h, b.tri); });
    W.events = W.events.filter(e => now - e.at < 1.9);
    for (const e of W.events) { const k = (now - e.at - .35) / 1.4; if (k < 0) continue; const X = e.x * w, Y = e.y * h, to = (q: number, s: number): Point => [X + Math.cos(e.angle) * q * s, Y + Math.sin(e.angle) * q * s]; p.loe(X, Y, k, "#ffe27a", 120); const he = to(90 * k, 1), n = to(300 * k, -1); p.nhan(he[0], he[1], 4, 2, 24, { dau: true }); p.cau(n[0], n[1], 12, M.n); if (k < .8) p.nhan_("helium + neutron", clamp(X, 122, w - 122), Math.max(40, Y - 58), clamp(k * 5), { size: 22 }); }
  };
  const rate = reactivity(heat) / reactivity(15);
  return <div className={`${styles.sim} ${styles.split}`} data-scene="toi">
    <Stage draw={draw} label={`Plasma ${heat} triệu độ, đã có ${count} phản ứng tổng hợp`} />
    <div className={styles.panel}>
      <fieldset className={styles.guess} style={{ gridTemplateColumns: "1fr" }}><legend>Nhiệt độ tăng 10 lần, từ 15 lên 150 triệu độ. Số phản ứng tăng khoảng mấy lần?</legend>{["10 lần", "100 lần", "Hơn 1 000 lần"].map(x => <button key={x} type="button" aria-pressed={guess === x} onClick={() => setGuess(x)}><b>{x}</b></button>)}</fieldset>
      <label className={styles.slider}>Nhiệt độ <b>{heat} triệu độ</b><input type="range" min={5} max={200} step={5} value={heat} disabled={!guess} onChange={event => set(+event.target.value)} /></label>
      <div className={styles.presets}>{PRESETS.map(x => <button key={x.t} type="button" aria-pressed={heat === x.t} disabled={!guess} onClick={() => set(x.t)}>{x.name}</button>)}</div>
      <dl className={styles.figures} style={{ gridTemplateColumns: "1fr 1fr" }}><div><dt>phản ứng đã thấy</dt><dd>{count}</dd></div><div><dt>MeV toả ra</dt><dd>{vn(count * MeV, count ? 1 : 0)}</dd></div></dl>
      <div role="status">{guess && heat !== 15 && <p className={lesson.feedback} data-state={seen[150] ? (guess === "Hơn 1 000 lần" ? "right" : "wrong") : undefined}>So với 15 triệu độ, ở {heat} triệu độ phản ứng xảy ra nhanh gấp khoảng <strong>{rate >= 1000 ? `${vn(Math.round(rate / 1000) * 1000)}` : vn(rate, rate < 10 ? 1 : 0)} lần</strong>. Hạt nhân phải lao đủ nhanh mới thắng được lực đẩy tĩnh điện.</p>}</div>
      <p className={lesson.hint}>Tỉ lệ số phản ứng lấy theo số liệu đo của phản ứng deuterium và tritium. Mặt Trời chỉ nóng 15 triệu độ mà vẫn cháy sáng, vì mật độ rất lớn và có rất nhiều thời gian.</p>
    </div>
  </div>;
}
