"use client";

import { useState } from "react";
import { M, mix, mo, NEN, out, type But, type MauHat, type Point } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { HAT } from "../../../../scripts/phim-hoat-hinh/ve-minh-hoa.mjs";
import { BINDING_CURVE, BOUND, type Bound } from "@/lib/lesson/sims";
import { backdrop, seconds, Stage, useCalm, useLater, type Draw } from "./Stage";
import { Nuclide } from "./Nuclide";
import lesson from "../lesson.module.css";
import styles from "./sims.module.css";

const MAX_E = 9.6, MAX_A = 246, NEED = 3, DROP = .9;
const TINT: Record<string, MauHat> = { fe56: HAT.sat, au197: { mau: "#e0a21e", mauP: "#ffd24a", mauN: "#fff0b8" }, ag107: { mau: "#8fa0b8", mauP: "#b8c4d6", mauN: "#e8eef7" } };
const line = (p: But, points: Point[], color: string, width: number, dash?: number[]) => p.net(g => points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)), color, width, { dash });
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
  const draw: Draw = (p, frame) => {
    const { t, now, w, h } = frame, { X, Y } = box(w, h), size = 23, grey = "#51607a";
    backdrop(p, NEN.tim, frame, 6); p.rect(18, 26, w - 32, h - 34, "rgba(40,20,60,.16)", { r: 24 }); p.rect(14, 14, w - 28, h - 34, "#ffffff", { r: 24 });
    for (const e of [2, 4, 6, 8]) { line(p, [[X(0), Y(e)], [w - 38, Y(e)]], "#e6eaf4", 2.5); p.text(e, X(0) - 14, Y(e) + 8, { size, weight: 700, color: grey, align: "right" }); }
    for (const a of w < 860 ? [50, 100, 150] : [50, 100, 150, 200]) { line(p, [[X(a), Y(0)], [X(a), Y(MAX_E) + 14]], "#eef1f8", 2.5); p.text(a, X(a), Y(0) + 32, { size, weight: 700, color: grey }); }
    p.mui(X(0), Y(0), w - 30, Y(0), 1, { w: 5 }); p.mui(X(0), Y(0), X(0), Y(MAX_E) - 6, 1, { w: 5 });
    p.text("MeV/nucleon", X(0) - 40, 56, { size, weight: 700, color: M.ink, align: "left" }); p.text("số khối A", w - 34, Y(0) + 32, { size, weight: 700, color: M.ink, align: "right" });
    if (joined !== null) {
      const k = Math.min(1, (now - joined) / (calm ? .01 : 1.8)) * (BINDING_CURVE.length - 1), i = Math.floor(k), path = BINDING_CURVE.slice(0, i + 1).map(([a, e]): Point => [X(a), Y(e)]);
      if (i < BINDING_CURVE.length - 1) { const [a, e] = BINDING_CURVE[i], [c, f] = BINDING_CURVE[i + 1]; path.push([X(mix(a, c, k - i)), Y(mix(e, f, k - i))]); }
      if (path.length > 1) { p.hinh(g => { g.moveTo(path[0][0], Y(0)); path.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(path[path.length - 1][0], Y(0)); g.closePath(); }, mo(M.tim, .12)); line(p, path, M.tim, 8); }
    }
    for (const { item, guess: g } of placed) {
      if (Math.abs(g - item.e) > .3) { line(p, [[X(item.a), Y(g)], [X(item.a), Y(item.e)]], "#aab6cd", 3, [5, 9]); p.circle(X(item.a), Y(g), 9, null, { line: "#aab6cd", width: 3 }); }
      p.cau(X(item.a), Y(item.e), 14, TINT[item.id]?.mau ?? M.p); const [dx, dy, align] = NOTE[item.id]; p.text(`${item.symbol}-${item.a}: ${say(item.e)}`, X(item.a) + dx, Y(item.e) + dy, { size: 24, weight: 700, color: M.ink, align });
    }
    const hang = pick ? { item: pick, e: guess } : drop ? { item: drop.item, e: mix(drop.guess, drop.item.e, out((now - drop.at) / DROP)) } : null;
    if (hang) {
      const x = X(hang.item.a), y = Y(hang.e), r = 19 + 3.6 * Math.cbrt(hang.item.a);
      line(p, [[X(0), y], [x, y]], M.do, 3, [9, 9]); line(p, [[x, y], [x, Y(0)]], M.do, 3, [9, 9]);
      p.nv("nn", x, y, r, t, { ...TINT[hang.item.id], A: hang.item.a, Z: hang.item.z, tay: false, bong: 0, vui: pick ? "vui" : "sung", nhin: -.6 });
      if (pick) p.nhan_(say(hang.e), Math.min(w - 70, x + r + 50), y, 1, { size: 32, color: "#ffffff", back: M.do });
    }
    if (!hang && !placed.length) p.nhan_("Chọn một hạt nhân để bắt đầu", w / 2, h / 2, 1, { size: 30 });
  };
  const rest = BOUND.filter(item => !placed.some(x => x.item.id === item.id) && drop?.item.id !== item.id);
  return <div className={`${styles.sim} ${styles.split}`} data-scene="giay">
    <Stage draw={draw} started={joined ?? drop?.at} label={`Đồ thị năng lượng liên kết riêng theo số khối. ${placed.map(x => `${x.item.name}: ${say(x.item.e)}`).join("; ") || "Chưa có hạt nhân nào"}.`}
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
