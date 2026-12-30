"use client";

import { useState } from "react";
import Image from "next/image";
import { NUCLEAR_HISTORY } from "@/lib/nuclear-history";
import { qid, type BlockOf, type Lesson } from "@/lib/lesson/types";
import { TextAnswer } from "./Question";
import type { WorkApi } from "./work";
import styles from "./lesson.module.css";
import { tuGoc } from "@/lib/goc-web";

export function InfographicBlock({ block, work, lesson }: { block: BlockOf<"infographic">; work: WorkApi; lesson: Lesson }) {
  const id = qid(block.id, "ghichu");
  return <div>
    {block.view === "rays" && <Rays />}
    {block.view === "history" && <History />}
    {block.view === "sheet" && <Sheet code={lesson.code} />}
    <TextAnswer label={block.ask} rows={3} value={work.last[id] ?? ""} onType={v => work.type(id, v)} onSettle={() => work.settle(id)} />
  </div>;
}

const RAYS = [
  { id: "alpha", sign: "α", name: "Tia alpha", stop: 236, y: 92, color: "#ff7a6b", what: "Hạt nhân helium-4: 2 proton, 2 neutron", charge: "+2e, lệch về bản âm", through: "Kém nhất. Một tờ giấy hoặc lớp da ngoài đã chặn được.", use: "Đầu báo khói; một số thuốc diệt tế bào ung thư ở cự li rất gần.", care: "Nguy hiểm nhất khi lọt vào trong cơ thể qua đường thở hoặc ăn uống." },
  { id: "beta", sign: "β", name: "Tia beta", stop: 356, y: 172, color: "#6aa6ff", what: "Electron (β⁻) hoặc positron (β⁺)", charge: "–e hoặc +e, lệch về hai phía ngược nhau", through: "Vừa. Qua được giấy, bị tấm nhôm cỡ milimét chặn.", use: "Đo độ dày giấy, chữa bệnh tuyến giáp bằng iodine-131.", care: "Có thể làm tổn thương da và mắt khi ở gần." },
  { id: "gamma", sign: "γ", name: "Tia gamma", stop: 560, y: 252, color: "#ffd23f", what: "Photon năng lượng cao", charge: "Không mang điện, đi thẳng", through: "Mạnh nhất. Chì hoặc bê tông dày làm yếu dần, không chặn hết.", use: "Chụp ảnh trong cơ thể, xạ trị, chiếu xạ bảo quản thực phẩm.", care: "Cần che chắn dày và giữ khoảng cách." },
] as const;
function Rays() {
  const [active, setActive] = useState(0);
  const ray = RAYS[active];
  return <figure className={styles.info}>
    <svg viewBox="0 0 640 330" role="img" aria-label="Tia alpha dừng ở giấy, tia beta dừng ở nhôm, tia gamma yếu đi sau tấm chì">
      <rect x="236" y="34" width="8" height="256" rx="2" fill="#ffffff" /><text x="240" y="312" textAnchor="middle">giấy</text>
      <rect x="352" y="34" width="22" height="256" rx="3" fill="#aab8d6" /><text x="363" y="312" textAnchor="middle">nhôm</text>
      <rect x="452" y="34" width="60" height="256" rx="4" fill="#5d6a80" /><text x="482" y="312" textAnchor="middle">chì</text>
      <path d="M22 60h84v224H22z" fill="#2b3a6b" stroke="#5a6db0" /><text x="64" y="312" textAnchor="middle">nguồn</text>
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
  const [open, setOpen] = useState(0), item = NUCLEAR_HISTORY[open];
  return <div>
    <ol className={styles.timeline} aria-label="Bốn mốc tìm ra hạt nhân">
      {NUCLEAR_HISTORY.map((mark, i) => <li key={mark.year}><button type="button" aria-pressed={i === open} onClick={() => setOpen(i)}>
        <Image src={tuGoc(`/minh-hoa/nv-${mark.year}.webp`)} alt="" width={360} height={360} unoptimized /><b>{mark.year}</b><span>{mark.title.split(":")[0]}</span></button></li>)}
    </ol>
    <div className={styles.milestone} aria-live="polite">
      <h3>{item.title}</h3>
      <p><strong>Bằng chứng.</strong> {item.evidence}</p><p><strong>Rút ra.</strong> {item.conclusion}</p><p className={styles.think}>{item.question}</p>
      <p className={styles.hint}><a href={item.url} target="_blank" rel="noreferrer">{item.source}</a></p>
    </div>
  </div>;
}

/** Hình lớn, chạm vào từng phần để phóng to và đọc giải thích. x, y tính theo phần trăm hình. */
type Spot = { name: string; x: number; y: number; zoom: number; see: string; why: string };
const SHEETS: Record<string, { file: string; alt: string; spots: Spot[]; care: string }> = {
  B22: { file: "info-phan-ung-hat-nhan", alt: "Bên trái: uranium-235 nhận neutron rồi vỡ thành yttrium-95, iodine-138 và ba neutron. Bên phải: hydrogen-2 và hydrogen-3 nhập thành helium-4 và một neutron. Bên dưới: đồ thị năng lượng liên kết riêng, cả hai phản ứng đều đi về phía đỉnh.", spots: [
    { name: "Phân hạch", x: 18, y: 24, zoom: 1.75, see: "Uranium-235 nhận một neutron, thành uranium-236 ở trạng thái kích thích, rồi vỡ thành hai mảnh và ba neutron.", why: "Số khối: 1 + 235 = 95 + 138 + 3. Điện tích: 92 = 39 + 53." },
    { name: "Tổng hợp hạt nhân", x: 84, y: 24, zoom: 1.75, see: "Hydrogen-2 và hydrogen-3 nhập lại thành helium-4 và một neutron.", why: "Số khối: 2 + 3 = 4 + 1. Điện tích: 1 + 1 = 2. Hai hạt nhân cùng điện dương nên phải rất nóng mới tới sát nhau được." },
    { name: "Vì sao toả năng lượng", x: 30, y: 100, zoom: 1.45, see: "Hạt nhân nặng vỡ ra, hạt nhân nhẹ nhập lại, cả hai đều đi về phía đỉnh đồ thị.", why: "Sản phẩm có năng lượng liên kết riêng lớn hơn, phần chênh lệch được toả ra." }],
    care: "Uranium có nhiều cách vỡ khác nhau. Yttrium-95 và iodine-138 chỉ là một ví dụ." },
  B24: { file: "info-nha-may-dien-hat-nhan", alt: "Sơ đồ nhà máy điện hạt nhân kiểu lò nước áp lực: lò phản ứng, bộ sinh hơi, tua-bin, máy phát, bình ngưng; bên dưới là chuỗi hạt nhân, nhiệt, cơ, điện.", spots: [
    { name: "Lò phản ứng", x: 4, y: 40, zoom: 1.9, see: "Phân hạch làm nước trong lò nóng lên. Nước này chạy vòng kín, không đi tới tua-bin.", why: "Thanh điều khiển hấp thụ bớt neutron để giữ công suất ổn định." },
    { name: "Bộ sinh hơi", x: 34, y: 40, zoom: 1.9, see: "Nước nóng đi trong ống, làm nước bên ngoài ống sôi thành hơi.", why: "Hai dòng nước truyền nhiệt qua thành ống, không trộn vào nhau." },
    { name: "Tua-bin, máy phát", x: 72, y: 32, zoom: 1.9, see: "Hơi đẩy tua-bin quay, tua-bin kéo máy phát.", why: "Nhiệt thành cơ, cơ thành điện. Nhà máy nhiệt điện than cũng có khâu này." },
    { name: "Làm mát", x: 74, y: 74, zoom: 1.9, see: "Hơi qua khỏi tua-bin được làm lạnh, ngưng thành nước rồi bơm về.", why: "Cột trắng ở tháp làm mát là hơi nước ngưng tụ, không phải khói." }],
    care: "Hình vẽ lò nước áp lực. Các kiểu lò khác có sơ đồ khác." },
};
function Sheet({ code }: { code: string }) {
  const sheet = SHEETS[code], [active, setActive] = useState<number | null>(null), spot = active === null ? null : sheet.spots[active];
  return <figure className={styles.info} data-light="true">
    <div className={styles.sheet}><Image src={tuGoc(`/minh-hoa/${sheet.file}.webp`)} alt={sheet.alt} width={1600} height={1000} unoptimized style={spot ? { transformOrigin: `${spot.x}% ${spot.y}%`, transform: `scale(${spot.zoom})` } : undefined} /></div>
    <div className={styles.segments} role="group" aria-label="Chọn phần cần xem kĩ">
      <button type="button" aria-pressed={active === null} onClick={() => setActive(null)}><b>Cả hình</b></button>
      {sheet.spots.map((s, i) => <button key={s.name} type="button" aria-pressed={i === active} onClick={() => setActive(i)}><b>{s.name}</b></button>)}
    </div>
    <dl className={styles.facts} aria-live="polite">{spot ? <><div><dt>Nhìn thấy</dt><dd>{spot.see}</dd></div><div><dt>Giải thích</dt><dd>{spot.why}</dd></div></> : <div><dt>Lưu ý</dt><dd>{sheet.care}</dd></div>}</dl>
    <figcaption>Hình minh hoạ, không theo tỉ lệ. <a href={`/minh-hoa/${sheet.file}.png`} download>Tải ảnh lớn để in</a></figcaption>
  </figure>;
}
