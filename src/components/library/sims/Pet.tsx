"use client";

import { useState } from "react";
import { clamp, M, mix, mo, NEN, rng } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { backdrop, seconds, Stage, useCalm, type Draw } from "@/components/lesson/sims/Stage";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { petEnds, petLine } from "@/lib/library/sims";

const SPOTS: [number, number][] = [[.24, -.16], [-.3, .1], [.06, .24], [-.14, -.22], [.34, .12]], NEAR = .11, DETECTORS = 40;
/** Mỗi cặp photon bay ngược chiều cho một đường thẳng. Nhiều đường cắt nhau ở đâu thì khối u ở đó. */
export function Pet() {
  const [round, setRound] = useState(0), [lines, setLines] = useState<{ angle: number; x: number; y: number }[]>([]), [at, setAt] = useState(-9), [mark, setMark] = useState<[number, number] | null>(null), [checked, setChecked] = useState(false), calm = useCalm(), spot = SPOTS[round % SPOTS.length];
  const off = mark ? Math.hypot(mark[0] - spot[0], mark[1] - spot[1]) : 9, right = off < NEAR;
  const shoot = (n: number) => { const random = rng(round * 101 + lines.length * 7 + 5); for (let i = 0; i < 3; i++) random(); setLines([...lines, ...Array.from({ length: n }, () => petLine(spot, random))].slice(0, 60)); setAt(calm ? -9 : seconds()); setChecked(false); };
  const ring = (f: { w: number; h: number }) => ({ cx: f.w / 2, cy: f.h * .5, R: Math.min(f.h * .4, f.w * .42) });
  const draw: Draw = (p, frame) => {
    const { t, now, w, h } = frame, { cx, cy, R } = ring({ w, h }), k = clamp((now - at) / .7), last = lines[lines.length - 1];
    backdrop(p, NEN.toi, frame, 3); p.circle(cx, cy + 10, R + 34, "rgba(0,0,0,.35)"); p.circle(cx, cy, R + 34, "#c9d4ea"); p.circle(cx, cy, R + 8, "#1a2350");
    const lit = lines.length && k < 1 ? petEnds(last).map(([x, y]) => Math.atan2(y, x)) : [];
    for (let i = 0; i < DETECTORS; i++) { const a = i / DETECTORS * 6.283, on = lit.some(b => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < .1) && k > .75; p.at(cx + Math.cos(a) * (R + 20), cy + Math.sin(a) * (R + 20), q => q.rect(-9, -10, 18, 20, on ? "#ffc533" : "#7f93e0", { r: 4 }), { turn: a }); }
    p.ellipse(cx, cy, R * .74, R * .56, "#f2c7a6"); p.ellipse(cx, cy, R * .66, R * .48, "#e8a98a"); p.ellipse(cx - R * .28, cy - R * .02, R * .2, R * .3, mo("#c96f63", .5)); p.ellipse(cx + R * .28, cy - R * .02, R * .2, R * .3, mo("#c96f63", .5)); p.ellipse(cx, cy + R * .34, R * .09, R * .09, "#f7ead9");
    lines.forEach((line, i) => { const [a, b] = petEnds(line), fresh = i === lines.length - 1 && k < 1, X = cx + line.x * R, Y = cy + line.y * R; if (fresh) { for (const [x, y] of [a, b]) p.wave(mix(X, cx + x * R, clamp(k * 1.2 - .12)), mix(Y, cy + y * R, clamp(k * 1.2 - .12)), mix(X, cx + x * R, clamp(k * 1.2)), mix(Y, cy + y * R, clamp(k * 1.2)), M.g, { amp: 7, width: 5, phase: t * -30 }); p.loe(X, Y, k, "#ffe27a", 34); } else p.net(g => { g.moveTo(cx + a[0] * R, cy + a[1] * R); g.lineTo(cx + b[0] * R, cy + b[1] * R); }, mo("#ffe27a", clamp(3 / lines.length, .22, .8)), 3); });
    if (checked) { p.circle(cx + spot[0] * R, cy + spot[1] * R, R * NEAR, mo("#ef4b5b", .75), { line: "#ffffff", width: 3 }); }
    if (mark) { const X = cx + mark[0] * R, Y = cy + mark[1] * R; p.net(g => { g.moveTo(X - 22, Y); g.lineTo(X + 22, Y); g.moveTo(X, Y - 22); g.lineTo(X, Y + 22); }, "#ffffff", 9); p.net(g => { g.moveTo(X - 22, Y); g.lineTo(X + 22, Y); g.moveTo(X, Y - 22); g.lineTo(X, Y + 22); }, checked ? (right ? M.la : M.do) : "#1a2148", 5); }
    if (!lines.length) p.nhan_("cơ thể nhìn cắt ngang", cx, cy + R * .78, 1, { size: 22 });
  };
  const nudge = (dx: number, dy: number) => { const [x, y] = mark ?? [0, 0]; setMark([clamp(x + dx, -.66, .66), clamp(y + dy, -.48, .48)]); setChecked(false); };
  return <div className={`${styles.sim} ${styles.split}`} data-scene="toi" style={{ "--scene": "#2b2350" } as React.CSSProperties}>
    <Stage draw={draw} label={`Vòng đầu dò PET, đã ghi ${lines.length} cặp photon`} onDrag={(x, y, f) => { if (!lines.length) return; const { cx, cy, R } = ring(f); setMark([clamp((x - cx) / R, -.66, .66), clamp((y - cy) / R, -.48, .48)]); setChecked(false); }} />
    <div className={styles.panel}>
      <p>Đường có gắn fluorine-18 dồn về khối u. Positron gặp electron, sinh ra <strong>hai photon 0,511 MeV bay ngược chiều nhau</strong>. Hai đầu dò cùng kêu thì vẽ một đường.</p>
      <div className={lesson.actions}><button type="button" className={lesson.primary} onClick={() => shoot(1)}>Ghi một cặp</button><button type="button" className={lesson.quiet} onClick={() => shoot(10)}>Ghi thêm 10 cặp</button></div>
      <dl className={styles.figures} style={{ gridTemplateColumns: "1fr" }}><div><dt>cặp photon đã ghi</dt><dd>{lines.length}</dd></div></dl>
      <p>{lines.length ? "Chạm vào hình để đánh dấu chỗ em nghĩ có khối u." : "Ghi một cặp trước. Một đường có đủ để biết khối u ở đâu không?"}</p>
      {lines.length > 0 && <div className={styles.presets} style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>{([["Trái", -.06, 0], ["Phải", .06, 0], ["Lên", 0, -.06], ["Xuống", 0, .06]] as const).map(([name, dx, dy]) => <button key={name} type="button" onClick={() => nudge(dx, dy)}>{name}</button>)}</div>}
      <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={!mark || checked} onClick={() => setChecked(true)}>Kiểm tra chỗ đánh dấu</button><button type="button" className={lesson.quiet} disabled={!lines.length} onClick={() => { setRound(round + 1); setLines([]); setMark(null); setChecked(false); setAt(-9); }}>Ca khác</button></div>
      <div role="status">{checked && <p className={lesson.feedback} data-state={right ? "right" : "wrong"}><strong>{right ? "Trúng." : "Lệch rồi."}</strong> {right ? `Em cần ${lines.length} cặp. Một đường chỉ cho biết khối u nằm đâu đó trên đường ấy, nhiều đường cắt nhau mới ra được chỗ.` : lines.length < 6 ? "Mới có vài đường. Ghi thêm rồi tìm chỗ nhiều đường cắt nhau nhất." : "Tìm chỗ nhiều đường cắt nhau nhất."}</p>}</div>
      <p className={lesson.hint}>Máy thật ghi hàng triệu cặp rồi để máy tính dựng hình. Fluorine-18 có chu kì bán rã khoảng 110 phút.</p>
    </div>
  </div>;
}
