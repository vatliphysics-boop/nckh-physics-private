"use client";

import { useState } from "react";
import { clamp, mix, NEN, out } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { backdrop, seconds, Stage, useCalm, type Draw } from "@/components/lesson/sims/Stage";
import { Nuclide } from "@/components/lesson/sims/Nuclide";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { FISSION } from "@/lib/library/sims";

const { target, middle, light, heavy, free } = FISSION, GUESS = ["Tăng", "Giảm", "Không đổi"];
const STEPS = [
  { go: "Bắn neutron", say: "Một neutron chậm đang tới gần uranium-235." },
  { go: "Xem tiếp", say: "Uranium-235 nuốt neutron, thành uranium-236. Nó thừa năng lượng nên rung lên." },
  { go: "Xem lúc vỡ", say: "Hạt nhân kéo dài ra rồi thắt lại ở giữa, giống quả tạ." },
  { go: "", say: "Vỡ thành yttrium-95 và iodine-138, bắn ra mấy neutron và toả năng lượng." },
];
/** Một uranium-235 nuốt neutron rồi vỡ đôi, đi từng bước. Đoán trước tổng số nucleon, tới bước cuối thì đếm neutron bay ra để kiểm. */
export function Split() {
  const [guess, setGuess] = useState<string | null>(null), [step, setStep] = useState(0), [at, setAt] = useState(-9), [count, setCount] = useState<number | null>(null), calm = useCalm();
  const go = (to: number) => { setStep(to); setCount(null); setAt(calm ? -99 : seconds()); };
  const draw: Draw = (p, frame) => {
    const { t, now, w, h } = frame, s = now - at, x = w / 2, y = h * .47, R = Math.min(128, w * .17), rL = R * Math.cbrt(light.a / middle.a), rH = R * Math.cbrt(heavy.a / middle.a), shake = Math.sin(t * 41) * 3;
    backdrop(p, NEN.dem, frame, 9);
    if (step < 2) {
      const k = step ? clamp(s / .8) : 0, hit = step && s > .8; if (hit) { p.quang(x, y, R * 1.9, "#ff8a5c", .5); p.loe(x, y, (s - .8) / .7, "#ffe27a", 130); }
      p.nv("nn", x, y, R, t, { A: hit ? middle.a : target.a, Z: target.z, vui: hit ? "lo" : step ? "sung" : "vui", rung: hit ? 3 : 0, bong: 0, nhin: hit ? 0 : -1 });
      if (!hit) { const from = w * .1 + 20, nx = mix(from, x - R * .8, k * k); if (!step) p.mui(from + 40, y, x - R - 26, y, 1, { w: 7, color: "#93a6e8" }); p.nv("n", nx, y, 24, t, { tay: false, bong: 0, nhin: 1 }); if (!step) p.nhan_("neutron", from + 34, y + 62, 1, { size: 24 }); }
      p.nhan_(hit ? "uranium-236" : "uranium-235", x, y + R + 62, 1, { size: 28 });
    } else if (step === 2) {
      const d = mix(R * .12, R * .74, out(clamp(s / 1.3))), sway = Math.sin(t * 5) * 5; p.quang(x, y, R * 2.1, "#ff8a5c", .5);
      p.nhan(x - d * 1.08 - sway + shake, y, light.a, light.z, rL, {}); p.nhan(x + d * .92 + sway - shake, y, heavy.a, heavy.z, rH, {}); p.mat(x + shake, y, R * .62, t, { vui: "sung" });
      p.nhan_("uranium-236 sắp vỡ", x, y + R + 62, 1, { size: 28 });
    } else {
      const k = out(clamp(s / 1.5)), far = Math.min(w * .5 - rH * 1.56 - 8, R * 2.1), tone = k < .7 ? "sung" : "cuoi"; p.loe(x, y, s / 1.1, "#ffe27a", 260); p.quang(x, y, R * 1.7, "#ffd23f", .7 * (1 - k) + .12);
      p.nv("nn", x - mix(R * .8, far, k), y, rL, t, { A: light.a, Z: light.z, vui: tone, bong: 0, seed: 1 }); p.nv("nn", x + mix(R * .7, far, k), y, rH, t, { A: heavy.a, Z: heavy.z, vui: tone, bong: 0, seed: 2 });
      p.nhan_("yttrium-95", x - far, y + rL + 58, k, { size: 26 }); p.nhan_("iodine-138", x + far, y + rH + 50, k, { size: 26 });
      for (const [i, [dx, dy]] of ([[-.42, -.86], [.46, -.8], [.04, .84]] as const).entries()) p.nv("n", x + dx * mix(10, R * 1.55, k), y + dy * mix(10, h * .4, k), 24, t, { tay: false, bong: 0, seed: i });
    }
  };
  const done = count !== null, right = count === free, chip = (x: { kh: string; a: number; z: number }) => <Nuclide a={x.a} z={x.z} symbol={x.kh} />, n = <Nuclide a={1} z={0} symbol="n" />;
  return <div className={`${styles.sim} ${styles.split}`} data-scene="toi">
    <Stage draw={draw} started={step ? at : null} label={STEPS[step].say} />
    <div className={styles.panel}>
      {step === 0 && <fieldset className={styles.guess}><legend>Sau khi vỡ, tổng số nucleon sẽ thế nào?</legend>{GUESS.map(x => <button key={x} type="button" aria-pressed={guess === x} onClick={() => setGuess(x)}><b>{x}</b></button>)}</fieldset>}
      <p role="status"><strong>Bước {step + 1} trong 4.</strong> {STEPS[step].say}</p>
      <p className={styles.equation} style={{ padding: 0 }}>{step === 0 ? <>{n}<b>+</b>{chip(target)}</> : step < 3 ? <>{chip(middle)}</> : <>{chip(light)}<b>+</b>{chip(heavy)}<b>+ {done ? free : "?"}</b>{n}</>}</p>
      {step < 3 && <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={!guess} onClick={() => go(step + 1)}>{STEPS[step].go}</button>{!guess && <span className={lesson.hint}>Đoán trước đã.</span>}</div>}
      {step === 3 && <fieldset className={styles.guess} style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}><legend>Đếm trong hình: mấy neutron bay ra?</legend>{[1, 2, 3].map(x => <button key={x} type="button" aria-pressed={count === x} onClick={() => setCount(x)}><b>{x}</b></button>)}</fieldset>}
      <div role="status">{done && <p className={lesson.feedback} data-state={right ? "right" : "wrong"}>{right ? <><strong>Đúng, {free} neutron.</strong> Nucleon: {light.a} + {heavy.a} + {free} = {middle.a}, bằng lúc đầu {target.a} + 1. Proton: {light.z} + {heavy.z} = {middle.z}. {guess === "Không đổi" ? "Em đoán trúng: tổng không đổi." : `Lúc đầu em đoán “${guess?.toLowerCase()}”. Thật ra tổng không đổi, các hạt chỉ chia lại.`}</> : <><strong>Đếm lại nhé.</strong> Chỉ đếm quả xám bay riêng, không đếm neutron nằm trong hai mảnh.</>}</p>}</div>
      {step > 0 && <div className={lesson.actions}><button type="button" className={lesson.quiet} onClick={() => go(0)}>Xem lại từ đầu</button></div>}
      <p className={lesson.hint}>Đây là một trong nhiều cách vỡ. Mỗi lần vỡ có thể ra hai mảnh khác.</p>
    </div>
  </div>;
}
