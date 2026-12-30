"use client";

import { useState } from "react";
import { NEN } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { backdrop, Stage, type Draw } from "@/components/lesson/sims/Stage";
import { Nuclide } from "@/components/lesson/sims/Nuclide";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { radiusFm, SIZES } from "@/lib/library/sims";
import { vn } from "@/lib/library/items";

const GUESS = ["2 lần", "4 lần", "8 lần"];
/** Đặt hai hạt nhân cạnh nhau, vẽ cùng một tỉ lệ. Số nucleon gấp tám mà bán kính chỉ gấp đôi. */
export function Sizes() {
  const [guess, setGuess] = useState<string | null>(null), [left, setLeft] = useState(0), [right, setRight] = useState(3), a = SIZES[left], b = SIZES[right], Ra = radiusFm(a.a), Rb = radiusFm(b.a), big = Math.max(a.a, b.a), small = Math.min(a.a, b.a), times = big / small, wide = Math.max(Ra, Rb) / Math.min(Ra, Rb);
  const draw: Draw = (p, frame) => {
    const { t, w, h } = frame, unit = Math.min(h * .3, w * .21) / Math.max(Ra, Rb, 4.2), y = h * .47;
    backdrop(p, NEN.vang, frame, 3);
    ([[a, Ra, w * .27], [b, Rb, w * .73]] as const).forEach(([n, R, x]) => { const r = R * unit; p.bong(x, y + r * 1.2, r, .22); p.nhan(x, y, n.a, n.z, r, { quay: t * .4, nghieng: .35, tach: .0001 }); const Y = y + r + 40; p.net(g => { g.moveTo(x - r, Y - 9); g.lineTo(x - r, Y + 9); g.moveTo(x - r, Y); g.lineTo(x + r, Y); g.moveTo(x + r, Y - 9); g.lineTo(x + r, Y + 9); }, "#4a2c0a", 4); p.nhan_(`2R = ${vn(2 * R, 1)}·10^(-15) m`, x, Y + 34, 1, { size: 22 }); });
    p.text("cùng một tỉ lệ", w / 2, h - 20, { size: 20, color: "#4a2c0a", weight: 600 });
  };
  const choose = (value: number, set: (i: number) => void, name: string) => <div className={styles.presets} style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }} role="group" aria-label={name}>{SIZES.map((x, i) => <button key={x.kh} type="button" aria-pressed={i === value} disabled={!guess} onClick={() => set(i)}><Nuclide a={x.a} z={x.z} symbol={x.kh} /></button>)}</div>;
  return <div className={`${styles.sim} ${styles.split}`} data-scene="vang">
    <Stage draw={draw} label={`Hạt nhân ${a.kh} có ${a.a} nucleon và ${b.kh} có ${b.a} nucleon, vẽ cùng tỉ lệ`} />
    <div className={styles.panel}>
      <fieldset className={styles.guess}><legend>Sulfur-32 có số nucleon gấp 8 lần helium-4. Bán kính gấp mấy lần?</legend>{GUESS.map(x => <button key={x} type="button" aria-pressed={guess === x} onClick={() => setGuess(x)}><b>{x}</b></button>)}</fieldset>
      <div role="status">{guess && <p className={lesson.feedback} data-state={guess === GUESS[0] ? "right" : "wrong"}><strong>{guess === GUESS[0] ? "Đúng, chỉ gấp đôi." : "Chỉ gấp đôi thôi."}</strong> Nucleon xếp thành khối cầu nên bán kính tỉ lệ với căn bậc ba của A, mà căn bậc ba của 8 là 2.</p>}</div>
      <p><strong>Hạt nhân bên trái</strong></p>{choose(left, setLeft, "Hạt nhân bên trái")}
      <p><strong>Hạt nhân bên phải</strong></p>{choose(right, setRight, "Hạt nhân bên phải")}
      <dl className={styles.figures} style={{ gridTemplateColumns: "1fr 1fr" }}><div><dt>lần số nucleon</dt><dd>{vn(times, times % 1 ? 1 : 0)}</dd></div><div><dt>lần bán kính</dt><dd>{vn(wide, 2)}</dd></div></dl>
      <p className={lesson.hint}>R = 1,2·10⁻¹⁵·A<sup>1/3</sup> (m). Vì thể tích tỉ lệ với A nên khối lượng riêng của mọi hạt nhân gần như nhau.</p>
    </div>
  </div>;
}
