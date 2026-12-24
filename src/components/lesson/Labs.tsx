"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LatexMath } from "@/components/learning/LatexMath";
import measured from "@/data/sgk-b25-table-25-1.json";
import { DECAY_CASES, LAB_PROMPTS, SAMPLE_COUNT, SAMPLE_HALF_LIVES, samplePoints, type DecayCase } from "@/lib/lesson/decays";
import { parseNumber } from "@/lib/lesson/scoring";
import { csv } from "@/lib/lesson/submission";
import { qid, type BlockOf } from "@/lib/lesson/types";
import { createDecaySample } from "@/lib/radioactive-decay-model";
import { TextAnswer } from "./Question";
import type { WorkApi } from "./work";
import styles from "./lesson.module.css";

type Props = { block: BlockOf<"lab">; work: WorkApi };
const vi1 = new Intl.NumberFormat("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const vi0 = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });

export function LabBlock({ block, work }: Props) {
  return <div>
    {block.lab === "alpha-beta" && <AlphaBeta block={block} work={work} />}
    {block.lab === "one-many" && <OneMany block={block} work={work} />}
    {block.lab === "decay-table" && <SampleGraph block={block} work={work} />}
    {block.lab === "measured-table" && <MeasuredGraph block={block} work={work} />}
    {LAB_PROMPTS[block.lab].map(p => <TextAnswer key={p.id} label={p.label} hint={p.hint} value={work.last[qid(block.id, p.id)] ?? ""}
      onType={v => work.type(qid(block.id, p.id), v)} onSettle={() => work.settle(qid(block.id, p.id))} />)}
  </div>;
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url; link.download = name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
/** Ngẫu nhiên thật cho từng lượt chạy; không cần lặp lại được. */
const freshSeed = () => crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000;

/* ---------- Phân rã α, β, γ ---------- */
type Phase = { kind: "idle" } | { kind: "waiting"; wait: number } | { kind: "done"; wait: number };

function AlphaBeta({ block, work }: Props) {
  const [index, setIndex] = useState(0);
  const item = DECAY_CASES[index];
  const predicted = DECAY_CASES.filter(c => work.last[qid(block.id, c.id)] !== undefined);
  const enough = predicted.some(c => c.ray === "alpha") && predicted.some(c => c.ray === "beta");
  useEffect(() => { if (enough && work.last[qid(block.id, "xong")] === undefined) work.commit({ [qid(block.id, "xong")]: "1" }); }, [enough, work, block.id]);
  return <div>
    <div className={styles.segments} role="group" aria-label="Chọn hạt nhân mẹ">
      {DECAY_CASES.map((c, i) => <button key={c.id} type="button" data-ray={c.ray} aria-pressed={i === index} onClick={() => setIndex(i)}>
        <b>{c.label}</b><span>{c.parent.name.replace(" ở trạng thái kích thích", "*")}{work.last[qid(block.id, c.id)] !== undefined ? " ✓" : ""}</span>
      </button>)}
    </div>
    <DecayStage key={item.id} item={item} saved={work.last[qid(block.id, item.id)]} onPredict={v => work.commit({ [qid(block.id, item.id)]: v })} />
    <p className={styles.hint} role="status">{enough ? "Em đã thử cả α và β. Có thể thử thêm hai loại còn lại." : "Cần dự đoán và chạy ít nhất một phân rã α và một phân rã β."}</p>
  </div>;
}

function DecayStage({ item, saved, onPredict }: { item: DecayCase; saved: string | undefined; onPredict: (value: string) => void }) {
  const [a, setA] = useState(""), [z, setZ] = useState("");
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [waits, setWaits] = useState<number[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const [savedA, savedZ] = saved?.split("/") ?? [];
  const right = saved === `${item.child.a}/${item.child.z}`;
  function run() {
    // Thời gian chờ lấy từ phân bố mũ, trung bình khoảng 2 giây xem; cắt ở 6 giây để không phải đợi lâu.
    const wait = Math.min(6, createDecaySample({ initialCount: 1, halfLifeSeconds: 1.4, seed: freshSeed() }).lifetimes[0]);
    setPhase({ kind: "waiting", wait });
    timer.current = setTimeout(() => { setPhase({ kind: "done", wait }); setWaits(w => [...w, wait].slice(-6)); }, wait * 1000);
  }
  const done = phase.kind === "done";
  const nucleus = done ? item.child : item.parent;
  return <div className={styles.decay}>
    <div className={styles.decayView} data-phase={phase.kind} data-ray={item.ray}>
      <NucleusDots a={nucleus.a} z={nucleus.z} shaking={phase.kind === "waiting"} />
      <Emission key={waits.length} item={item} active={done} />
      <p className={styles.nuclide}><LatexMath math={`{}^{${nucleus.a}}_{${nucleus.z}}\\mathrm{${nucleus.symbol.replace("*", "")}}${nucleus.symbol.includes("*") ? "^{*}" : ""}`} /></p>
    </div>
    <div>
      {saved === undefined ? <form onSubmit={event => { event.preventDefault(); if (parseNumber(a) !== null && parseNumber(z) !== null) onPredict(`${parseNumber(a)}/${parseNumber(z)}`); }}>
        <h3 className={styles.prompt}>Hạt nhân {item.parent.name} ({item.label.toLowerCase()}). Hạt nhân con có A và Z bằng bao nhiêu?</h3>
        <div className={styles.numeric}>
          <label>A = <input inputMode="numeric" value={a} onChange={e => setA(e.target.value)} aria-label="Số khối A của hạt nhân con" /></label>
          <label>Z = <input inputMode="numeric" value={z} onChange={e => setZ(e.target.value)} aria-label="Số proton Z của hạt nhân con" /></label>
          <button type="submit" className={styles.primary} disabled={parseNumber(a) === null || parseNumber(z) === null}>Ghi dự đoán</button>
        </div>
        <p className={styles.hint}>Ghi dự đoán rồi nút chạy mới mở.</p>
      </form> : <>
        <h3 className={styles.prompt}>Em đoán A = {savedA}, Z = {savedZ}</h3>
        <div className={styles.actions}>
          <button type="button" className={styles.primary} disabled={phase.kind === "waiting"} onClick={run}>{phase.kind === "idle" ? "Chạy" : phase.kind === "waiting" ? "Đang chờ hạt nhân phân rã…" : "Chạy lại với hạt nhân mới"}</button>
        </div>
        <div role="status">{done && <>
          <p className={styles.feedback} data-state={right ? "right" : "wrong"}><strong>{right ? "Đúng như em đoán." : `Thực tế A = ${item.child.a}, Z = ${item.child.z}.`}</strong> {item.note}</p>
          <LatexMath block math={item.equation} />
          <p className={styles.hint}>Phát ra {item.particle}. Hạt nhân này chờ {vi1.format(phase.wait)} giây.{waits.length > 1 && ` Các lần trước: ${waits.slice(0, -1).map(w => vi1.format(w)).join("; ")} giây. Cùng một loại hạt nhân, thời gian chờ vẫn khác nhau.`}</p>
        </>}</div>
      </>}
    </div>
  </div>;
}

function NucleusDots({ a, z, shaking }: { a: number; z: number; shaking: boolean }) {
  const dots = useMemo(() => Array.from({ length: a }, (_, i) => {
    const r = Math.sqrt((i + 0.5) / a), angle = i * 2.399963;
    // Trải đều proton giữa các neutron; vị trí chỉ là quy ước vẽ.
    return { x: +(r * Math.cos(angle)).toFixed(4), y: +(r * Math.sin(angle)).toFixed(4), proton: Math.floor((i + 1) * z / a) > Math.floor(i * z / a) };
  }), [a, z]);
  const radius = 12 + 9.2 * Math.cbrt(a), dot = Math.min(8, radius / Math.sqrt(a) * 0.98);
  return <svg viewBox="-100 -100 200 200" className={styles.nucleus} data-shaking={shaking} role="img" aria-label={`Hạt nhân có ${z} proton và ${a - z} neutron, hình minh hoạ không theo tỉ lệ`}>
    {dots.map((d, i) => <circle key={i} cx={(d.x * radius).toFixed(2)} cy={(d.y * radius).toFixed(2)} r={dot.toFixed(2)} fill={d.proton ? "#ff8468" : "#a9b9b8"} stroke="#111b1f" strokeWidth=".7" />)}
  </svg>;
}
function Emission({ item, active }: { item: DecayCase; active: boolean }) {
  if (!active) return null;
  return <svg viewBox="0 0 400 200" className={styles.emission} aria-hidden="true">
    {item.ray === "alpha" && <g className={styles.fly}>
      {[[-5, -5, 1], [5, -5, 0], [-5, 5, 0], [5, 5, 1]].map(([x, y, p], i) => <circle key={i} cx={200 + x} cy={100 + y} r="6.4" fill={p ? "#ff8468" : "#a9b9b8"} stroke="#111b1f" />)}
      <text x="200" y="80" textAnchor="middle" fill="#ff8468" fontSize="17" fontWeight="600">α</text>
    </g>}
    {item.ray === "beta" && <g className={styles.fly}>
      <circle cx="200" cy="100" r="4.5" fill="#82b8ff" /><text x="200" y="84" textAnchor="middle" fill="#82b8ff" fontSize="17" fontWeight="600">{item.id === "f18" ? "β⁺" : "β⁻"}</text>
    </g>}
    {item.ray === "gamma" && <g className={styles.fly}>
      <path d="M176 100q4-10 8 0t8 0 8 0 8 0 8 0" fill="none" stroke="#f6c652" strokeWidth="3" /><text x="196" y="80" textAnchor="middle" fill="#f6c652" fontSize="17" fontWeight="600">γ</text>
    </g>}
  </svg>;
}

/* ---------- Một hạt và tám trăm hạt ---------- */
const MODES = [
  { id: "n1", count: 1, name: "1 hạt" },
  { id: "n10", count: 10, name: "10 hạt" },
  { id: "n800", count: 800, name: "800 hạt" },
] as const;
type ModeId = (typeof MODES)[number]["id"];
const NEED = 3, KEEP = 8;
/** Mẫu 1 hạt và 10 hạt vẽ bằng nhân vật của phim: Bi khi chưa phân rã, hạt nhân con khi đã phân rã. */
function useSprites() {
  const [sprites, setSprites] = useState<{ alive: HTMLImageElement; gone: HTMLImageElement } | null>(null);
  useEffect(() => {
    let on = true;
    const load = (src: string) => new Promise<HTMLImageElement>((ok, bad) => { const image = new Image(); image.onload = () => ok(image); image.onerror = bad; image.src = src; });
    Promise.all([load("/minh-hoa/nv-bi.webp"), load("/minh-hoa/nv-bi-con.webp")]).then(([alive, gone]) => { if (on) setSprites({ alive, gone }); }).catch(() => { /* Chưa tải được hình thì vẽ chấm tròn. */ });
    return () => { on = false; };
  }, []);
  return sprites;
}

function OneMany({ block, work }: Props) {
  const [mode, setMode] = useState<ModeId>("n1");
  const [run, setRun] = useState<{ lifetimes: readonly number[]; time: number } | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null), sprites = useSprites();
  const info = MODES.find(m => m.id === mode)!;
  const key = (id: ModeId) => qid(block.id, id);
  const runs = (id: ModeId) => (work.last[key(id)] ?? "").split(";").filter(Boolean);
  const busy = run !== null && run.time < 3;
  const lifetimes = run?.lifetimes ?? null;

  useEffect(() => {
    if (!lifetimes) return;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const time = Math.min(3, (now - start) / 1300);
      setRun(r => r && { ...r, time });
      if (time < 3) { frame = requestAnimationFrame(step); return; }
      const alive = (t: number) => lifetimes.filter(life => life > t).length;
      const text = lifetimes.length === 1 ? (lifetimes[0] > 3 ? "x" : lifetimes[0].toFixed(2)) : [1, 2, 3].map(alive).join(",");
      const all = [...runs(mode), text].slice(-KEEP);
      const next = { [key(mode)]: all.join(";") };
      const full = MODES.every(m => (m.id === mode ? all : runs(m.id)).length >= NEED);
      work.commit(full ? { ...next, [qid(block.id, "xong")]: "1" } : next);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // Chỉ chạy lại khi có lượt mới.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lifetimes]);

  useEffect(() => {
    const node = canvas.current, ctx = node?.getContext("2d");
    if (!node || !ctx) return;
    const ratio = Math.min(2, devicePixelRatio || 1), w = node.clientWidth, h = node.clientHeight;
    node.width = w * ratio; node.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const n = info.count, columns = n === 1 ? 1 : n === 10 ? 5 : Math.max(20, Math.round(Math.sqrt(n * w / h)));
    const rows = Math.ceil(n / columns), cell = Math.min(w / columns, h / rows), size = n === 1 ? Math.min(92, h * 0.3) : n === 10 ? cell * 0.34 : cell * 0.33;
    const ox = (w - cell * columns) / 2, oy = (h - cell * rows) / 2;
    for (let i = 0; i < n; i++) {
      const x = ox + (i % columns + 0.5) * cell, y = oy + (Math.floor(i / columns) + 0.5) * cell;
      const life = run && run.lifetimes.length === n ? run.lifetimes[i] : Infinity, time = run && run.lifetimes.length === n ? run.time : 0;
      if (sprites && n <= 10) {
        const side = size * 3.05, gone = life <= time;
        ctx.globalAlpha = gone ? 0.62 : 1; ctx.drawImage(gone ? sprites.gone : sprites.alive, x - side / 2, y - side / 2, side, side); ctx.globalAlpha = 1;
      } else {
        ctx.beginPath(); ctx.arc(x, y, size, 0, 7);
        if (life > time) { ctx.fillStyle = "#e9efec"; ctx.fill(); } else { ctx.strokeStyle = "#4a5f66"; ctx.lineWidth = 1; ctx.stroke(); }
      }
      const k = (time - life) / 0.18;
      if (k >= 0 && k < 1) { ctx.beginPath(); ctx.arc(x, y, size * (1 + k * 1.6), 0, 7); ctx.strokeStyle = `rgba(255,132,104,${1 - k})`; ctx.lineWidth = n <= 10 ? 5 : 2; ctx.stroke(); }
    }
  }, [run, info.count, sprites]);

  const alive = run && run.lifetimes.length === info.count ? run.lifetimes.filter(l => l > run.time).length : info.count;
  return <div>
    <div className={styles.segments} role="group" aria-label="Chọn cỡ mẫu">
      {MODES.map(m => <button key={m.id} type="button" aria-pressed={mode === m.id} disabled={busy} onClick={() => { setMode(m.id); setRun(null); }}>
        <b>{m.name}</b><span>{runs(m.id).length >= NEED ? `${runs(m.id).length} lượt ✓` : `${runs(m.id).length}/${NEED} lượt`}</span>
      </button>)}
    </div>
    <div className={styles.dish}>
      <canvas ref={canvas} role="img" aria-label={`Mẫu ${info.count} hạt, hiện còn ${alive} hạt chưa phân rã`} />
      <dl><div><dt>Còn lại</dt><dd>{alive}</dd></div><div><dt>Đã qua</dt><dd>{vi1.format(run?.time ?? 0)} T</dd></div></dl>
    </div>
    <div className={styles.actions}>
      <button type="button" className={styles.primary} disabled={busy} onClick={() => setRun({ lifetimes: createDecaySample({ initialCount: info.count, halfLifeSeconds: 1, seed: freshSeed() }).lifetimes, time: 0 })}>{busy ? "Đang chạy…" : `Chạy một lượt với ${info.name}`}</button>
      <span className={styles.hint}>T là một chu kì bán rã. Mỗi lượt theo dõi ba chu kì.</span>
    </div>
    <Spread ten={runs("n10")} many={runs("n800")} />
    <div className={styles.tables}>
      <RunTable title="1 hạt" head={["Lượt", "Phân rã sau"]} rows={runs("n1").map((r, i) => [`${i + 1}`, r === "x" ? "hơn 3 T" : `${r.replace(".", ",")} T`])} />
      {(["n10", "n800"] as const).map(id => {
        const count = id === "n10" ? 10 : 800, list = runs(id).map(r => r.split(",").map(Number));
        const off = list.length ? list.reduce((s, r) => s + Math.abs(r[0] - count / 2) / (count / 2), 0) / list.length * 100 : null;
        return <RunTable key={id} title={`${count} hạt`} head={["Lượt", "1 T", "2 T", "3 T"]} rows={list.map((r, i) => [`${i + 1}`, ...r.map(String)])}
          note={off === null ? undefined : `Sau 1 T, trung bình lệch ${vi1.format(off)}% so với một nửa`} />;
      })}
    </div>
  </div>;
}
/** Mỗi lượt chạy là một chấm: mẫu nhỏ thì chấm tản rộng, mẫu lớn thì chụm quanh vạch một nửa. */
function Spread({ ten, many }: { ten: string[]; many: string[] }) {
  if (!ten.length && !many.length) return null;
  const X = (part: number) => 92 + part * 480;
  const rows = [{ name: "10 hạt", count: 10, y: 52, runs: ten }, { name: "800 hạt", count: 800, y: 112, runs: many }];
  return <figure className={styles.spread}>
    <figcaption>Phần còn lại sau 1 chu kì, mỗi chấm là một lượt chạy</figcaption>
    <svg viewBox="0 0 600 166" role="img" aria-label={rows.map(row => `${row.name}: ${row.runs.map(run => `${vi1.format(Number(run.split(",")[0]) / row.count * 100)}%`).join(", ") || "chưa chạy"}`).join(". ")}>
      <line x1={X(.5)} x2={X(.5)} y1="14" y2="138" stroke="#b8361d" strokeWidth="2" strokeDasharray="6 5" />
      {rows.map(row => <g key={row.name}>
        <line x1={X(0)} x2={X(1)} y1={row.y} y2={row.y} stroke="#9fb0b1" strokeWidth="2" /><text x="82" y={row.y + 5} textAnchor="end">{row.name}</text>
        {row.runs.map((run, i) => <circle key={i} cx={X(Number(run.split(",")[0]) / row.count)} cy={row.y} r="9" fill="#f6c652" fillOpacity=".78" stroke="#15211f" strokeWidth="2" />)}
      </g>)}
      {[0, .5, 1].map(part => <text key={part} x={X(part)} y="158" textAnchor="middle">{part * 100}%</text>)}
    </svg>
  </figure>;
}
function RunTable({ title, head, rows, note }: { title: string; head: string[]; rows: string[][]; note?: string }) {
  return <div className={styles.tableBox}><table>
    <caption>{title}</caption>
    <thead><tr>{head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{rows.length ? rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>) : <tr><td colSpan={head.length}>Chưa có lượt nào</td></tr>}</tbody>
  </table>{note && <p>{note}</p>}</div>;
}

/* ---------- Đọc chu kì bán rã trên đồ thị ---------- */
type Point = { t: number; y: number };
function Graph({ points, start, maxT, yLabel, level, curve }: { points: Point[]; start: number; maxT: number; yLabel: string; level: number | null; curve: number | null }) {
  const X = (t: number) => 62 + t / maxT * 510, Y = (v: number) => 286 - v / start * 246;
  const ticks = Array.from({ length: Math.floor(maxT / 30) + 1 }, (_, i) => i * 30);
  return <svg viewBox="0 0 600 340" className={styles.graph} role="img" aria-label={`Đồ thị ${yLabel} theo thời gian, ${points.length} điểm`}>
    {[0, 0.25, 0.5, 0.75, 1].map(k => <g key={k}><line x1="62" x2="572" y1={Y(start * k)} y2={Y(start * k)} stroke="#d6deda" /><text x="54" y={Y(start * k) + 5} textAnchor="end">{vi0.format(start * k)}</text></g>)}
    {ticks.filter((_, i) => maxT <= 240 || i % 2 === 0).map(t => <g key={t}><line x1={X(t)} x2={X(t)} y1="286" y2="292" stroke="#3e4d4a" /><text x={X(t)} y="309" textAnchor="middle">{t}</text></g>)}
    <path d="M62 30V286H580" fill="none" stroke="#15211f" strokeWidth="1.6" />
    <text x="62" y="20">{yLabel}</text><text x="572" y="332" textAnchor="end">thời gian (s)</text>
    {curve !== null && <path d={Array.from({ length: 121 }, (_, i) => { const t = maxT * i / 120; return `${i ? "L" : "M"}${X(t).toFixed(1)} ${Y(start * 2 ** (-t / curve)).toFixed(1)}`; }).join("")} fill="none" stroke="#1f5fae" strokeWidth="2.5" />}
    {level !== null && <><path d={`M62 ${Y(start / 2)}H${X(level)}V286`} fill="none" stroke="#b8361d" strokeWidth="2" strokeDasharray="6 5" /><circle cx={X(level)} cy={Y(start / 2)} r="5" fill="#b8361d" /></>}
    {points.map(p => <circle key={p.t} cx={X(p.t)} cy={Y(p.y)} r="6" fill="#15211f" stroke="#fff" strokeWidth="1.5" />)}
  </svg>;
}

function Reader({ block, work, points, start, maxT, yLabel, accept, explain, range }: Props & {
  points: Point[]; start: number; maxT: number; yLabel: string; range: [number, number];
  accept: (value: number) => boolean; explain: (ok: boolean) => string;
}) {
  const id = qid(block.id, "t");
  const [level, setLevel] = useState<number | null>(null);
  const [curve, setCurve] = useState<number | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const saved = work.last[id], value = draft ?? saved ?? "", checked = saved !== undefined && (draft === null || draft === saved);
  const ok = checked && parseNumber(saved) !== null && accept(parseNumber(saved)!);
  const middle = Math.round((range[0] + range[1]) / 2);
  return <div>
    <Graph points={points} start={start} maxT={maxT} yLabel={yLabel} level={level} curve={curve} />
    <div className={styles.reader}>
      <label>Kéo vạch đỏ tới chỗ còn một nửa: <b>{level === null ? "chưa đặt" : `${level} s`}</b>
        <input type="range" min={5} max={Math.round(maxT * 0.6)} value={level ?? 5} onChange={e => setLevel(+e.target.value)} /></label>
      <label className={styles.numeric}>Nhóm đọc được T = <input inputMode="decimal" value={value} onChange={e => setDraft(e.target.value)} aria-label="Chu kì bán rã đọc được, tính bằng giây" /> <span>s</span>
        <button type="button" className={styles.primary} disabled={parseNumber(value) === null} onClick={() => { work.commit({ [id]: value.trim(), [qid(block.id, "xong")]: "1" }); setDraft(null); }}>Kiểm tra</button></label>
      <div role="status">{checked && <p className={styles.feedback} data-state={ok ? "right" : "wrong"}><strong>{ok ? "Hợp lí." : "Lệch hơi nhiều."}</strong> {explain(ok)}</p>}</div>
      {checked && <label>Kéo T để đường x = x₀e<sup>–λt</sup> khớp các điểm: <b>{curve === null ? "chưa vẽ" : `T = ${curve} s, λ = ${(Math.LN2 / curve).toFixed(4).replace(".", ",")} s⁻¹`}</b>
        <input type="range" min={range[0]} max={range[1]} value={curve ?? middle} onChange={e => setCurve(+e.target.value)} onPointerDown={() => setCurve(c => c ?? middle)} /></label>}
    </div>
  </div>;
}

function SampleGraph({ block, work }: Props) {
  const pick = work.last[qid(block.id, "mau")] ?? "";
  const number = Number(pick);
  const halfLife = SAMPLE_HALF_LIVES[number];
  const [shown, setShown] = useState(1);
  const points = useMemo(() => halfLife ? samplePoints(number) : [], [halfLife, number]);
  const visible = work.last[qid(block.id, "t")] !== undefined ? points : points.slice(0, shown);
  return <div>
    <fieldset className={styles.groups}><legend>Nhóm em số mấy?</legend>
      <div>{Object.keys(SAMPLE_HALF_LIVES).map(n => <button key={n} type="button" aria-pressed={pick === n} aria-label={`Nhóm ${n}`} onClick={() => { if (pick === n) return; work.clear([block.id]); work.type(qid(block.id, "mau"), n); setShown(1); }}>{n}</button>)}</div>
      <p className={styles.hint}>Mỗi nhóm một mẫu 800 hạt, chu kì bán rã khác nhau nên kết quả khác nhau. Số liệu do mô phỏng tạo ra, không phải số đo thật.</p>
    </fieldset>
    {halfLife && <>
      <div className={styles.tableBox}><table className={styles.wide}>
        <caption>Số hạt còn lại theo thời gian, mẫu {number}</caption>
        <tbody>
          <tr><th scope="row">t (s)</th>{visible.map(p => <td key={p.t}>{p.t}</td>)}</tr>
          <tr><th scope="row">N (hạt)</th>{visible.map(p => <td key={p.t}>{p.y}</td>)}</tr>
        </tbody>
      </table></div>
      <div className={styles.actions}>
        {visible.length < points.length && <button type="button" className={styles.primary} onClick={() => setShown(n => n + 1)}>Đọc số tiếp theo (t = {points[visible.length].t} s)</button>}
        {visible.length === points.length && <button type="button" className={styles.quiet} onClick={() => download(`mau-${number}.csv`, csv([["t (s)", "N con lai", "nguon"], ...points.map(p => [p.t, p.y, "mo phong"])]))}>Tải bảng cho Excel hoặc Google Sheets</button>}
      </div>
      {visible.length === points.length
        ? <Reader key={number} block={block} work={work} points={points} start={SAMPLE_COUNT} maxT={240} yLabel="N (hạt)" range={[30, 120]}
          accept={value => Math.abs(value - halfLife) <= halfLife * 0.12}
          explain={ok => ok ? "Các nhóm khác ra số khác vì mẫu khác. Bây giờ thử cho đường lí thuyết đi qua các điểm." : "Tìm chỗ số hạt còn 400, rồi đọc thời gian ở trục ngang."} />
        : <Graph points={visible} start={SAMPLE_COUNT} maxT={240} yLabel="N (hạt)" level={null} curve={null} />}
    </>}
  </div>;
}

function MeasuredGraph({ block, work }: Props) {
  const points = measured.map(p => ({ t: p.t, y: p.h }));
  return <div>
    <div className={styles.tableBox}><table className={styles.wide}>
      <caption>Bảng 25.1: độ phóng xạ theo thời gian (SGK tr. 121)</caption>
      <tbody>
        <tr><th scope="row">t (s)</th>{points.map(p => <td key={p.t}>{p.t}</td>)}</tr>
        <tr><th scope="row">H (Bq)</th>{points.map(p => <td key={p.t}>{p.y}</td>)}</tr>
      </tbody>
    </table></div>
    <div className={styles.actions}><button type="button" className={styles.quiet} onClick={() => download("bang-25-1.csv", csv([["t (s)", "H (Bq)", "nguon"], ...points.map(p => [p.t, p.y, "SGK Vat li 12, Bang 25.1"])]))}>Tải bảng cho Excel hoặc Google Sheets</button></div>
    <Reader block={block} work={work} points={points} start={151} maxT={360} yLabel="H (Bq)" range={[25, 90]}
      accept={value => value >= 36 && value <= 42}
      explain={ok => ok ? "Một nửa của 151 là 75,5 Bq, nằm giữa mốc 30 s và 60 s. Các nhóm có thể lệch nhau vài giây vì đọc bằng mắt." : "Một nửa của 151 là 75,5 Bq. Mốc 30 s còn 85 Bq, mốc 60 s còn 55 Bq, vậy T nằm giữa hai mốc này."} />
  </div>;
}
