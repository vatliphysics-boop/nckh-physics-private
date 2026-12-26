"use client";

import { useState } from "react";
import { M, NEN, type But } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { dongHoTron } from "../../../../scripts/phim-hoat-hinh/dung-cu.mjs";
import { ongTiem } from "../../../../scripts/phim-hoat-hinh/ve-minh-hoa.mjs";
import { backdrop, Stage, type Draw } from "@/components/lesson/sims/Stage";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { Rich } from "@/components/lesson/Rich";
import { TUBES, tubeLeft } from "@/lib/library/sims";
import { vn } from "@/lib/library/items";

/** Mỗi yêu cầu của bệnh viện có đúng một ống hợp nhất. */
const JOBS = [
  { ask: "Xe chở thuốc PET từ thành phố khác về mất 2 giờ. Chọn ống phát positron mà tới nơi vẫn còn hơn 40%.", answer: "F", why: "Fluorine-18 còn khoảng 47% sau 2 giờ. Carbon-11 còn chưa tới 2%, oxygen-15 thì hết sạch. Technetium-99m còn nhiều nhưng phát tia γ, không phát positron." },
  { ask: "Bác sĩ muốn chụp dòng máu lên não nhiều lần trong một buổi sáng, lần sau không lẫn với lần trước.", answer: "O", why: "Oxygen-15 chỉ 2 phút đã còn một nửa, chờ khoảng 15 phút là chụp lại được." },
  { ask: "Pha thuốc lúc 7 giờ sáng cho bệnh nhân chụp xương lúc 1 giờ chiều.", answer: "Tc", why: "Technetium-99m có chu kì 6 giờ, tới 1 giờ chiều vẫn còn đúng một nửa." },
];
const clock = (m: number) => m < 60 ? `${m} phút` : `${Math.floor(m / 60)} giờ${m % 60 ? ` ${m % 60} phút` : ""}`;
export function Syringe() {
  const [minutes, setMinutes] = useState(0), [job, setJob] = useState(0), [pick, setPick] = useState<string | null>(null), [done, setDone] = useState<number[]>([]), now_ = JOBS[job], ok = pick === now_.answer;
  const draw: Draw = (p: But, frame) => {
    const { t, w, h } = frame; backdrop(p, NEN.troi, frame, 8); p.ban(-40, h - 108, w + 80, 60, NEN.troi);
    TUBES.forEach((tube, i) => { const left = tubeLeft(tube.half, minutes), x = w * (i + .5) / 4.9, s = Math.min(1.15, w / 640); ongTiem(p, x, h * .5, s, left > .004 ? Math.max(.02, left) : 0, tube.color); p.text(tube.full, x, h * .5 + 200 * s, { size: 24, weight: 600, color: M.ink }); p.text(left >= .005 ? `${vn(left * 100, left < .1 ? 1 : 0)}%` : "hết", x, h * .5 + 234 * s, { size: 30, weight: 700, color: M.ink }); });
    dongHoTron(p, w * .91, h * .24, Math.min(64, w * .085), minutes / 720); void t;
  };
  return <div className={`${styles.sim} ${styles.split}`} data-scene="troi">
    <Stage draw={draw} label={`Bốn ống thuốc sau ${clock(minutes)}: ${TUBES.map(x => `${x.name} còn ${Math.round(tubeLeft(x.half, minutes) * 100)} phần trăm`).join(", ")}`} />
    <div className={styles.panel}>
      <label className={styles.slider}>Đã qua <b>{clock(minutes)}</b><input type="range" min={0} max={720} step={5} value={minutes} onChange={event => setMinutes(+event.target.value)} /></label>
      <div className={styles.presets}>{JOBS.map((_, i) => <button key={i} type="button" aria-pressed={job === i} onClick={() => { setJob(i); setPick(null); }}>Yêu cầu {i + 1}{done.includes(i) && " ✓"}</button>)}</div>
      <fieldset className={styles.guess} style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}><legend>{now_.ask}</legend>{TUBES.map(x => <button key={x.id} type="button" aria-pressed={pick === x.id} onClick={() => { setPick(x.id); if (x.id === now_.answer && !done.includes(job)) setDone([...done, job]); }} style={{ justifyContent: "center" }}><b><Rich text={x.name} /></b></button>)}</fieldset>
      <div role="status">{pick && <p className={lesson.feedback} data-state={ok ? "right" : "wrong"}><strong>{ok ? "Hợp." : "Chưa hợp."}</strong> {ok ? <Rich text={now_.why} /> : "Kéo thanh thời gian tới lúc cần dùng rồi xem ống ấy còn bao nhiêu."}</p>}</div>
      <p className={lesson.hint}>Chu kì bán rã: oxygen-15 khoảng 2 phút, carbon-11 khoảng 20 phút, fluorine-18 khoảng 110 phút, technetium-99m khoảng 6 giờ.</p>
    </div>
  </div>;
}
