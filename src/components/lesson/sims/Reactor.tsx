"use client";

import { useEffect, useRef, useState } from "react";
import { clamp, mix, NEN } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { dongHoCongSuat, LOI, loiLo, neutronTrongLoi, nhaMay } from "../../../../scripts/phim-hoat-hinh/dung-cu.mjs";
import { chain, GENERATIONS, trendOf, type Trend } from "@/lib/lesson/sims";
import { backdrop, reveal, seconds, Stage, STAGE_H, useCalm, useLater, type Draw } from "./Stage";
import lesson from "../lesson.module.css";
import styles from "./sims.module.css";

const RUN = 5, ZOOM = STAGE_H / 720;
/** Đầu dưới của thanh điều khiển trên khung 720, khi rút hết và khi cắm hết. */
const TIP = [LOI.y + 60, LOI.y + LOI.h - 72];
const TREND: { id: Trend; name: string }[] = [{ id: "tang", name: "Tăng dần" }, { id: "giu", name: "Giữ nguyên" }, { id: "giam", name: "Giảm dần" }];
const PRESET = [{ depth: 20, name: "Rút cao" }, { depth: 50, name: "Cắm vừa" }, { depth: 80, name: "Cắm sâu" }];
const nameOf = (id: Trend) => TREND.find(x => x.id === id)!.name.toLowerCase();
type Log = { depth: number; guess: Trend; end: number };

export function Reactor() {
  const [depth, setDepth] = useState(50), [guess, setGuess] = useState<Trend | null>(null), [log, setLog] = useState<Log[]>([]);
  const [run, setRun] = useState<{ depth: number; guess: Trend; at: number; list: number[] } | null>(null), [shown, setShown] = useState<number[] | null>(null);
  const later = useLater(), calm = useCalm(), last = log[log.length - 1], views = useRef<HTMLDivElement>(null), verdict = useRef<HTMLDivElement>(null);
  /* Đang chạy thì nhìn lò, chạy xong thì nhìn kết quả. */
  useEffect(() => { if (run) reveal(views.current, calm); }, [run, calm]);
  useEffect(() => { if (shown) reveal(verdict.current, calm); }, [shown, calm]);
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
  const core: Draw = (p, frame) => {
    const { t, now, w } = frame, n = level(now), hot = clamp(n / 320), left = (w / ZOOM - 1180) / 2;
    backdrop(p, NEN.tim, frame, 8);
    p.at(left * ZOOM, 0, q => {
      loiLo(q, t, { sau: depth / 100, nong: .12 + hot * .88 }); neutronTrongLoi(q, t, Math.round(clamp(n / 11, 1, 60)));
      for (let i = 0; i < Math.round(clamp(n / 40, 1, 12)); i++) { const f = (t * 1.1 + i * .37) % 1; q.loe(LOI.nl[i % 5] + 23, LOI.y + 170 + ((i * 97) % 250), f, "#ff7a3c", 40); }
      dongHoCongSuat(q, 1056, 344, n / 420, n > 320 ? 1 : 0, 40); q.net(g => { const y = 344 + 152 - 304 * 100 / 420; g.moveTo(994, y); g.lineTo(1118, y); }, "#ffffff", 5, { dash: [4, 12] });
    }, { scale: ZOOM });
  };
  const site: Draw = (p, frame) => { const { t, now, w } = frame, n = level(now), k = clamp(n / 180), s = w / 1280; backdrop(p, NEN.troi, frame, 9); p.at(0, 0, q => { q.rect(0, 606, 1280, 114, "#7fd08a"); nhaMay(q, t, { den: n < 22 ? 0 : k, chay: n < 22 ? 0 : 1, hoi: n < 22 ? 0 : 1 }); }, { scale: s }); };
  const bars = run?.list ?? shown;
  return <div className={styles.sim}>
    <div ref={views} className={`${styles.twin} ${styles.reveal}`}>
      <figure><Stage draw={core} label={`Lõi lò, thanh điều khiển cắm sâu ${depth} phần trăm`} onDrag={run ? undefined : (_, y) => setRods(Math.round(clamp((y / ZOOM - TIP[0]) / (TIP[1] - TIP[0])) * 20) * 5)} /><figcaption>Lõi lò. Hạt xám là neutron, thanh cam là nhiên liệu, thanh đen là thanh điều khiển.</figcaption></figure>
      <figure><Stage draw={site} tall label="Nhà máy: lò, bộ sinh hơi, tua-bin, máy phát và bóng đèn" /><figcaption>Cả nhà máy. Bóng đèn sáng theo công suất của lò.</figcaption></figure>
    </div>
    <div className={styles.panel}>
      <label className={styles.slider}>Thanh điều khiển cắm sâu <b>{depth}%</b><input type="range" min={0} max={100} step={5} value={depth} disabled={!!run} onChange={event => setRods(+event.target.value)} /></label>
      <div className={styles.presets}>{PRESET.map(x => <button key={x.depth} type="button" aria-pressed={depth === x.depth} disabled={!!run} onClick={() => setRods(x.depth)}>{x.name}, {x.depth}%</button>)}</div>
      <fieldset className={styles.guess}><legend>Số phân hạch qua các thế hệ neutron sẽ thế nào?</legend>{TREND.map(x => <button key={x.id} type="button" aria-pressed={(run?.guess ?? guess) === x.id} disabled={!!run} onClick={() => setGuess(x.id)}><b>{x.name}</b></button>)}</fieldset>
      <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={!guess || !!run} onClick={start}>{run ? "Đang chạy…" : "Chạy tám thế hệ"}</button></div>
      {bars && <ol className={styles.bars} aria-label="Số phân hạch của từng thế hệ">{bars.map((n, i) => <li key={i} style={{ animationDelay: run && !calm ? `${i * RUN / GENERATIONS}s` : "0s" }}><b>{Math.round(n)}</b><i style={{ height: Math.round(n / Math.max(320, ...bars) * 122) }} /><small>{i}</small></li>)}</ol>}
      <div ref={verdict} role="status" className={styles.reveal}>{last && shown && <p className={lesson.feedback} data-state={trendOf(last.depth) === last.guess ? "right" : "wrong"}><strong>Số phân hạch {nameOf(trendOf(last.depth))}.</strong> {trendOf(last.depth) === last.guess ? "Đúng như em đoán." : `Em đoán ${nameOf(last.guess)}.`} Thế hệ đầu 100, thế hệ thứ tám khoảng {Math.round(last.end)}.</p>}</div>
      {log.length > 0 && <table className={styles.log}><caption>Các mức em đã thử</caption><thead><tr><th scope="col">Cắm sâu</th><th scope="col">Số phân hạch</th><th scope="col">Em đoán</th></tr></thead>
        <tbody>{log.map((x, i) => <tr key={i}><td>{x.depth}%</td><td>{nameOf(trendOf(x.depth))}, thế hệ thứ tám {Math.round(x.end)}</td><td>{nameOf(x.guess)} {trendOf(x.depth) === x.guess ? "✓" : "✗"}</td></tr>)}</tbody></table>}
      <p className={lesson.hint}>Mô hình đơn giản. Mức 50% được chọn làm mốc giữ nguyên, không phải thông số của lò thật.</p>
    </div>
  </div>;
}
