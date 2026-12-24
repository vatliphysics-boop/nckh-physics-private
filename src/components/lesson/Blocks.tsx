"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { SELF_LEVELS } from "@/data/lessons/shared";
import { withinTolerance } from "@/lib/lesson/scoring";
import { qid, type BlockOf, type Lesson } from "@/lib/lesson/types";
import { Question, TextAnswer } from "./Question";
import { Rich } from "./Rich";
import type { WorkApi } from "./work";
import styles from "./lesson.module.css";

const PhysicsActivity = dynamic(() => import("@/components/physics/FixedPhysicsActivityRenderer").then(m => m.FixedPhysicsActivityRenderer), {
  ssr: false,
  loading: () => <p className={styles.hint}>Đang mở mô phỏng…</p>,
});

type Props<T extends import("@/lib/lesson/types").Block["type"]> = { block: BlockOf<T>; work: WorkApi };

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, "0")}`;

type Cue = { start: number; text: string };
function parseCaptions(vtt: string): Cue[] {
  return vtt.split(/\r?\n\r?\n/).flatMap(part => {
    const lines = part.split(/\r?\n/), at = lines.findIndex(line => line.includes("-->"));
    if (at < 0) return [];
    const time = lines[at].split("-->")[0].trim().split(":").map(Number);
    return [{ start: time.reduce((sum, n) => sum * 60 + n, 0), text: lines.slice(at + 1).join(" ") }];
  });
}

/* ---------- Phim có điểm dừng ---------- */
export function VideoBlock({ block, work }: Props<"video">) {
  const video = useRef<HTMLVideoElement>(null), panel = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [cues, setCues] = useState<Cue[] | null>(null);
  const [message, setMessage] = useState("");
  const points = block.checkpoints;
  const answered = (index: number) => work.last[qid(block.id, points[index].id)] !== undefined;
  const nextOpen = points.findIndex((_, index) => !answered(index));

  function guard() {
    const player = video.current;
    if (!player || nextOpen < 0) return;
    const at = points[nextOpen].at;
    if (at > 0 && player.currentTime >= at - 0.05) {
      player.pause();
      if (player.currentTime > at + 0.4) player.currentTime = at;
      if (active !== nextOpen) {
        if (document.fullscreenElement) void document.exitFullscreen();
        setActive(nextOpen);
      }
    }
  }
  useEffect(() => { if (active !== null) panel.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [active]);

  async function openText() {
    if (cues) { setCues(null); return; }
    try {
      const response = await fetch(block.captions);
      if (!response.ok) throw new Error();
      setCues(parseCaptions(await response.text()));
      setMessage("");
    } catch { setMessage("Chưa tải được bản chữ. Kiểm tra mạng rồi bấm lại."); }
  }
  const current = active === null ? null : points[active];
  const done = points.filter((_, index) => answered(index)).length;

  return <div>
    {!cues && !failed && <div className={styles.cinema} data-waiting={active !== null}>
      <video ref={video} controls playsInline preload="metadata" poster={block.poster} src={block.src} controlsList="nodownload"
        onTimeUpdate={guard} onSeeking={guard} onError={() => setFailed(true)}>
        <track kind="captions" srcLang="vi" label="Tiếng Việt" src={block.captions} />
      </video>
      {active !== null && <p className={styles.waiting}>Phim đang chờ em trả lời</p>}
    </div>}
    {failed && <p className={styles.notice} role="alert">Máy chưa phát được phim. Em đọc bản chữ và trả lời các câu hỏi bên dưới, kết quả vẫn được ghi như xem phim.</p>}
    <ol className={styles.beats} aria-label="Các điểm dừng của phim">
      {points.map((point, index) => <li key={point.id} data-done={answered(index)} data-now={active === index}>
        <span>{point.at ? clock(point.at) : `Câu ${index + 1}`}</span>
      </li>)}
    </ol>
    <div ref={panel}>
      {current && <div className={styles.stop}>
        <Question key={current.id} item={current} value={work.last[qid(block.id, current.id)]} onCheck={value => work.commit({ [qid(block.id, current.id)]: value })} />
        {answered(active!) && <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={() => { if (video.current) video.current.currentTime = points[active!].resume; setActive(null); void video.current?.play(); }}>Xem tiếp</button>
          <button type="button" className={styles.quiet} onClick={() => {
            if (video.current) video.current.currentTime = active! > 0 ? points[active! - 1].resume : 0;
            setActive(null);
            void video.current?.play();
          }}>Xem lại đoạn vừa rồi</button>
        </div>}
      </div>}
    </div>
    <div className={styles.actions}>
      <button type="button" className={styles.quiet} onClick={openText}>{cues ? "Quay lại xem phim" : "Mạng yếu? Đọc bản chữ"}</button>
      <span className={styles.hint}>Đã trả lời {done}/{points.length} điểm dừng. {block.credit}</span>
    </div>
    {message && <p className={styles.notice} role="alert">{message}</p>}
    {(cues || failed) && <div className={styles.transcript}>
      {points.map((point, index) => {
        const from = index === 0 ? -1 : points[index - 1].at;
        const text = cues?.filter(cue => cue.start > from && cue.start <= point.at).map(cue => cue.text).join(" ");
        return <section key={point.id}>
          {text && <p>{text}</p>}
          <Question item={point} value={work.last[qid(block.id, point.id)]} onCheck={value => work.commit({ [qid(block.id, point.id)]: value })} />
        </section>;
      })}
      {cues && <p>{cues.filter(cue => cue.start > (points.at(-1)?.at ?? 0)).map(cue => cue.text).join(" ")}</p>}
    </div>}
  </div>;
}

/* ---------- Phiếu dự đoán: chốt rồi mới xem ---------- */
export function PredictBlock({ block, work }: Props<"predict">) {
  const name = useId();
  const locked = block.items.every(item => work.last[qid(block.id, item.id)] !== undefined);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const ready = block.items.every(item => draft[item.id] !== undefined && (!item.reason || draft[`${item.id}.lido`]?.trim()));
  return <div>
    {block.items.map(item => {
      const id = qid(block.id, item.id), value = locked ? work.first[id] ?? work.last[id] : draft[item.id];
      return <div key={item.id} className={styles.question}>
        <fieldset disabled={locked}>
          <legend><h3 className={styles.prompt}>{item.prompt}</h3></legend>
          <div className={styles.options}>
            {item.options.map((option, index) => <label key={option} className={styles.option} data-selected={value === String(index)}>
              <input type="radio" name={`${name}-${item.id}`} checked={value === String(index)} onChange={() => setDraft(d => ({ ...d, [item.id]: String(index) }))} />
              <span>{option}</span>
            </label>)}
          </div>
        </fieldset>
        {item.reason && (locked
          ? <p className={styles.kept}><strong>Lí do của em:</strong> {work.first[`${id}.lido`] ?? work.last[`${id}.lido`]}</p>
          : <TextAnswer label="Vì sao em nghĩ vậy?" rows={2} value={draft[`${item.id}.lido`] ?? ""} onType={v => setDraft(d => ({ ...d, [`${item.id}.lido`]: v }))} onSettle={() => {}} />)}
        {locked && <p className={styles.feedback} data-state="note">{item.after}</p>}
      </div>;
    })}
    {!locked && <div className={styles.actions}>
      <button type="button" className={styles.primary} disabled={!ready} onClick={() => work.commit(Object.fromEntries(Object.entries(draft).map(([key, value]) => [qid(block.id, key), value.trim()])))}>Chốt phiếu dự đoán</button>
      <span className={styles.hint}>{ready ? "Chốt rồi thì không sửa được nữa." : "Trả lời hết và ghi lí do thì nút này mới mở."}</span>
    </div>}
    {locked && <p className={styles.hint} role="status">Đã chốt. Cuối bài em sẽ đọc lại những dự đoán này.</p>}
  </div>;
}

/* ---------- Quiz ---------- */
export function QuizBlock({ block, work }: Props<"quiz">) {
  const [index, setIndex] = useState(0);
  const id = (i: number) => qid(block.id, block.items[i].id);
  const item = block.items[index];
  const state = (i: number) => work.last[id(i)] === undefined ? "open" : work.last[id(i)] === String(block.items[i].answer) ? "right" : "wrong";
  const done = block.items.filter((_, i) => state(i) !== "open").length;
  const firstRight = block.items.filter((q, i) => work.first[id(i)] === String(q.answer)).length;
  return <div>
    <div className={styles.tabs} role="group" aria-label="Chọn câu">
      {block.items.map((q, i) => <button key={q.id} type="button" aria-current={i === index ? "true" : undefined} data-state={state(i)}
        aria-label={`Câu ${i + 1}, ${{ open: "chưa làm", right: "đúng", wrong: "chưa đúng" }[state(i)]}`} onClick={() => setIndex(i)}>{i + 1}</button>)}
    </div>
    <Question key={item.id} item={item} value={work.last[id(index)]} onCheck={value => work.commit({ [id(index)]: value })} />
    <div className={styles.actions}>
      {index < block.items.length - 1 && <button type="button" className={work.last[id(index)] === undefined ? styles.quiet : styles.primary} onClick={() => setIndex(index + 1)}>Câu tiếp theo</button>}
      {done === block.items.length && <span className={styles.score} role="status">Đúng ngay lần đầu <b>{firstRight}/{block.items.length}</b></span>}
    </div>
  </div>;
}

/* ---------- Bài tập có gợi ý từng nấc ---------- */
export function ExerciseBlock({ block, work }: Props<"exercises">) {
  return <ol className={styles.exercises}>
    {block.items.map(item => <ExerciseItem key={item.id} id={qid(block.id, item.id)} item={item} work={work} />)}
  </ol>;
}
function ExerciseItem({ id, item, work }: { id: string; item: BlockOf<"exercises">["items"][number]; work: WorkApi }) {
  const field = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const saved = work.last[id], value = draft ?? saved ?? "";
  const checked = saved !== undefined && (draft === null || draft === saved);
  const right = checked && withinTolerance(saved, item.answer, item.tolerance);
  const hints = Number(work.last[`${id}.goiy`] ?? 0);
  const [solution, setSolution] = useState(false);
  return <li className={styles.exercise}>
    <h3>{item.title}{item.source && <small>{item.source}</small>}</h3>
    <p><Rich text={item.context} /></p>
    <form onSubmit={event => { event.preventDefault(); if (value.trim()) { work.commit({ [id]: value.trim() }); setDraft(null); } }}>
      <label htmlFor={field}><Rich text={item.ask} /></label>
      <div className={styles.numeric}>
        <input id={field} inputMode="decimal" autoComplete="off" value={value} onChange={event => setDraft(event.target.value)} />
        {item.unit && <span>{item.unit}</span>}
        <button type="submit" className={styles.primary} disabled={!value.trim()}>Kiểm tra</button>
      </div>
    </form>
    <div role="status">{checked && <p className={styles.feedback} data-state={right ? "right" : "wrong"}>
      {right ? <><strong>Đúng.</strong> Ghi đủ các bước vào phiếu nhé.</> : <><strong>Chưa khớp.</strong> Kiểm tra lại phép tính và đơn vị. Dấu phẩy là dấu thập phân.</>}
    </p>}</div>
    {item.hints.slice(0, hints).map((hint, index) => <p key={hint} className={styles.hintBox}><b>Gợi ý {index + 1}.</b> <Rich text={hint} /></p>)}
    <div className={styles.actions}>
      {hints < item.hints.length && !right && <button type="button" className={styles.quiet} onClick={() => work.type(`${id}.goiy`, String(hints + 1))}>Xem gợi ý {hints + 1}</button>}
      {(right || (checked && hints >= item.hints.length)) && <button type="button" className={styles.quiet} aria-expanded={solution} onClick={() => setSolution(!solution)}>{solution ? "Ẩn lời giải" : "Xem lời giải"}</button>}
    </div>
    {solution && <p className={styles.solution}><Rich text={item.solution} /></p>}
  </li>;
}

/* ---------- Phân loại thẻ: chọn thẻ rồi chọn cột, dùng được bằng bàn phím ---------- */
export function SortBlock({ block, work }: Props<"sort">) {
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [held, setHeld] = useState<string | null>(null);
  const at = (card: string) => placed[card] ?? work.last[qid(block.id, card)];
  const loose = block.cards.filter(card => !at(card.id));
  const complete = loose.length === 0;
  const checked = complete && Object.keys(placed).length === 0;
  const wrong = checked ? block.cards.filter(card => at(card.id) !== card.bin) : [];
  function put(bin: string) {
    if (!held) return;
    setPlaced(p => ({ ...p, [held]: bin }));
    const rest = loose.filter(card => card.id !== held);
    setHeld(rest[0]?.id ?? null);
  }
  return <div>
    {loose.length > 0 && <div className={styles.deck} role="group" aria-label="Thẻ chưa xếp">
      {loose.map(card => <button key={card.id} type="button" className={styles.card} aria-pressed={held === card.id} onClick={() => setHeld(held === card.id ? null : card.id)}>{card.text}</button>)}
    </div>}
    <p className={styles.hint} role="status">{held ? `Đang cầm thẻ “${block.cards.find(c => c.id === held)?.text}”. Chọn cột để đặt.` : loose.length ? "Chọn một thẻ." : checked ? "" : "Đã xếp hết. Bấm kiểm tra."}</p>
    <div className={styles.bins} data-count={block.bins.length}>
      {block.bins.map(bin => <section key={bin.id} data-ray={bin.ray}>
        <h3>{bin.label}</h3>
        <button type="button" className={styles.drop} disabled={!held} onClick={() => put(bin.id)}>Đặt vào đây</button>
        <ul>{block.cards.filter(card => at(card.id) === bin.id).map(card => {
          const state = checked ? (card.bin === bin.id ? "right" : "wrong") : undefined;
          return <li key={card.id} data-state={state}>
            <button type="button" onClick={() => { setPlaced(p => ({ ...p, [card.id]: "" })); setHeld(card.id); }} aria-label={`Lấy lại thẻ: ${card.text}`}>{card.text}</button>
            {checked && <small>{state === "right" ? card.why : "Chưa đúng cột. Chạm để lấy lại."}</small>}
          </li>;
        })}</ul>
      </section>)}
    </div>
    <div className={styles.actions}>
      {!checked && <button type="button" className={styles.primary} disabled={!complete} onClick={() => {
        work.commit(Object.fromEntries(block.cards.map(card => [qid(block.id, card.id), at(card.id)])));
        setPlaced({}); setHeld(null);
      }}>Kiểm tra</button>}
      {checked && <span className={styles.score} role="status">{wrong.length ? <>Còn <b>{wrong.length}</b> thẻ chưa đúng</> : "Xếp đúng hết"}</span>}
    </div>
  </div>;
}

/* ---------- Tình huống ---------- */
export function Trefoil({ size = 92 }: { size?: number }) {
  // Tỉ lệ chuẩn của biển ba cánh: R, 1,5R, 5R; mỗi cánh 60 độ.
  const R = 9, arc = (r: number, deg: number) => `${(50 + r * Math.cos(deg * Math.PI / 180)).toFixed(2)} ${(50 + r * Math.sin(deg * Math.PI / 180)).toFixed(2)}`;
  return <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label="Biển cảnh báo phóng xạ: ba cánh đen trên nền vàng">
    <rect x="1" y="1" width="98" height="98" rx="6" fill="#f6c652" stroke="#15211f" strokeWidth="2" />
    <circle cx="50" cy="50" r={R * 0.95} fill="#15211f" />
    {[-120, 0, 120].map(turn => {
      const a = turn + 60, b = turn + 120;
      return <path key={turn} fill="#15211f" d={`M${arc(R * 1.45, a)} L${arc(R * 4.7, a)} A${R * 4.7} ${R * 4.7} 0 0 1 ${arc(R * 4.7, b)} L${arc(R * 1.45, b)} A${R * 1.45} ${R * 1.45} 0 0 0 ${arc(R * 1.45, a)}Z`} />;
    })}
  </svg>;
}
function Radura() {
  return <svg viewBox="0 0 100 100" width="92" height="92" role="img" aria-label="Nhãn thực phẩm đã chiếu xạ">
    <path d="M12 58A38 38 0 0 1 88 58" fill="none" stroke="#17694a" strokeWidth="7" strokeDasharray="13 7" />
    <path d="M12 58A38 38 0 0 0 88 58" fill="none" stroke="#17694a" strokeWidth="7" />
    <circle cx="50" cy="48" r="9" fill="#17694a" /><path d="M50 58c-4 14-16 20-26 18 4-12 14-18 26-18Zm0 0c4 14 16 20 26 18-4-12-14-18-26-18Z" fill="#17694a" />
  </svg>;
}
export function CasesBlock({ block, work }: Props<"cases">) {
  return <ol className={styles.cases}>
    {block.items.map((item, index) => {
      const id = qid(block.id, item.id), chosen = (work.last[`${id}.nt`] ?? "").split(",").filter(Boolean);
      const answered = work.last[id] !== undefined;
      return <li key={item.id} className={styles.case}>
        <div className={styles.scene}>
          {item.sign === "trefoil" && <Trefoil />}{item.sign === "food" && <Radura />}
          <div><h3>{block.items.length > 1 ? `Tình huống ${index + 1}` : "Tình huống"}</h3><p><Rich text={item.scene} /></p></div>
        </div>
        <Question item={item} value={work.last[id]} onCheck={value => work.commit({ [id]: value })} headingLevel={4}>
          <fieldset className={styles.basis}>
            <legend>Căn cứ em dùng</legend>
            {item.principles.map(p => <label key={p.id} data-state={answered ? (p.right === chosen.includes(p.id) ? "right" : "wrong") : undefined}>
              <input type="checkbox" checked={chosen.includes(p.id)} onChange={event => work.type(`${id}.nt`, item.principles.map(x => x.id).filter(x => x === p.id ? event.target.checked : chosen.includes(x)).join(","))} />
              <span><Rich text={p.label} />{answered && <em>{p.right ? " (dùng được)" : " (không dùng ở đây)"}</em>}</span>
            </label>)}
          </fieldset>
        </Question>
      </li>;
    })}
  </ol>;
}

/* ---------- Quiz phân nhánh ---------- */
export function BranchBlock({ block, work, lesson }: Props<"branch"> & { lesson: Lesson }) {
  const value = (id: string) => work.last[qid(block.id, id)];
  const status = block.nodes.map(node => {
    const first = work.first[qid(block.id, node.first.id)];
    if (first === undefined) return "open";
    if (first === String(node.first.answer)) return "right";
    const second = value(node.second.id);
    return second === undefined ? "repair" : second === String(node.second.answer) ? "fixed" : "again";
  });
  const step = status.findIndex(s => s === "open" || s === "repair");
  const [seen, setSeen] = useState<number | null>(null);
  const now = seen ?? (step < 0 ? block.nodes.length : step);
  const node = block.nodes[now];
  const label = { open: "chưa tới", right: "đúng ngay", repair: "đang ôn lại", fixed: "ôn xong", again: "cần học lại" };
  return <div>
    <ol className={styles.path} aria-label="Đường đi của em">
      {block.nodes.map((n, i) => <li key={n.id} data-state={status[i]} data-now={i === now}><b>{n.skill}</b><span>{label[status[i] as keyof typeof label]}</span></li>)}
    </ol>
    {node && <div key={node.id}>
      <Question item={node.first} value={work.first[qid(block.id, node.first.id)]} onCheck={v => { work.commit({ [qid(block.id, node.first.id)]: v }); setSeen(now); }} />
      {status[now] !== "open" && status[now] !== "right" && <>
        <div className={styles.repair}>
          <h3>{node.repair.title}</h3>
          <p><Rich text={node.repair.text} /></p>
          <Link href={repairHref(lesson, node.repair.goto)}>{node.repair.gotoLabel}</Link>
        </div>
        <Question item={node.second} value={value(node.second.id)} onCheck={v => work.commit({ [qid(block.id, node.second.id)]: v })} />
      </>}
      {["right", "fixed", "again"].includes(status[now]) && <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={() => setSeen(now + 1 >= block.nodes.length ? block.nodes.length : now + 1)}>{now + 1 >= block.nodes.length ? "Xem kết quả" : "Đi tiếp"}</button>
      </div>}
    </div>}
    {!node && <div className={styles.result} role="status">
      <p className={styles.score}>Đúng ngay <b>{status.filter(s => s === "right").length}/{block.nodes.length}</b> phần</p>
      {status.every(s => s === "right" || s === "fixed")
        ? <p>Em nắm được các ý chính của bài. {status.includes("fixed") && "Phần đã ôn lại nên làm thêm một lần nữa vào ngày mai."}</p>
        : <><p>Phần cần học lại:</p><ul>{block.nodes.filter((_, i) => status[i] === "again").map(n => <li key={n.id}>{n.skill}: <Link href={repairHref(lesson, n.repair.goto)}>{n.repair.gotoLabel}</Link></li>)}</ul></>}
      <button type="button" className={styles.quiet} onClick={() => { work.clear([block.id]); setSeen(0); }}>Làm lại từ đầu</button>
    </div>}
  </div>;
}
function repairHref(lesson: Lesson, goto: string) {
  if (goto.startsWith("/")) return goto;
  const target = lesson.blocks.find(block => block.id === goto);
  return `/bai-hoc/${lesson.code}?giai-doan=${target?.stage ?? "truoc"}#${goto}`;
}

/* ---------- Phản tư, câu hỏi, mô phỏng có sẵn, video tóm tắt ---------- */
export function ReflectBlock({ block, work, lesson }: Props<"reflect"> & { lesson: Lesson }) {
  const recalled = (block.recall ?? []).flatMap(id => {
    const text = work.first[id];
    if (text === undefined) return [];
    const [blockId, item, extra] = id.split(".");
    const source = lesson.blocks.find(b => b.id === blockId && b.type === "predict") as BlockOf<"predict"> | undefined;
    const question = source?.items.find(q => q.id === item);
    return question ? [{ id, prompt: extra ? "Lí do" : question.prompt, answer: extra ? text : question.options[Number(text)] ?? text }] : [];
  });
  return <div>
    <div className={styles.recall}>
      <h3>Dự đoán ban đầu của em</h3>
      {recalled.length ? <dl>{recalled.map(r => <div key={r.id}><dt>{r.prompt}</dt><dd>{r.answer}</dd></div>)}</dl>
        : <p>Máy này chưa lưu phiếu dự đoán của em. Mở phiếu giấy hoặc nhớ lại rồi viết.</p>}
    </div>
    {block.prompts.map(p => <TextAnswer key={p.id} label={p.label} hint={p.hint} rows={4} value={work.last[qid(block.id, p.id)] ?? ""}
      onType={v => work.type(qid(block.id, p.id), v)} onSettle={() => work.settle(qid(block.id, p.id))} />)}
    <h3 className={styles.sub}>Em tự đánh giá</h3>
    {block.self.map(item => <SelfRating key={item.id} label={item.label} value={work.last[qid(block.id, item.id)]} onPick={v => work.commit({ [qid(block.id, item.id)]: v })} />)}
  </div>;
}
function SelfRating({ label, value, onPick }: { label: string; value: string | undefined; onPick: (value: string) => void }) {
  const name = useId();
  return <fieldset className={styles.rating}>
    <legend>{label}</legend>
    {SELF_LEVELS.map((level, index) => <label key={level} data-selected={value === String(index + 1)}>
      <input type="radio" name={name} checked={value === String(index + 1)} onChange={() => onPick(String(index + 1))} /><span>{level}</span>
    </label>)}
  </fieldset>;
}
export function PromptList({ block, work }: { block: BlockOf<"ask"> | BlockOf<"activity">; work: WorkApi }) {
  return <>{block.prompts.map(p => <TextAnswer key={p.id} label={p.label} hint={p.hint} value={work.last[qid(block.id, p.id)] ?? ""}
    onType={v => work.type(qid(block.id, p.id), v)} onSettle={() => work.settle(qid(block.id, p.id))} />)}</>;
}
export function ActivityBlock({ block, work }: Props<"activity">) {
  const [open, setOpen] = useState(false);
  return <div>
    {open ? <div className={styles.stage}><PhysicsActivity activityKey={block.activity} /></div>
      : <button type="button" className={styles.launch} onClick={() => setOpen(true)}><b>Mở mô phỏng</b><span>Chạy ngay trên trình duyệt, không cần cài gì</span></button>}
    <PromptList block={block} work={work} />
  </div>;
}
export function ClipBlock({ block }: { block: BlockOf<"clip"> }) {
  return <div className={styles.cinema}><video controls playsInline preload="none" poster={block.poster} src={block.src} aria-label={block.title}>
    <track kind="captions" srcLang="vi" label="Tiếng Việt" src={block.captions} />
  </video></div>;
}
