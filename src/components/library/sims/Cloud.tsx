"use client";

import { useState } from "react";
import { clamp, M, mo, NEN, rng, type Point } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { backdrop, Stage, type Draw } from "@/components/lesson/sims/Stage";
import { Nuclide } from "@/components/lesson/sims/Nuclide";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";

const AREAS = ["A", "B", "C", "D", "E"], LAST = ["proton", "oxygen-17"];
/** Buồng sương của Blackett: hàng chục vết hạt α, chỉ một vết rẽ nhánh. Tìm ra nó, rồi gọi tên hai nhánh. */
export function Cloud() {
  const [photo, setPhoto] = useState(0), [pick, setPick] = useState<number | null>(null), [thin, setThin] = useState<string | null>(null), [found, setFound] = useState(0);
  /* Ảnh đầu tiên cố định, các ảnh sau đổi chỗ vết rẽ. */
  const area = [3, 1, 4, 2, 0][photo % 5], hit = pick === area, named = thin === "proton";
  const again = () => { setPhoto(photo + 1); setPick(null); setThin(null); };
  const draw: Draw = (p, frame) => {
    const { t, w, h } = frame, cx = w / 2, cy = h / 2, R = Math.min(h * .47, w * .47), r = rng(31 + photo * 17), g = p.g, sx = cx - R * .2, sy = cy + R * 1.05;
    backdrop(p, NEN.dem, frame, 8); p.circle(cx, cy + 6, R + 16, "rgba(0,0,0,.35)"); p.circle(cx, cy, R + 12, "#8fa3c8"); p.circle(cx, cy, R, "#0d1430");
    g.save(); g.beginPath(); g.arc(cx, cy, R - 2, 0, 7); g.clip();
    for (let i = 0; i < 90; i++) p.circle(cx + (r() - .5) * 2 * R, cy + (r() - .5) * 2 * R, 1 + r() * 2.2, mo("#dfe9ff", .1 + .12 * r()));
    const names: [string, number, number][] = [];
    const track = (pts: Point[], width: number, a: number) => { const k = clamp(.75 + .25 * Math.sin(t * 1.4 + pts[0][0])); for (const [ww, aa] of [[width * 2.6, .1], [width * 1.5, .22], [width, .8]]) p.net(c => pts.forEach((q, j) => j ? c.lineTo(...q) : c.moveTo(...q)), mo("#f2f6ff", a * aa * k), ww); };
    /* Mỗi vùng năm vết, vùng nào cũng dài ngắn như nhau; vùng chọn trúng có thêm một vết gãy khúc rồi tách đôi. */
    const ray = (deg: number, L: number): Point => [sx + Math.sin(deg * Math.PI / 180) * L, sy - Math.cos(deg * Math.PI / 180) * L];
    for (let k = 0; k < 5; k++) for (let j = 0; j < 5; j++) { const deg = -44 + k * 20 + j * 4 + (r() - .5) * 2.4 + 9, L = R * (1.35 + r() * .32); if (k === area && j === 2) continue; track([ray(deg, R * .1), ray(deg + (r() - .5), L)], 4.4, .82); }
    { const deg = -44 + area * 20 + 17, V = ray(deg, R * 1.02), a = deg * Math.PI / 180, go = (turn: number, L: number): Point => [V[0] + Math.sin(a + turn) * L, V[1] - Math.cos(a + turn) * L]; track([ray(deg, R * .1), V], 4.4, .9); track([V, go(-.95, R * .86)], 2.1, .8); track([V, go(.22, R * .26)], 7, 1); if (hit) { p.circle(V[0], V[1], 26, null, { line: "#ffc533", width: 5 }); if (thin) { const q = go(-.95, R * .55); names.push(["proton", q[0] - 20, q[1] - 34], ["oxygen-17", V[0] + 40, V[1] + 54]); } } }
    g.restore();
    AREAS.forEach((x, k) => { const q = ray(-44 + k * 20 + 17, R * 1.86), on = pick === k; p.circle(clamp(q[0], cx - R + 26, cx + R - 26), clamp(q[1], cy - R + 26, cy + R), 21, on ? (hit ? M.la : M.do) : "#ffffff"); p.text(x, clamp(q[0], cx - R + 26, cx + R - 26), clamp(q[1], cy - R + 26, cy + R) + 9, { size: 25, weight: 700, color: on ? "#ffffff" : M.ink }); });
    for (const [text, x, y] of names) p.nhan_(text, clamp(x, cx - R + 84, cx + R - 84), y, 1, { size: 22 });
  };
  return <div className={`${styles.sim} ${styles.split}`} data-scene="toi">
    <Stage draw={draw} label={hit ? `Vùng ${AREAS[area]} có vết rẽ thành hai nhánh` : "Ảnh buồng sương với nhiều vết hạt α, chia thành năm vùng A tới E"} />
    <div className={styles.panel}>
      <p>Hạt α bay trong khí nitrogen để lại vết sương trắng. Hầu hết vết đều thẳng. Vùng nào có vết <strong>rẽ làm hai</strong>?</p>
      <div className={styles.presets} style={{ gridTemplateColumns: "repeat(5, minmax(0, 1fr))" }}>{AREAS.map((x, k) => <button key={x} type="button" aria-pressed={pick === k} disabled={hit} onClick={() => { setPick(k); if (k === area) setFound(found + 1); }}>{x}</button>)}</div>
      <div role="status">{pick !== null && !hit && <p className={lesson.feedback} data-state="wrong"><strong>Chưa phải.</strong> Tìm chỗ một vết đang thẳng bỗng tách ra một nhánh dài mảnh và một nhánh ngắn đậm.</p>}</div>
      {hit && <fieldset className={styles.guess} style={{ gridTemplateColumns: "1fr 1fr" }}><legend>Nhánh dài và mảnh là vết của hạt nào?</legend>{LAST.map(x => <button key={x} type="button" aria-pressed={thin === x} onClick={() => setThin(x)}><b>{x}</b></button>)}</fieldset>}
      <div role="status">{hit && thin && <p className={lesson.feedback} data-state={named ? "right" : "wrong"}><strong>{named ? "Đúng, đó là proton." : "Ngược lại rồi."}</strong> Proton nhẹ, điện tích nhỏ nên ion hoá ít: vết mảnh và dài. Hạt nhân oxygen-17 nặng, điện tích lớn nên vết đậm và ngắn.</p>}</div>
      {hit && thin && <p className={styles.equation} style={{ padding: 0 }}><Nuclide a={4} z={2} symbol="He" /><b>+</b><Nuclide a={14} z={7} symbol="N" /><b>→</b><Nuclide a={17} z={8} symbol="O" /><b>+</b><Nuclide a={1} z={1} symbol="H" /></p>}
      {hit && thin && <div className={lesson.actions}><button type="button" className={lesson.quiet} onClick={again}>Ảnh khác</button><span className={lesson.hint}>Đã tìm thấy {found} vết rẽ.</span></div>}
      <p className={lesson.hint}>Hình vẽ lại. Năm 1925 Blackett chụp khoảng 23 000 ảnh, trong hơn 400 000 vết hạt α chỉ gặp 8 vết rẽ như thế.</p>
    </div>
  </div>;
}
