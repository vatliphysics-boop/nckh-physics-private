"use client";

import { useState } from "react";
import { clamp, M, mix, mo, NEN, out, rng, type But } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { laVang } from "../../../../scripts/phim-hoat-hinh/dung-cu.mjs";
import { backdrop, seconds, Stage, useCalm, type Draw } from "@/components/lesson/sims/Stage";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { Rich } from "@/components/lesson/Rich";

const cloud = (p: But, x: number, y: number, r: number, n: number, seed: number) => { const q = rng(seed); p.quang(x, y, r * 1.15, "#7ab6ff", .5); for (let i = 0; i < n; i++) { const a = q() * 6.283, d = r * Math.sqrt(q()); p.circle(x + Math.cos(a) * d, y + Math.sin(a) * d, Math.max(1.6, r * .012), mo("#cfe4ff", .75)); } };
/** Mỗi tầng nhỏ hơn tầng trước. Bề ngang khung nhìn ghi ở size. */
const LEVELS: { size: string; title: string; text: string; draw: (p: But, w: number, h: number, t: number) => void }[] = [
  { size: "khoảng 5 cm", title: "Lá vàng", text: "Lá vàng dát mỏng, bề dày khoảng 4·10⁻⁷ m. Mắt ta thấy nó đặc và nhẵn.", draw: (p, w, h) => laVang(p, w / 2, h * .5, 1.5) },
  { size: "khoảng 10⁻⁹ m", title: "Các nguyên tử vàng", text: "Phóng to vài chục triệu lần: nguyên tử xếp thành hàng, mỗi nguyên tử rộng cỡ 3·10⁻¹⁰ m. Bề dày lá vàng có hơn một nghìn lớp như vậy.", draw: (p, w, h) => { const d = h / 3.1; for (let i = -1; i < w / d + 1; i++) for (let j = 0; j < 4; j++) { const x = (i + (j % 2) / 2) * d + (w % d) / 2, y = (j + .1) * d * .92; p.quang(x, y, d * .62, "#ffd24a", .55); p.circle(x, y, d * .46, mo("#ffdf80", .22), { line: mo("#ffe9a8", .7), width: 2.5 }); p.circle(x, y, 2.5, "#ff8f7d"); } } },
  { size: "khoảng 3·10⁻¹⁰ m", title: "Một nguyên tử vàng", text: "Đám mây 79 electron. Hạt nhân nằm ở giữa, nhưng ở cỡ này nó chỉ là một chấm không nhìn thấy được.", draw: (p, w, h) => { cloud(p, w / 2, h / 2, h * .44, 79, 4); p.circle(w / 2, h / 2, 2, "#ff8f7d"); } },
  { size: "khoảng 10⁻¹² m", title: "Bên trong nguyên tử", text: "Phóng thêm vài trăm lần. Gần như trống rỗng: phần lớn hạt α bay qua đây mà không gặp gì.", draw: (p, w, h) => { p.quang(w / 2, h / 2, 60, "#ff8a5c", .35); p.nhan(w / 2, h / 2, 60, 24, 7); p.mui(w / 2 + 150, h / 2 - 110, w / 2 + 24, h / 2 - 16, 1, { w: 6, color: "#ffffff" }); p.nhan_("hạt nhân ở đây", w / 2 + 190, h / 2 - 134, 1, { size: 25 }); } },
  { size: "khoảng 3·10⁻¹⁴ m", title: "Hạt nhân vàng", text: "Bán kính khoảng 7·10⁻¹⁵ m, nhỏ hơn nguyên tử cỡ hai mươi nghìn lần. Chứa 79 proton và 118 neutron, tức gần hết khối lượng.", draw: (p, w, h) => { p.quang(w / 2, h / 2, h * .46, "#ff8a5c", .45); p.nhan(w / 2, h / 2, 197, 79, h * .34); } },
  { size: "khoảng 3·10⁻¹⁵ m", title: "Một nucleon", text: "Proton và neutron có bán kính cỡ 10⁻¹⁵ m, mỗi hạt gồm ba quark. Tới nay chưa thấy quark có cấu tạo bên trong.", draw: (p, w, h, t) => { const r = h * .34; p.quang(w / 2, h / 2, r * 1.4, M.p, .4); p.circle(w / 2, h / 2, r, mo(M.p, .32), { line: mo("#ffd0c8", .9), width: 5 }); ["#ff8f7d", "#ffd24a", "#7ab6ff"].forEach((c, i) => { const a = i * 2.094 + t * .5; p.cau(w / 2 + Math.cos(a) * r * .46, h / 2 + Math.sin(a) * r * .46, r * .24, c); }); } },
];
export function Zoom() {
  const [level, setLevel] = useState(0), [from, setFrom] = useState(0), [at, setAt] = useState(-9), calm = useCalm(), now_ = LEVELS[level];
  const go = (next: number) => { setFrom(level); setLevel(next); setAt(calm ? -9 : seconds()); };
  const draw: Draw = (p, frame) => {
    const { t, now, w, h } = frame, k = out(clamp((now - at) / .8)), deeper = level >= from;
    backdrop(p, NEN.dem, frame, 1);
    const show = (i: number, zoom: number, alpha: number) => p.at(w / 2, h / 2, q => q.at(-w / 2, -h / 2, z => LEVELS[i].draw(z, w, h, t)), { scale: zoom, alpha });
    if (k < 1) show(from, deeper ? mix(1, 9, k) : mix(1, .12, k), 1 - k);
    show(level, deeper ? mix(.12, 1, k) : mix(9, 1, k), k);
    p.nhan_(`bề ngang khung nhìn: ${now_.size.replace("khoảng ", "")}`.replace(/10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/, x => x), Math.min(w / 2, 250), h - 30, 1, { size: 23 });
  };
  return <div className={`${styles.sim} ${styles.split}`} data-scene="toi">
    <Stage draw={draw} label={`${now_.title}, bề ngang khung nhìn ${now_.size}`} />
    <div className={styles.panel}>
      <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={level === LEVELS.length - 1} onClick={() => go(level + 1)}>Phóng to nữa</button><button type="button" className={lesson.quiet} disabled={!level} onClick={() => go(level - 1)}>Lùi ra</button></div>
      <div role="status"><p style={{ margin: "0 0 6px", fontSize: "1.375rem", fontWeight: 700 }}>{now_.title}</p><p><Rich text={now_.text} /></p></div>
      <ol className={styles.tray} style={{ margin: 0, padding: 0, listStyle: "none", gridTemplateColumns: "1fr" }}>{LEVELS.map((l, i) => <li key={l.title}><button type="button" aria-pressed={level === i} onClick={() => go(i)} style={{ width: "100%", gridTemplateColumns: "1fr auto", justifyItems: "start", minHeight: 44, padding: "6px 14px" }}><b>{l.title}</b><span style={{ fontSize: ".9688rem" }}><Rich text={l.size} /></span></button></li>)}</ol>
      <p className={lesson.hint}>Hình tượng trưng. Electron không phải những chấm đứng yên, còn màu sắc là quy ước.</p>
    </div>
  </div>;
}
