"use client";

import { useState } from "react";
import { M, mix, NEN, out, type Point } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { describe, ELEMENTS } from "@/lib/lesson/sims";
import { backdrop, seconds, Stage, type Draw } from "./Stage";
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
  const draw: Draw = (p, frame) => {
    const { t, now, w, h } = frame, cx = w / 2, cy = h * .46, a = balls.length, r = Math.min(62, 190 / (Math.sqrt(a) + .55)), at = places(a, r * 1.02), k = move ? out((now - move.at) / .45) : 1, side = (kind: Ball): Point => kind === "p" ? [76, h - 142] : [w - 76, h - 142];
    const ball = (kind: Ball, x: number, y: number) => { p.cau(x, y, r, kind === "p" ? M.p : M.n); if (kind === "p") p.dau(x, y, r * .9, "+"); };
    backdrop(p, NEN.bacha, frame, 7); p.ban(40, h - 92, w - 80, 60, NEN.bacha); p.bong(cx, h - 78, 70 + r * Math.sqrt(a) * 1.1, .24);
    for (const [kind, name, flip] of [["p", "p", 1], ["no", "n", -1]] as const) { const [x, y] = side(kind); p.nv(name, x, y, 44, t, { nhin: flip * .8, gio: move?.kind === kind && k < 1 ? 1 : .15, seed: x, dau: kind === "p" ? "+" : undefined }); }
    const newest = move?.add ? balls.lastIndexOf(move.kind) : -1;
    [...balls.keys()].sort((i, j) => at[i][1] - at[j][1]).forEach(i => {
      const kind = balls[i], from = side(kind), s = i === newest ? k : 1;
      ball(kind, mix(from[0], cx + at[i][0], s), mix(from[1], cy + at[i][1], s) - (i === newest ? Math.sin(k * Math.PI) * 90 : 0));
    });
    if (move && !move.add && k < 1) { const to = side(move.kind); p.at(0, 0, () => ball(move.kind, mix(cx, to[0], k), mix(cy, to[1], k) - Math.sin(k * Math.PI) * 90), { alpha: 1 - k * .6 }); }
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
