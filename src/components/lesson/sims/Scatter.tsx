"use client";

import { useMemo, useState } from "react";
import { C, mix, out, type Point, type Tint } from "../../../../scripts/phim-hoat-hinh/hinh.mjs";
import { arrow, glow } from "../../../../scripts/phim-hoat-hinh/do-vat.mjs";
import { BEAM, bendOf, fireBeam, markAt, MAX_B, scatterAngle, trajectory, type Bend, type Mark } from "@/lib/lesson/sims";
import { seconds, Stage, useCalm, useLater, type Draw } from "./Stage";
import lesson from "../lesson.module.css";
import styles from "./sims.module.css";

const S = 2.35, REACH = 340, HOME = 74, FLY = 2.3, POUR = 4;
const GOLD: Tint = { base: "#c9971f", proton: "#f1cc63", neutron: "#efe3c0", face: "#e6b943" };
const GUESS: { id: Bend; name: string; about: string }[] = [
  { id: "thang", name: "Gần như đi thẳng", about: "lệch dưới 30°" }, { id: "lech", name: "Lệch sang bên", about: "từ 30° tới 90°" }, { id: "bat", name: "Bật ngược", about: "lệch quá 90°" }];
const nameOf = (id: Bend) => GUESS.find(g => g.id === id)!.name.toLowerCase();
type Shot = { b: number; angle: number; guess: Bend; marks: Mark[] };
type Volley = ReturnType<typeof fireBeam>;
const sky = (p: Parameters<Draw>[0], w: number, h: number) => { p.rect(0, 0, w, h, C.plate); for (let i = 0; i < 60; i++) p.circle((i * .7548776662) % 1 * w, (i * .5698402909) % 1 * h, 1.2 + (i % 3) * .6, "rgba(223,229,226,.28)"); };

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
  const draw: Draw = (p, { t, now, w, h }) => {
    const cx = w * .56, cy = h * .54, X = (x: number) => cx + x * S, Y = (y: number) => cy - y * S;
    sky(p, w, h); glow(p, cx, cy, 190, "#f6c652", .34);
    p.path([[0, cy], [w, cy]], null, { line: "rgba(169,185,184,.34)", width: 2, dash: [4, 12] });
    lines.forEach((line, i) => p.at(0, 0, q => q.path(line.map((m): Point => [X(m.x), Y(m.y)]), null, { line: C.alpha, width: 5 }), { alpha: i === lines.length - 1 && !run ? 1 : .32 }));
    const wait = !run, y = Y(b);
    if (wait) {
      p.path([[HOME, y], [w, y]], null, { line: "rgba(255,111,80,.6)", width: 3, dash: [12, 14] });
      if (b > 6) { arrow(p, w * .3, (y + cy) / 2, w * .3, y + 4, C.paper, 4); arrow(p, w * .3, (y + cy) / 2, w * .3, cy - 4, C.paper, 4); }
      p.text(`b = ${b} fm`, w * .3 + 16, (y + cy) / 2 + 10, { size: 28, weight: 700, color: C.paper, align: "left" });
      p.hero("an", HOME, y, 25, t, { limb: C.silver, shadow: false, look: 1, arms: .3 });
    }
    p.hero("bi", cx, cy, 40, t, { tint: GOLD, limbs: false, shadow: false, mood: run ? "sung" : "vui", look: -.7 });
    if (run) {
      const from = run.marks.findIndex(m => X(m.x) >= HOME) / run.marks.length, k = Math.min(1, (now - run.start) / FLY), at = markAt(run.marks, mix(from, 1, k));
      p.path(run.marks.filter((m, i) => m.t <= at.t && i % 6 === 0 && X(m.x) >= HOME - 2).map((m): Point => [X(m.x), Y(m.y)]), null, { line: C.alpha, width: 5 });
      p.hero("an", X(at.x), Y(at.y), 25, t, { limbs: false, shadow: false, mood: Math.hypot(at.x, at.y) < 90 ? "sung" : "vui", look: 1 });
    }
    if (last && !run) {
      const r = 70, x = w - r - 26, base = h - 34, a = last.angle * Math.PI / 180;
      p.path([[x - r, base], [x + r, base]], null, { line: C.muted, width: 3 });
      p.g.beginPath(); p.g.moveTo(x, base); p.g.arc(x, base, r * .72, 0, -a, true); p.g.closePath(); p.g.fillStyle = "rgba(246,198,82,.4)"; p.g.fill();
      arrow(p, x, base, x + Math.cos(a) * r, base - Math.sin(a) * r, C.alpha, 6);
      p.text(`${Math.round(last.angle)}°`, x, base - r - 16, { size: 38, weight: 700, color: C.gamma });
    }
  };
  return <div className={styles.split} data-scene="toi">
    <Stage draw={draw} label={`Hạt α bay cách tâm hạt nhân vàng ${b} fm. ${last ? `Lần bắn gần nhất lệch ${Math.round(last.angle)} độ.` : ""}`} onDrag={run ? undefined : (_, y, { h }) => setB(Math.round(Math.min(MAX_B, Math.max(0, (h * .54 - y) / S))))} />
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
    return (run?.angles ?? []).flatMap((angle, i) => angle < 4 && ++straight > 260 ? [] : [{ angle: (i % 2 ? 1 : -1) * angle * Math.PI / 180, at: i / BEAM, back: angle > 90, r: (i * 7) % 11 - 6 }]);
  }, [run]);
  const draw: Draw = (p, { t, now, w, h }) => {
    const cx = w * (w < 900 ? .61 : .56), cy = h * .5, R = Math.min(220, w * .3), k = run ? Math.min(1, (now - run.start) / POUR) : 0;
    sky(p, w, h);
    p.g.beginPath(); p.g.arc(cx, cy, R, -Math.PI * .93, Math.PI * .93); p.g.strokeStyle = "#3b4f55"; p.g.lineWidth = 26; p.g.stroke();
    if (k > 0) glow(p, cx + R, cy, 90, "#ffd98a", .9 * Math.min(1, k * 2));
    p.rect(cx - 7, cy - R * .44, 14, R * .88, C.gamma, { r: 3, line: C.ink, width: 4 });
    p.rect(26, cy - 54, 116, 108, "#55636b", { r: 14, line: C.muted, width: 4 }); p.rect(138, cy - 15, 34, 30, "#7d8a8b", { r: 4, line: C.muted, width: 4 });
    if (run && k < 1) for (let i = 0; i < 16; i++) { const f = (t * 1.4 + i / 16) % 1; p.circle(mix(176, cx, f), cy + ((i * 37) % 120 - 60) * f, 5, C.alpha); }
    for (const dot of dots) if (dot.at <= k) p.circle(cx + Math.cos(dot.angle) * (R + dot.r), cy - Math.sin(dot.angle) * (R + dot.r), dot.back ? 8 : 3, dot.back ? C.alpha : "#ffe9a8");
    for (const dot of dots) if (dot.back && dot.at <= k) { p.path([[cx, cy], [cx + Math.cos(dot.angle) * (R - 20), cy - Math.sin(dot.angle) * (R - 20)]], null, { line: C.alpha, width: 4 }); p.circle(cx + Math.cos(dot.angle) * R, cy - Math.sin(dot.angle) * R, 8 + 14 * out((k - dot.at) * 6), null, { line: C.alpha, width: 3 }); }
    p.text("nguồn α", 84, cy + 90, { size: 25, color: C.muted }); p.text("lá vàng", cx, cy + R * .44 + 36, { size: 25, color: C.muted }); p.text("màn quan sát", cx, cy - R - 24, { size: 25, color: C.muted });
  };
  const show = (n: number) => busy ? "…" : n.toLocaleString("vi-VN").replace(".", " ");
  return <div className={styles.split} data-scene="toi">
    <Stage draw={draw} label={run && !busy ? `Trong 10 000 hạt, ${run.straight} hạt đi gần thẳng, ${run.back} hạt bật ngược.` : "Nguồn α, lá vàng và màn quan sát hình vòng cung"} />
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
