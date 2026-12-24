"use client";

import { useState } from "react";
import { C, clamp, mix } from "../../../../scripts/phim-hoat-hinh/hinh.mjs";
import { NUOC, plant } from "../../../../scripts/phim-hoat-hinh/nha-may.mjs";
import { chain, GENERATIONS, trendOf, type Trend } from "@/lib/lesson/sims";
import { seconds, Stage, useCalm, useLater, type Draw } from "./Stage";
import lesson from "../lesson.module.css";
import styles from "./sims.module.css";

const RUN = 5;
const TREND: { id: Trend; name: string }[] = [{ id: "tang", name: "Tăng dần" }, { id: "giu", name: "Giữ nguyên" }, { id: "giam", name: "Giảm dần" }];
const PRESET = [{ depth: 20, name: "Rút cao" }, { depth: 50, name: "Cắm vừa" }, { depth: 80, name: "Cắm sâu" }];
const nameOf = (id: Trend) => TREND.find(x => x.id === id)!.name.toLowerCase();
type Log = { depth: number; guess: Trend; end: number };

export function Reactor() {
  const [depth, setDepth] = useState(50), [guess, setGuess] = useState<Trend | null>(null), [log, setLog] = useState<Log[]>([]);
  const [run, setRun] = useState<{ depth: number; guess: Trend; at: number; list: number[] } | null>(null), [shown, setShown] = useState<number[] | null>(null);
  const later = useLater(), calm = useCalm(), last = log[log.length - 1];
  const start = () => {
    if (!guess) return;
    const list = chain(depth);
    setShown(null); setRun({ depth, guess, list, at: seconds() - (calm ? RUN : 0) });
    later(() => { setLog(items => [...items, { depth, guess, end: list[GENERATIONS] }].slice(-6)); setShown(list); setRun(null); setGuess(null); }, calm ? 40 : RUN * 1000);
  };
  const level = (now: number) => {
    if (!run) return shown ? shown[GENERATIONS] : 100;
    const k = clamp((now - run.at) / RUN) * GENERATIONS, i = Math.min(GENERATIONS - 1, Math.floor(k));
    return mix(run.list[i], run.list[i + 1], k - i);
  };
  const setRods = (value: number) => { setDepth(value); setShown(null); };
  const core: Draw = (p, { t, now, w, h }) => {
    const n = level(now), hot = clamp(n / 320), x0 = 46, x1 = w - 128, top = 118, bottom = h - 56, box = x1 - x0, gap = box / 5, high = bottom - top;
    p.rect(0, 0, w, h, hot > .8 ? "#ecd0c6" : "#dfe8ea"); p.rect(0, h - 40, w, 40, "#b9c8c6"); p.path([[0, h - 40], [w, h - 40]], null, { line: C.ink, width: 5 });
    p.rect(x0, top, box, high, NUOC, { r: 34, line: C.ink, width: 8 }); p.at(0, 0, q => q.rect(x0 + 8, top + 8, box - 16, high - 16, "#e58a3a", { r: 28 }), { alpha: hot * .7 });
    for (let i = 0; i < 5; i++) p.rect(x0 + gap * (i + .5) - 20, top + 86, 40, high - 116, "#d9713c", { r: 6, line: C.ink, width: 5 });
    const many = Math.round(clamp(n / 11, 1, 46));
    for (let i = 0; i < many; i++) {
      const vx = (80 + (i % 5) * 26) * (i % 2 ? 1 : -1), vy = (64 + (i % 4) * 24) * (i % 3 ? 1 : -1), bw = box - 64, bh = high - 64, fold = (v: number, size: number) => { const m = ((v % (2 * size)) + 2 * size) % (2 * size); return m > size ? 2 * size - m : m; };
      p.hero("no", x0 + 32 + fold(i * 137.5 + t * vx, bw), top + 32 + fold(i * 83.1 + t * vy, bh), 16, t, { limbs: false, shadow: false, seed: i, still: true });
      if (i % 4 === 0) { const f = (t * 1.1 + i * .37) % 1; if (f < .35) p.circle(x0 + gap * ((i / 4) % 5 + .5), top + 120 + ((i * 53) % (high - 190)), 10 + f * 90, null, { line: `rgba(255,111,80,${1 - f / .35})`, width: 6 }); }
    }
    const rods = 26 + (high - 60) * depth / 100;
    for (let i = 0; i < 4; i++) p.rect(x0 + gap * (i + 1) - 13, 52, 26, top - 52 + rods, "#3b4a51", { r: 5, line: C.ink, width: 5 });
    p.rect(x0 + gap - 34, 34, gap * 3 + 68, 30, "#7d8a8b", { r: 9, line: C.ink, width: 5 });
    p.text("công suất", w - 66, 92, { size: 25, weight: 700 }); p.rect(w - 94, 112, 56, h - 176, C.white, { r: 14, line: C.ink, width: 6 });
    const full = h - 192, tall = full * clamp(n / 420, .02, 1); p.rect(w - 86, 120 + full - tall, 40, tall, n > 320 ? C.alphaDark : C.green, { r: 8 });
    p.path([[w - 104, 120 + full * (1 - 100 / 420)], [w - 28, 120 + full * (1 - 100 / 420)]], null, { line: C.ink, width: 4, dash: [6, 8] });
  };
  const site: Draw = (p, { t, now, w }) => { const n = level(now), k = clamp(n / 180), s = w / 1280; p.at(0, 0, q => plant(q, t, { heat: clamp(.15 + k), steam: k, spin: k, power: n < 22 ? 0 : k, rods: .12 + depth / 100 * .8 }), { scale: s }); };
  const bars = run?.list ?? shown;
  return <div className={styles.sim}>
    <div className={styles.twin}>
      <figure><Stage draw={core} label={`Lõi lò, thanh điều khiển cắm sâu ${depth} phần trăm`} onDrag={run ? undefined : (_, y, { h }) => setRods(Math.round(clamp((y - 144) / (h - 260)) * 20) * 5)} /><figcaption>Lõi lò. Hạt xám là neutron, thanh cam là nhiên liệu.</figcaption></figure>
      <figure><Stage draw={site} tall label="Nhà máy: lò, bộ sinh hơi, tua-bin, máy phát và bóng đèn" /><figcaption>Cả nhà máy. Bóng đèn sáng theo công suất của lò.</figcaption></figure>
    </div>
    <div className={styles.panel}>
      <label className={styles.slider}>Thanh điều khiển cắm sâu <b>{depth}%</b><input type="range" min={0} max={100} step={5} value={depth} disabled={!!run} onChange={event => setRods(+event.target.value)} /></label>
      <div className={styles.presets}>{PRESET.map(x => <button key={x.depth} type="button" aria-pressed={depth === x.depth} disabled={!!run} onClick={() => setRods(x.depth)}>{x.name}, {x.depth}%</button>)}</div>
      <fieldset className={styles.guess}><legend>Số phân hạch qua các thế hệ neutron sẽ thế nào?</legend>{TREND.map(x => <button key={x.id} type="button" aria-pressed={(run?.guess ?? guess) === x.id} disabled={!!run} onClick={() => setGuess(x.id)}><b>{x.name}</b></button>)}</fieldset>
      <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={!guess || !!run} onClick={start}>{run ? "Đang chạy…" : "Chạy tám thế hệ"}</button></div>
      {bars && <ol className={styles.bars} aria-label="Số phân hạch của từng thế hệ">{bars.map((n, i) => <li key={i} style={{ animationDelay: run && !calm ? `${i * RUN / GENERATIONS}s` : "0s" }}><b>{Math.round(n)}</b><i style={{ height: Math.round(n / Math.max(320, ...bars) * 122) }} /><small>{i}</small></li>)}</ol>}
      <div role="status">{last && shown && <p className={lesson.feedback} data-state={trendOf(last.depth) === last.guess ? "right" : "wrong"}><strong>Số phân hạch {nameOf(trendOf(last.depth))}.</strong> {trendOf(last.depth) === last.guess ? "Đúng như em đoán." : `Em đoán ${nameOf(last.guess)}.`} Thế hệ đầu 100, thế hệ thứ tám khoảng {Math.round(last.end)}.</p>}</div>
      {log.length > 0 && <table className={styles.log}><caption>Các mức em đã thử</caption><thead><tr><th scope="col">Cắm sâu</th><th scope="col">Số phân hạch</th><th scope="col">Em đoán</th></tr></thead>
        <tbody>{log.map((x, i) => <tr key={i}><td>{x.depth}%</td><td>{nameOf(trendOf(x.depth))}, thế hệ thứ tám {Math.round(x.end)}</td><td>{nameOf(x.guess)} {trendOf(x.depth) === x.guess ? "✓" : "✗"}</td></tr>)}</tbody></table>}
      <p className={lesson.hint}>Mô hình đơn giản. Mức 50% được chọn làm mốc giữ nguyên, không phải thông số của lò thật.</p>
    </div>
  </div>;
}
