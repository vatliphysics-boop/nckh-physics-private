"use client";

import { useState } from "react";
import { clamp, M, mo, NEN, rng } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { backdrop, seconds, Stage, useCalm, type Draw } from "@/components/lesson/sims/Stage";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";

/** Bảy chặng của mô hình nguyên tử. bo: điều buộc người ta phải sửa mô hình ấy; ngay là phương án đúng. */
export const MODELS = [
  { id: "democritus", year: "Khoảng 400 TCN", who: "Democritus", name: "Hạt không chia được", idea: "Chia nhỏ mãi thì tới lúc gặp hạt không chia được nữa. Đây là suy luận, chưa có thí nghiệm.", ask: "Điều gì khiến ý tưởng này chưa phải là khoa học thực nghiệm?", options: ["Chưa có phép đo nào kiểm chứng", "Vì nó hoàn toàn sai"], right: 0, why: "Ý tưởng về hạt nhỏ đúng hướng, nhưng phải hơn hai nghìn năm sau mới có số liệu để kiểm chứng." },
  { id: "dalton", year: "1803", who: "John Dalton", name: "Quả cầu đặc", idea: "Mỗi nguyên tố có một loại nguyên tử riêng. Nhờ vậy giải thích được vì sao các chất phản ứng theo tỉ lệ khối lượng cố định.", ask: "Phát hiện nào cho thấy nguyên tử còn chia được?", options: ["Tìm ra electron", "Tìm ra oxygen"], right: 0, why: "Năm 1897 Thomson thấy tia phóng ra từ cathode gồm những hạt nhẹ hơn nguyên tử hydrogen hàng nghìn lần: electron." },
  { id: "thomson", year: "1904", who: "J. J. Thomson", name: "Bánh mận khô", idea: "Điện tích dương trải đều khắp nguyên tử, electron nằm rải rác bên trong như mận khô trong bánh.", ask: "Kết quả nào làm mô hình này sụp đổ?", options: ["Có hạt α bật ngược khỏi lá vàng", "Mọi hạt α đều xuyên thẳng"], right: 0, why: "Điện tích dương trải đều thì lực đẩy quá yếu, không hạt α nào bật ngược được." },
  { id: "rutherford", year: "1911", who: "Ernest Rutherford", name: "Hành tinh nguyên tử", idea: "Gần như toàn bộ khối lượng và điện tích dương dồn vào hạt nhân rất nhỏ. Electron chuyển động quanh hạt nhân.", ask: "Mô hình này chưa giải thích được điều gì?", options: ["Vì sao nguyên tử bền, không sụp vào nhau", "Vì sao hạt α bật ngược"], right: 0, why: "Theo điện từ học, electron quay tròn phải mất dần năng lượng rồi rơi vào hạt nhân. Thực tế nguyên tử rất bền." },
  { id: "bohr", year: "1913", who: "Niels Bohr", name: "Quỹ đạo dừng", idea: "Electron chỉ ở trên những quỹ đạo có năng lượng xác định. Nhảy từ quỹ đạo này sang quỹ đạo khác thì phát hoặc hấp thụ một photon.", ask: "Mô hình này giải thích rất tốt nguyên tử nào?", options: ["Hydrogen, chỉ có một electron", "Uranium, có 92 electron"], right: 0, why: "Vạch quang phổ của hydrogen khớp với tính toán. Nguyên tử nhiều electron thì mô hình Bohr không còn đúng." },
  { id: "schrodinger", year: "1926", who: "Erwin Schrödinger", name: "Đám mây electron", idea: "Không vẽ được đường đi của electron. Chỉ nói được chỗ nào dễ gặp electron, chỗ nào khó gặp.", ask: "Chỗ đám mây đậm có nghĩa là gì?", options: ["Dễ gặp electron ở đó hơn", "Có rất nhiều electron chen nhau"], right: 0, why: "Ngay cả hydrogen chỉ có một electron cũng có đám mây. Đậm hay nhạt nói về khả năng tìm thấy." },
  { id: "chadwick", year: "1932", who: "James Chadwick", name: "Hạt nhân có neutron", idea: "Bắn hạt α vào beryllium, có những hạt không mang điện bay ra, nặng gần bằng proton: neutron. Từ đó hạt nhân gồm proton và neutron.", ask: "Vì sao neutron được tìm ra muộn như vậy?", options: ["Vì nó không mang điện nên khó phát hiện", "Vì nó quá nhẹ"], right: 0, why: "Máy đo thời ấy dựa vào hạt mang điện. Neutron không để lại vết, chỉ biết được khi nó hất văng proton ra." },
] as const;
/** Kéo qua từng năm để thấy mô hình nguyên tử thay đổi, và thấy vì sao phải thay. */
export function Models() {
  const [step, setStep] = useState(2), [at, setAt] = useState(-9), [pick, setPick] = useState<Record<number, number>>({}), calm = useCalm(), item = MODELS[step], mine = pick[step], flip = step % 2 === 1;
  const go = (to: number) => { setStep(to); setAt(calm ? -9 : seconds()); };
  const draw: Draw = (p, frame) => {
    const { t, now, w, h } = frame, k = clamp((now - at) / .5), x = w / 2, y = h * .47, R = Math.min(h * .36, w * .33) * (.86 + .14 * k), r = rng(17 + step), g = p.g;
    backdrop(p, NEN.troi, frame, 5); p.bong(x, y + R * 1.12, R * .95, .18);
    const orbit = (a: number, b: number, tilt: number, speed: number, phase: number, color: string) => { p.at(x, y, q => { q.net(c => c.ellipse(0, 0, a, b, 0, 0, 7), mo("#2b3a6b", .45), 2.5, { dash: [9, 8] }); const u = t * speed + phase; q.cau(Math.cos(u) * a, Math.sin(u) * b, 13, color); }, { turn: tilt }); };
    if (item.id === "democritus") for (let i = 0; i < 26; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * R * .92, s = 15 + r() * 15; p.cau(x + Math.cos(a) * d + Math.sin(t + i) * 3, y + Math.sin(a) * d + Math.cos(t * 1.1 + i) * 3, s, ["#f39a2d", "#8d63e0", "#2fb87a", "#23a6e8"][i % 4]); }
    if (item.id === "dalton") { for (const [dx, dy, s, c, name] of [[-R * .62, R * .1, .46, "#8d63e0", "O"], [R * .3, -R * .42, .3, "#f39a2d", "H"], [R * .72, R * .34, .3, "#f39a2d", "H"], [-R * .12, R * .72, .38, "#41506b", "C"]] as const) { p.cau(x + dx, y + dy + Math.sin(t * 1.6 + dx) * 4, R * s, c); p.text(name, x + dx, y + dy + Math.sin(t * 1.6 + dx) * 4 + R * s * .32, { size: R * s * .9, color: "#ffffff", weight: 700 }); } }
    if (item.id === "thomson") { p.cau(x, y, R, "#ff9f8e", { dark: .22 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, d = R * .24 * Math.sqrt(i + .4); p.cau(x + Math.cos(a) * d * 1.06 + Math.sin(t * 2 + i) * 2, y + Math.sin(a) * d * 1.06, 17, M.e); p.dau(x + Math.cos(a) * d * 1.06 + Math.sin(t * 2 + i) * 2, y + Math.sin(a) * d * 1.06, 13, "-"); } }
    if (item.id === "rutherford") { orbit(R, R * .34, .5, 1.9, 0, M.e); orbit(R, R * .34, -.6, 1.6, 2, M.e); orbit(R * .96, R * .3, 1.57, 2.1, 4, M.e); p.cau(x, y, 22, M.p); p.dau(x, y, 17, "+"); }
    if (item.id === "bohr") { const L = [.34, .64, .98], c = (t * .32) % 2, on = c < 1 ? 2 : 1; for (const l of L) p.net(q => q.arc(x, y, R * l, 0, 7), mo("#2b3a6b", .5), 3); const a = t * 1.5, d = R * (on === 2 ? L[2] : L[1]); p.cau(x + Math.cos(a) * d, y + Math.sin(a) * d, 15, M.e); if (c >= 1 && c < 1.5) { const u = (c - 1) * 2; p.wave(x + R * (.7 + u * .7), y - R * (.6 + u * .3), x + R * (.95 + u * .7), y - R * (.7 + u * .3), M.g, { amp: 9, width: 6, phase: t * -30 }); } p.cau(x, y, 22, M.p); p.dau(x, y, 17, "+"); p.nhan_(on === 2 ? "quỹ đạo 3" : "xuống quỹ đạo 2, phát photon", x, y + R * 1.2, 1, { size: 22 }); }
    if (item.id === "schrodinger") { p.quang(x, y, R * 1.15, "#2f7df0", .8); for (let i = 0; i < 520; i++) { const a = r() * 6.283, d = -Math.log(1 - r() * .985) * R * .3, m = .35 + .65 * Math.abs(Math.sin(t * .9 + i)); if (d < R * 1.1) p.circle(x + Math.cos(a) * d, y + Math.sin(a) * d, 3, mo("#1f55b5", .7 * m)); } p.cau(x, y, 14, M.p); }
    if (item.id === "chadwick") { p.nhan(x, y, 9, 4, R * .74, { quay: t * .5, dau: true, tach: .0001 }); const u = (t * .45) % 1; p.cau(x + R * (.7 + u), y - R * (.3 + u * .55), 24, M.n); p.nhan_("neutron", Math.min(w - 70, x + R * (.7 + u)), y - R * (.3 + u * .55) - 46, clamp(u * 5) * clamp((1 - u) * 6), { size: 22 }); }
    void g;
  };
  const options = flip ? [...item.options].reverse() : [...item.options], right = item.options[item.right], chosen = mine === undefined ? null : options[mine];
  return <div className={styles.sim}>
    <div className={styles.tabs} role="group" aria-label="Chọn năm">{MODELS.map((m, i) => <button key={m.id} type="button" aria-pressed={i === step} data-done={pick[i] !== undefined} onClick={() => go(i)}>{m.year}</button>)}</div>
    <div className={styles.split} data-scene="troi">
      <Stage draw={draw} label={`${item.who}, ${item.year}: ${item.name}`} />
      <div className={styles.panel}>
        <p><strong>{item.who}. {item.name}.</strong> {item.idea}</p>
        <fieldset className={styles.guess} style={{ gridTemplateColumns: "1fr" }}><legend>{item.ask}</legend>{options.map((x, i) => <button key={x} type="button" aria-pressed={mine === i} onClick={() => setPick({ ...pick, [step]: i })}><b>{x}</b></button>)}</fieldset>
        <div role="status">{chosen && <p className={lesson.feedback} data-state={chosen === right ? "right" : "wrong"}><strong>{chosen === right ? "Đúng." : "Chưa đúng."}</strong> {item.why}</p>}</div>
        <div className={lesson.actions}><button type="button" className={lesson.quiet} disabled={!step} onClick={() => go(step - 1)}>Mô hình trước</button><button type="button" className={lesson.primary} disabled={step === MODELS.length - 1} onClick={() => go(step + 1)}>Mô hình sau</button></div>
        <p className={lesson.hint}>Hình không theo tỉ lệ: nếu vẽ đúng, hạt nhân nhỏ tới mức không nhìn thấy.</p>
      </div>
    </div>
  </div>;
}
