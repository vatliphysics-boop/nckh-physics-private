"use client";

import { useState } from "react";
import { clamp, M, mix, mo, NEN } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { backdrop, seconds, Stage, useCalm, type Draw } from "@/components/lesson/sims/Stage";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { HIDDEN, rollBall, ROUND } from "@/lib/library/sims";

/** Mỗi hộp: vật nào, tâm lệch bao nhiêu. Thứ tự cố định để cả lớp mở cùng một hộp. */
const BOXES: [number, number][] = [[0, .12], [2, -.23], [1, .17], [3, -.13], [0, -.24], [3, .22], [1, -.18], [2, .14]], NEED = 5, EDGE = 1.12;
/** Lăn bi vào hộp kín rồi đoán vật bên trong từ hướng bi đi ra. Cùng cách nghĩ với thí nghiệm lá vàng. */
export function Box() {
  const [box, setBox] = useState(0), [y, setY] = useState(0), [rolls, setRolls] = useState<number[]>([]), [at, setAt] = useState(-9), [guess, setGuess] = useState<string | null>(null), calm = useCalm();
  const [which, tam] = BOXES[box % BOXES.length], shape = HIDDEN[which], right = guess === shape.id, last = rolls.at(-1), open = guess !== null, missed = rolls.filter(r => !rollBall(shape, r, tam).hit).length;
  const roll = () => { setRolls(r => [...r.filter(v => v !== y), y]); setAt(calm ? -9 : seconds()); };
  const draw: Draw = (p, frame) => {
    const { now, w, h } = frame, r = Math.min(h * .4, w * .235), cx = w / 2, cy = h / 2 - 4, X = (v: number) => cx + v * r, Y = (v: number) => cy + v * r, run = clamp((now - at) / 1.7);
    backdrop(p, NEN.cat, frame, 6);
    /** Điểm bi đi tới sau quãng u, tính cả hai đoạn trước và sau khi chạm. */
    const path = (v: number) => { const { hit, dir } = rollBall(shape, v, tam), from: [number, number] = [-1.9, v], turn: [number, number] = hit ?? [EDGE, v], far = 3.2; return [from, turn, [turn[0] + dir[0] * far, turn[1] + dir[1] * far]] as [number, number][]; };
    const line = (v: number, end: number, color: string, wide: number) => { const pts = path(v), first = pts[1][0] - pts[0][0], total = first + 3.2, go = end * total, tip: [number, number] = go <= first ? [pts[0][0] + go, v] : [mix(pts[1][0], pts[2][0], (go - first) / 3.2), mix(pts[1][1], pts[2][1], (go - first) / 3.2)]; p.net(g => { g.moveTo(X(pts[0][0]), Y(v)); if (go > first) g.lineTo(X(pts[1][0]), Y(pts[1][1])); g.lineTo(X(tip[0]), Y(tip[1])); }, color, wide); return tip; };
    p.rect(X(-1.04), Y(-1.04), r * 2.08, r * 2.08, "#fff7ea", { r: 18 });
    if (open) { const fill = p.doc(X(-.6), Y(-.6), X(.6), Y(.6), ["#8d9bb5", "#55627e"]); if (shape.points) p.hinh(g => { shape.points!.forEach(([a, b], i) => i ? g.lineTo(X(a), Y(b + tam)) : g.moveTo(X(a), Y(b + tam))); g.closePath(); }, fill); else p.cau(X(0), Y(tam), ROUND * r, "#7a88a4"); }
    const hitOf = (v: number) => !!rollBall(shape, v, tam).hit; let ball: [number, number] = [-1.9, y];
    for (const v of rolls) { const tip = line(v, v === last ? run : 1, mo(hitOf(v) ? M.do : M.e, .8), 5); if (v === last && run < 1) ball = tip; }
    if (!open) { p.hop(X(-1.04), Y(-1.04), r * 2.08, r * 2.08, 14, "#c98a55", { r: 18 }); p.text("?", cx, cy + r * .32, { size: r * .9, weight: 700, color: "#ffffff" }); }
    for (let i = -9; i <= 9; i += 1) p.circle(X(-1.9), Y(i / 10), 3.5, mo("#7a4a1a", .35));
    if (run < 1) p.cau(X(ball[0]), Y(ball[1]), 13, M.g); p.cau(X(-1.9), Y(y), 15, M.g); p.mui(X(-1.9) + 24, Y(y), X(-1.9) + 74, Y(y), 1, { w: 6, color: "#7a4a1a" });
  };
  return <div className={`${styles.sim} ${styles.split}`} data-scene="cat">
    <Stage draw={draw} label={`Hộp kín, đã lăn ${rolls.length} viên bi, ${missed} viên đi thẳng${open ? `, trong hộp là ${shape.name.toLowerCase()}` : ""}`} onDrag={open ? undefined : (_, py, f) => { const r = Math.min(f.h * .4, f.w * .235); setY(Math.round(clamp((py - f.h / 2 + 4) / r, -.9, .9) * 10) / 10); }} />
    <div className={styles.panel}>
      <label className={styles.slider}>Chỗ lăn bi <b>{y === 0 ? "ngay giữa" : `${Math.abs(Math.round(y * 10))} nấc ${y < 0 ? "phía trên" : "phía dưới"}`}</b><input type="range" min={-9} max={9} step={1} value={Math.round(y * 10)} disabled={open} onChange={event => setY(+event.target.value / 10)} /></label>
      <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={open} onClick={roll}>Lăn bi</button><button type="button" className={lesson.quiet} disabled={!rolls.length} onClick={() => { setBox(box + 1); setRolls([]); setGuess(null); setY(0); setAt(-9); }}>Hộp khác</button></div>
      <p>{open ? `Đã mở nắp. Em lăn ${rolls.length} viên.` : rolls.length < NEED ? `Đã lăn ${rolls.length} viên. Lăn ít nhất ${NEED} viên ở những chỗ khác nhau rồi hãy đoán.` : `Đã lăn ${rolls.length} viên, ${missed} viên đi thẳng. Lăn thêm hoặc đoán luôn.`}</p>
      <fieldset className={styles.guess} style={{ gridTemplateColumns: "1fr 1fr" }}><legend>Vật trong hộp là hình gì?</legend>{HIDDEN.map(s => <button key={s.id} type="button" aria-pressed={guess === s.id} disabled={rolls.length < NEED || open} onClick={() => setGuess(s.id)}><b>{s.name}</b></button>)}</fieldset>
      <div role="status">{open && <p className={lesson.feedback} data-state={right ? "right" : "wrong"}><strong>{right ? "Đúng." : `Chưa đúng, đó là ${shape.name.toLowerCase()}.`}</strong> {shape.clue} Rutherford cũng không nhìn thấy hạt nhân, ông đoán ra nó từ hướng bay của hạt α.</p>}</div>
      <p className={lesson.hint}>Đường xanh: bi đi thẳng. Đường đỏ: bi đã chạm vật. Hạt α thì khác một điểm: nó bị lực điện đẩy từ xa, không cần chạm vào hạt nhân.</p>
    </div>
  </div>;
}
