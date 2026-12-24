"use client";
/* eslint-disable @next/next/no-img-element -- Hình vector của bài, không cần tối ưu ảnh. */

import { useState } from "react";
import { NUCLEAR_HISTORY } from "@/lib/nuclear-history";
import { qid, type BlockOf, type Lesson } from "@/lib/lesson/types";
import { getVisualLesson } from "@/lib/visual-learning";
import { TextAnswer } from "./Question";
import type { WorkApi } from "./work";
import styles from "./lesson.module.css";

export function InfographicBlock({ block, work, lesson }: { block: BlockOf<"infographic">; work: WorkApi; lesson: Lesson }) {
  const id = qid(block.id, "ghichu");
  return <div>
    {block.view === "rays" && <Rays />}
    {block.view === "history" && <History />}
    {block.view === "sheet" && <Sheet code={lesson.code} />}
    <TextAnswer label={block.product} rows={2} value={work.last[id] ?? ""} onType={v => work.type(id, v)} onSettle={() => work.settle(id)} />
  </div>;
}

const RAYS = [
  { id: "alpha", sign: "α", name: "Tia alpha", stop: 236, y: 92, color: "#ff8468", what: "Hạt nhân helium-4: 2 proton, 2 neutron", charge: "+2e, lệch về bản âm", through: "Kém nhất. Một tờ giấy hoặc lớp da ngoài đã chặn được.", use: "Đầu báo khói; một số thuốc diệt tế bào ung thư ở cự li rất gần.", care: "Nguy hiểm nhất khi lọt vào trong cơ thể qua đường thở hoặc ăn uống." },
  { id: "beta", sign: "β", name: "Tia beta", stop: 356, y: 172, color: "#82b8ff", what: "Electron (β⁻) hoặc positron (β⁺)", charge: "–e hoặc +e, lệch về hai phía ngược nhau", through: "Vừa. Qua được giấy, bị tấm nhôm vài milimét chặn.", use: "Đo độ dày giấy, chữa bệnh tuyến giáp bằng iodine-131.", care: "Có thể làm tổn thương da và mắt khi ở gần." },
  { id: "gamma", sign: "γ", name: "Tia gamma", stop: 560, y: 252, color: "#f6c652", what: "Photon năng lượng cao", charge: "Không mang điện, đi thẳng", through: "Mạnh nhất. Chì hoặc bê tông dày làm yếu dần, không chặn hết.", use: "Chụp ảnh trong cơ thể, xạ trị, chiếu xạ bảo quản thực phẩm.", care: "Cần che chắn dày và giữ khoảng cách." },
] as const;
function Rays() {
  const [active, setActive] = useState(0);
  const ray = RAYS[active];
  return <figure className={styles.info}>
    <svg viewBox="0 0 640 330" role="img" aria-label="Tia alpha dừng ở giấy, tia beta dừng ở nhôm, tia gamma yếu đi sau tấm chì">
      <rect x="236" y="34" width="8" height="256" rx="2" fill="#dfe5e2" /><text x="240" y="312" textAnchor="middle">giấy</text>
      <rect x="352" y="34" width="22" height="256" rx="3" fill="#9fb0b1" /><text x="363" y="312" textAnchor="middle">nhôm</text>
      <rect x="452" y="34" width="60" height="256" rx="4" fill="#4c5d63" /><text x="482" y="312" textAnchor="middle">chì</text>
      <path d="M22 60h84v224H22z" fill="#1f2e33" stroke="#4c5d63" /><text x="64" y="312" textAnchor="middle">nguồn</text>
      {RAYS.map((r, i) => <g key={r.id} opacity={i === active ? 1 : 0.42} className={styles.ray} data-on={i === active}>
        {r.id === "gamma"
          ? <><path d={wave(110, 452, r.y)} stroke={r.color} /><path d={wave(452, 512, r.y)} stroke={r.color} opacity=".55" /><path d={wave(512, 618, r.y)} stroke={r.color} opacity=".4" strokeDasharray="7 9" /></>
          : <><path d={`M110 ${r.y}H${r.id === "beta" ? 358 : r.stop}`} stroke={r.color} /><circle cx={r.id === "beta" ? 360 : r.stop} cy={r.y} r="9" fill={r.color} /></>}
        <text x="64" y={r.y + 9} textAnchor="middle" fontSize="30" fontWeight="700" fill={r.color}>{r.sign}</text>
      </g>)}
    </svg>
    <div className={styles.segments} role="group" aria-label="Chọn loại tia">{RAYS.map((r, i) => <button key={r.id} type="button" data-ray={r.id} aria-pressed={i === active} onClick={() => setActive(i)}><b>{r.name}</b></button>)}</div>
    <dl className={styles.facts} aria-live="polite">
      <div><dt>Là gì</dt><dd>{ray.what}</dd></div><div><dt>Điện tích</dt><dd>{ray.charge}</dd></div>
      <div><dt>Đâm xuyên</dt><dd>{ray.through}</dd></div><div><dt>Dùng để</dt><dd>{ray.use}</dd></div><div><dt>Cẩn thận</dt><dd>{ray.care}</dd></div>
    </dl>
    <ul className={styles.safety}>
      <li><b>Thời gian</b>Ở gần nguồn càng ngắn càng tốt. Đứng nửa thời gian thì liều nhận còn một nửa.</li>
      <li><b>Khoảng cách</b>Đứng xa gấp đôi một nguồn nhỏ thì cường độ còn khoảng một phần tư.</li>
      <li><b>Che chắn</b>Chọn đúng vật liệu cho đúng loại tia. Giấy không cản được tia gamma.</li>
    </ul>
    <figcaption>Hình minh hoạ, không theo tỉ lệ. Mức đâm xuyên còn tuỳ năng lượng của tia.</figcaption>
  </figure>;
}
function wave(from: number, to: number, y: number) {
  let path = `M${from} ${y}`;
  for (let x = from, up = -1; x < to; x += 12, up = -up) path += `Q${Math.min(x + 6, to)} ${y + up * 10} ${Math.min(x + 12, to)} ${y}`;
  return path;
}

function History() {
  const [open, setOpen] = useState(0);
  return <ol className={styles.history}>
    {NUCLEAR_HISTORY.map((item, i) => <li key={item.year} data-open={i === open}>
      <button type="button" aria-expanded={i === open} onClick={() => setOpen(i)}><b>{item.year}</b><span>{item.title}</span></button>
      {i === open && <div><p><strong>Bằng chứng.</strong> {item.evidence}</p><p><strong>Rút ra.</strong> {item.conclusion}</p><p className={styles.think}>{item.question}</p>
        <p className={styles.hint}><a href={item.url} target="_blank" rel="noreferrer">{item.source}</a></p></div>}
    </li>)}
  </ol>;
}

function Sheet({ code }: { code: string }) {
  const lesson = getVisualLesson(code);
  const [active, setActive] = useState(0);
  const spot = lesson.spots[active];
  return <figure className={styles.info} data-light="true">
    <div className={styles.sheet}><img src={`/illustrations/${code}-diagram.svg`} alt={`Infographic ${lesson.title}`} loading="lazy" /></div>
    <div className={styles.segments} role="group" aria-label="Ba điểm cần đọc">{lesson.spots.map((s, i) => <button key={s.title} type="button" aria-pressed={i === active} onClick={() => setActive(i)}><b>{s.title}</b></button>)}</div>
    <dl className={styles.facts} aria-live="polite"><div><dt>Nhìn thấy</dt><dd>{spot.observe}</dd></div><div><dt>Giải thích</dt><dd>{spot.explain}</dd></div><div><dt>Dễ hiểu lầm</dt><dd>{lesson.misconception}</dd></div></dl>
    <figcaption><a href={`/illustrations/${code}-diagram.png`} download>Tải ảnh lớn để in</a></figcaption>
  </figure>;
}
