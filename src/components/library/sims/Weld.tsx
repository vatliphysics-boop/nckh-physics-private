"use client";

import { useState } from "react";
import { clamp, M, mix, mo, NEN, rng } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { backdrop, Stage, type Draw } from "@/components/lesson/sims/Stage";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { poisson, weldPass } from "@/lib/library/sims";

const STEPS = 20, FULL = 1200, HOLES = [.72, .31, .55, .18, .84], GUESS = ["Tăng lên", "Giảm đi", "Không đổi"];
/** Nguồn γ ở trên, máy đếm ở dưới, trượt dọc mối hàn. Chỗ nào thép mỏng hơn thì tia qua nhiều hơn. */
export function Weld() {
  const [round, setRound] = useState(0), [guess, setGuess] = useState<string | null>(null), [at, setAt] = useState(0), [data, setData] = useState<Record<number, number>>({}), [pick, setPick] = useState<number | null>(null), hole = HOLES[round % HOLES.length], spot = Math.round(hole * STEPS), right = pick !== null && Math.abs(pick - spot) <= 1, read = Object.keys(data).length;
  const move = (step: number) => { setAt(step); if (!guess) return; setData(d => { const next = { ...d }; for (let s = Math.min(at, step); s <= Math.max(at, step); s++) next[s] ??= poisson(FULL * weldPass(s / STEPS, hole), rng(round * 53 + s * 11 + 9)); return next; }); };
  const X = (w: number, s: number) => mix(70, w - 70, s / STEPS);
  const draw: Draw = (p, frame) => {
    const { t, w, h } = frame, x = X(w, at), top = 48, y = h * .33, th = 66, gy = h - 34, gh = h * .23;
    backdrop(p, NEN.troi, frame, 7);
    p.hop(x - 42, top - 34, 84, 62, 14, "#5d6a80", { r: 10 }); p.bienPX(x, top - 4, .34); p.hinh(g => { g.moveTo(x - 9, top + 30); g.lineTo(x + 9, top + 30); g.lineTo(x + 34, y + th + 34); g.lineTo(x - 34, y + th + 34); g.closePath(); }, mo("#ffc533", .32));
    p.bong(w / 2, y + th + 26, w * .46, .2); p.hop(34, y, w - 68, th, 16, "#9fb0c6", { r: 8 }); for (let i = 0; i < 34; i++) { const wx = 46 + i * (w - 92) / 33; p.ellipse(wx, y + 6, 15, 8, i % 2 ? "#8596b0" : "#93a4bd"); }
    if (pick !== null) { const X0 = X(w, spot); p.ellipse(X0, y + th / 2 + 6, 30, 17, "#33405e"); p.ellipse(X0, y + th / 2 + 9, 25, 12, "#1a2148"); p.nhan_("chỗ rỗ", X0 + (X0 > w / 2 ? -104 : 104), y + th / 2 + 6, 1, { size: 22 }); }
    const n = data[at], share = n === undefined ? 0 : n / FULL; for (let i = 0; i < 9; i++) { const u = (t * .9 + i / 9) % 1, dx = (i % 5 - 2) * 9; p.wave(x + dx * .4, mix(top + 34, y, u), x + dx * .4, mix(top + 34, y, u) + 16, M.g, { amp: 4, width: 3.5 }); if (i / 9 < share * 1.5) p.wave(x + dx, mix(y + th + 6, y + th + 34, u), x + dx, mix(y + th + 6, y + th + 34, u) + 10, M.g, { amp: 4, width: 3.5 }); }
    p.hop(x - 46, y + th + 40, 92, 34, 12, "#2b3a6b", { r: 8 }); p.text(n ?? "–", x, y + th + 65, { size: 24, weight: 700, color: "#ffffff" });
    p.rect(34, gy - gh - 20, w - 68, gh + 34, mo("#ffffff", .92), { r: 12 }); p.net(g => { g.moveTo(58, gy); g.lineTo(w - 58, gy); }, "#8a97a8", 2); p.text("số xung", 60, gy - gh, { size: 18, align: "left", color: "#41506b", weight: 600 });
    for (let s = 0; s <= STEPS; s++) if (data[s] !== undefined) { const v = clamp((data[s] - 250) / 520), px = X(w, s); p.rect(px - 7, gy - gh * .84 * v, 14, gh * .84 * v, pick === s ? M.do : s === at ? "#ffb92e" : "#2f7df0", { r: 4 }); }
  };
  return <div className={`${styles.sim} ${styles.split}`} data-scene="troi">
    <Stage draw={draw} label={`Đang soi vị trí ${at} trên mối hàn, ${data[at] ?? 0} xung`} onDrag={(x, _, f) => move(Math.round(clamp((x - 70) / (f.w - 140)) * STEPS))} />
    <div className={styles.panel}>
      <fieldset className={styles.guess}><legend>Máy đếm đi qua đúng chỗ rỗ bên trong thì số xung</legend>{GUESS.map(x => <button key={x} type="button" aria-pressed={guess === x} disabled={read > 0} onClick={() => setGuess(x)}><b>{x}</b></button>)}</fieldset>
      <label className={styles.slider}>Trượt máy dọc mối hàn <b>vị trí {at}</b><input type="range" min={0} max={STEPS} step={1} value={at} disabled={!guess} onChange={event => move(+event.target.value)} /></label>
      <p>{!guess ? "Đoán trước đã, rồi kéo thanh trượt." : read < STEPS ? `Đã đo ${read} trên ${STEPS + 1} chỗ. Kéo hết mối hàn để có đủ biểu đồ.` : "Kéo máy tới chỗ em nghi ngờ rồi bấm nút dưới."}</p>
      <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={read < STEPS || pick !== null} onClick={() => setPick(at)}>Rỗ ở chỗ này</button><button type="button" className={lesson.quiet} disabled={!read} onClick={() => { setRound(round + 1); setData({}); setPick(null); setAt(0); }}>Mối hàn khác</button></div>
      <div role="status">{pick !== null && <p className={lesson.feedback} data-state={right ? "right" : "wrong"}><strong>{right ? "Đúng chỗ." : "Chưa đúng."}</strong> Chỗ rỗ có ít thép hơn nên chắn được ít tia hơn, số xung <strong>tăng lên</strong>.{guess !== GUESS[0] && " Khác với điều em đoán lúc đầu."} Không phải cắt ống thép ra vẫn biết bên trong.</p>}</div>
      <p className={lesson.hint}>Số liệu mô hình: thép dày 2 cm, tia γ của iridium-192 qua 1,3 cm thép thì còn một nửa. Mỗi chỗ số xung lệch vài phần trăm vì phân rã ngẫu nhiên.</p>
    </div>
  </div>;
}
