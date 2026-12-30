"use client";

import { useState } from "react";
import { clamp, M, mo, NEN, type Point } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { nguonPX } from "../../../../scripts/phim-hoat-hinh/ve-minh-hoa.mjs";
import { backdrop, seconds, Stage, useCalm, type Draw } from "@/components/lesson/sims/Stage";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { Rich } from "@/components/lesson/Rich";

type Ray = "α" | "β⁻" | "γ";
/** Độ lệch chỉ để so sánh: β nhẹ hơn α rất nhiều nên lệch nhiều hơn hẳn, tia γ không mang điện nên đi thẳng. Dấu: + là lệch về phía bản âm. */
const BEND: Record<Ray, number> = { "α": .3, "β⁻": -1, "γ": 0 }, RAYS: Ray[] = ["α", "β⁻", "γ"], FIELD = { tat: "Tắt hết", dien: "Điện trường", tu: "Từ trường" } as const;
const WHY: Record<Ray, string> = { "α": "mang điện dương, nặng nên lệch ít", "β⁻": "mang điện âm nên lệch ngược phía với α, nhẹ nên lệch nhiều", "γ": "không mang điện nên đi thẳng" };
const ORDERS: Ray[][] = [["β⁻", "γ", "α"], ["α", "β⁻", "γ"], ["γ", "α", "β⁻"], ["α", "γ", "β⁻"], ["γ", "β⁻", "α"], ["β⁻", "α", "γ"]];
export function Deflect() {
  const [field, setField] = useState<keyof typeof FIELD>("tat"), [flip, setFlip] = useState(false), [at, setAt] = useState(-9), [round, setRound] = useState(0), [picks, setPicks] = useState<(Ray | "")[]>(["", "", ""]), [checked, setChecked] = useState(false), [tried, setTried] = useState(false), calm = useCalm();
  const order = ORDERS[round % ORDERS.length], /* Tia bay sang phải. Bản dương ở trên: hạt dương lệch xuống. Từ trường hướng vào trong hình: hạt dương lệch lên. */
    sign = field === "tat" ? 0 : (field === "dien") !== flip ? 1 : -1, all = picks.every(Boolean), right = picks.every((x, i) => x === order[i]);
  const change = (next: keyof typeof FIELD, turn = false) => { setField(next); setFlip(turn); setAt(calm ? -9 : seconds()); if (next !== "tat") setTried(true); };
  const draw: Draw = (p, frame) => {
    const { t, now, w, h } = frame, cy = h / 2, x0 = Math.max(150, w * .2), x1 = w * .3, x2 = w * .72, end = w - 30, k = clamp((now - at) / 1.1), half = h * .33;
    backdrop(p, NEN.dem, frame, 2);
    if (field === "tu") { p.rect(x1, cy - half, x2 - x1, half * 2, mo("#8d63e0", .2), { r: 14 }); for (let x = x1 + 30; x < x2 - 14; x += 54) for (let y = cy - half + 28; y < cy + half - 10; y += 54) { if (flip) { p.circle(x, y, 9, null, { line: mo("#d6caff", .8), width: 2.5 }); p.circle(x, y, 3, mo("#d6caff", .9)); } else p.net(g => { g.moveTo(x - 7, y - 7); g.lineTo(x + 7, y + 7); g.moveTo(x + 7, y - 7); g.lineTo(x - 7, y + 7); }, mo("#d6caff", .8), 3); } }
    if (field === "dien") for (const top of [true, false]) { const plus = top === (sign > 0), y = top ? cy - half - 36 : cy + half + 4; p.hop(x1, y, x2 - x1, 30, 14, plus ? "#ef4b5b" : "#2f7df0", { r: 9 }); for (let x = x1 + 26; x < x2 - 12; x += 46) p.text(plus ? "+" : "–", x, y + 25, { size: 30, weight: 700, color: "#ffffff" }); }
    /* Trong điện trường tia đi theo parabol, trong từ trường đi theo cung tròn, ra ngoài thì đi thẳng. Không cho tia chạm bản. */
    const reach = half * .8, bend = (x: number, q: number) => { const inside = clamp(x, x1, x2) - x1, L = x2 - x1, out = Math.max(0, x - x2); if (field === "tu" && q) { const D = reach * .62 * Math.abs(q), R = (L * L + D * D) / (2 * D); return Math.sign(q) * (R - Math.sqrt(R * R - inside * inside) + out * L / (R - D)); } return reach * q * (inside * inside + 2 * L * out) / (L * L) * (x2 < end ? .62 : 1); };
    order.forEach((ray, i) => {
      const q = BEND[ray] * sign * k, pts: Point[] = Array.from({ length: 70 }, (_, j) => { const x = x0 + (end - x0) * j / 69; return [x, cy + (i - 1) * 7 + bend(x, q)]; }), show = checked, color = show ? (ray === "α" ? M.p : ray === "β⁻" ? "#6fb0ff" : M.g) : "#dfe7ff";
      if (ray === "γ" && show) p.wave(pts[0][0], pts[0][1], pts[69][0], pts[69][1], color, { amp: 7, width: 5, phase: t * -24 }); else p.net(g => pts.forEach((P, j) => j ? g.lineTo(...P) : g.moveTo(...P)), color, 5);
      const j = Math.floor((t * 26 + i * 22) % 70); p.circle(pts[j][0], pts[j][1], 8, "#ffffff"); const [X, Y] = pts[64], spread = sign ? 0 : (i - 1) * 46; p.circle(X, Y + spread, 23, show ? color : "#ffffff"); p.text(show ? ray : i + 1, X, Y + spread + 10, { size: 28, weight: 700, color: M.ink });
    });
    nguonPX(p, x0 - 92, cy + 52, .9); void mo;
  };
  return <div className={`${styles.sim} ${styles.split}`} data-scene="toi">
    <Stage draw={draw} label={`Ba tia phát ra từ nguồn, ${FIELD[field].toLowerCase()}`} />
    <div className={styles.panel}>
      <div className={styles.presets}>{(Object.keys(FIELD) as (keyof typeof FIELD)[]).map(id => <button key={id} type="button" aria-pressed={field === id} onClick={() => change(id)}>{FIELD[id]}</button>)}</div>
      <div className={lesson.actions}><button type="button" className={lesson.quiet} disabled={field === "tat"} onClick={() => change(field, !flip)}>{field === "tu" ? (flip ? "Từ trường đang hướng ra ngoài, đổi chiều" : "Từ trường đang hướng vào trong, đổi chiều") : field === "dien" ? (flip ? "Bản dương đang ở dưới, đổi chiều" : "Bản dương đang ở trên, đổi chiều") : "Đổi chiều"}</button></div>
      <p>Ba tia mang số 1, 2, 3. Bật điện trường hoặc từ trường, xem tia nào lệch về đâu, rồi gọi tên từng tia.</p>
      {[0, 1, 2].map(i => <fieldset key={i} className={styles.guess} style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}><legend>Tia số {i + 1} là</legend>{RAYS.map(ray => <button key={ray} type="button" aria-pressed={picks[i] === ray} disabled={checked || !tried} style={{ justifyContent: "center" }} onClick={() => setPicks(picks.map((x, j) => j === i ? ray : x === ray ? "" : x))}><b>Tia <Rich text={ray} /></b></button>)}</fieldset>)}
      <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={!all || checked} onClick={() => setChecked(true)}>Kiểm tra</button><button type="button" className={lesson.quiet} onClick={() => { setRound(round + 1); setPicks(["", "", ""]); setChecked(false); }}>Trộn lại</button></div>
      <div role="status">{checked && <p className={lesson.feedback} data-state={right ? "right" : "wrong"}><strong>{right ? "Đúng cả ba." : "Chưa đúng hết."}</strong> {order.map((ray, i) => <span key={ray}>Tia {i + 1} là <Rich text={ray} />: {WHY[ray]}. </span>)}</p>}</div>
      <p className={lesson.hint}>Độ lệch vẽ để so sánh, không theo tỉ lệ thật. Dấu × là từ trường hướng vào trong hình, dấu chấm là hướng ra ngoài.</p>
    </div>
  </div>;
}
