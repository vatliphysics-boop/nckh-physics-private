"use client";

import { useState } from "react";
import { clamp, M, mix, NEN, rng } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { mayDem } from "../../../../scripts/phim-hoat-hinh/dung-cu.mjs";
import { nguonPX } from "../../../../scripts/phim-hoat-hinh/ve-minh-hoa.mjs";
import { backdrop, Stage, type Draw } from "@/components/lesson/sims/Stage";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { Rich } from "@/components/lesson/Rich";
import { BARRIERS, poisson, type Ray } from "@/lib/library/sims";

const RAYS: Ray[] = ["α", "β⁻", "γ"], ORDERS: Ray[][] = [["β⁻", "γ", "α"], ["γ", "α", "β⁻"], ["α", "γ", "β⁻"], ["γ", "β⁻", "α"], ["β⁻", "α", "γ"]], FULL = 400, PHONG = 24;
const PLATE = [{ w: 0, h: 0, c: "" }, { w: 7, h: 260, c: "#fffdf4" }, { w: 22, h: 270, c: "#c3cddd" }, { w: 60, h: 280, c: "#56637a" }], COLOR: Record<Ray, string> = { "α": M.p, "β⁻": "#6fb0ff", "γ": M.g };
const WHY: Record<Ray, string> = { "α": "tờ giấy đã chặn hết", "β⁻": "qua được giấy, nhôm 5 mm chặn hết", "γ": "chì 2 cm cũng chỉ làm yếu đi, không hết" };
/** Ba nguồn giấu tên. Đặt từng tấm chắn, đọc số xung, rồi suy ra nguồn nào phát tia nào. */
export function Penetrate() {
  const [round, setRound] = useState(0), [box, setBox] = useState(0), [plate, setPlate] = useState(0), [seen, setSeen] = useState<Record<string, number>>({}), [picks, setPicks] = useState<(Ray | "")[]>(["", "", ""]), [checked, setChecked] = useState(false);
  const order = ORDERS[round % ORDERS.length], ray = order[box], pass = BARRIERS[plate].pass[ray], key = (b: number, k: number) => `${b}-${k}`, all = picks.every(Boolean), right = picks.every((x, i) => x === order[i]);
  /* Số đếm của mỗi ô chỉ rút một lần rồi giữ, để bảng không nhảy số mỗi khi bấm lại. */
  const measure = (b: number, k: number) => { setBox(b); setPlate(k); setSeen(s => s[key(b, k)] !== undefined ? s : { ...s, [key(b, k)]: poisson(FULL * BARRIERS[k].pass[order[b]] + PHONG, rng(round * 97 + b * 13 + k * 5 + 7)) }); };
  const tried = Object.keys(seen).length, enough = [0, 1, 2].every(b => Object.keys(seen).filter(k => k.startsWith(`${b}-`) && !k.endsWith("-0")).length >= 2);
  const draw: Draw = (p, frame) => {
    const { t, w, h } = frame, y = h * .84 - 54, sx = Math.max(100, w * .15), s = w < 800 ? .56 : .7, px = w * .4, tip = w - 516 * s - 36, ex = tip, look = PLATE[plate], r = rng(11);
    backdrop(p, NEN.dem, frame, 4); p.rect(0, h * .84, w, h * .16, "#141f47");
    for (let i = 0; i < 16; i++) { const u = ((t * .55 + i / 16) % 1), through = r() < pass, stop = plate && !through ? px : ex, x = mix(sx + 46, ex, u), yy = y + (i % 5 - 2) * 13; if (x > stop) continue; const c = checked ? COLOR[ray] : "#dfe7ff"; if (ray === "γ" && checked) p.wave(x - 26, yy, x + 6, yy, c, { amp: 6, width: 4, phase: t * -20 }); else p.circle(x, yy, checked && ray === "α" ? 10 : 6, c); }
    if (plate) { p.bong(px + look.w / 2, h * .84, 70, .3); p.hop(px, h * .84 - look.h, look.w, look.h, 16, look.c, { r: 4 }); p.nhan_(BARRIERS[plate].name, px + look.w / 2, h * .84 + 38, 1, { size: 24 }); }
    nguonPX(p, sx, h * .84 - 12, .86); p.circle(sx, h * .84 - 178, 27, "#ffc533"); p.text(box + 1, sx, h * .84 - 167, { size: 32, weight: 700, color: M.ink });
    const n = seen[key(box, plate)] ?? 0; mayDem(p, tip + 366 * s, y - 56 * s, s, clamp(Math.log10(1 + n) / 2.75) + Math.sin(t * 19) * .01, n > 60 && Math.sin(t * 40) > .2 ? 1 : 0); p.nhan_(seen[key(box, plate)] === undefined ? "chưa đo" : `${n} xung/phút`, tip + 366 * s, y - 56 * s - 140 * s, 1, { size: 27 });
  };
  return <div className={`${styles.sim} ${styles.split}`} data-scene="toi">
    <Stage draw={draw} label={`Nguồn số ${box + 1}, ${BARRIERS[plate].name.toLowerCase()}, ${seen[key(box, plate)] ?? 0} xung mỗi phút`} />
    <div className={styles.panel}>
      <p>Mỗi hộp chỉ phát một loại tia. Bấm vào từng ô để đo, rồi gọi tên.</p>
      <table className={styles.log}><caption>Số xung mỗi phút</caption><thead><tr><th scope="col">Tấm chắn</th>{[0, 1, 2].map(b => <th key={b} scope="col">Hộp {b + 1}</th>)}</tr></thead>
        <tbody>{BARRIERS.map((x, k) => <tr key={x.id}><th scope="row">{x.name}</th>{[0, 1, 2].map(b => <td key={b}><button type="button" className={styles.cell} aria-pressed={box === b && plate === k} aria-label={`Đo hộp ${b + 1}, ${x.name.toLowerCase()}`} onClick={() => measure(b, k)}>{seen[key(b, k)] ?? "Đo"}</button></td>)}</tr>)}</tbody></table>
      {[0, 1, 2].map(b => <fieldset key={b} className={styles.guess} style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}><legend>Hộp {b + 1} phát tia</legend>{RAYS.map(x => <button key={x} type="button" aria-pressed={picks[b] === x} disabled={checked || !enough} style={{ justifyContent: "center" }} onClick={() => setPicks(picks.map((v, j) => j === b ? x : v === x ? "" : v))}><b><Rich text={x} /></b></button>)}</fieldset>)}
      <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={!all || checked} onClick={() => setChecked(true)}>Kiểm tra</button><button type="button" className={lesson.quiet} disabled={!tried} onClick={() => { setRound(round + 1); setBox(0); setPlate(0); setSeen({}); setPicks(["", "", ""]); setChecked(false); }}>Ba hộp khác</button>{!enough && <span className={lesson.hint}>Mỗi hộp thử ít nhất hai tấm chắn.</span>}</div>
      <div role="status">{checked && <p className={lesson.feedback} data-state={right ? "right" : "wrong"}><strong>{right ? "Đúng cả ba." : "Chưa đúng hết."}</strong> {order.map((x, i) => <span key={x}>Hộp {i + 1} là <Rich text={x} />: {WHY[x]}. </span>)}</p>}</div>
      <p className={lesson.hint}>Lúc nào cũng còn khoảng {PHONG} xung mỗi phút: đó là phông tự nhiên, không phải tia lọt qua tấm chắn.</p>
    </div>
  </div>;
}
