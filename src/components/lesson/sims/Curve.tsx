"use client";

import { useState } from "react";
import { C, mix, out, type Point, type Tint } from "../../../../scripts/phim-hoat-hinh/hinh.mjs";
import { arrow } from "../../../../scripts/phim-hoat-hinh/do-vat.mjs";
import { BINDING_CURVE, BOUND, type Bound } from "@/lib/lesson/sims";
import { seconds, Stage, useCalm, useLater, type Draw } from "./Stage";
import { Nuclide } from "./Nuclide";
import lesson from "../lesson.module.css";
import styles from "./sims.module.css";

const MAX_E = 9.6, MAX_A = 246, NEED = 3, DROP = .9;
const TINT: Record<string, Tint> = { fe56: { base: "#8d9aa3", proton: "#b9c4ca", neutron: "#dfe5e8", face: "#a4b0b8" }, au197: { base: "#c9971f", proton: "#f1cc63", neutron: "#efe3c0", face: "#e6b943" }, ag107: { base: "#a9b4bd", proton: "#d6dee3", neutron: "#eef2f4", face: "#c3cdd4" } };
/** Chỗ đặt nhãn cạnh từng điểm để các hạt nhân nhẹ không đè chữ lên nhau. */
const NOTE: Record<string, [x: number, y: number, align: "left" | "center" | "right"]> = { h2: [18, 10, "left"], he4: [22, 34, "left"], c12: [18, 4, "left"], o16: [8, -20, "left"], fe56: [0, -24, "center"], ag107: [0, -24, "center"], au197: [0, -24, "center"], u235: [12, 44, "right"] };
const say = (e: number) => e.toFixed(1).replace(".", ",");
const box = (w: number, h: number) => ({ X: (a: number) => 88 + a / MAX_A * (w - 122), Y: (e: number) => h - 74 - e / MAX_E * (h - 156) });

export function Curve() {
  const [pick, setPick] = useState<Bound | null>(null), [guess, setGuess] = useState(5), [placed, setPlaced] = useState<{ item: Bound; guess: number }[]>([]);
  const [drop, setDrop] = useState<{ item: Bound; guess: number; at: number } | null>(null), [joined, setJoined] = useState<number | null>(null);
  const later = useLater(), calm = useCalm(), last = placed[placed.length - 1];
  const choose = (item: Bound) => { setPick(item); setGuess(5); };
  const put = () => {
    if (!pick) return;
    const next = { item: pick, guess };
    setDrop({ ...next, at: seconds() - (calm ? DROP : 0) }); setPick(null);
    later(() => { setPlaced(list => [...list, next]); setDrop(null); }, calm ? 30 : DROP * 1000);
  };
  const draw: Draw = (p, { t, now, w, h }) => {
    const { X, Y } = box(w, h), ink = C.ink, size = 23;
    p.rect(0, 0, w, h, "#dfe8ea"); p.rect(12, 12, w - 24, h - 24, C.white, { r: 16, line: ink, width: 4 });
    for (const e of [2, 4, 6, 8]) { p.path([[X(0), Y(e)], [w - 34, Y(e)]], null, { line: "#d6deda", width: 2 }); p.text(e, X(0) - 14, Y(e) + 8, { size, align: "right" }); }
    for (const a of w < 860 ? [50, 100, 150] : [50, 100, 150, 200]) { p.path([[X(a), Y(0) - 6], [X(a), Y(0) + 6]], null, { line: ink, width: 3 }); p.text(a, X(a), Y(0) + 32, { size }); }
    arrow(p, X(0), Y(0), w - 28, Y(0), ink, 4); arrow(p, X(0), Y(0), X(0), Y(MAX_E) - 6, ink, 4);
    p.text("MeV/nucleon", X(0) - 40, 52, { size, align: "left" }); p.text("số khối A", w - 34, Y(0) + 32, { size, align: "right" });
    if (joined !== null) {
      const k = Math.min(1, (now - joined) / (calm ? .01 : 1.8)) * (BINDING_CURVE.length - 1), i = Math.floor(k), line = BINDING_CURVE.slice(0, i + 1).map(([a, e]): Point => [X(a), Y(e)]);
      if (i < BINDING_CURVE.length - 1) { const [a, e] = BINDING_CURVE[i], [c, f] = BINDING_CURVE[i + 1]; line.push([X(mix(a, c, k - i)), Y(mix(e, f, k - i))]); }
      p.path(line, null, { line: C.alphaDark, width: 7 });
    }
    const dot = (item: Bound, e: number, note: boolean) => { p.circle(X(item.a), Y(e), 11, TINT[item.id]?.face ?? C.alpha, { line: ink, width: 4 }); if (note) { const [dx, dy, align] = NOTE[item.id]; p.text(`${item.symbol}-${item.a}: ${say(item.e)}`, X(item.a) + dx, Y(e) + dy, { size: 24, weight: 700, align }); } };
    for (const { item, guess: g } of placed) { if (Math.abs(g - item.e) > .3) { p.path([[X(item.a), Y(g)], [X(item.a), Y(item.e)]], null, { line: "#9fb0b1", width: 3, dash: [5, 9] }); p.circle(X(item.a), Y(g), 9, null, { line: "#9fb0b1", width: 3 }); } dot(item, item.e, true); }
    const hang = pick ? { item: pick, e: guess } : drop ? { item: drop.item, e: mix(drop.guess, drop.item.e, out((now - drop.at) / DROP)) } : null;
    if (hang) {
      const x = X(hang.item.a), y = Y(hang.e);
      p.path([[X(0), y], [x, y]], null, { line: C.alphaDark, width: 3, dash: [9, 9] }); p.path([[x, y], [x, Y(0)]], null, { line: C.alphaDark, width: 3, dash: [9, 9] });
      const r = 17 + 3.4 * Math.cbrt(hang.item.a); p.hero("bi", x, y, r, t, { tint: TINT[hang.item.id], limbs: false, shadow: false, mood: pick ? "ranh" : "sung" });
      if (pick) p.text(say(hang.e), x + r + 14, y + 10, { size: 32, weight: 700, color: C.alphaDark, align: "left" });
    }
    if (!hang && !placed.length) p.text("Chọn một hạt nhân ở bên dưới", w / 2, h / 2, { size: 30, weight: 600, color: "#5c6f6c" });
  };
  const rest = BOUND.filter(item => !placed.some(x => x.item.id === item.id) && drop?.item.id !== item.id);
  return <div className={`${styles.sim} ${styles.split}`} data-scene="giay">
    <Stage draw={draw} label={`Đồ thị năng lượng liên kết riêng theo số khối. ${placed.map(x => `${x.item.name}: ${say(x.item.e)}`).join("; ") || "Chưa có hạt nhân nào"}.`}
      onDrag={pick ? (_, y, { h }) => setGuess(Math.round(Math.min(MAX_E, Math.max(0, (h - 74 - y) / (h - 156) * MAX_E)) * 10) / 10) : undefined} />
    <div className={styles.panel}>
      <div className={styles.tray} role="group" aria-label="Chọn hạt nhân">{rest.map(item => <button key={item.id} type="button" aria-pressed={pick?.id === item.id} disabled={!!drop} onClick={() => choose(item)}><Nuclide a={item.a} z={item.z} symbol={item.symbol} /><span>{item.name}</span></button>)}</div>
      {pick && <>
        <label className={styles.slider}>Em đoán mỗi nucleon của {pick.name} được giữ bởi <b>{say(guess)} MeV</b>
          <input type="range" min={0} max={9.5} step={.1} value={guess} onChange={event => setGuess(+event.target.value)} /></label>
        <div className={lesson.actions}><button type="button" className={lesson.primary} onClick={put}>Xem vị trí thật</button><span className={lesson.hint}>Kéo hạt nhân lên xuống trên đồ thị cũng được.</span></div>
      </>}
      <div role="status">{last && !pick && !drop && <p className={lesson.feedback} data-state={Math.abs(last.guess - last.item.e) <= .8 ? "right" : "wrong"}><strong>{last.item.name.charAt(0).toUpperCase() + last.item.name.slice(1)}: khoảng {say(last.item.e)} MeV/nucleon.</strong> Em đoán {say(last.guess)}.{placed.length < NEED && ` Chọn thêm ${NEED - placed.length} hạt nhân nữa, nên có cả hạt nhẹ, hạt vừa và hạt nặng.`}</p>}</div>
      {placed.length >= NEED && <div className={lesson.actions}>{joined === null ? <button type="button" className={pick ? lesson.quiet : lesson.primary} onClick={() => setJoined(seconds())}>Nối thành đồ thị</button> : <span className={lesson.hint}>Đường cong đi qua số liệu đo của nhiều hạt nhân. Em có thể đặt thêm hạt nhân khác.</span>}</div>}
      <p className={lesson.hint}>Số liệu theo bảng khối lượng nguyên tử quốc tế AME2020.</p>
    </div>
  </div>;
}
