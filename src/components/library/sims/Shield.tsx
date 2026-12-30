"use client";

import { useState } from "react";
import { clamp, M, mix, mo, NEN } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { hinhNguoi, mayDem } from "../../../../scripts/phim-hoat-hinh/dung-cu.mjs";
import { nguonPX } from "../../../../scripts/phim-hoat-hinh/ve-minh-hoa.mjs";
import { backdrop, Stage, type Draw } from "@/components/lesson/sims/Stage";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { doseOf, doseRate, SHIELDS } from "@/lib/library/sims";
import { vn } from "@/lib/library/items";

const LIMIT = 1, amount = (x: number) => x >= 100 ? vn(x, 0) : x >= 1 ? vn(x, 1) : x >= .01 ? vn(x, 2) : "dưới 0,01";
const far = (m: number) => vn(m, m % 1 ? 1 : 0);
/** Ba cách giữ an toàn: đứng xa, làm nhanh, che chắn. Phải giữ liều dưới mức đặt ra mà vẫn làm xong việc. */
export function Shield() {
  const [metres, setMetres] = useState(1), [minutes, setMinutes] = useState(30), [shield, setShield] = useState(0), { pass, name, color } = SHIELDS[shield], dose = doseOf(metres, pass, minutes), good = dose <= LIMIT;
  const draw: Draw = (p, frame) => {
    const { t, now, w, h } = frame, ground = h * .86, sx = Math.max(90, w * .12), sy = ground - 52, X = mix(sx + 236, w - 78, (metres - .5) / 4.5), plate = sx + 104, s = .74;
    backdrop(p, NEN.bacha, frame, 6); p.rect(0, ground, w, h - ground, "#5fcfae");
    for (let i = 0; i < 7; i++) { const y = sy - 30 + (i - 3) * 9, y2 = sy - 40 + (i - 3) * 46, through = pass > .5 ? 1 : pass > .05 ? i === 3 ? 1 : 0 : 0, end = through || !shield ? w + 60 : plate, k = (end - sx - 60) / (w + 60 - sx - 60); p.wave(sx + 60, y, end, mix(y, y2, k), mo(M.g, .85), { amp: 6, width: 4.5, phase: now * -22, length: 24 }); }
    if (shield) p.hop(plate, ground - 230, shield === 3 ? 50 : shield === 2 ? 30 : 20, 230, 14, color, { r: 6 });
    nguonPX(p, sx, ground - 24, .84); hinhNguoi(p, X, ground - 246 * s + 6, s, "#4a7bd8");
    p.net(g => { g.moveTo(sx, ground + 30); g.lineTo(X, ground + 30); }, "#ffffff", 4, { dash: [10, 8] }); p.nhan_(`${far(metres)} m`, (sx + X) / 2, ground + 40, 1, { size: 26 });
    const needle = clamp(Math.log10(1 + doseRate(metres, pass)) / 2.6); mayDem(p, 176, 88, .6, needle + Math.sin(t * 21) * .012, Math.sin(now * (4 + needle * 40)) > .3 ? 1 : 0);
  };
  return <div className={`${styles.sim} ${styles.split}`} data-scene="nen">
    <Stage draw={draw} label={`Người đứng cách nguồn ${far(metres)} mét, ${name.toLowerCase()}`} onDrag={(x, _, f) => { const sx = Math.max(90, f.w * .12) + 236; setMetres(Math.round((.5 + 4.5 * clamp((x - sx) / (f.w - 78 - sx))) * 2) / 2); }} />
    <div className={styles.panel}>
      <p><strong>Nhiệm vụ:</strong> kiểm kê hộp nguồn caesium-137. Giữ liều nhận được dưới {LIMIT} µSv cho cả buổi. Bạn bên cạnh bảo việc này cần ít nhất 10 phút.</p>
      <label className={styles.slider}>Đứng cách nguồn <b>{far(metres)} m</b><input type="range" min={.5} max={5} step={.5} value={metres} onChange={event => setMetres(+event.target.value)} /></label>
      <label className={styles.slider}>Thời gian <b>{minutes} phút</b><input type="range" min={10} max={60} step={5} value={minutes} onChange={event => setMinutes(+event.target.value)} /></label>
      <div className={styles.presets} style={{ gridTemplateColumns: "1fr 1fr" }}>{SHIELDS.map((x, i) => <button key={x.id} type="button" aria-pressed={shield === i} onClick={() => setShield(i)}>{x.name}</button>)}</div>
      <dl className={styles.figures} style={{ gridTemplateColumns: "1fr 1fr" }}><div><dt>µSv mỗi giờ</dt><dd>{amount(doseRate(metres, pass))}</dd></div><div data-hot={!good}><dt>µSv cả buổi</dt><dd>{amount(dose)}</dd></div></dl>
      <div role="status"><p className={lesson.feedback} data-state={good ? "right" : "wrong"}><strong>{good ? "Đạt." : "Vượt mức."}</strong> {good ? "Thử đạt bằng một cách khác, ví dụ chỉ đứng xa mà không che." : metres < 2 ? "Lùi ra gấp đôi khoảng cách thì liều chỉ còn một phần tư." : shield < 2 ? "Thử tấm chì: tia γ qua nhôm gần như nguyên vẹn." : "Rút ngắn thời gian."}</p></div>
      <p className={lesson.hint}>Nguồn 1 GBq, cách 1 m khoảng 90 µSv mỗi giờ. Phông tự nhiên khoảng 0,3 µSv mỗi giờ không tính ở đây.</p>
    </div>
  </div>;
}
