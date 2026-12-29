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
const BEND: Record<Ray, number> = { "α": .3, "β⁻": -1, "γ": 0 }, RAYS: Ray[] = ["α", "β⁻", "γ"], FIELD = { tat: "Tắt điện trường", tren: "Bản dương ở trên", duoi: "Bản dương ở dưới" } as const;
const WHY: Record<Ray, string> = { "α": "mang điện dương nên lệch về bản âm, nặng nên lệch ít", "β⁻": "mang điện âm nên lệch về bản dương, nhẹ nên lệch nhiều", "γ": "không mang điện nên đi thẳng" };
const ORDERS: Ray[][] = [["β⁻", "γ", "α"], ["α", "β⁻", "γ"], ["γ", "α", "β⁻"], ["α", "γ", "β⁻"], ["γ", "β⁻", "α"], ["β⁻", "α", "γ"]];
export function Deflect() {
  const [field, setField] = useState<keyof typeof FIELD>("tat"), [at, setAt] = useState(-9), [round, setRound] = useState(0), [picks, setPicks] = useState<(Ray | "")[]>(["", "", ""]), [checked, setChecked] = useState(false), [tried, setTried] = useState(false), calm = useCalm();
  const order = ORDERS[round % ORDERS.length], sign = field === "tren" ? 1 : field === "duoi" ? -1 : 0, all = picks.every(Boolean), right = picks.every((x, i) => x === order[i]);
  const change = (next: keyof typeof FIELD) => { setField(next); setAt(calm ? -9 : seconds()); if (next !== "tat") setTried(true); };
  const draw: Draw = (p, frame) => {
    const { t, now, w, h } = frame, cy = h / 2, x0 = Math.max(150, w * .2), x1 = w * .3, x2 = w * .72, end = w - 30, k = clamp((now - at) / 1.1), half = h * .33;
    backdrop(p, NEN.dem, frame, 2);
    if (sign) for (const top of [true, false]) { const plus = top === (sign > 0), y = top ? cy - half - 36 : cy + half + 4; p.hop(x1, y, x2 - x1, 30, 14, plus ? "#ef4b5b" : "#2f7df0", { r: 9 }); for (let x = x1 + 26; x < x2 - 12; x += 46) p.text(plus ? "+" : "–", x, y + 25, { size: 30, weight: 700, color: "#ffffff" }); }
    /* Trong vùng có điện trường tia đi theo đường parabol, ra ngoài thì đi thẳng. Không cho tia chạm bản. */
    const reach = half * .8, bend = (x: number, q: number) => { const inside = clamp(x, x1, x2) - x1, L = x2 - x1, out = Math.max(0, x - x2); return reach * q * (inside * inside + 2 * L * out) / (L * L) * (x2 < end ? .62 : 1); };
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
      <p>Ba tia mang số 1, 2, 3. Bật điện trường, xem tia nào lệch về đâu, rồi gọi tên từng tia.</p>
      {[0, 1, 2].map(i => <fieldset key={i} className={styles.guess} style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}><legend>Tia số {i + 1} là</legend>{RAYS.map(ray => <button key={ray} type="button" aria-pressed={picks[i] === ray} disabled={checked || !tried} style={{ justifyContent: "center" }} onClick={() => setPicks(picks.map((x, j) => j === i ? ray : x === ray ? "" : x))}><b>Tia <Rich text={ray} /></b></button>)}</fieldset>)}
      <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={!all || checked} onClick={() => setChecked(true)}>Kiểm tra</button><button type="button" className={lesson.quiet} onClick={() => { setRound(round + 1); setPicks(["", "", ""]); setChecked(false); }}>Trộn lại</button></div>
      <div role="status">{checked && <p className={lesson.feedback} data-state={right ? "right" : "wrong"}><strong>{right ? "Đúng cả ba." : "Chưa đúng hết."}</strong> {order.map((ray, i) => <span key={ray}>Tia {i + 1} là <Rich text={ray} />: {WHY[ray]}. </span>)}</p>}</div>
      <p className={lesson.hint}>Độ lệch vẽ để so sánh, không theo tỉ lệ thật. Đổi chiều điện trường thì α và <Rich text="β⁻" /> đổi phía lệch.</p>
    </div>
  </div>;
}
