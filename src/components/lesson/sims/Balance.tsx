"use client";

import { Fragment, useState } from "react";
import { C, clamp, out, type Pen } from "../../../../scripts/phim-hoat-hinh/hinh.mjs";
import { tag } from "../../../../scripts/phim-hoat-hinh/do-vat.mjs";
import { REACTIONS, sum, SYMBOLS, type Particle } from "@/lib/lesson/sims";
import { seconds, Stage, type Draw } from "./Stage";
import { Nuclide } from "./Nuclide";
import lesson from "../lesson.module.css";
import styles from "./sims.module.css";

type Try = { a: number; z: number; at: number };
const kindOf = (p: Particle) => p.symbol === "n" ? "no" : p.symbol === "He" ? "alpha" : p.symbol === "H" ? "p" : "nang";
const Disc = ({ part }: { part: Particle }) => <span className={styles.disc} data-kind={kindOf(part)}>{part.count && <em>{part.count}</em>}<span><Nuclide a={part.a} z={part.z} symbol={part.symbol} /></span></span>;

export function Balance() {
  const [index, setIndex] = useState(0), [draft, setDraft] = useState({ a: "", z: "" }), [tried, setTried] = useState<Try | null>(null), [solved, setSolved] = useState<string[]>([]);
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
  const scale = (p: Pen, cx: number, t: number, now: number, whole: number, rightSide: number | null, kind: "no" | "p", name: string) => {
    const left = tried ? whole : null, diff = rightSide === null ? 0 : whole - rightSide, settle = tried ? out((now - tried.at) / .8) : 1, turn = -clamp(diff / 14, -.24, .24) * settle + (diff && settle < 1 ? Math.sin((now - (tried?.at ?? 0)) * 16) * .05 * (1 - settle) : 0), arm = 168, dy = Math.sin(turn) * arm;
    p.text(name, cx, 58, { size: 30, weight: 700 });
    p.path([[cx, 150], [cx, 428]], null, { line: C.ink, width: 12 }); p.rect(cx - 74, 420, 148, 26, "#94693f", { r: 8, line: C.ink, width: 5 });
    p.path([[cx - Math.cos(turn) * arm, 150 - dy], [cx + Math.cos(turn) * arm, 150 + dy]], null, { line: C.ink, width: 10 }); p.circle(cx, 150, 13, C.gamma, { line: C.ink, width: 5 });
    for (const [s, value] of [[-1, left], [1, rightSide]] as const) {
      const x = cx + s * Math.cos(turn) * arm, y = 150 + s * dy;
      p.path([[x, y], [x - 62, y + 142]], null, { line: C.ink, width: 3 }); p.path([[x, y], [x + 62, y + 142]], null, { line: C.ink, width: 3 }); p.rect(x - 74, y + 140, 148, 18, "#8fa3a6", { r: 8, line: C.ink, width: 4 });
      tag(p, value === null ? "?" : String(value), x, y + 104, 1, { size: 36, back: value === null ? C.white : diff ? "#fbeab9" : "#cfe8dd" });
    }
    p.hero(kind, cx, 386 - 126, 34, t, { limbs: false, shadow: false, sign: kind === "p" ? "+" : undefined, mood: diff ? "lo" : "vui", look: diff > 0 ? -1 : diff < 0 ? 1 : 0 });
  };
  const draw: Draw = (p, { t, now, w, h }) => {
    p.rect(0, 0, w, h, "#e6ebe4"); p.rect(0, 440, w, h - 440, "#c5cfc4"); p.path([[0, 440], [w, 440]], null, { line: C.ink, width: 5 });
    /* Màn hẹp thì thu nhỏ hai cân, đế vẫn đứng trên mặt bàn. */
    const s = Math.min(1, w / 1000);
    for (const [x, whole, part, kind, name] of [[w * .25, total.la, total.ra, "no", "số nucleon A"], [w * .75, total.lz, total.rz, "p", "điện tích Z"]] as const)
      p.at(x, 440 * (1 - s), q => { scale(q, 0, t, now, whole, part, kind, name); q.text("vế trái", -168, 500, { size: 26 }); q.text("vế phải", 168, 500, { size: 26 }); }, { scale: s });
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
      <div role="status">{tried && <p className={lesson.feedback} data-state={right ? "right" : "wrong"}><strong>{right ? "Cân bằng." : "Chưa cân bằng."}</strong> Số nucleon: {total.la} {total.la === total.ra ? "=" : "≠"} {total.ra}. Điện tích: {total.lz} {total.lz === total.rz ? "=" : "≠"} {total.rz}.{right && ` ${item.note}`}</p>}</div>
      {right && index < REACTIONS.length - 1 && <div className={lesson.actions}><button type="button" className={lesson.quiet} onClick={() => open(index + 1)}>Phản ứng tiếp theo</button></div>}
      <p className={lesson.hint}>Đã cân bằng {solved.length}/{REACTIONS.length} phản ứng. Chép hai phương trình vào phiếu.</p>
    </div>
  </div>;
}
