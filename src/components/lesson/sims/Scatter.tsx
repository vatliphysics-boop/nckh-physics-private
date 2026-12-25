"use client";

import { useMemo, useState } from "react";
import { clamp, M, mix, mo, NEN, out, type But, type Point } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { buongTanXa, diemMan, duongBay } from "../../../../scripts/phim-hoat-hinh/dung-cu.mjs";
import { BEAM, bendOf, fireBeam, markAt, MAX_B, scatterAngle, trajectory, type Bend, type Mark } from "@/lib/lesson/sims";
import { backdrop, seconds, Stage, useCalm, useLater, type Draw } from "./Stage";
import lesson from "../lesson.module.css";
import styles from "./sims.module.css";

const S = 2.35, REACH = 340, HOME = 74, FLY = 2.3, POUR = 4, TRACE = "#ff7a6b", GOLD = "#ffd86b";
const line = (p: But, points: Point[], color: string, width: number, dash?: number[]) => { if (points.length > 1) p.net(g => points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)), color, width, { dash }); };
const GUESS: { id: Bend; name: string; about: string }[] = [
  { id: "thang", name: "Gần như đi thẳng", about: "lệch dưới 30°" }, { id: "lech", name: "Lệch sang bên", about: "từ 30° tới 90°" }, { id: "bat", name: "Bật ngược", about: "lệch quá 90°" }];
const nameOf = (id: Bend) => GUESS.find(g => g.id === id)!.name.toLowerCase();
type Shot = { b: number; angle: number; guess: Bend; marks: Mark[] };
type Volley = ReturnType<typeof fireBeam>;

export function Scatter() {
  const [view, setView] = useState<"gan" | "ca">("gan");
  return <div className={styles.sim}>
    <div className={styles.tabs} role="group" aria-label="Chọn cách nhìn">
      <button type="button" aria-pressed={view === "gan"} onClick={() => setView("gan")}>Bắn từng hạt vào một hạt nhân vàng</button>
      <button type="button" aria-pressed={view === "ca"} onClick={() => setView("ca")}>Bắn cả chùm vào lá vàng</button>
    </div>
    {view === "gan" ? <OneByOne /> : <Beam />}
  </div>;
}

function OneByOne() {
  const [b, setB] = useState(60), [guess, setGuess] = useState<Bend | null>(null), [shots, setShots] = useState<Shot[]>([]);
  const [run, setRun] = useState<(Shot & { start: number }) | null>(null);
  const later = useLater(), calm = useCalm(), last = shots[shots.length - 1];
  const fire = () => {
    if (!guess) return;
    const shot: Shot = { b, angle: scatterAngle(b), guess, marks: trajectory(b, REACH) };
    setRun({ ...shot, start: seconds() });
    later(() => { setShots(list => [...list, shot].slice(-6)); setRun(null); setGuess(null); }, calm ? 60 : FLY * 1000);
  };
  const lines = useMemo(() => shots.map(shot => shot.marks.filter((_, i) => i % 6 === 0)), [shots]);
  const draw: Draw = (p, frame) => {
    const { t, now, w, h } = frame, cx = w * .56, cy = h * .54, X = (x: number) => cx + x * S, Y = (y: number) => cy - y * S;
    backdrop(p, NEN.dem, frame, 3); p.quang(cx, cy, 240, "#ff8a5c", .55);
    [78, 128, 186].forEach(r => p.net(g => g.arc(cx, cy, r, 0, 7), mo("#ff9b7a", .3), 2.5, { dash: [8, 11] }));
    line(p, [[0, cy], [w, cy]], mo("#93a6e8", .45), 2, [4, 12]);
    lines.forEach((marks, i) => line(p, marks.map((m): Point => [X(m.x), Y(m.y)]), mo(TRACE, i === lines.length - 1 && !run ? 1 : .35), 5));
    const y = Y(b);
    if (!run) {
      line(p, [[HOME, y], [w, y]], mo(TRACE, .6), 3, [12, 14]);
      if (b > 6) for (const end of [y + 4, cy - 4]) p.mui(w * .3, (y + cy) / 2, w * .3, end, 1, { w: 5, color: GOLD });
      p.text(`b = ${b} fm`, Math.max(196, w * .3), y - 18, { size: 29, weight: 700, color: GOLD });
      p.nv("an", HOME, y, 29, t, { nhin: 1, bong: 0, gio: .3 });
    }
    p.nhan(cx, cy, 197, 79, 44); p.dau(cx, cy, 44, "+");
    if (run) {
      const from = run.marks.findIndex(m => X(m.x) >= HOME) / run.marks.length, k = Math.min(1, (now - run.start) / FLY), at = markAt(run.marks, mix(from, 1, k)), near = Math.hypot(at.x, at.y) < 90;
      line(p, run.marks.filter((m, i) => m.t <= at.t && i % 6 === 0 && X(m.x) >= HOME - 2).map((m): Point => [X(m.x), Y(m.y)]), TRACE, 5);
      p.nv("an", X(at.x), Y(at.y), 29, t, { tay: false, bong: 0, vui: near ? "sung" : "vui", nhin: 1 });
    }
    if (last && !run) {
      const r = 74, x = w - r - 40, base = h - 40, a = last.angle * Math.PI / 180;
      p.rect(x - r - 20, base - r - 66, 2 * r + 40, r + 88, mo("#ffffff", .96), { r: 20 }); line(p, [[x - r, base], [x + r, base]], "#c9d3e6", 4);
      p.hinh(g => { g.moveTo(x, base); g.arc(x, base, r * .74, 0, -a, true); g.closePath(); }, mo(GOLD, .8));
      p.mui(x, base, x + Math.cos(a) * r, base - Math.sin(a) * r, 1, { w: 8, color: M.do });
      p.text(`${Math.round(last.angle)}°`, x, base - r - 18, { size: 40, weight: 700, color: M.ink });
    }
  };
  return <div className={styles.split} data-scene="toi">
    <Stage draw={draw} started={run?.start} label={`Hạt α bay cách tâm hạt nhân vàng ${b} fm. ${last ? `Lần bắn gần nhất lệch ${Math.round(last.angle)} độ.` : ""}`} onDrag={run ? undefined : (_, y, { h }) => setB(Math.round(Math.min(MAX_B, Math.max(0, (h * .54 - y) / S))))} />
    <div className={styles.panel}>
      <label className={styles.slider}>Đường bay cách tâm hạt nhân <b>b = {b} fm</b>
        <input type="range" min={0} max={MAX_B} value={b} disabled={!!run} onChange={event => setB(+event.target.value)} /></label>
      <fieldset className={styles.guess}><legend>Em đoán hạt sẽ đi thế nào?</legend>
        {GUESS.map(g => <button key={g.id} type="button" aria-pressed={(run?.guess ?? guess) === g.id} disabled={!!run} onClick={() => setGuess(g.id)}><b>{g.name}</b><span>{g.about}</span></button>)}
      </fieldset>
      <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={!guess || !!run} onClick={fire}>{run ? "Đang bay…" : "Bắn hạt α"}</button>
        {!guess && !run && <span className={lesson.hint}>{last ? "Đổi b rồi đoán lần nữa." : "Kéo hạt α hoặc thanh trượt để đổi b, rồi đoán."}</span>}</div>
      <div role="status">{last && !run && <p className={lesson.feedback} data-state={bendOf(last.angle) === last.guess ? "right" : "wrong"}><strong>Hạt lệch {Math.round(last.angle)}°.</strong> {bendOf(last.angle) === last.guess ? "Đúng như em đoán." : `Em đoán ${nameOf(last.guess)}, nhưng hạt ${nameOf(bendOf(last.angle))}.`}</p>}</div>
      {shots.length > 0 && <table className={styles.log}><caption>Các lần em đã bắn</caption>
        <thead><tr><th scope="col">b (fm)</th><th scope="col">Góc lệch</th><th scope="col">Em đoán</th></tr></thead>
        <tbody>{shots.map((s, i) => <tr key={i}><td>{s.b}</td><td>{Math.round(s.angle)}°</td><td>{nameOf(s.guess)} {bendOf(s.angle) === s.guess ? "✓" : "✗"}</td></tr>)}</tbody></table>}
      <p className={lesson.hint}>1 fm = 10<sup>–15</sup> m. Hạt α có động năng 7,7 MeV. Hạt nhân và hạt α được phóng to cho dễ nhìn.</p>
    </div>
  </div>;
}

function Beam() {
  const [run, setRun] = useState<(Volley & { start: number }) | null>(null), [busy, setBusy] = useState(false), [backs, setBacks] = useState<number[]>([]);
  const later = useLater(), calm = useCalm();
  const fire = () => {
    const volley = fireBeam(Math.random), length = calm ? .06 : POUR;
    setRun({ ...volley, start: seconds() - (calm ? POUR : 0) }); setBusy(true);
    later(() => { setBusy(false); setBacks(list => [...list, volley.back].slice(-8)); }, length * 1000);
  };
  /* Hạt đi gần thẳng quá nhiều nên chỉ vẽ một phần, phần còn lại hiện bằng vệt sáng. */
  const dots = useMemo(() => {
    let straight = 0;
    return (run?.angles ?? []).flatMap((angle, i) => angle < 4 && ++straight > 200 ? [] : [{ angle: (i % 2 ? 1 : -1) * Math.min(158, angle), at: i / BEAM, back: angle > 90, tall: (i * 37) % 44 - 22 }]);
  }, [run]);
  const draw: Draw = (p, frame) => {
    const { t, now, w, h } = frame, k = run ? Math.min(1, (now - run.start) / POUR) : 0, s = Math.min(w / 1270, h / 560), size = clamp(21 / s, 26, 44), c = NEN.vang;
    backdrop(p, c, frame, 5);
    p.at((w - 1270 * s) / 2, (h - 560 * s) / 2 + 6 * s, q => {
      q.ban(40, 430, 1200, 112, c);
      buongTanXa(q, c, t, { hop: 1, la: 1, man: 1, chuong: 1 }, { chum: run && k < 1 ? 1 : 0, giua: z => { if (run && k < 1) for (let i = 0; i < 12; i++) { const f = (t * .9 + i / 12) % 1 * 2, lech = (i * 7) % 26 - 13; z.vet([-.12, -.08, -.04, 0].map(d => duongBay((i * 13) % 11 - 5, Math.max(0, f + d), lech)), M.p, 9); const [x, y] = duongBay((i * 13) % 11 - 5, f, lech); z.cau(x, y, 8, M.p); } } });
      if (k > 0) { const [x, y] = diemMan(0); q.quang(x, y, 96, "#35e07a", Math.min(1, k * 3)); }
      for (const dot of dots) if (dot.at <= k && !dot.back) { const [x, y] = diemMan(dot.angle, dot.tall); q.circle(x, y, 4.5, "#0fa855"); }
      for (const dot of dots) if (dot.back && dot.at <= k) { const [x, y] = diemMan(dot.angle), [fx, fy] = duongBay(0, 1), age = (k - dot.at) * 6; line(q, [[fx, fy], [x, y]], M.do, 7); q.quang(x, y, 60, M.do, .9); q.cau(x, y, 10, M.do); if (age < 1) q.net(g => g.arc(x, y, 12 + 40 * out(age), 0, 7), mo(M.do, 1 - age), 4); }
      q.nhan_("nguồn α", 160, 520 + size * .5, 1, { size }); q.nhan_("lá vàng", 760, 156 - size * .4, 1, { size }); q.nhan_("màn huỳnh quang", s < .7 ? 940 : 1040, 526 + size * .5, 1, { size });
    }, { scale: s });
  };
  const show = (n: number) => busy ? "…" : n.toLocaleString("vi-VN").replace(".", " ");
  return <div className={styles.split} data-scene="vang">
    <Stage draw={draw} started={run?.start} label={run && !busy ? `Trong 10 000 hạt, ${run.straight} hạt đi gần thẳng, ${run.back} hạt bật ngược.` : "Nguồn α, lá vàng và màn huỳnh quang đặt trong buồng chân không"} />
    <div className={styles.panel}>
      <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={busy} onClick={fire}>{busy ? "Đang bắn…" : "Bắn 10 000 hạt α"}</button><span className={lesson.hint}>Đoán trước: bao nhiêu hạt bật ngược lại?</span></div>
      <dl className={styles.figures}>
        <div><dt>đi gần thẳng, lệch dưới 10°</dt><dd>{run ? show(run.straight) : "?"}</dd></div>
        <div><dt>lệch từ 10° tới 90°</dt><dd>{run ? show(run.bent) : "?"}</dd></div>
        <div data-hot="true"><dt>bật ngược, lệch quá 90°</dt><dd>{run ? show(run.back) : "?"}</dd></div>
      </dl>
      {backs.length > 1 && <p className={lesson.hint} role="status">Số hạt bật ngược qua các lần bắn: {backs.join(", ")}.</p>}
      <p className={lesson.hint}>Mô hình coi lá vàng rất mỏng, mỗi hạt chỉ gặp một hạt nhân. Số hạt bật ngược thay đổi ngẫu nhiên giữa các lần.</p>
    </div>
  </div>;
}
