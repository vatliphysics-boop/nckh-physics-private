"use client";

import { useState } from "react";
import { C, mix, out, type Point } from "../../../../scripts/phim-hoat-hinh/hinh.mjs";
import { describe, ELEMENTS } from "@/lib/lesson/sims";
import { seconds, Stage, type Draw } from "./Stage";
import { Nuclide } from "./Nuclide";
import lesson from "../lesson.module.css";
import styles from "./sims.module.css";

type Ball = "p" | "no";
const MAX_Z = 20, MAX_N = 26;
const TASKS: { a: number; z: number }[] = [{ a: 14, z: 6 }, { a: 18, z: 9 }, { a: 23, z: 11 }];
const count = (balls: Ball[], kind: Ball) => balls.filter(b => b === kind).length;
/** Vị trí trong bó hạt, tính từ tâm ra ngoài; dời lại cho cân giữa. */
function places(n: number, step: number): Point[] {
  if (n <= 4) { const s = step * .74; return ([[[0, 0]], [[-s, 0], [s, 0]], [[-s, s * .8], [s, s * .8], [0, -s * .95]], [[-s, -s], [s, -s], [-s, s], [s, s]]] as Point[][])[n - 1]; }
  const list = Array.from({ length: n }, (_, i): Point => { const r = step * Math.sqrt(i + .3), a = i * 2.399963 + .5; return [Math.cos(a) * r, Math.sin(a) * r]; });
  const x = list.reduce((s, q) => s + q[0], 0) / n, y = list.reduce((s, q) => s + q[1], 0) / n;
  return list.map(([a, b]): Point => [a - x, b - y]);
}

export function Builder() {
  const [balls, setBalls] = useState<Ball[]>(["p", "no", "p", "no"]), [move, setMove] = useState<{ kind: Ball; add: boolean; at: number } | null>(null), [done, setDone] = useState<number[]>([]);
  const z = count(balls, "p"), n = count(balls, "no"), info = describe(z, n);
  const change = (kind: Ball, add: boolean) => {
    const next = add ? [...balls, kind] : balls.filter((_, i) => i !== balls.lastIndexOf(kind)), nz = count(next, "p"), na = next.length;
    setBalls(next); setMove({ kind, add, at: seconds() });
    const hit = TASKS.findIndex(task => task.z === nz && task.a === na);
    if (hit >= 0 && !done.includes(hit)) setDone([...done, hit]);
  };
  const draw: Draw = (p, { t, now, w, h }) => {
    const cx = w / 2, cy = h * .47, a = balls.length, r = Math.min(62, 190 / (Math.sqrt(a) + .55)), at = places(a, r * 1.02), k = move ? out((now - move.at) / .45) : 1, side = (kind: Ball): Point => kind === "p" ? [120, h * .5] : [w - 120, h * .5];
    p.rect(0, 0, w, h, "#e6ebe4"); p.rect(0, h - 78, w, 78, "#c5cfc4"); p.path([[0, h - 78], [w, h - 78]], null, { line: C.ink, width: 5 });
    p.ellipse(cx, h - 54, 60 + r * Math.sqrt(a) * .9, 13, "rgba(0,0,0,.16)");
    p.hero("p", 120, h - 160, 54, t, { sign: "+", look: .8, arms: move?.kind === "p" && k < 1 ? 1 : .1, seed: 1 }); p.hero("no", w - 120, h - 160, 54, t, { look: -.8, arms: move?.kind === "no" && k < 1 ? 1 : .1, seed: 4 });
    const newest = move?.add ? balls.lastIndexOf(move.kind) : -1;
    balls.forEach((kind, i) => {
      const from = side(kind), s = i === newest ? k : 1, x = mix(from[0], cx + at[i][0], s), y = mix(from[1], cy + at[i][1], s) - (i === newest ? Math.sin(k * Math.PI) * 90 : 0);
      if (a <= 16) p.hero(kind, x, y, r, t, { limbs: false, shadow: false, seed: i, sign: kind === "p" ? "+" : undefined, still: true });
      else { p.circle(x, y, r, kind === "p" ? C.alpha : C.neutron, { line: C.ink, width: 3 }); if (kind === "p") { p.path([[x - r * .42, y], [x + r * .42, y]], null, { line: C.ink, width: 4 }); p.path([[x, y - r * .42], [x, y + r * .42]], null, { line: C.ink, width: 4 }); } }
    });
    if (move && !move.add && k < 1) { const to = side(move.kind); p.at(mix(cx, to[0], k), mix(cy, to[1], k) - Math.sin(k * Math.PI) * 90, q => q.circle(0, 0, r, move.kind === "p" ? C.alpha : C.neutron, { line: C.ink, width: 4 }), { alpha: 1 - k * .6 }); }
  };
  const stepper = (kind: Ball, name: string, value: number, min: number, max: number) => <div className={styles.stepper} data-kind={kind}>
    <span>{name}</span>
    <button type="button" aria-label={`Bớt một ${name.toLowerCase()}`} disabled={value <= min} onClick={() => change(kind, false)}>–</button>
    <b aria-live="polite">{value}</b>
    <button type="button" aria-label={`Thêm một ${name.toLowerCase()}`} disabled={value >= max} onClick={() => change(kind, true)}>+</button>
  </div>;
  return <div className={`${styles.sim} ${styles.split}`} data-scene="nen">
    <Stage draw={draw} label={`Hạt nhân gồm ${z} proton và ${n} neutron`} />
    <div className={styles.panel}>
      <div className={styles.pair}>{stepper("p", "Proton", z, 1, MAX_Z)}{stepper("no", "Neutron", n, 0, MAX_N)}</div>
      <div className={styles.built}>
        <Nuclide a={info.a} z={z} symbol={info.symbol} big />
        <div><p className={styles.name}>{info.name}</p>
          <p>{info.stable ? "Đồng vị bền." : info.note ? `Đồng vị phóng xạ, ${info.note}.` : "Hạt nhân này không bền, hoặc không tồn tại."} Bán kính khoảng {info.radius.toFixed(1).replace(".", ",")} fm.</p></div>
      </div>
      <ol className={styles.elements} aria-label="Hai mươi nguyên tố đầu tiên">{ELEMENTS.map(([symbol, name], i) => <li key={symbol} data-now={i + 1 === z} title={name}><small>{i + 1}</small>{symbol}</li>)}</ol>
      <div className={styles.tasks}><h3>Thử thách: nhìn kí hiệu, dựng đúng hạt nhân</h3>
        <ul>{TASKS.map((task, i) => <li key={task.a} data-done={done.includes(i)}><Nuclide a={task.a} z={task.z} symbol={ELEMENTS[task.z - 1][0]} /><span>{done.includes(i) ? "Dựng đúng" : "Chưa dựng"}</span></li>)}</ul>
        {done.length === TASKS.length && <p className={lesson.feedback} data-state="right" role="status"><strong>Đủ cả ba.</strong> Em đã tìm số neutron bằng cách nào?</p>}
      </div>
    </div>
  </div>;
}
