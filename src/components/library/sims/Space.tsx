"use client";

import { useEffect, useState, type ReactNode } from "react";
import { rng } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { catLop, cau, hatNhan, hatSang, hop, khoi, khoiHat, khuan, kinh, loiLo, mangVang, mo_, nangRieng, nhom, nhua, nuiLienKet, phat, quang, songGamma, tanXa, thanhLong, tru, xA, yE } from "../../../../scripts/phim-3d/do-vat.mjs";
import { THREE, V } from "../../../../scripts/phim-3d/goc.mjs";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { vn } from "@/lib/library/items";
import { bend, DOSE, doseAt, HEAD_ON, hitsAt, ISOTOPES, kOf, nextPower, PEAKS, shadow, survive, thickness } from "@/lib/library/space";
import { SpaceStage, type Build, type Point3, type Tag, type View } from "./SpaceStage";

const floor = (scene: THREE.Scene, y = 0, a = .22) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: a, color: "#0e2f57" })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; scene.add(m); };
const Frame = ({ stage, scene, children }: { stage: ReactNode; scene: string; children: ReactNode }) => <div className={`${styles.sim} ${styles.split}`} data-scene={scene}>{stage}<div className={styles.panel}>{children}</div></div>;
const Slider = ({ name, value, show, min, max, step, set }: { name: string; value: number; show: string; min: number; max: number; step: number; set: (value: number) => void }) => <label className={styles.slider}>{name} <b>{show}</b><input type="range" min={min} max={max} step={step} value={value} onChange={event => set(+event.target.value)} /></label>;
const Guess = ({ ask, options, value, pick }: { ask: string; options: readonly string[]; value: string | null; pick: (value: string) => void }) => <fieldset className={styles.guess}><legend>{ask}</legend>{options.map(x => <button key={x} type="button" aria-pressed={value === x} onClick={() => pick(x)}><b>{x}</b></button>)}</fieldset>;
const Reply = ({ good, title, children }: { good: boolean; title: string; children: ReactNode }) => <p className={lesson.feedback} data-state={good ? "right" : "wrong"}><strong>{title}</strong> {children}</p>;
const Figures = ({ rows }: { rows: [name: string, value: string, hot?: boolean][] }) => <dl className={styles.figures} style={{ gridTemplateColumns: "minmax(0, 1fr)" }}>{rows.map(([name, value, hot]) => <div key={name} data-hot={hot}><dt>{name}</dt><dd>{value.replaceAll(" ", "\u00a0")}</dd></div>)}</dl>;

/* ---------- Nhà máy điện hạt nhân cắt đôi ---------- */
const PLACES: { name: string; text: string; view: View; tag: Point3 }[] = [
  { name: "Toàn cảnh", text: "Nhà vòm bên trái giữ kín lò. Bên phải là tua-bin và máy phát. Bấm từng bộ phận để lại gần xem.", view: { from: [-.6, 3.6, 13], at: [-.4, 1.9, 0] }, tag: [0, 0, 0] },
  { name: "Lõi lò", text: "Hạt nhân uranium-235 phân hạch trong các thanh nhiên liệu màu cam. Nước quanh thanh vừa mang nhiệt đi, vừa làm neutron chậm lại.", view: { from: [-3.1, 1.9, 5], at: [-3.3, 1.3, .3] }, tag: [-3.35, 1.75, .8] },
  { name: "Thanh điều khiển", text: "Thanh hút bớt neutron. Hạ xuống thì phân hạch ít đi, kéo lên thì nhiều thêm. Thử kéo thanh trượt bên dưới.", view: { from: [-2.7, 3.4, 4.8], at: [-3.3, 2.2, .3] }, tag: [-3.35, 3.1, .3] },
  { name: "Bình sinh hơi", text: "Nước nóng của vòng một chạy trong ống đỏ, đun sôi nước vòng hai ở bên ngoài ống. Hai dòng nước không trộn vào nhau.", view: { from: [-.9, 2.2, 5], at: [-1.45, 1.7, .2] }, tag: [-1.2, .45, .9] },
  { name: "Tua-bin", text: "Hơi nước thổi vào các hàng cánh làm trục quay. Càng về sau cánh càng dài vì hơi đã giãn ra.", view: { from: [1.4, 2.6, 5.2], at: [1.5, 1.5, .2] }, tag: [1.4, 2.5, .2] },
  { name: "Máy phát điện", text: "Trục tua-bin kéo rôto quay trong máy phát. Từ đây trở đi giống mọi nhà máy điện khác.", view: { from: [3.9, 2.4, 5], at: [3, 1.5, .2] }, tag: [3.5, .55, 1] },
];
type PlantState = { rod: number; place: number };
const buildPlant: Build<PlantState> = scene => { const p = catLop(); let turn = 0; scene.add(p); floor(scene); return { step(t, dt, { rod }) { turn += dt * (1.15 - rod); p.dk.position.y = .42 - .85 * rod; p.chay(turn, 1, 1); }, tags: ({ place }) => place ? [{ text: PLACES[place].name, at: V(...PLACES[place].tag), hot: true }] : PLACES.slice(1).map((x): Tag => ({ text: x.name, at: V(...x.tag) })) }; };
export function Plant3D() {
  const [place, setPlace] = useState(0), [rod, setRod] = useState(.4), [guess, setGuess] = useState<string | null>(null), now = PLACES[place];
  return <Frame scene="troi" stage={<SpaceStage build={buildPlant} state={{ rod, place }} view={now.view} label={`Nhà máy điện hạt nhân cắt đôi, đang xem ${now.name.toLowerCase()}`} />}>
    <div className={styles.presets}>{PLACES.map((x, i) => <button key={x.name} type="button" aria-pressed={place === i} onClick={() => setPlace(i)}>{x.name}</button>)}</div>
    <p role="status">{now.text}</p>
    <Slider name="Thanh điều khiển hạ xuống" value={rod} show={`${Math.round(rod * 100)}%`} min={0} max={1} step={.05} set={setRod} />
    <Guess ask="Hơi nước làm quay tua-bin có đi qua lõi lò không?" options={["Có", "Không"]} value={guess} pick={setGuess} />
    <div role="status">{guess && <Reply good={guess === "Không"} title={guess === "Không" ? "Đúng." : "Chưa đúng."}>Nước đi qua lõi là vòng một, chạy khép kín. Hơi quay tua-bin thuộc vòng hai, chỉ nhận nhiệt qua thành ống. Đây là lò nước áp lực, loại có nhiều nhất hiện nay.</Reply>}</div>
  </Frame>;
}

/* ---------- Giữ lò chạy đều ---------- */
type CoreState = { rod: number; power: number };
const CORE_VIEW: View = { from: [0, .7, 11], at: [0, 0, 0] };
const buildCore: Build<CoreState> = scene => { const c = loiLo(); scene.add(c); return { step: (t, dt, { rod, power }, camera) => c.dat(t, rod, Math.min(1, power / 100), camera.position) }; };
export function Core3D() {
  const [rod, setRod] = useState(.5), [power, setPower] = useState(20), [held, setHeld] = useState(0), k = kOf(rod), near = power >= 55 && power <= 65, won = held >= 5;
  useEffect(() => { const id = setInterval(() => { setPower(p => nextPower(p, rod, .1)); }, 100); return () => clearInterval(id); }, [rod]);
  useEffect(() => { if (won) return; const id = setInterval(() => setHeld(h => near ? Math.min(5, h + .25) : 0), 250); return () => clearInterval(id); }, [near, won]);
  return <Frame scene="dem" stage={<SpaceStage build={buildCore} state={{ rod, power }} view={CORE_VIEW} theme="toi" label={`Bên trong lõi lò, công suất ${Math.round(power)} phần trăm`} />}>
    <p><strong>Nhiệm vụ:</strong> đưa công suất từ 20% lên khoảng 60% rồi giữ yên năm giây. Chỉ được dùng thanh điều khiển.</p>
    <Slider name="Thanh điều khiển hạ xuống" value={rod} show={`${Math.round(rod * 100)}%`} min={0} max={1} step={.05} set={setRod} />
    <Figures rows={[["% công suất", vn(Math.round(power)), power > 100], ["hệ số nhân neutron k", vn(k, 2)], ["giây đã giữ được", vn(Math.floor(held))]]} />
    <div role="status">{won ? <Reply good title="Đạt.">Muốn công suất đứng yên thì phải đưa k về đúng 1, dù đang ở mức công suất nào. Tức là mỗi phân hạch chỉ gây ra đúng một phân hạch tiếp theo.</Reply> : power > 100 ? <Reply good={false} title="Nóng quá!">Hạ thanh xuống cho k nhỏ hơn 1.</Reply> : null}</div>
    <p className={lesson.hint}>Quả cầu nhỏ là neutron, đốm sáng là một phân hạch. Mô hình cho chạy nhanh và đơn giản hơn lò thật.</p>
  </Frame>;
}

/* ---------- Khối một nghìn hạt nhân ---------- */
type CubeState = { tau: number; seed: number };
const CUBE_VIEW: View = { from: [4.6, 3.4, 7], at: [0, -.1, 0] };
const buildCube: Build<CubeState> = scene => { let seed = -1, cube: ReturnType<typeof khoiHat> | null = null, was = -1; return { step(t, dt, state) { if (state.seed !== seed) { if (cube) scene.remove(cube); seed = state.seed; cube = khoiHat(10, .34, seed); was = -1; scene.add(cube); } if (state.tau !== was) { was = state.tau; cube!.dat(was); } cube!.rotation.y = t * .1; } }; };
/** Đếm số hạt còn lại của khối mang số seed. Cùng cách gieo với khối đang vẽ nên hai con số luôn khớp nhau. */
const leftOf = (seed: number, tau: number) => { const r = rng(seed); return Array.from({ length: 1000 }, () => -Math.log2(1 - r())).filter(x => x > tau).length; };
export function Cube3D() {
  const [seed, setSeed] = useState(41), [tau, setTau] = useState(0), [run, setRun] = useState(false), [which, setWhich] = useState(0), [rows, setRows] = useState<number[]>([]), iso = ISOTOPES[which], left = leftOf(seed, tau), time = tau * iso.T;
  useEffect(() => { if (!run) return; const id = setInterval(() => setTau(x => Math.min(5, Math.round((x + .05) * 100) / 100)), 90); return () => clearInterval(id); }, [run]);
  const done = tau >= 5, again = () => { if (tau >= 1) setRows(r => [leftOf(seed, 1), ...r].slice(0, 5)); setSeed(s => s + 1); setTau(0); setRun(false); };
  return <Frame scene="dem" stage={<SpaceStage build={buildCube} state={{ tau, seed }} view={CUBE_VIEW} theme="toi" label={`Khối một nghìn hạt nhân, còn ${left} hạt chưa phân rã`} />}>
    <div className={styles.presets} style={{ gridTemplateColumns: "1fr 1fr" }}>{ISOTOPES.map((x, i) => <button key={x.id} type="button" aria-pressed={which === i} onClick={() => setWhich(i)}>{x.name}, {vn(x.T)} {x.unit}</button>)}</div>
    <Slider name="Thời gian đã qua" value={tau} show={`${vn(Number(time.toFixed(iso.T < 10 ? 1 : 0)))} ${iso.unit}, bằng ${vn(tau, 2)} chu kì`} min={0} max={5} step={.05} set={x => { setRun(false); setTau(x); }} />
    <div className={styles.presets} style={{ gridTemplateColumns: "1fr 1fr" }}><button type="button" aria-pressed={run && !done} disabled={done} onClick={() => setRun(!run)}>{run && !done ? "Dừng" : "Cho thời gian chạy"}</button><button type="button" onClick={again}>Xếp khối khác</button></div>
    <Figures rows={[["hạt còn lại trong khối này", vn(left)], ["tính theo công thức", vn(Math.round(1000 * 2 ** -tau))]]} />
    <p role="status">{rows.length ? <>Những khối trước, sau đúng một chu kì còn: <strong>{rows.map(n => vn(n)).join(", ")}</strong>. Lần nào cũng quanh 500 mà không lần nào giống lần nào.</> : "Chạy quá một chu kì rồi bấm Xếp khối khác để so nhiều lần."}</p>
    <p className={lesson.hint}>Đổi đồng vị thì thời gian đổi, còn hình không đổi: đồng vị nào sau một chu kì cũng còn khoảng một nửa. Số liệu do máy tính gieo ngẫu nhiên.</p>
  </Frame>;
}

/* ---------- Dãy núi năng lượng liên kết ---------- */
type RidgeState = { left: number; right: number };
const RIDGE_VIEW: View = { from: [-1.6, 4.4, 13], at: [0, 1.7, 0] }, at = (a: number, up = 0) => V(xA(a), yE(nangRieng(a)) + up, 0);
const buildRidge: Build<RidgeState> = scene => { scene.add(nuiLienKet()); for (let i = 0; i < 46; i++) { const q = quang("#ffffff", 1 + (i * 7 % 10) / 8, .6, false); q.position.set(-7.4 + (i * 13 % 46) / 46 * 14.8, -.3 + (i % 5) * .1, i % 3 ? 1.6 + (i % 4) * .5 : -1.8 - (i % 4) * .4); q.renderOrder = 3; scene.add(q); } const balls = ["#8d63e0", "#ef4b5b"].map(c => { const b = cau(.2, nhua(c)); scene.add(b); return b; }); return { step(t, dt, s) { [s.left, s.right].forEach((i, n) => balls[n].position.lerp(at(PEAKS[i].a, .22 + (n && s.left === s.right ? .4 : 0)), Math.min(1, dt * 5))); }, tags: s => [s.left, s.right].map((i, n) => ({ text: `${PEAKS[i].name}: ${vn(nangRieng(PEAKS[i].a), 1)}`, at: at(PEAKS[i].a, .55 + (n && Math.abs(xA(PEAKS[s.left].a) - xA(PEAKS[s.right].a)) < 2.4 ? .55 : 0)), hot: nangRieng(PEAKS[i].a) >= Math.max(nangRieng(PEAKS[s.left].a), nangRieng(PEAKS[s.right].a)) })) }; };
export function Ridge3D() {
  const [left, setLeft] = useState(1), [right, setRight] = useState(5), [guess, setGuess] = useState<string | null>(null), a = PEAKS[left], b = PEAKS[right], ea = nangRieng(a.a), eb = nangRieng(b.a), top = ea >= eb ? a : b, low = ea >= eb ? b : a;
  const row = (value: number, set: (i: number) => void, name: string) => <><p><strong>{name}</strong></p><div className={styles.presets} role="group" aria-label={name}>{PEAKS.map((x, i) => <button key={x.a} type="button" aria-pressed={value === i} onClick={() => { set(i); setGuess(null); }}>{x.name}</button>)}</div></>;
  return <Frame scene="troi" stage={<SpaceStage build={buildRidge} state={{ left, right }} view={RIDGE_VIEW} label={`Dãy núi năng lượng liên kết riêng, đánh dấu ${a.name} và ${b.name}`} />}>
    {row(left, setLeft, "Hạt nhân thứ nhất")}{row(right, setRight, "Hạt nhân thứ hai")}
    <p role="status">{left === right ? "Chọn hai hạt nhân khác nhau để so." : <><strong>{top.name}</strong> đứng cao hơn: mỗi nucleon bị giữ chặt hơn {vn(Math.abs(ea - eb), 1)} MeV, nên bền vững hơn {low.name}.</>}</p>
    <Guess ask={`Muốn leo lên phía đỉnh, ${low.name} phải làm gì?`} options={["Nhập lại", "Vỡ ra"]} value={guess} pick={setGuess} />
    <div role="status">{guess && <Reply good={(guess === "Nhập lại") === low.a < 56} title={(guess === "Nhập lại") === low.a < 56 ? "Đúng." : "Ngược lại."}>{low.a < 56 ? "Hạt nhân nhẹ hơn sắt thì nhập lại với nhau: tổng hợp hạt nhân." : low.a > 56 ? "Hạt nhân nặng hơn sắt thì vỡ ra: phân hạch." : "Sắt đã ở gần đỉnh, làm cách nào cũng không toả thêm năng lượng."}</Reply>}</div>
    <p className={lesson.hint}>Sống núi vẽ đúng theo bảng khối lượng hạt nhân. Số trên nhãn là MeV cho mỗi nucleon. Phần dưới 5 MeV chìm trong mây.</p>
  </Frame>;
}

/* ---------- Bình phương khoảng cách ---------- */
type SpreadState = { d: number };
const SPREAD_VIEW: View = { from: [-2.8, 3, 8.8], at: [-.3, 0, 0] }, X0 = -3.2, METRE = 2;
const buildSpread: Build<SpreadState> = scene => {
  floor(scene, -2.2); const src = hatSang("#ff7a2e", .22, 4), sheet = nhom(), edge = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: "#ff8a34" })), dots = Array.from({ length: 60 }, (_, i) => { const m = khoi(new THREE.SphereGeometry(.05, 10, 8), phat("#ff7a2e"), { bong: false }); m.userData = { y: ((i * 37 % 60) + .5) / 30 - 1, z: ((i * 23 % 60) + .5) / 30 - 1, p: i / 60 }; return m; }); src.position.x = X0; scene.add(src, sheet, edge, ...dots); let was = 0;
  return { step(t, dt, { d }) { if (was !== d) { was = d; sheet.clear(); const n = Math.ceil(d - .001); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) sheet.add(khoi(new THREE.BoxGeometry(.05, .94, .94), kinh(i === 0 && j === 0 ? "#ff5d4a" : "#4db4ff", .5), { bong: false, y: (i - (n - 1) / 2), z: (j - (n - 1) / 2) })); sheet.scale.set(1, d / n, d / n); edge.geometry.setFromPoints([[1, 1], [1, -1], [-1, 1], [-1, -1]].flatMap(([y, z]) => [V(X0, 0, 0), V(X0 + d * METRE, y * d / 2, z * d / 2)])); } sheet.position.x = X0 + d * METRE; dots.forEach(m => { const { y, z, p } = m.userData as { y: number; z: number; p: number }, k = (t * .4 + p) % 1; m.position.set(X0 + k * d * METRE, y * k * d / 2, z * k * d / 2); }); }, tags: ({ d }) => [{ text: "nguồn", at: V(X0, .42, 0) }, { text: `cách ${vn(d, d % 1 ? 1 : 0)} m`, at: V(X0 + d * METRE, d / 2 + .3, 0), hot: true }] };
};
export function Spread3D() {
  const [d, setD] = useState(1), [rows, setRows] = useState<{ d: number; n: number }[]>([]), [guess, setGuess] = useState<string | null>(null);
  const count = () => { const m = hitsAt(d), n = Math.max(0, Math.round(m + Math.sqrt(m) * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()))); setRows(r => [{ d, n }, ...r.filter(x => x.d !== d)].sort((x, y) => x.d - y.d)); };
  return <Frame scene="troi" stage={<SpaceStage build={buildSpread} state={{ d }} view={SPREAD_VIEW} label={`Tia từ nguồn trải ra tấm chắn cách ${vn(d)} mét`} />}>
    <Guess ask="Lùi máy đếm từ 1 m ra 2 m, số xung còn lại bao nhiêu?" options={["Một nửa", "Một phần tư", "Không đổi"]} value={guess} pick={setGuess} />
    <Slider name="Khoảng cách tới nguồn" value={d} show={`${vn(d, d % 1 ? 1 : 0)} m`} min={.5} max={3} step={.5} set={setD} />
    <div className={styles.presets} style={{ gridTemplateColumns: "1fr" }}><button type="button" onClick={count}>Đếm trong 10 giây</button></div>
    {rows.length > 0 && <table className={styles.log}><thead><tr><th scope="col">Khoảng cách d (m)</th><th scope="col">Số xung n</th><th scope="col">n · d²</th></tr></thead><tbody>{rows.map(r => <tr key={r.d}><td>{vn(r.d, r.d % 1 ? 1 : 0)}</td><td>{vn(r.n)}</td><td>{vn(Math.round(r.n * r.d ** 2))}</td></tr>)}</tbody></table>}
    <div role="status">{rows.length >= 3 && <Reply good={guess === "Một phần tư"} title={guess === "Một phần tư" ? "Em đoán đúng." : "Nhìn cột cuối."}>n · d² gần như không đổi, nên số xung tỉ lệ nghịch với bình phương khoảng cách. Xa gấp đôi thì cùng số tia ấy phải trải ra bốn ô.</Reply>}</div>
    <p className={lesson.hint}>Ô đỏ là máy đếm rộng 1 ô. Số đếm do máy tính gieo ngẫu nhiên quanh giá trị trung bình, nên mỗi lần hơi khác.</p>
  </Frame>;
}

/* ---------- Lá vàng dày bao nhiêu nguyên tử ---------- */
type FoilState = { shown: number; through: boolean };
const FOIL: { n: number; view: View }[] = [{ n: 1, view: { from: [2.5, 4.2, 7.4], at: [0, -.4, 0] } }, { n: 8, view: { from: [3.4, 3, 8.4], at: [0, -2.4, 0] } }, { n: 2000, view: { from: [4.6, 1.2, 9], at: [0, -2.6, 0] } }], TOP: View = { from: [0, 11, .02], at: [0, 0, 0] };
const buildFoil: Build<FoilState> = scene => { const layers = Array.from({ length: 8 }, (_, i) => { const l = mangVang(3, 1); l.position.set(i % 2 ? .5 : 0, -i * Math.SQRT1_2, i % 2 ? .5 : 0); scene.add(l); return l; }), glass = kinh("#ffd98a", .13), gold = layers.map(l => l.material), cores = nhom(); for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) cores.add(khoi(new THREE.SphereGeometry(.022, 10, 8), phat("#ef4b5b", 1.2), { bong: false, x: i, z: j })); cores.position.y = .02; scene.add(cores); return { step(t, dt, { shown, through }) { layers.forEach((l, i) => { l.visible = i < (through ? 1 : shown); l.material = through ? glass : gold[i]; }); cores.visible = through; } }; };
export function Foil3D() {
  const [guess, setGuess] = useState<string | null>(null), [i, setI] = useState(0), [through, setThrough] = useState(false), { n, view } = FOIL[i];
  return <Frame scene="dem" stage={<SpaceStage build={buildFoil} state={{ shown: Math.min(8, n), through }} view={through ? TOP : view} theme="toi" label={through ? "Nhìn xuyên lá vàng, hạt nhân chỉ là những chấm rất nhỏ" : `Lá vàng dày ${n} lớp nguyên tử`} />}>
    <Guess ask="Lá vàng của Rutherford dày khoảng 0,0004 mm. Trong đó có bao nhiêu lớp nguyên tử?" options={["20 lớp", "2 000 lớp", "200 000 lớp"]} value={guess} pick={setGuess} />
    <div role="status">{guess && <Reply good={guess === "2 000 lớp"} title={guess === "2 000 lớp" ? "Đúng." : "Khoảng 2 000 lớp."}>Hai lớp nguyên tử vàng cách nhau 0,2 phần tỉ mét. Lấy bề dày lá vàng chia cho khoảng ấy thì ra.</Reply>}</div>
    <div className={styles.presets}>{FOIL.map((x, k) => <button key={x.n} type="button" aria-pressed={i === k && !through} onClick={() => { setI(k); setThrough(false); }}>{vn(x.n)} lớp</button>)}</div>
    <div className={styles.presets} style={{ gridTemplateColumns: "1fr" }}><button type="button" aria-pressed={through} onClick={() => setThrough(!through)}>Nhìn xuyên từ trên xuống</button></div>
    <Figures rows={[["micrômét bề dày", thickness(n) < .01 ? vn(Number(thickness(n).toPrecision(2))) : vn(thickness(n), 1)], ["phần triệu diện tích bị hạt nhân che", vn(Number((shadow(n) * 1e6).toPrecision(2)))]]} />
    <p>{n > 8 && !through ? "Hình chỉ vẽ tám lớp trên cùng. " : ""}Dù phải qua 2 000 lớp, hạt nhân cũng chỉ che khoảng bốn phần triệu diện tích, nên hầu hết hạt α đi thẳng.</p>
    <p className={lesson.hint}>Chấm đỏ là hạt nhân, đã vẽ to hơn thật khoảng một nghìn lần để còn nhìn thấy.</p>
  </Frame>;
}

/* ---------- Hạt α bay qua hạt nhân vàng, nhìn từ mọi phía ---------- */
type AimState = { b: number; shot: number; burst: { id: number; list: [number, number][] } };
const AIM_VIEW: View = { from: [3.4, 3, 10.6], at: [0, 0, 0] }, FM = .01, STRIPE = [["#5fd08a", 20], ["#ffc533", 90], ["#ef4b5b", 181]] as const, tint = (angle: number) => STRIPE.find(([, top]) => angle < top)![0];
const fly = (b: number, turn: number) => tanXa(Math.max(.002, b * FM), HEAD_ON * FM, -6, 5).filter((_, i) => i % 3 === 0).map(([x, y]) => V(x, y * Math.cos(turn), y * Math.sin(turn)));
const buildAim: Build<AimState> = scene => {
  const core = hatSang("#ffcf5a", .12, 5), alpha = hatNhan(4, 2, { r: .07 }), line = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: "#ffffff" })), many = nhom(); scene.add(core, alpha, line, many); let shot = -1, burst = -1, path: THREE.Vector3[] = [], k = 0, b = -1;
  return { step(t, dt, s) { if (s.b !== b) { b = s.b; path = fly(b, 0); line.geometry.dispose(); line.geometry = new THREE.BufferGeometry().setFromPoints(path); (line.material as THREE.LineBasicMaterial).color.set(tint(bend(b))); k = 0; } if (s.shot !== shot) { shot = s.shot; k = 0; } k = Math.min(path.length - 1, k + dt * path.length / 2.6); alpha.position.copy(path[Math.floor(k)] ?? V(-6, 0, 0)); alpha.rotation.y = t * 2; if (s.burst.id !== burst) { burst = s.burst.id; many.children.forEach(o => (o as THREE.Line).geometry.dispose()); many.clear(); for (const [r, f] of s.burst.list) many.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(fly(r, f)), new THREE.LineBasicMaterial({ color: tint(bend(r)), transparent: true, opacity: .55 }))); } line.visible = alpha.visible = !s.burst.list.length; }, tags: () => [{ text: "hạt nhân vàng", at: V(0, .4, 0) }] };
};
export function Aim3D() {
  const [b, setB] = useState(30), [shot, setShot] = useState(0), [burst, setBurst] = useState<AimState["burst"]>({ id: 0, list: [] }), angle = bend(b), groups = STRIPE.map(([, top], i) => burst.list.filter(([r]) => { const a = bend(r); return a < top && a >= (i ? STRIPE[i - 1][1] : 0); }).length);
  const rain = () => setBurst(x => ({ id: x.id + 1, list: Array.from({ length: 200 }, () => [150 * Math.sqrt(Math.random()), 2 * Math.PI * Math.random()]) })), one = (value: number) => { setB(value); if (burst.list.length) setBurst(x => ({ id: x.id + 1, list: [] })); };
  return <Frame scene="dem" stage={<SpaceStage build={buildAim} state={{ b, shot, burst }} view={AIM_VIEW} theme="toi" label={burst.list.length ? "Hai trăm đường bay của hạt α quanh hạt nhân vàng" : `Hạt α bay lệch tâm ${b} phần triệu tỉ mét, lệch ${Math.round(angle)} độ`} />}>
    <Slider name="Bay lệch tâm một khoảng b" value={b} show={`${b}·10⁻¹⁵ m`} min={0} max={200} step={5} set={one} />
    <div className={styles.presets} style={{ gridTemplateColumns: "1fr 1fr" }}><button type="button" onClick={() => { one(b); setShot(shot + 1); }}>Bắn lại hạt này</button><button type="button" onClick={rain}>Bắn 200 hạt bất kì</button></div>
    {burst.list.length ? <Figures rows={[["hạt lệch dưới 20°", vn(groups[0])], ["hạt lệch 20° tới 90°", vn(groups[1])], ["hạt bật ngược", vn(groups[2]), groups[2] > 0]]} /> : <Figures rows={[["độ, góc lệch", vn(Math.round(angle)), angle > 90]]} />}
    <p role="status">{burst.list.length ? "Ở đây chỉ bắn vào vùng rất sát hạt nhân, rộng cỡ ba phần mười nghìn tỉ mét. Cả nguyên tử rộng hơn vùng ấy gần một nghìn lần, nên trong thí nghiệm thật, hạt bật ngược hiếm hơn nhiều." : angle > 90 ? "Hạt α bật ngược. Phải bay gần như trúng tâm mới được như vậy." : angle > 20 ? "Hạt α bị đẩy lệch hẳn. Giảm b thêm chút nữa xem sao." : "Hạt α chỉ lệch một ít. Bay xa tâm hơn nữa thì gần như đi thẳng."}</p>
    <p className={lesson.hint}>Đường bay tính theo lực đẩy tĩnh điện, hạt α 5,5 MeV. Xoay hình để thấy hạt α lệch ra mọi phía, không chỉ lên và xuống.</p>
  </Frame>;
}

/* ---------- Băng chuyền chiếu xạ thanh long ---------- */
type BeltState = { v: number };
const BELT_VIEW: View = { from: [.6, 2.4, 9.4], at: [0, .6, 0] };
const buildBelt: Build<BeltState> = scene => {
  floor(scene, -1.3); scene.add(hop(11, .26, 1.5, mo_("#5d6f94"), { y: -.55, r: .1 }), hop(2.9, .3, 2.6, mo_("#e9edf5"), { y: 2.15, r: .08 }), hop(2.9, 2.5, .24, mo_("#dfe5f0"), { y: .9, z: -1.25, r: .06 }), ...[-1.35, 1.35].map(x => hop(.26, 1.1, 2.6, mo_("#e9edf5"), { x, y: 1.55, r: .06 })), ...Array.from({ length: 6 }, (_, i) => tru(.055, .055, 1.5, phat("#8fd8ff", 1.2), { x: -.6 + i * .24, y: 1.35, z: -.75 })), ...Array.from({ length: 21 }, (_, i) => { const m = tru(.14, .14, 1.36, mo_("#8fa0c0"), { x: -5 + i * .5, y: -.38 }); m.rotation.x = Math.PI / 2; return m; })); const glow = quang("#5fc4ff", 1.7, .8); glow.position.set(0, 1.35, -.9); scene.add(glow);
  const fruit = Array.from({ length: 6 }, (_, i) => { const f = thanhLong(.82), bugs = Array.from({ length: 6 }, (_, j) => { const k = khuan(.1, ["#7bd14a", "#b06ae0", "#5fae3a"][j % 3]), a = j * 1.05 + i; k.position.set(Math.cos(a) * .52, -.12 + (j % 3) * .24, Math.abs(Math.sin(a)) * .5 + .12); f.add(k); return k; }); scene.add(f); return { f, bugs }; }), rays = Array.from({ length: 10 }, (_, i) => { const g = songGamma(.7, .07, 3, .022); scene.add(g); return { g, p: i / 10, x: -1 + (i * 7 % 10) / 5 }; }); let run = 0;
  return { step(t, dt, { v }) { run += dt * v * .32; const alive = Math.min(6, Math.ceil(6 * survive(doseAt(v)) - .02)); fruit.forEach(({ f, bugs }, i) => { const L = 11, x = ((run + i * L / 6) % L) - L / 2; f.position.set(x, .28, .1); f.rotation.y = i + t * .2; bugs.forEach((k, j) => { const s = j < alive ? 1 : 1 - Math.min(1, Math.max(0, (x + .5 - j * .14) / .4)); k.scale.setScalar(Math.max(.001, s)); }); }); rays.forEach(({ g, p, x }) => { const k = (t * 1.1 + p) % 1; g.position.set(x, 1.3 - k * 1.4, -.5 + k); g.rotation.z = -Math.PI / 2; }); } };
};
export function Belt3D() {
  const [v, setV] = useState(8), dose = doseAt(v), low = dose < DOSE.min, high = dose > DOSE.max, alive = survive(dose) * 100;
  return <Frame scene="troi" stage={<SpaceStage build={buildBelt} state={{ v }} view={BELT_VIEW} label={`Băng chuyền thanh long chạy ${vn(v)} mét mỗi phút, liều ${vn(dose, 2)} kilôgray`} />}>
    <p><strong>Nhiệm vụ:</strong> chỉnh tốc độ băng chuyền sao cho thanh long nhận liều từ {vn(DOSE.min, 1)} tới {vn(DOSE.max, 1)} kGy: đủ diệt côn trùng mà trái chưa bị hỏng.</p>
    <Slider name="Tốc độ băng chuyền" value={v} show={`${vn(v, v % 1 ? 1 : 0)} m mỗi phút`} min={1} max={12} step={.5} set={setV} />
    <Figures rows={[["kGy, liều nhận được", vn(dose, 2), low || high], ["% vi khuẩn còn sống", alive < .1 ? "dưới 0,1" : vn(alive, alive < 10 ? 1 : 0)]]} />
    <div role="status"><Reply good={!low && !high} title={low ? "Chưa đủ liều." : high ? "Quá liều." : "Đạt."}>{low ? "Trái đi qua nhanh quá. Cho băng chuyền chậm lại để trái ở dưới nguồn lâu hơn." : high ? "Trái ở lại quá lâu, vỏ sẽ thâm và mềm. Tăng tốc lên một chút." : "Nguồn không chỉnh mạnh yếu được, người ta chỉnh thời gian trái ở trong phòng chiếu."}</Reply></div>
    <p className={lesson.hint}>Trái đi ra không mang theo chất phóng xạ. Con số trong mô hình đã làm tròn cho dễ tính.</p>
  </Frame>;
}
