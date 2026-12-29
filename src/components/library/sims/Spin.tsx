"use client";

import { useRef, useState } from "react";
import { clamp, M, NEN, out } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { backdrop, seconds, Stage, useCalm, type Draw } from "@/components/lesson/sims/Stage";
import { Nuclide } from "@/components/lesson/sims/Nuclide";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { NUCLEI, radiusFm } from "@/lib/library/sims";

const TURN = Math.PI / 180;
/** Xoay hạt nhân mà đếm, rồi tách hai loại hạt ra từng hàng để tự kiểm tra. Hạt nhân nặng đếm không xuể thì phải dựa vào kí hiệu. */
export function Spin() {
  const [index, setIndex] = useState(1), [draft, setDraft] = useState({ z: "", n: "" }), [tried, setTried] = useState(false), [apart, setApart] = useState<number | null>(null), [solved, setSolved] = useState<string[]>([]);
  const [view, setView] = useState({ yaw: 24, tilt: 20, auto: true }), shown = useRef(24), grip = useRef<{ x: number; y: number; at: number } | null>(null), calm = useCalm();
  const item = NUCLEI[index], n = item.a - item.z, heavy = item.a > 20, right = Number(draft.z) === item.z && Number(draft.n) === n && draft.n !== "";
  const open = (i: number) => { setIndex(i); setDraft({ z: "", n: "" }); setTried(false); setApart(null); };
  const set = (key: "z" | "n", value: string) => { setDraft({ ...draft, [key]: value.replace(/\D/g, "").slice(0, 3) }); setTried(false); };
  const split = () => setApart(calm ? -9 : seconds());
  const check = () => { setTried(true); if (right) { if (apart === null) split(); if (!solved.includes(item.id)) setSolved([...solved, item.id]); } };
  const drag = (x: number, y: number) => {
    const last = grip.current, at = seconds(); grip.current = { x, y, at }; if (!last || at - last.at > .4) return;
    setView({ auto: false, yaw: (view.auto ? shown.current : view.yaw) + (x - last.x) * .45, tilt: clamp(view.tilt + (y - last.y) * .4, -80, 80) });
  };
  const draw: Draw = (p, frame) => {
    const { t, now, w, h } = frame, k = apart === null ? 0 : clamp((now - apart) / .7), x = w / 2, y = h * .47, r = heavy ? 200 : item.a > 4 ? 168 : 140, yaw = view.auto && !calm ? view.yaw + t * 26 : view.yaw;
    shown.current = yaw; backdrop(p, NEN.vang, frame, 3);
    if (k < 1) {
      p.bong(x, y + r * 1.2, r * (1 - k), .22); p.nhan(x, y, item.a, item.z, r, { quay: yaw * TURN, nghieng: view.tilt * TURN, dau: true, tach: .0001 + k * .5, hien: () => 1 - k });
      const unit = r / radiusFm(item.a), fm = heavy ? 5 : 2, L = unit * fm, X = w - 34 - L, Y = h - 34; p.net(g => { g.moveTo(X, Y - 9); g.lineTo(X, Y + 9); g.moveTo(X, Y); g.lineTo(X + L, Y); g.moveTo(X + L, Y - 9); g.lineTo(X + L, Y + 9); }, "#4a2c0a", 4); p.text(`${fm}·10^(-15) m`, X + L / 2, Y - 14, { size: 21, color: "#4a2c0a", weight: 700 });
    }
    if (apart !== null) {
      /* Xếp hàng mười: hạt nhân nhẹ hai hàng trên dưới, hạt nhân nặng hai khối trái phải. */
      const d = heavy ? Math.min((w - 110) / 20, (h - 150) / Math.ceil(n / 10)) : Math.min(66, (w - 70) / 10);
      ([[item.z, M.p, "proton"], [n, M.n, "neutron"]] as const).forEach(([count, color, name], s) => {
        const cols = Math.min(10, count), x0 = heavy ? (s ? w / 2 + 26 : w / 2 - 26 - 10 * d) : w / 2 - cols * d / 2, y0 = heavy ? 104 : h * (s ? .7 : .33);
        p.nhan_(`${count} ${name}`, heavy ? x0 + 5 * d : w / 2, heavy ? 52 : y0 - d - 16, clamp((now - apart - .3) / .5), { size: 28 });
        for (let i = 0; i < count; i++) { const e = out(clamp((now - apart - .35 - i * (heavy ? .006 : .06)) / .3)), cx = x0 + (i % 10 + .5) * d, cy = y0 + Math.floor(i / 10) * d; if (e > 0) { p.cau(cx, cy, d * .46 * e, color); if (!s) p.dau(cx, cy, d * .4 * e, "+"); } }
      });
    }
  };
  const field = (key: "z" | "n", name: string) => <div className={styles.stepper} data-kind={key === "n" ? "no" : "p"}>
    <label htmlFor={`dem-${key}`}>{name}</label><button type="button" aria-label={`Bớt một ${name}`} disabled={!Number(draft[key])} onClick={() => set(key, String(Number(draft[key]) - 1))}>–</button>
    <input id={`dem-${key}`} inputMode="numeric" autoComplete="off" value={draft[key]} onChange={event => set(key, event.target.value)} />
    <button type="button" aria-label={`Thêm một ${name}`} onClick={() => set(key, String(Number(draft[key]) + 1))}>+</button></div>;
  return <div className={styles.sim}>
    <div className={styles.tabs} role="group" aria-label="Chọn hạt nhân">{NUCLEI.map((x, i) => <button key={x.id} type="button" aria-pressed={i === index} data-done={solved.includes(x.id)} onClick={() => open(i)}>{x.name}</button>)}</div>
    <div className={styles.split} data-scene="vang">
      <Stage draw={draw} onDrag={drag} label={apart === null ? `Hạt nhân ${item.name} xoay được, proton màu đỏ có dấu cộng, neutron màu xám` : `${item.name} tách ra: ${item.z} proton, ${n} neutron`} />
      <div className={styles.panel}>
        {heavy ? <p>Đếm không xuể thì dựa vào kí hiệu: <Nuclide a={item.a} z={item.z} symbol={item.kh} /></p> : <p>Quả đỏ có dấu + là proton, quả xám là neutron. Kéo hình để xoay.</p>}
        <label className={styles.slider}>Xoay <b>{view.auto ? "tự quay" : `${Math.round((view.yaw % 360 + 360) % 360)}°`}</b><input type="range" min={0} max={359} value={view.auto ? 0 : Math.round((view.yaw % 360 + 360) % 360)} disabled={apart !== null} onChange={event => setView({ ...view, auto: false, yaw: +event.target.value })} /></label>
        {field("z", "Số proton")}{field("n", "Số neutron")}
        <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={!draft.z || !draft.n} onClick={check}>Kiểm tra</button><button type="button" className={lesson.quiet} onClick={() => apart === null ? split() : setApart(null)}>{apart === null ? "Tách ra đếm" : "Gộp lại"}</button></div>
        <div role="status">{tried && <p className={lesson.feedback} data-state={right ? "right" : "wrong"}>{right ? <><strong>Đúng.</strong> {item.z} + {n} = {item.a} nucleon, nên kí hiệu là <Nuclide a={item.a} z={item.z} symbol={item.kh} />.</> : heavy ? <><strong>Chưa đúng.</strong> Số dưới là số proton. Số trên trừ số dưới ra số neutron.</> : <><strong>Chưa đúng.</strong> Bấm “Tách ra đếm” rồi thử lại.</>}</p>}</div>
        <p className={lesson.hint}>Màu là quy ước. Vạch đo tính theo R = 1,2·10⁻¹⁵·A<sup>1/3</sup> (m).</p>
      </div>
    </div>
  </div>;
}
