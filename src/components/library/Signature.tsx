"use client";

import { useState } from "react";
import { changCua, THI_NGHIEM, veThiNghiem } from "../../../scripts/phim-hoat-hinh/thi-nghiem.mjs";
import { seconds, Stage, useCalm, type Draw } from "@/components/lesson/sims/Stage";
import { Rich } from "@/components/lesson/Rich";
import styles from "./scientist.module.css";

/** Hình động thí nghiệm đặc trưng của một nhà khoa học: chạy lặp, dừng được, bấm số để xem lại từng chặng. */
export function Signature({ who }: { who: string }) {
  const scene = THI_NGHIEM[who], calm = useCalm(), [step, setStep] = useState(0), [run, setRun] = useState<{ from: number; held: number | null }>({ from: 0, held: null });
  /* Máy đặt giảm chuyển động thì chỉ hiện hình tĩnh của từng chặng. */
  const still = (i: number) => { const end = scene.chang[i + 1]?.[0] ?? scene.giay; return end - (i + 1 < scene.chang.length ? .15 : (scene.giay - scene.tinh)); };
  const at = (now: number) => run.held ?? (((now - run.from) % scene.giay) + scene.giay) % scene.giay;
  const draw: Draw = (p, { t, now, w, h }) => {
    const u = calm ? still(step) : at(now), k = Math.min(w / 1280, h / 720), i = changCua(who, u);
    p.at(w / 2, h / 2, q => q.at(-640, -360, z => veThiNghiem(z, who, u, t, { nhat: !calm && run.held === null })), { scale: k });
    if (!calm && i !== step) setStep(i);
  };
  const go = (i: number) => { setStep(i); if (!calm) setRun({ from: seconds() - scene.chang[i][0] - .02, held: null }); };
  return <figure className={styles.lab}>
    <figcaption><b>{scene.loai}</b> {scene.ten}</figcaption>
    <Stage draw={draw} label={`${scene.loai}: ${scene.ten}. ${scene.chang.map(c => c[1]).join(" ")}`} />
    <div className={styles.steps}>
      <div role="group" aria-label="Xem lại từng chặng">{scene.chang.map((c, i) => <button key={c[0]} type="button" aria-pressed={i === step} aria-label={`Chặng ${i + 1}: ${c[1]}`} onClick={() => go(i)}>{i + 1}</button>)}</div>
      <div>{!calm && <button type="button" onClick={() => setRun(run.held === null ? { ...run, held: at(seconds()) } : { from: seconds() - run.held, held: null })}>{run.held === null ? "Dừng hình" : "Chạy tiếp"}</button>}<a href={`/kho/anh-dong/${who}.gif`} download={`${who}.gif`} title="Tệp GIF, chèn được vào PowerPoint và Word">Tải ảnh động</a></div>
    </div>
    <p><Rich text={scene.chang[step][1]} /></p>
  </figure>;
}
