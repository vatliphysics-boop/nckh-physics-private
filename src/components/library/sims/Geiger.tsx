"use client";

import { useState } from "react";
import { clamp, M, mix, mo, NEN, rng } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { mayDem } from "../../../../scripts/phim-hoat-hinh/dung-cu.mjs";
import { nguonPX } from "../../../../scripts/phim-hoat-hinh/ve-minh-hoa.mjs";
import { backdrop, seconds, Stage, useCalm, useLater, type Draw } from "@/components/lesson/sims/Stage";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { gmMean, poisson } from "@/lib/library/sims";
import { vn } from "@/lib/library/items";

const BQ = 2000, TIME = 10, SHOW = 2.4, GUESS = ["Bằng nhau", "Gần nhau, hơi lệch", "Khác hẳn nhau"];
type Run = { n: number; source: boolean; cm: number };
/** Đếm cùng một nguồn nhiều lần: số xung lần nào cũng lệch một chút. Cất nguồn đi máy vẫn kêu vì có phông tự nhiên. */
export function Geiger() {
  const [cm, setCm] = useState(5), [source, setSource] = useState(true), [guess, setGuess] = useState<string | null>(null), [runs, setRuns] = useState<Run[]>([]), [live, setLive] = useState<{ at: number; n: number; seed: number } | null>(null), calm = useCalm(), later = useLater();
  const same = runs.filter(r => r.source === source && r.cm === cm), mean = same.length ? same.reduce((a, r) => a + r.n, 0) / same.length : 0, quiet = runs.filter(r => !r.source), loud = runs.filter(r => r.source), first = loud.filter(r => r.cm === loud[0]?.cm);
  const count = () => {
    const seed = Math.floor(Math.random() * 1e9), n = poisson(gmMean(source ? BQ : 0, cm, TIME), rng(seed)); setLive({ at: seconds(), n, seed });
    later(() => { setRuns(list => [...list, { n, source, cm }].slice(-8)); setLive(null); }, calm ? 60 : SHOW * 1000);
  };
  const draw: Draw = (p, frame) => {
    const { t, now, w, h } = frame, ground = h * .82, sx = Math.max(86, w * .12), s = w < 800 ? .6 : .74, tube = mix(sx + 84, w - 516 * s - 34, (cm - 2) / 18), X0 = tube + 366 * s, Y0 = ground - 62 - 56 * s, u = live ? clamp((now - live.at) / SHOW) : 0, soFar = live ? Math.round(live.n * u) : 0, r = rng(live?.seed ?? 3);
    backdrop(p, NEN.cat, frame, 5); p.rect(0, ground, w, h - ground, "#f0a65f"); p.bong(sx, ground + 6, 90, .2);
    if (source) nguonPX(p, sx, ground - 14, .8); else p.nhan_("đã cất nguồn", sx, ground - 60, 1, { size: 22 });
    if (source) for (let i = 0; i < 26; i++) { const a = r() * 6.283, d = (t * 210 + i * 47) % 330, X = sx + 20 + Math.cos(a) * d, Y = ground - 62 + Math.sin(a) * d; if (Y < ground - 6 && (X < tube || Math.abs(Y - ground + 62) > 34)) p.circle(X, Y, 5, mo(M.e, 1 - d / 340)); }
    const beat = live ? Math.sin(now * (10 + live.n * .35)) > .2 ? 1 : 0 : 0; mayDem(p, X0, Y0, s, clamp(Math.log10(1 + gmMean(source ? BQ : 0, cm, 1)) / 2.2) + Math.sin(t * 19) * .01, beat);
    p.nhan_(live ? `${soFar} xung` : same.length ? `${same[same.length - 1].n} xung` : "sẵn sàng", X0, Y0 - 140 * s, 1, { size: 32 });
    if (source) { p.net(g => { g.moveTo(sx, ground + 26); g.lineTo(tube, ground + 26); }, "#ffffff", 4, { dash: [10, 8] }); p.nhan_(`${cm} cm`, (sx + tube) / 2, ground + 40, 1, { size: 24 }); }
  };
  const verdict = first.length >= 3 && guess;
  return <div className={`${styles.sim} ${styles.split}`} data-scene="cat" style={{ "--scene": "#ffcb8f" } as React.CSSProperties}>
    <Stage draw={draw} label={source ? `Nguồn phóng xạ cách ống đếm ${cm} centimét` : "Ống đếm khi đã cất nguồn"} />
    <div className={styles.panel}>
      <fieldset className={styles.guess}><legend>Đếm nhiều lần, không đổi gì, số xung các lần sẽ</legend>{GUESS.map(x => <button key={x} type="button" aria-pressed={guess === x} disabled={runs.length > 0} onClick={() => setGuess(x)}><b>{x}</b></button>)}</fieldset>
      <label className={styles.slider}>Nguồn cách ống đếm <b>{cm} cm</b><input type="range" min={2} max={20} step={1} value={cm} disabled={!source || !!live} onChange={event => setCm(+event.target.value)} /></label>
      <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={!guess || !!live} onClick={count}>{live ? "Đang đếm…" : `Đếm ${TIME} giây`}</button><button type="button" className={lesson.quiet} disabled={!guess || !!live} onClick={() => setSource(!source)}>{source ? "Cất nguồn đi" : "Đặt nguồn vào"}</button></div>
      {runs.length > 0 && <table className={styles.log}><caption>Số xung trong {TIME} giây</caption><thead><tr><th scope="col">Lần</th><th scope="col">Nguồn</th><th scope="col">Số xung</th></tr></thead><tbody>{runs.slice(-5).map((r, i) => <tr key={i}><td>{Math.max(0, runs.length - 5) + i + 1}</td><td>{r.source ? `cách ${r.cm} cm` : "đã cất"}</td><td>{r.n}</td></tr>)}</tbody></table>}
      <div role="status">
        {verdict && <p className={lesson.feedback} data-state={guess === GUESS[1] ? "right" : "wrong"}><strong>{guess === GUESS[1] ? "Đúng như em đoán." : "Khác điều em đoán."}</strong> Từng hạt nhân phân rã ngẫu nhiên nên số xung mỗi lần một khác, nhưng luôn quanh một giá trị trung bình{same.length > 1 ? `, ở đây khoảng ${vn(mean, 0)}` : ""}.</p>}
        {quiet.length > 0 && <p className={lesson.feedback}><strong>Không có nguồn, máy vẫn đếm {quiet[quiet.length - 1].n} xung.</strong> Đó là phông tự nhiên. Muốn biết phần của riêng nguồn thì lấy số đếm trừ phông.</p>}
        {!verdict && guess && !quiet.length && <p className={lesson.hint}>{loud.length ? "Đếm ít nhất ba lần cùng một khoảng cách rồi so." : "Bấm đếm."}</p>}
      </div>
      <p className={lesson.hint}>Số liệu mô hình: nguồn 2 000 Bq, cửa sổ ống đếm rộng 2 cm. Máy chỉ bắt được phần nhỏ tia bay trúng cửa sổ.</p>
    </div>
  </div>;
}
