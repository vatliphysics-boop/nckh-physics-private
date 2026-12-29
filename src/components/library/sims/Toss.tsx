"use client";

import { useState } from "react";
import { clamp, M, mo, NEN, out, sang } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { backdrop, seconds, Stage, useCalm, type Draw } from "@/components/lesson/sims/Stage";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { halfTurns, TOSS, tossOnce, type TossKind } from "@/lib/library/sims";

const COUNT = 200, COLS = 20, FRESH = () => Array<number>(COUNT).fill(0);
/** Gieo 200 đồng xu hay xúc xắc: mỗi lượt gieo là một khoảng thời gian, hạt nào trúng thì phân rã. */
export function Toss() {
  const [kind, setKind] = useState<TossKind>("xu"), [gone, setGone] = useState(FRESH), [turn, setTurn] = useState(0), [at, setAt] = useState(-9), [guess, setGuess] = useState<number | null>(null), calm = useCalm();
  const { chance, gone: word } = TOSS[kind], left = (n: number) => gone.filter(g => !g || g > n).length, list = Array.from({ length: turn + 1 }, (_, i) => left(i)), half = halfTurns(chance);
  const reset = (next = kind) => { setKind(next); setGone(FRESH()); setTurn(0); setAt(-9); setGuess(null); };
  const roll = () => { setGone(tossOnce(gone, chance, turn + 1, Math.random)); setTurn(turn + 1); setAt(calm ? -9 : seconds()); };
  const draw: Draw = (p, frame) => {
    const { now, w, h } = frame, k = clamp((now - at) / .9), size = Math.min(w / (COLS + 1.5), h / 11.6), x0 = w / 2 - size * (COLS - 1) / 2, y0 = h / 2 - size * 4.5;
    backdrop(p, NEN.dem, frame, 3);
    gone.forEach((g, i) => {
      const x = x0 + (i % COLS) * size, y = y0 + Math.floor(i / COLS) * size, now_ = g === turn && turn > 0, spin = k < 1 && (!g || now_) ? Math.abs(Math.cos(k * 9 + i)) : 1, r = size * .4;
      if (g && !(now_ && k < .75)) { p.circle(x, y, r * .72, null, { line: "rgba(150,170,230,.4)", width: 2 }); if (now_) p.loe(x, y, (k - .75) / .25, M.g, r * 1.6); return; }
      p.at(x, y, q => kind === "xu" ? (q.circle(0, 0, r, "#c98a10"), q.circle(0, -r * .08, r * .9, q.toa(-r * .3, -r * .4, r * 1.5, ["#fff0b0", M.g, "#e79a12"]))) : (q.rect(-r * .85, -r * .85, r * 1.7, r * 1.7, sang("#ff8f7d", .1), { r: r * .4 }), q.circle(0, 0, r * .24, "#ffffff")), { sx: Math.max(.12, spin) });
    });
    if (k < 1) p.quang(w / 2, h / 2, w * .4, "#ffffff", .06 * out(1 - k)); void mo;
  };
  return <div className={`${styles.sim} ${styles.split}`} data-scene="toi">
    <Stage draw={draw} label={`${COUNT} hạt, còn ${left(turn)} hạt sau ${turn} lượt gieo`} />
    <div className={styles.panel}>
      <div className={styles.presets} style={{ gridTemplateColumns: "1fr 1fr" }}>{(Object.keys(TOSS) as TossKind[]).map(id => <button key={id} type="button" aria-pressed={kind === id} onClick={() => reset(id)}>{TOSS[id].name}</button>)}</div>
      <p>Mỗi lượt, hạt nào {word} thì coi như đã phân rã. Khả năng ấy là {kind === "xu" ? "1/2" : "1/6"} cho từng hạt, lượt nào cũng vậy.</p>
      <fieldset className={styles.guess}><legend>Sau mấy lượt thì còn khoảng một nửa?</legend>{[1, 3, 4].map(n => <button key={n} type="button" aria-pressed={guess === n} disabled={turn > 0} onClick={() => setGuess(n)}><b>{n} lượt</b></button>)}</fieldset>
      <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={guess === null || turn >= 12} onClick={roll}>Gieo lượt {turn + 1}</button><button type="button" className={lesson.quiet} disabled={!turn} onClick={() => reset()}>Làm lại</button></div>
      <ol className={styles.bars} aria-label="Số hạt còn lại sau từng lượt" style={{ gridTemplateColumns: "repeat(13, minmax(0, 1fr))" }}>{list.map((n, i) => <li key={i}><b>{n}</b><i style={{ height: Math.round(n / COUNT * 122) }} /><small>{i}</small></li>)}</ol>
      <div role="status">{turn >= Math.ceil(half) && <p className={lesson.feedback} data-state={guess === Math.round(half) ? "right" : "wrong"}><strong>Khoảng {half.toLocaleString("vi-VN", { maximumFractionDigits: 1 })} lượt.</strong> {kind === "xu" ? "Mỗi lượt gieo ứng với một chu kì bán rã." : "Khả năng phân rã mỗi lượt nhỏ hơn thì chu kì bán rã dài hơn."} Số hạt thật dao động quanh giá trị ấy.</p>}</div>
    </div>
  </div>;
}
