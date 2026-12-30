"use client";

import { useState } from "react";
import { clamp, M, NEN } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { nhaMay } from "../../../../scripts/phim-hoat-hinh/dung-cu.mjs";
import { Stage, type Draw } from "@/components/lesson/sims/Stage";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";

/** Năm chặng năng lượng. x, y: chỗ gắn số trên hình nhà máy khổ 1280 × 720. */
const STAGES = [
  { name: "Lõi lò", x: 262, y: 300, turn: "Phân hạch biến năng lượng hạt nhân thành nhiệt trong thanh nhiên liệu." },
  { name: "Bình sinh hơi", x: 470, y: 300, turn: "Nước vòng một nóng khoảng 320 °C truyền nhiệt qua thành ống, làm sôi nước vòng hai. Hai vòng nước không trộn vào nhau." },
  { name: "Tua-bin", x: 726, y: 262, turn: "Hơi nước áp suất cao đẩy cánh tua-bin quay: nhiệt thành cơ năng." },
  { name: "Máy phát", x: 900, y: 262, turn: "Tua-bin kéo rôto máy phát quay trong từ trường: cơ năng thành điện năng." },
  { name: "Lưới điện", x: 1090, y: 200, turn: "Điện theo đường dây tới nhà máy, trường học, bệnh viện." },
], SHOWN = [2, 4, 0, 3, 1];
/** Bấm theo đúng đường đi của năng lượng. Đúng tới đâu, nhà máy chạy tới đó. */
export function Plant() {
  const [done, setDone] = useState(0), [miss, setMiss] = useState<string | null>(null), [mix, setMix] = useState<string | null>(null), end = done === STAGES.length;
  const press = (i: number) => { if (i === done) { setDone(done + 1); setMiss(null); } else if (i > done) setMiss(STAGES[i].name); };
  const draw: Draw = (p, { t, w, h }) => {
    const k = Math.min(w / 1280, h / 720); p.rect(0, 0, w, h, NEN.troi.light);
    p.at(w / 2, h / 2, q => q.at(-640, -360, z => { nhaMay(z, t, { vong: clamp(done / 2), hoi: done >= 2 ? 1 : 0, chay: done >= 3 ? 1 : 0, den: end ? 1 : 0 }); STAGES.forEach((s, i) => { if (i < done) { z.circle(s.x, s.y, 34, M.la); z.text(i + 1, s.x, s.y + 14, { size: 40, weight: 700, color: "#ffffff" }); z.nhan_(s.name, s.x, s.y - 66, 1, { size: 30 }); } }); }), { scale: k });
  };
  return <div className={`${styles.sim} ${styles.split}`} data-scene="troi" style={{ "--scene": NEN.troi.light } as React.CSSProperties}>
    <Stage draw={draw} label={end ? "Nhà máy điện hạt nhân đang chạy đủ năm chặng" : `Nhà máy điện hạt nhân, đã nối ${done} trên năm chặng`} />
    <div className={styles.panel}>
      <p><strong>Năng lượng đi qua đâu trước, qua đâu sau?</strong> Bấm lần lượt từ nơi sinh ra nhiệt tới nơi dùng điện.</p>
      <div className={styles.presets} style={{ gridTemplateColumns: "1fr 1fr" }}>{SHOWN.map(i => <button key={i} type="button" aria-pressed={i < done} disabled={i < done} onClick={() => press(i)}>{i < done ? `${i + 1}. ` : ""}{STAGES[i].name}</button>)}</div>
      <div role="status">{miss && <p className={lesson.feedback} data-state="wrong"><strong>{miss} chưa tới lượt.</strong> {done === 0 ? "Bắt đầu từ chỗ hạt nhân uranium vỡ ra và toả nhiệt." : `Sau ${STAGES[done - 1].name.toLowerCase()}, năng lượng được chuyển cho bộ phận nào?`}</p>}{!miss && done > 0 && <p className={lesson.feedback} data-state="right"><strong>{done}. {STAGES[done - 1].name}.</strong> {STAGES[done - 1].turn}</p>}</div>
      {end && <fieldset className={styles.guess} style={{ gridTemplateColumns: "1fr 1fr" }}><legend>Nước chạy qua lõi lò có vào tua-bin không?</legend>{["Có", "Không"].map(x => <button key={x} type="button" aria-pressed={mix === x} onClick={() => setMix(x)}><b>{x}</b></button>)}</fieldset>}
      <div role="status">{mix && <p className={lesson.feedback} data-state={mix === "Không" ? "right" : "wrong"}><strong>{mix === "Không" ? "Đúng." : "Không đâu."}</strong> Nước vòng một có chất phóng xạ nên chạy kín trong nhà lò. Chỉ hơi của vòng hai mới qua tua-bin.</p>}</div>
      <div className={lesson.actions}><button type="button" className={lesson.quiet} disabled={!done} onClick={() => { setDone(0); setMiss(null); setMix(null); }}>Làm lại từ đầu</button></div>
      <p className={lesson.hint}>Loại lò nước áp lực, giống hình 24.1 của sách. Đám trắng trên tháp làm mát là hơi nước ngưng tụ, không phải khói.</p>
    </div>
  </div>;
}
