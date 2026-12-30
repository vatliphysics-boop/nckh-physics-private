"use client";

import { useState } from "react";
import { M, mix, mo, NEN, out } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { backdrop, seconds, Stage, useCalm, useLater, type Draw } from "@/components/lesson/sims/Stage";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import table from "@/data/kho/bang-hat-nhan.json";
import { nearestNuclide, nuclideId, nuclideKind, type Nuclide } from "@/lib/library/sims";
import { sub, sup } from "@/lib/library/items";
import { Rich } from "@/components/lesson/Rich";

const LIST: Nuclide[] = (table.nuclides as [string, number, number, number, string, string, string, string][]).map(([kh, a, z, m, ways, T, to, name]) => ({ kh, a, z, m: !!m, ways: ways ? ways.split(", ") : [], T, to, name })).sort((x, y) => x.z - y.z || x.a - y.a);
const INDEX = new Map(LIST.map((n, i) => [nuclideId(n), i])), START = INDEX.get("U-238") ?? 0;
const KINDS = [{ id: "ben", name: "Bền", color: "#33405e" }, { id: "α", name: "Phát α", color: "#f4574a" }, { id: "β⁻", name: "Phát β⁻", color: "#2f7df0" }, { id: "β⁺", name: "Phát β⁺ hoặc bắt electron", color: "#d9489a" }] as const;
const colorOf = (n: Nuclide) => KINDS.find(k => k.id === nuclideKind(n))?.color ?? "#e09a00";
const spoken = (ways: string[]) => ways.map(w => w === "bắt electron" ? w : w === "γ" ? "phát tia γ" : `phát tia ${w}`).join(" hoặc ");
const upper = (s: string) => s[0].toUpperCase() + s.slice(1), hard = (s: string) => s.replace(/ /g, "\u00a0");
const TASKS: { ask: string; ok: (n: Nuclide) => boolean; hint: string }[] = [
  { ask: "Tìm một đồng vị phóng xạ của carbon.", ok: n => n.kh === "C" && n.ways.length > 0, hint: "Carbon có 6 proton. Trong bảng có carbon-11 và carbon-14 là phóng xạ." },
  { ask: "Tìm một hạt nhân phát tia α mà có chu kì bán rã trên một tỉ năm.", ok: n => n.ways.includes("α") && (/tỉ năm/.test(n.T) || /10\^\(1\d\) năm/.test(n.T)), hint: "Nhìn các chấm đỏ: uranium-238, thorium-232, samarium-147, bismuth-209." },
  { ask: "Tìm hạt nhân bền nặng nhất trong bảng.", ok: n => n.kh === "Pb" && n.a === 208, hint: "Đi dọc dải chấm sẫm về phía trên, điểm cuối cùng là chì-208." },
  { ask: "Tìm một hạt nhân bền có số neutron gấp rưỡi số proton.", ok: n => !n.ways.length && Math.abs((n.a - n.z) / n.z - 1.5) < .03, hint: "Ví dụ thuỷ ngân-202: 80 proton, 122 neutron; vàng-197: 79 proton, 118 neutron." },
];
/** Bảng hạt nhân: mỗi chấm là một hạt nhân có thẻ trong kho. Chạm để xem, cho phân rã từng bước tới khi bền. */
export function Nuclides() {
  const [at, setAt] = useState(START), [trail, setTrail] = useState<number[]>([]), [moved, setMoved] = useState(-9), [only, setOnly] = useState<string | null>(null), [task, setTask] = useState(0), [reply, setReply] = useState<boolean | null>(null), calm = useCalm(), later = useLater();
  const n = LIST[at], next = n.to ? INDEX.get(n.to) : undefined, stable = !n.ways.length, now_ = TASKS[task];
  const go = (i: number) => { setAt(i); setTrail([]); setMoved(-9); setReply(null); };
  const decay = (from = at, path = trail) => { const to = INDEX.get(LIST[from].to); if (to === undefined) return; setTrail([...path, from]); setAt(to); setMoved(calm ? -9 : seconds()); setReply(null); };
  const run = (from: number, path: number[]) => { const to = INDEX.get(LIST[from].to); if (to === undefined || path.length > 20) return; decay(from, path); later(() => run(to, [...path, from]), calm ? 60 : 900); };
  const place = (w: number, h: number) => { const s = Math.min((w - 84) / 158, (h - 70) / 99); return { s, X: (neutrons: number) => 58 + neutrons * s, Y: (protons: number) => h - 46 - protons * s }; };
  const draw: Draw = (p, frame) => {
    const { t, now, w, h } = frame, { s, X, Y } = place(w, h), k = out((now - moved) / .7), from = trail.at(-1), prev = from === undefined ? n : LIST[from], N = (x: Nuclide) => x.a - x.z;
    backdrop(p, NEN.troi, frame, 8); p.rect(34, 14, X(158) - 26, h - 30, mo("#ffffff", .82), { r: 18 });
    p.hinh(g => { for (const [z, nn] of table.nature) g.rect(X(nn) - s * .75, Y(z) - s * .75, s * 1.5, s * 1.5); }, "#cfd9ea");
    p.net(g => { g.moveTo(X(0), Y(0)); g.lineTo(X(90), Y(90)); }, mo("#51607a", .5), 2, { dash: [8, 8] }); p.text("N = Z", X(88), Y(91), { size: 17, weight: 600, color: "#51607a", align: "right" });
    for (const v of [20, 40, 60, 80]) p.text(v, X(0) - 10, Y(v) + 6, { size: 16, weight: 600, color: "#51607a", align: "right" }); for (const v of [40, 80, 120]) p.text(v, X(v), Y(0) + 24, { size: 16, weight: 600, color: "#51607a" });
    p.text("số proton", 46, 38, { size: 18, weight: 700, align: "left" }); p.text("số neutron", X(156), Y(0) + 24, { size: 18, weight: 700, align: "right" });
    for (const x of LIST) { const off = only && nuclideKind(x) !== only; p.circle(X(N(x)), Y(x.z), s * (off ? .55 : 1.05), off ? mo("#8a97a8", .35) : colorOf(x)); }
    const path = [...trail, at]; path.forEach((i, j) => { if (!j) return; const u = LIST[path[j - 1]], v = LIST[i], e = j === path.length - 1 ? k : 1; p.net(g => { g.moveTo(X(N(u)), Y(u.z)); g.lineTo(mix(X(N(u)), X(N(v)), e), mix(Y(u.z), Y(v.z), e)); }, "#ffb300", 4); });
    const x = mix(X(N(prev)), X(N(n)), k), y = mix(Y(prev.z), Y(n.z), k); p.net(g => g.arc(x, y, s * 2.4 + Math.sin(t * 4) * 1.2, 0, 7), M.ink, 4); p.circle(x, y, s * 1.4, colorOf(n));
    /* Khung phóng to ở góc trống phía trên bên trái: ô vuông quanh hạt nhân đang chọn. */
    const cell = Math.min(58, w * .062), lx = 62, ly = 54, cols = 5, rows = 3; p.rect(lx - 8, ly - 8, cols * cell + 16, rows * cell + 16, "#ffffff", { r: 12, line: M.ink, width: 3 });
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const nn = N(n) + i - 2, zz = n.z + 1 - j, own = LIST.filter(q => N(q) === nn && q.z === zz), hit = own.includes(n) ? n : own[0]; if (nn < 0 || zz < 0) continue; const bx = lx + i * cell, by = ly + j * cell; p.rect(bx + 2, by + 2, cell - 4, cell - 4, hit ? colorOf(hit) : "#eef1f8", { r: 7 }); if (hit) { p.text(hit.kh, bx + cell / 2, by + cell * .55, { size: cell * .4, weight: 700, color: "#ffffff" }); p.text(`${hit.a}${hit.m ? "m" : ""}`, bx + cell / 2, by + cell * .84, { size: cell * .25, weight: 600, color: "#ffffff" }); } if (hit === n) p.rect(bx, by, cell, cell, null, { r: 8, line: "#ffb300", width: 5 }); }
    const r = Math.min(74, w * .08); p.nhan(X(158) - r - 26, h - 96 - r, n.a, n.z, r, { bong: .18, dau: n.a <= 20 });
  };
  return <div className={`${styles.sim} ${styles.split}`} data-scene="troi">
    <Stage draw={draw} label={`Bảng hạt nhân, đang chọn ${n.name}: ${n.z} proton, ${n.a - n.z} neutron`} onDrag={(px, py, f) => { const { s, X, Y } = place(f.w, f.h); go(nearestNuclide(LIST, (px - X(0)) / s, (Y(0) - py) / s)); }} />
    <div className={styles.panel}>
      <p style={{ fontSize: "1.25rem" }}><strong style={{ fontSize: "1.75rem" }}><Rich text={`${sup(n.a)}${n.m ? "ᵐ" : ""}${sub(n.z)}${n.kh}`} /></strong> {upper(n.name)}: {n.z} proton, {n.a - n.z} neutron.</p>
      <p>{stable ? "Hạt nhân bền, không tự phân rã." : <>Chu kì bán rã <Rich text={hard(n.T)} />, <Rich text={spoken(n.ways)} />, thành {next === undefined ? <>{n.to} (chưa có thẻ trong kho)</> : <><Rich text={`${sup(LIST[next].a)}${sub(LIST[next].z)}${LIST[next].kh}`} /> {LIST[next].name}</>}.</>}{trail.length > 0 && ` Đã qua ${trail.length} lần phân rã.`}</p>
      <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={next === undefined} onClick={() => decay()}>Phân rã một lần</button><button type="button" className={lesson.quiet} disabled={next === undefined} onClick={() => run(at, trail)}>Chạy tới khi dừng</button></div>
      <label className={styles.slider}>Hoặc chọn theo tên<select value={at} onChange={event => go(+event.target.value)} style={{ display: "block", width: "100%", minHeight: 48, marginTop: 6, padding: "0 10px", border: "2px solid var(--text-primary)", borderRadius: 10, background: "#fff", font: "inherit" }}>{LIST.map((x, i) => <option key={nuclideId(x)} value={i}>{upper(x.name)}</option>)}</select></label>
      <div className={styles.presets} role="group" aria-label="Chỉ làm nổi một loại" style={{ gridTemplateColumns: "1fr 1fr" }}>{KINDS.map(kind => <button key={kind.id} type="button" aria-pressed={only === kind.id} onClick={() => setOnly(only === kind.id ? null : kind.id)}><span aria-hidden="true" style={{ display: "inline-block", width: 14, height: 14, marginRight: 8, borderRadius: 7, background: kind.color }} /><Rich text={kind.name} /></button>)}</div>
      {now_ ? <div><p><strong>Câu {task + 1} trong {TASKS.length}.</strong> {now_.ask}</p><div className={lesson.actions}><button type="button" className={lesson.quiet} onClick={() => setReply(now_.ok(n))}>Chọn {n.name}</button>{reply && <button type="button" className={lesson.primary} onClick={() => { setTask(task + 1); setReply(null); }}>{task + 1 < TASKS.length ? "Câu tiếp" : "Xong"}</button>}</div></div> : <p><strong>Em đã làm đủ {TASKS.length} câu.</strong> Cứ tự do khám phá bảng.</p>}
      <div role="status">{reply !== null && now_ && <p className={lesson.feedback} data-state={reply ? "right" : "wrong"}><strong>{reply ? "Đúng." : "Chưa đúng."}</strong> {reply ? `${upper(n.name)} thoả điều kiện.` : now_.hint}</p>}</div>
      <p className={lesson.hint}>{LIST.length} hạt nhân có thẻ trong kho, số liệu theo NUBASE2020 và ICRP-107. Ô xám nhạt là mọi đồng vị có trong tự nhiên. Chạm hoặc kéo ngón tay trên bảng để chọn.</p>
    </div>
  </div>;
}
