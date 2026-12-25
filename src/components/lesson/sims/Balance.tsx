"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { clamp, NEN, out, type But } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { REACTIONS, sum, SYMBOLS, type Particle } from "@/lib/lesson/sims";
import { backdrop, reveal, seconds, Stage, useCalm, type Draw } from "./Stage";
import { Nuclide } from "./Nuclide";
import lesson from "../lesson.module.css";
import styles from "./sims.module.css";

type Try = { a: number; z: number; at: number };
const kindOf = (p: Particle) => p.symbol === "n" ? "no" : p.symbol === "He" ? "alpha" : p.symbol === "H" ? "p" : "nang";
const Disc = ({ part }: { part: Particle }) => <span className={styles.disc} data-kind={kindOf(part)}>{part.count && <em>{part.count}</em>}<span><Nuclide a={part.a} z={part.z} symbol={part.symbol} /></span></span>;

export function Balance() {
  const [index, setIndex] = useState(0), [draft, setDraft] = useState({ a: "", z: "" }), [tried, setTried] = useState<Try | null>(null), [solved, setSolved] = useState<string[]>([]);
  const verdict = useRef<HTMLDivElement>(null), calm = useCalm();
  /* Bấm cân xong thì cái cân và lời nhận xét cùng nằm trong màn hình. */
  useEffect(() => { if (tried) reveal(verdict.current, calm); }, [tried, calm]);
  const item = REACTIONS[index], missing = item.right[0], a = Number(draft.a), z = Number(draft.z), ready = draft.a !== "" && draft.z !== "";
  const side = tried ? [{ ...missing, a: tried.a, z: tried.z }, ...item.right.slice(1)] : null;
  const total = { la: sum(item.left, "a"), lz: sum(item.left, "z"), ra: side ? sum(side, "a") : null, rz: side ? sum(side, "z") : null };
  const right = !!tried && total.la === total.ra && total.lz === total.rz, done = solved.includes(item.id);
  const open = (i: number) => { setIndex(i); setDraft({ a: "", z: "" }); setTried(null); };
  const set = (key: "a" | "z", value: string) => { if (/^\d{0,3}$/.test(value)) { setDraft(d => ({ ...d, [key]: value })); setTried(null); } };
  const step = (key: "a" | "z", by: number) => set(key, String(Math.min(260, Math.max(0, Number(draft[key] || 0) + by))));
  const weigh = () => {
    if (!ready) return;
    setTried({ a, z, at: seconds() });
    if (a === missing.a && z === missing.z && !done) setSolved(list => [...list, item.id]);
  };
  const scale = (p: But, t: number, now: number, whole: number, rightSide: number | null, kind: "n" | "p", name: string) => {
    const diff = rightSide === null ? 0 : whole - rightSide, settle = tried ? out((now - tried.at) / .8) : 1, turn = -clamp(diff / 14, -.24, .24) * settle + (diff && settle < 1 ? Math.sin((now - (tried?.at ?? 0)) * 16) * .05 * (1 - settle) : 0), arm = 172, dy = Math.sin(turn) * arm;
    p.nhan_(name, 0, 52, 1, { size: 30, color: kind === "p" ? "#c8283a" : "#41506b" });
    p.bong(0, 446, 150, .26); p.hop(-84, 414, 168, 28, 10, "#8a6be0", { r: 12 }); p.tru(-9, 150, 18, 268, "#a98cf0");
    p.at(0, 150, q => q.rect(-arm - 8, -8, 2 * arm + 16, 16, q.doc(0, -8, 0, 8, ["#c9b5ff", "#8a6be0"]), { r: 8 }), { turn }); p.cau(0, 150, 17, "#ffd23f");
    for (const [s, value] of [[-1, tried ? whole : null], [1, rightSide]] as const) {
      const x = s * Math.cos(turn) * arm, y = 150 + s * dy;
      p.net(g => { g.moveTo(x, y); g.lineTo(x - 66, y + 142); g.moveTo(x, y); g.lineTo(x + 66, y + 142); }, "#ffffff", 3.5);
      p.hinh(g => { g.moveTo(x - 82, y + 140); g.quadraticCurveTo(x, y + 184, x + 82, y + 140); g.closePath(); }, p.doc(x - 82, 0, x + 82, 0, ["#ffe6a1", "#ffc63d", "#e39a1c"]));
      p.nhan_(value === null ? "?" : String(value), x, y + 104, 1, { size: 40, back: value === null ? "#ffffff" : diff ? "#ffe08a" : "#b9f0cf" });
    }
    p.nv(kind, 0, 332, 44, t, { tay: false, bong: 0, dau: kind === "p" ? "+" : undefined, vui: diff ? "lo" : tried ? "cuoi" : "vui", nhin: diff > 0 ? -1 : diff < 0 ? 1 : 0 });
  };
  const draw: Draw = (p, frame) => {
    const { t, now, w } = frame;
    backdrop(p, NEN.troi, frame, 4); p.ban(30, 424, w - 60, 62, NEN.troi);
    /* Màn hẹp thì thu nhỏ hai cân, đế vẫn đứng trên mặt bàn. */
    const s = Math.min(1, w / 1000);
    for (const [x, whole, part, kind, name] of [[w * .25, total.la, total.ra, "n", "số nucleon A"], [w * .75, total.lz, total.rz, "p", "điện tích Z"]] as const)
      p.at(x, 440 * (1 - s), q => { scale(q, t, now, whole, part, kind, name); for (const [side, dx] of [["vế trái", -168], ["vế phải", 168]] as const) q.text(side, dx, 526, { size: 28, weight: 700, color: NEN.troi.ink }); }, { scale: s });
  };
  const field = (key: "a" | "z", name: string) => <div className={styles.stepper} data-kind={key === "a" ? "no" : "p"}>
    <label htmlFor={`can-${key}`}>{name}</label><button type="button" aria-label={`Giảm ${name}`} onClick={() => step(key, -1)}>–</button>
    <input id={`can-${key}`} inputMode="numeric" autoComplete="off" value={draft[key]} onChange={event => set(key, event.target.value)} />
    <button type="button" aria-label={`Tăng ${name}`} onClick={() => step(key, 1)}>+</button></div>;
  return <div className={styles.sim}>
    <div className={styles.tabs} role="group" aria-label="Chọn phản ứng">{REACTIONS.map((r, i) => <button key={r.id} type="button" aria-pressed={i === index} data-done={solved.includes(r.id)} onClick={() => open(i)}>{r.name}</button>)}</div>
    <p className={styles.story}>{item.story}</p>
    <div className={styles.equation}>
      {item.left.map((part, i) => <Fragment key={i}>{i > 0 && <b>+</b>}<Disc part={part} /></Fragment>)}<b>→</b>
      <span className={styles.disc} data-kind="tim" data-right={right}><span><Nuclide a={draft.a || "A"} z={draft.z || "Z"} symbol={ready ? SYMBOLS[z] ?? "?" : "?"} /></span></span>
      {item.right.slice(1).map((part, i) => <Fragment key={i}><b>+</b><Disc part={part} /></Fragment>)}
    </div>
    <div className={styles.panel}><div className={styles.pair}>{field("a", "Số khối A")}{field("z", "Số proton Z")}</div>
      <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={!ready || !!tried} onClick={weigh}>Cân hai vế</button>{!tried && <span className={lesson.hint}>Cộng A hai vế, cộng Z hai vế, rồi mới cân.</span>}</div></div>
    <Stage draw={draw} label={tried ? `Số nucleon: trái ${total.la}, phải ${total.ra}. Điện tích: trái ${total.lz}, phải ${total.rz}.` : "Hai cân chưa cân, vế phải còn thiếu một hạt nhân"} />
    <div className={styles.panel}>
      <div ref={verdict} role="status" className={styles.reveal}>{tried && <p className={lesson.feedback} data-state={right ? "right" : "wrong"}><strong>{right ? "Cân bằng." : "Chưa cân bằng."}</strong> Số nucleon: {total.la} {total.la === total.ra ? "=" : "≠"} {total.ra}. Điện tích: {total.lz} {total.lz === total.rz ? "=" : "≠"} {total.rz}.{right && ` ${item.note}`}</p>}</div>
      {right && index < REACTIONS.length - 1 && <div className={lesson.actions}><button type="button" className={lesson.quiet} onClick={() => open(index + 1)}>Phản ứng tiếp theo</button></div>}
      <p className={lesson.hint}>Đã cân bằng {solved.length}/{REACTIONS.length} phản ứng. Chép hai phương trình vào phiếu.</p>
    </div>
  </div>;
}
