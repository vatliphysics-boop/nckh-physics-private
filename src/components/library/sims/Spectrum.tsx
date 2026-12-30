"use client";

import { useState } from "react";
import { clamp, M, mix, mo, NEN, rng } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { backdrop, Stage, type Draw } from "@/components/lesson/sims/Stage";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { averageMass, poisson, slitShare, SPECIMENS } from "@/lib/library/sims";

const STEP = .25, FULL = 3000, COLORS = ["#ffd86b", "#ff8a7a", "#8ce8c0"], vn = (x: number, digits = 1) => x.toFixed(digits).replace(".", ",");
/** Chỉnh từ trường để từng loại ion lọt vào khe, đếm rồi tính khối lượng nguyên tử trung bình. */
export function Spectrum() {
  const [which, setWhich] = useState(0), sample = SPECIMENS[which], last = Math.round((sample.to - sample.from) / STEP), [at, setAt] = useState(0), [data, setData] = useState<Record<number, number>>({}), [text, setText] = useState(""), [sent, setSent] = useState<number | null>(null);
  const m = sample.from + at * STEP, done = Object.keys(data).length > last, peaks = sample.isotopes.map(i => ({ ...i, n: data[Math.round((i.a - sample.from) / STEP)] })), sum = peaks.reduce((s, x) => s + (x.n ?? 0), 0), mean = averageMass(sample), right = sent !== null && Math.abs(sent - mean) <= .15;
  const move = (step: number) => { setAt(step); setData(d => { const next = { ...d }; for (let s = Math.min(at, step); s <= Math.max(at, step); s++) next[s] ??= poisson(FULL * slitShare(sample, sample.from + s * STEP) + 6, rng(which * 97 + s * 13 + 5)); return next; }); };
  const change = (i: number) => { setWhich(i); setAt(0); setData({}); setText(""); setSent(null); };
  const draw: Draw = (p, frame) => {
    const { t, w, h } = frame, span = Math.min(w * .56, 430), x0 = Math.max(54, w / 2 - span * .62), base = h * .5, slit = x0 + span;
    backdrop(p, NEN.dem, frame, 9);
    const left = x0 - 42, wide = span * 1.24 + 62; p.rect(left, 18, wide, base - 18, mo("#93a6e8", .14), { r: 20 }); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const x = left + 28 + i * (wide - 56) / 8, y = 46 + j * (base - 80) / 3.3; p.net(g => g.arc(x, y, 8, 0, 7), mo("#93a6e8", .4), 3); p.circle(x, y, 2.6, mo("#93a6e8", .65)); }
    sample.isotopes.forEach((iso, i) => { const d = span * iso.a / m, into = Math.abs(iso.a - m) < .3, c = COLORS[i], many = Math.ceil(iso.share * 7); if (d > span * 1.28) return; p.net(g => g.arc(x0 + d / 2, base, d / 2, Math.PI, 0), mo(c, into ? .95 : .4), into ? 7 : 4); for (let k = 0; k < many; k++) { const a = Math.PI + ((t * .42 + k / many) % 1) * Math.PI; p.cau(x0 + d / 2 + Math.cos(a) * d / 2, base + Math.sin(a) * d / 2, 7, c); } });
    p.hop(x0 - 32, base, 64, 34, 10, "#75849a", { r: 8 }); p.text("nguồn ion", x0 + 4, base + 62, { size: 19, color: "#ffffff", weight: 600 });
    p.hop(x0 + 44, base + 2, Math.max(10, slit - x0 - 58), 16, 8, "#3a4a7c", { r: 5 }); p.hop(slit + 14, base + 2, span * .24, 16, 8, "#3a4a7c", { r: 5 }); p.hop(slit - 30, base + 24, 60, 26, 10, "#ffc533", { r: 8 }); const n = data[at]; p.text(n === undefined ? "máy đếm" : `${n} ion`, slit + 48, base + 48, { size: 21, weight: 700, color: "#ffffff", align: "left" });
    const gx = 44, gw = w - 88, gy = h - 40, gh = h - 40 - (base + 116); p.rect(gx - 22, base + 80, gw + 44, h - base - 94, mo("#ffffff", .95), { r: 16 }); p.net(g => { g.moveTo(gx, gy); g.lineTo(gx + gw, gy); }, "#8a97a8", 2); p.text("số ion đếm được", gx, base + 104, { size: 18, align: "left", weight: 600, color: "#41506b" }); p.text("khối lượng (amu)", gx + gw, base + 104, { size: 18, align: "right", weight: 600, color: "#41506b" });
    const X = (s: number) => mix(gx + 12, gx + gw - 12, s / last); for (let s = 0; s <= last; s++) { if (s % 4 === 0) p.text(sample.from + s * STEP, X(s), gy + 22, { size: 18, weight: 600, color: "#51607a" }); if (data[s] !== undefined) { const v = clamp(data[s] / FULL) * gh; p.rect(X(s) - gw / last * .34, gy - v, gw / last * .68, Math.max(2, v), s === at ? "#ffb92e" : M.e, { r: 3 }); } }
  };
  return <div className={`${styles.sim} ${styles.split}`} data-scene="toi">
    <Stage draw={draw} label={`Máy khối phổ, từ trường đang chỉnh cho ion ${vn(m, 2)} amu, đếm được ${data[at] ?? 0} ion`} />
    <div className={styles.panel}>
      <div className={styles.presets} role="group" aria-label="Mẫu cần đo" style={{ gridTemplateColumns: "1fr 1fr" }}>{SPECIMENS.map((s, i) => <button key={s.id} type="button" aria-pressed={i === which} onClick={() => change(i)}>{s.name}</button>)}</div>
      <label className={styles.slider}>Chỉnh từ trường để khe hứng ion nặng <b>{vn(m, 2)} amu</b><input type="range" min={0} max={last} step={1} value={at} onChange={event => move(+event.target.value)} /></label>
      <p>{done ? "Đã quét xong. Mỗi cột cao là một đồng vị, cột càng cao thì đồng vị ấy càng nhiều." : "Kéo thanh trượt từ đầu tới cuối để quét hết các khối lượng."}</p>
      {done && <table className={styles.log}><caption>Đọc trên biểu đồ</caption><thead><tr><th scope="col">Đồng vị</th><th scope="col">Số ion</th><th scope="col">Tỉ lệ</th></tr></thead><tbody>{peaks.map(x => <tr key={x.a}><td>{sample.name}-{x.a}</td><td>{x.n}</td><td>{vn((x.n ?? 0) / sum * 100)}%</td></tr>)}</tbody></table>}
      {done && <form onSubmit={event => { event.preventDefault(); const value = Number(text.trim().replace(",", ".")); if (text.trim() && Number.isFinite(value)) setSent(value); }}><label className={styles.slider}>Khối lượng nguyên tử trung bình (amu), một chữ số thập phân<input type="text" inputMode="decimal" value={text} onChange={event => { setText(event.target.value); setSent(null); }} style={{ minHeight: 48, padding: "0 12px", border: "2px solid var(--text-primary)", borderRadius: 10, font: "inherit", fontWeight: 600 }} /></label><div className={lesson.actions}><button type="submit" className={lesson.primary} disabled={!text.trim()}>Kiểm tra</button></div></form>}
      <div role="status">{sent !== null && <p className={lesson.feedback} data-state={right ? "right" : "wrong"}><strong>{right ? "Đúng." : "Chưa đúng."}</strong> {right ? `Khoảng ${vn(mean)} amu, gần đúng số ghi trong bảng tuần hoàn. Không có nguyên tử nào nặng đúng bằng số ấy.` : "Nhân số khối của từng đồng vị với tỉ lệ của nó rồi cộng lại."}</p>}</div>
      <p className={lesson.hint}>Số liệu mô hình, sinh theo tỉ lệ đồng vị trong tự nhiên, mỗi lần đếm lệch một chút. Coi khối lượng nguyên tử bằng số khối.</p>
    </div>
  </div>;
}
