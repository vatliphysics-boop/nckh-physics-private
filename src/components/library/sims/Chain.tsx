"use client";

import { useState } from "react";
import { M, mix, NEN, out } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { backdrop, seconds, Stage, useCalm, type Draw } from "@/components/lesson/sims/Stage";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { rayBetween, URANIUM_CHAIN as CHAIN } from "@/lib/library/sims";
import { sub, sup } from "@/lib/library/items";
import { Rich } from "@/components/lesson/Rich";

const name = (i: number) => `${sup(CHAIN[i].a)}${sub(CHAIN[i].z)}${CHAIN[i].kh}`;
/** Mười bốn bước từ uranium-238 tới chì-206 trên bản đồ số khối và số proton. Học sinh nhìn hai hạt nhân liền nhau rồi nói tia nào vừa bay ra. */
export function Chain() {
  const [step, setStep] = useState(0), [right, setRight] = useState(0), [last, setLast] = useState<{ ok: boolean; ray: string } | null>(null), [at, setAt] = useState(-9), calm = useCalm(), end = step === CHAIN.length - 1;
  const answer = (ray: string) => { const real = rayBetween(CHAIN[step], CHAIN[step + 1]), ok = ray === real; setLast({ ok, ray: real }); if (ok) setRight(right + 1); setStep(step + 1); setAt(calm ? -9 : seconds()); };
  const draw: Draw = (p, frame) => {
    const { t, now, w, h } = frame, X = (z: number) => mix(70, w - 60, (z - 81.4) / 10.9), Y = (a: number) => mix(h - 62, 62, (a - 205) / 34), k = out((now - at) / .9), n = CHAIN[step], from = CHAIN[Math.max(0, step - 1)];
    backdrop(p, NEN.dem, frame, 5);
    for (let z = 82; z <= 92; z++) { p.net(g => { g.moveTo(X(z), 34); g.lineTo(X(z), h - 44); }, "rgba(170,190,255,.14)", 1.5); if (w > 560 || z % 2 === 0) p.text(z, X(z), h - 18, { size: 19, color: "#b6c2e8", weight: 600 }); }
    for (let a = 206; a <= 238; a += 4) { p.net(g => { g.moveTo(56, Y(a)); g.lineTo(w - 30, Y(a)); }, "rgba(170,190,255,.14)", 1.5); p.text(a, 50, Y(a) + 6, { size: 18, color: "#b6c2e8", weight: 600, align: "right" }); }
    for (let i = 1; i <= step; i++) { const u = CHAIN[i - 1], v = CHAIN[i], e = i === step ? k : 1; p.mui(X(u.z), Y(u.a), mix(X(u.z), X(v.z), e), mix(Y(u.a), Y(v.a), e), 1, { w: 6, color: rayBetween(u, v) === "α" ? "#ff8f7d" : "#7ab6ff" }); }
    CHAIN.forEach((c, i) => { if (i > step) p.circle(X(c.z), Y(c.a), 6, "rgba(200,215,255,.32)"); else if (i < step) p.nhan(X(c.z), Y(c.a), 24, 11, 13); });
    const x = mix(X(from.z), X(n.z), k), y = mix(Y(from.a), Y(n.a), k), r = Math.min(40, w * .07); p.quang(x, y, r * 2, end ? "#8ce8c0" : "#ff8a5c", .5); p.nv("nn", x, y, r, t, { A: 60, Z: 25, tay: false, bong: 0, vui: end ? "cuoi" : k < 1 ? "sung" : "lo" });
    if (last && k < 1) { const alpha = last.ray === "α"; if (alpha) p.nhan(mix(X(from.z), X(from.z) + 190, k), Y(from.a) - 60 * k, 4, 2, 17); else p.cau(mix(X(from.z), X(from.z) - 190, k), Y(from.a) - 70 * k, 11, M.e); }
    p.nhan_(n.ten, Math.max(96, Math.min(w - 100, x)), Math.min(h - 78, y + r + 34), 1, { size: 24 }); p.text("số khối A", 58, 26, { size: 18, color: "#dfe7ff", align: "left", weight: 600 }); p.text("số proton Z", w - 30, h - 44, { size: 18, color: "#dfe7ff", align: "right", weight: 600 });
  };
  return <div className={`${styles.sim} ${styles.split}`} data-scene="toi">
    <Stage draw={draw} label={`Bản đồ chuỗi phân rã, đang ở ${CHAIN[step].ten}, bước ${step} trong 14`} />
    <div className={styles.panel}>
      {!end ? <><p>Bước {step + 1} trong 14. <strong>{CHAIN[step].ten[0].toUpperCase() + CHAIN[step].ten.slice(1)}</strong> có chu kì bán rã {CHAIN[step].T.replace(/ /g, "\u00a0")}.</p>
        <p className={styles.equation} style={{ fontSize: "1.75rem", fontWeight: 600 }}><Rich text={`${name(step)} → ${name(step + 1)} + ?`} /></p>
        <fieldset className={styles.guess} style={{ gridTemplateColumns: "1fr 1fr" }}><legend>Tia nào vừa bay ra?</legend>{["α", "β⁻"].map(ray => <button key={ray} type="button" onClick={() => answer(ray)}><b>Tia <Rich text={ray} /></b></button>)}</fieldset></>
        : <p className={lesson.feedback} data-state="right"><strong>Tới chì-206, hạt nhân bền.</strong> Em đúng {right} trong 14 bước. Cả chuỗi có 8 lần phát α và 6 lần phát β⁻.</p>}
      <div role="status">{last && <p className={lesson.feedback} data-state={last.ok ? "right" : "wrong"}><strong>{last.ok ? "Đúng." : "Chưa đúng."}</strong> {last.ray === "α" ? "Số khối giảm 4, số proton giảm 2: tia α." : <>Số khối giữ nguyên, số proton tăng 1: tia <Rich text="β⁻" />.</>}</p>}</div>
      {step > 0 && <div className={lesson.actions}><button type="button" className={lesson.quiet} onClick={() => { setStep(0); setRight(0); setLast(null); setAt(-9); }}>Đi lại từ đầu</button></div>}
      <p className={lesson.hint}>Chỉ vẽ nhánh chính. Mũi tên đỏ là α, mũi tên xanh là <Rich text="β⁻" />.</p>
    </div>
  </div>;
}
