"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { blockArt, itemArt } from "@/data/lessons/art";
import { GOAL_RESULTS, SELF_LEVELS } from "@/data/lessons/shared";
import { GOAL_SIGN, MISTAKE_WHY } from "@/lib/lesson/class-view";
import { goalText, mistakesOf } from "@/lib/lesson/journal";
import { WATCHED, withinTolerance } from "@/lib/lesson/scoring";
import { qid, type BlockOf, type Lesson, type LessonCode, type Stage } from "@/lib/lesson/types";
import { addSpan, gaps, parseSpans, watchedPercent, writeSpans, type Span } from "@/lib/lesson/watched";
import { Art } from "./Art";
import { LessonKeyPoints } from "./KeyPoints";
import { Pager, type PageState } from "./Pager";
import { Question, TextAnswer } from "./Question";
import { Rich } from "./Rich";
import { hasSim, LessonSim } from "./sims";
import { clock, partAt, PartList, Talk, type Part } from "./Talk";
import { useDraft, type WorkApi } from "./work";
import styles from "./lesson.module.css";
import talk from "./talk.module.css";
import { tuGoc } from "@/lib/goc-web";

const PhysicsActivity = dynamic(() => import("@/components/physics/FixedPhysicsActivityRenderer").then(m => m.FixedPhysicsActivityRenderer), {
  ssr: false,
  loading: () => <p className={styles.hint}>Đang mở mô phỏng…</p>,
});

type Props<T extends import("@/lib/lesson/types").Block["type"]> = { block: BlockOf<T>; work: WorkApi; code: LessonCode };

type Cue = { start: number; text: string };
function parseCaptions(vtt: string): Cue[] {
  return vtt.split(/\r?\n\r?\n/).flatMap(part => {
    const lines = part.split(/\r?\n/), at = lines.findIndex(line => line.includes("-->"));
    if (at < 0) return [];
    const time = lines[at].split("-->")[0].trim().split(":").map(Number);
    return [{ start: time.reduce((sum, n) => sum * 60 + n, 0), text: lines.slice(at + 1).join(" ") }];
  });
}

/** Phần phim em đã xem thật, giữ trong máy để hôm sau xem tiếp. Thanh dưới của trang cũng đọc chỗ này. */
export function useWatched(code: LessonCode, block: string) {
  const [saved, save] = useDraft(code, `${block}.xem`);
  const length = Number(saved.dai) || 0;
  return { spans: parseSpans(saved.doan), length, percent: watchedPercent(parseSpans(saved.doan), length), save: (spans: Span[], dai: number) => save({ doan: writeSpans(spans), dai: String(Math.round(dai * 10) / 10) }) };
}

/* ---------- Phim có điểm dừng ---------- */
export function VideoBlock({ block, work, code, free }: Props<"video"> & { /** Thầy cô xem trước hoặc trình chiếu: tới thẳng cảnh nào cũng được. */ free?: boolean }) {
  const video = useRef<HTMLVideoElement>(null), panel = useRef<HTMLDivElement>(null);
  const watched = useWatched(code, block.id), seen = useRef<Span[] | null>(null), before = useRef<number | null>(null), written = useRef(0);
  const [ended, setEnded] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [cues, setCues] = useState<Cue[] | null>(null);
  const [message, setMessage] = useState("");
  /** Cảnh đang chiếu, và phim có đang chạy thẳng không dừng hỏi. */
  const [scene, setScene] = useState(-1), [through, setThrough] = useState(false);
  const points = block.checkpoints;
  const answered = (index: number) => work.last[qid(block.id, points[index].id)] !== undefined;
  const nextOpen = points.findIndex((_, index) => !answered(index));
  const finish = qid(block.id, WATCHED), full = work.last[finish] !== undefined;

  /** Ghi đoạn vừa xem. Phim đang chạy mới tính; kéo thanh thời gian thì không. */
  function note(from: number, to: number, now = false) {
    const length = video.current?.duration ?? 0;
    if (full || !Number.isFinite(length) || length <= 0) return;
    /* Phim vừa được thay bản mới (độ dài khác) thì ghi lại từ đầu. */
    seen.current = addSpan(seen.current ?? (Math.abs(watched.length - length) < 1 ? watched.spans : []), from, to);
    const whole = !gaps(seen.current, length).length;
    if (now || whole || Math.abs(to - written.current) >= 4) { written.current = to; watched.save(seen.current, length); }
    if (whole) work.commit({ [finish]: "xem" });
  }
  function track() {
    const player = video.current;
    if (!player) return;
    const from = before.current, to = player.currentTime;
    if (from !== null && to > from && to - from <= 1 + .6 * player.playbackRate) note(from, to, player.paused || player.ended);
    before.current = player.paused || player.seeking ? null : to;
  }
  const missing = full ? [] : gaps(watched.spans, watched.length), skipped = missing.find(([, to]) => ended || to < watched.length - .5);
  const replay = ([from]: Span) => { if (video.current) video.current.currentTime = Math.max(0, from - 1); setActive(null); play(); };

  function guard() {
    const player = video.current;
    if (!player || nextOpen < 0 || through) return;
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
      const response = await fetch(tuGoc(block.captions));
      if (!response.ok) throw new Error();
      setCues(parseCaptions(await response.text()));
      setMessage("");
    } catch { setMessage("Chưa tải được bản chữ. Kiểm tra mạng rồi bấm lại."); }
  }
  /* Trình duyệt có thể chặn phát tự động; khi đó học sinh bấm nút phát của phim. */
  const play = () => { video.current?.play().catch(() => {}); };
  /* Em chưa trả lời điểm dừng nào thì các cảnh sau điểm ấy chưa mở. */
  const lock = free || full || nextOpen < 0 ? block.parts.length : block.parts.filter(p => p.at < points[nextOpen].at).length;
  const jump = ({ at }: Part) => { if (!video.current) return; if (free) setThrough(true); setActive(null); video.current.currentTime = at; play(); };
  const current = active === null ? null : points[active];
  const done = points.filter((_, index) => answered(index)).length;

  return <div>
    <div className={styles.film} data-waiting={active !== null}>
    {!cues && !failed && <div className={styles.cinema} data-waiting={active !== null}>
      <video ref={video} controls playsInline preload="metadata" poster={block.poster} controlsList="nodownload"
        onTimeUpdate={event => { track(); guard(); setScene(partAt(block.parts, event.currentTarget.currentTime)); }} onSeeking={() => { before.current = null; guard(); }} onPlay={() => setEnded(false)} onEnded={() => { track(); setEnded(true); }}>
        {/* Màn hình nhỏ lấy bản nhẹ để đỡ tốn dung lượng. Tệp cuối cùng cũng không mở được thì mới báo hỏng. */}
        <source src={block.src} media="(min-width: 701px)" type="video/mp4" />
        <source src={block.light} type="video/mp4" onError={() => setFailed(true)} />
        <track kind="captions" srcLang="vi" label="Tiếng Việt" src={block.captions} />
      </video>
      {active !== null && <p className={styles.waiting}>Phim đang chờ em trả lời</p>}
    </div>}
    <div ref={panel}>
      {current && <div className={styles.stop}>
        <Question key={current.id} item={current} value={work.last[qid(block.id, current.id)]} onCheck={value => work.commit({ [qid(block.id, current.id)]: value })} />
        {answered(active!) && <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={() => { if (video.current) { note(video.current.currentTime, points[active!].resume, true); video.current.currentTime = points[active!].resume; } setActive(null); play(); }}>Xem tiếp</button>
          <button type="button" className={styles.quiet} onClick={() => {
            if (video.current) video.current.currentTime = active! > 0 ? points[active! - 1].resume : 0;
            setActive(null);
            play();
          }}>Xem lại đoạn vừa rồi</button>
        </div>}
      </div>}
    </div>
    </div>
    {failed && <p className={styles.notice} role="alert">Máy chưa phát được phim. Em đọc bản chữ và trả lời các câu hỏi bên dưới, kết quả vẫn được ghi như xem phim.</p>}
    <ol className={styles.beats} aria-label="Các điểm dừng của phim">
      {points.map((point, index) => <li key={point.id} data-done={answered(index)} data-now={active === index}>
        <span>{point.at ? clock(point.at) : `Câu ${index + 1}`}</span>
      </li>)}
    </ol>
    {!cues && !failed && block.parts.length > 0 && <details className={talk.scenes}>
      <summary>Tới thẳng một cảnh</summary>
      <PartList parts={block.parts} now={scene} label="Các cảnh của phim" lock={lock} goTo={jump} />
      {through ? <p className={styles.hint}>Phim đang chạy thẳng, không dừng hỏi. <button type="button" className={styles.textButton} onClick={() => setThrough(false)}>Bật lại câu hỏi</button></p> : lock < block.parts.length && <p className={styles.hint}>Trả lời câu ở điểm dừng kế tiếp thì các cảnh sau mở ra.</p>}
    </details>}
    <div className={styles.actions}>
      <button type="button" className={styles.quiet} onClick={openText}>{cues ? "Quay lại xem phim" : "Mạng yếu? Đọc bản chữ"}</button>
      <span className={styles.hint}>{full ? "Em đã xem hết phim. " : watched.percent > 0 ? `Đã xem ${watched.percent}% phim. ` : ""}Đã trả lời {done}/{points.length} điểm dừng. {block.credit}</span>
    </div>
    {skipped && !cues && !failed && active === null && <div className={styles.notice} role="status">
      <p>Em còn đoạn từ {clock(skipped[0])} đến {clock(skipped[1])} chưa xem.</p>
      <button type="button" className={styles.quiet} onClick={() => replay(skipped)}>Xem đoạn này</button>
    </div>}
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
      {!full && (done === points.length ? <div className={styles.actions}><button type="button" className={styles.primary} onClick={() => work.commit({ [finish]: "chu" })}>Em đã đọc hết bản chữ</button></div>
        : <p className={styles.hint}>Trả lời hết {points.length} câu thì đánh dấu được là đã đọc xong.</p>)}
    </div>}
  </div>;
}

/* ---------- Phiếu dự đoán: chốt rồi mới xem ---------- */
export function PredictBlock({ block, work, code }: Props<"predict">) {
  const name = useId();
  const locked = block.items.every(item => work.last[qid(block.id, item.id)] !== undefined);
  const [draft, setDraft] = useDraft(code, block.id);
  const filled = (item: BlockOf<"predict">["items"][number]) => draft[item.id] !== undefined && (!item.reason || !!draft[`${item.id}.lido`]?.trim());
  if (locked) return <div>
    <ol className={styles.kept}>{block.items.map(item => {
      const id = qid(block.id, item.id), reason = work.first[`${id}.lido`] ?? work.last[`${id}.lido`], art = itemArt(code, block.id, item.id);
      return <li key={item.id}>
        {art && <Art name={art} plain />}
        <div><h3><Rich text={item.prompt} /></h3><p><b>Em đoán:</b> <Rich text={item.options[Number(work.first[id] ?? work.last[id])]} />{reason && `. ${reason}`}</p><p className={styles.hint}><Rich text={item.after} /></p></div>
      </li>;
    })}</ol>
    <p className={styles.hint} role="status">Đã chốt. Cuối bài em sẽ đọc lại những dự đoán này.</p>
  </div>;
  const ready = block.items.every(filled), open = block.items.flatMap((item, i) => filled(item) ? [] : [i + 1]);
  return <Pager states={block.items.map((item): PageState => filled(item) ? "filled" : "open")} last={<>
    <button type="button" className={styles.primary} disabled={!ready} onClick={() => { work.commit(Object.fromEntries(Object.entries(draft).map(([key, value]) => [qid(block.id, key), value.trim()]))); setDraft({}); }}>Chốt phiếu dự đoán</button>
    <span className={styles.hint}>{ready ? "Chốt rồi thì không sửa được nữa." : `Còn câu ${open.join(", ")} chưa trả lời đủ.`}</span>
  </>}>{index => {
    const item = block.items[index], art = itemArt(code, block.id, item.id);
    return <div key={item.id} className={styles.question} data-art={!!art}>
      {art && <Art name={art} eager={index === 0} className={styles.art} />}
      <div className={styles.say}>
        <fieldset>
          <legend><h3 className={styles.prompt}><Rich text={item.prompt} /></h3></legend>
          <div className={styles.options}>
            {item.options.map((option, i) => <label key={option} className={styles.option} data-selected={draft[item.id] === String(i)}>
              <input type="radio" name={`${name}-${item.id}`} checked={draft[item.id] === String(i)} onChange={() => setDraft({ ...draft, [item.id]: String(i) })} />
              <span><Rich text={option} /></span>
            </label>)}
          </div>
        </fieldset>
        {item.reason && <TextAnswer label="Vì sao em nghĩ vậy?" rows={2} value={draft[`${item.id}.lido`] ?? ""} onType={v => setDraft({ ...draft, [`${item.id}.lido`]: v })} onSettle={() => {}} />}
      </div>
    </div>;
  }}</Pager>;
}

/* ---------- Mục tiêu của em: đặt ở đầu bài, đối chiếu ở cuối bài ---------- */
export function GoalBlock({ block, work, lesson }: Omit<Props<"goal">, "code"> & { lesson: Lesson }) {
  const name = useId(), other = useId(), sign = useId();
  const [draft, setDraft] = useDraft(lesson.code, block.id), [editing, setEditing] = useState(false);
  const saved = goalText(lesson, work.last), picked = draft.dieu, own = (draft.khac ?? "").trim(), how = (draft.dat ?? "").trim();
  const ready = picked !== undefined && (picked !== "khac" || own.length > 5) && how.length > 5;
  if (saved && !editing) return <div className={styles.goal}>
    <h3><Rich text={saved} /></h3>
    <p><b>Em tự biết mình đạt khi:</b> {work.last[qid(block.id, "dat")]}</p>
    <p className={styles.hint} role="status">Đã ghi vào nhật kí. Cuối bài em sẽ đọc lại.</p>
    <button type="button" className={styles.quiet} onClick={() => { setDraft({ dieu: work.last[qid(block.id, "dieu")], khac: work.last[qid(block.id, "khac")] ?? "", dat: work.last[qid(block.id, "dat")] ?? "" }); setEditing(true); }}>Sửa mục tiêu</button>
  </div>;
  return <div className={styles.goal}>
    <fieldset>
      <legend><h3 className={styles.prompt}>Học xong bài này, em muốn chắc nhất điều nào?</h3></legend>
      <div className={styles.options}>
        {[...lesson.goals.map((goal, i) => [String(i), goal] as const), ["khac", "Điều khác, em tự ghi"] as const].map(([value, text]) => <label key={value} className={styles.option} data-selected={picked === value}>
          <input type="radio" name={name} checked={picked === value} onChange={() => setDraft({ ...draft, dieu: value })} /><span><Rich text={text} /></span>
        </label>)}
      </div>
    </fieldset>
    {picked === "khac" && <div className={styles.field}><label htmlFor={other}>Điều em muốn làm được</label><input id={other} maxLength={160} value={draft.khac ?? ""} onChange={e => setDraft({ ...draft, khac: e.target.value })} /></div>}
    <div className={styles.field}><label htmlFor={sign}>{GOAL_SIGN}</label>
      <input id={sign} maxLength={200} value={draft.dat ?? ""} aria-describedby={`${sign}-h`} onChange={e => setDraft({ ...draft, dat: e.target.value })} />
      <p id={`${sign}-h`} className={styles.hint}>Ví dụ: em giải lại được câu khó nhất của quiz mà không xem lời giải.</p></div>
    <button type="button" className={styles.primary} disabled={!ready} onClick={() => { work.commit(Object.fromEntries([["dieu", picked], ["dat", how], ...(picked === "khac" ? [["khac", own]] : [])].map(([k, v]) => [qid(block.id, k), v]))); setDraft({}); setEditing(false); }}>Ghi mục tiêu</button>
  </div>;
}

/* ---------- Sổ lỗi: chọn một câu từng sai, nói vì sao ---------- */
export function MistakesBlock({ block, work, lesson }: Omit<Props<"mistakes">, "code"> & { lesson: Lesson }) {
  const name = useId(), [all, setAll] = useState(false);
  const picked = work.last[qid(block.id, "cau")];
  /* Câu còn sai đứng trước, rồi tới câu phải thử nhiều lần. Thứ tự không đổi khi chọn, để câu vừa bấm không nhảy chỗ. */
  const list = mistakesOf(lesson, work).sort((a, b) => Number(a.fixed) - Number(b.fixed) || b.tries - a.tries), shown = all ? list : list.filter((m, i) => i < 5 || m.id === picked);
  const why = <TextAnswer label={list.length ? MISTAKE_WHY : "Câu nào của bài em phải nghĩ lâu nhất? Em đã vượt qua bằng cách nào?"} rows={3} hint="Ví dụ: em lấy số đã phân rã thay cho số còn lại. Lần sau em gạch chân chữ “còn lại” trong đề."
    value={work.last[qid(block.id, "visao")] ?? ""} onType={v => work.type(qid(block.id, "visao"), v)} onSettle={() => { work.settle(qid(block.id, "visao")); if (!list.length) work.commit({ [qid(block.id, "cau")]: "khong" }); }} />;
  if (!list.length) return <div><p className={styles.notice}>Máy này chưa ghi câu nào em trả lời sai trong bài. Em vẫn viết một dòng nhé.</p>{why}</div>;
  return <div>
    <fieldset className={styles.slips}>
      <legend>{list.length === 1 ? "Em từng sai một câu trong bài này" : `Em từng sai ${list.length} câu trong bài này. Chọn câu đáng nhớ nhất`}</legend>
      {shown.map(m => <label key={m.id} data-selected={picked === m.id}>
        <input type="radio" name={name} checked={picked === m.id} onChange={() => work.commit({ [qid(block.id, "cau")]: m.id })} />
        <span><b>{m.slip}</b><small><Rich text={m.prompt} /></small>
          <small className={styles.turn}><s><Rich text={m.before} /></s>{m.after !== m.before && <><i aria-hidden="true">→</i><Rich text={m.after} /></>}<em data-fixed={m.fixed}>{m.fixed ? "đã sửa đúng" : "vẫn chưa đúng"}</em></small>
        </span>
      </label>)}
      {list.length > shown.length && <button type="button" className={styles.quiet} onClick={() => setAll(true)}>Xem thêm {list.length - shown.length} câu</button>}
    </fieldset>
    {picked && picked !== "khong" && list.find(m => m.id === picked) && <p className={styles.repair}><b>Nhớ lại:</b> <Rich text={list.find(m => m.id === picked)!.explain} /></p>}
    {why}
  </div>;
}

/* ---------- Quiz ---------- */
export function QuizBlock({ block, work, code }: Props<"quiz">) {
  const id = (i: number) => qid(block.id, block.items[i].id);
  const states = block.items.map((q, i): PageState => work.last[id(i)] === undefined ? "open" : work.last[id(i)] === String(q.answer) ? "right" : "wrong");
  const done = states.every(state => state !== "open"), firstRight = block.items.filter((q, i) => work.first[id(i)] === String(q.answer)).length;
  return <div>
    <Pager states={states}>{index => <Question key={block.items[index].id} item={block.items[index]} art={itemArt(code, block.id, block.items[index].id)} value={work.last[id(index)]} onCheck={value => work.commit({ [id(index)]: value })} />}</Pager>
    {done && <p className={styles.score} role="status">Đúng ngay lần đầu <b>{firstRight}/{block.items.length}</b></p>}
  </div>;
}

/* ---------- Bài tập có gợi ý từng nấc ---------- */
export function ExerciseBlock({ block, work, code }: Props<"exercises">) {
  const states = block.items.map((item): PageState => { const saved = work.last[qid(block.id, item.id)]; return saved === undefined ? "open" : withinTolerance(saved, item.answer, item.tolerance) ? "right" : "wrong"; });
  return <Pager states={states}>{index => { const item = block.items[index]; return <ExerciseItem key={item.id} id={qid(block.id, item.id)} item={item} work={work} art={itemArt(code, block.id, item.id)} />; }}</Pager>;
}
function ExerciseItem({ id, item, work, art }: { id: string; item: BlockOf<"exercises">["items"][number]; work: WorkApi; art?: import("@/data/lessons/art").ArtName }) {
  const field = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const saved = work.last[id], value = draft ?? saved ?? "";
  const checked = saved !== undefined && (draft === null || draft === saved);
  const right = checked && withinTolerance(saved, item.answer, item.tolerance);
  const hints = Number(work.last[`${id}.goiy`] ?? 0);
  const [solution, setSolution] = useState(false);
  return <div className={styles.question} data-art={!!art}>
    {art && <Art name={art} className={styles.art} />}
    <div className={`${styles.say} ${styles.exercise}`}>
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
    </div>
  </div>;
}

/* ---------- Phân loại thẻ: cầm từng thẻ, chạm hoặc kéo vào cột ---------- */
export function SortBlock({ block, work }: Omit<Props<"sort">, "code">) {
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [held, setHeld] = useState<string | null>(null);
  const at = (card: string) => placed[card] ?? work.last[qid(block.id, card)];
  const loose = block.cards.filter(card => !at(card.id)), now = loose.find(card => card.id === held) ?? loose[0];
  const checked = loose.length === 0 && Object.keys(placed).length === 0;
  const wrong = checked ? block.cards.filter(card => at(card.id) !== card.bin) : [];
  const put = (bin: string, card = now?.id) => {
    if (!card) return;
    const after = loose.slice(loose.findIndex(x => x.id === card) + 1)[0] ?? loose.find(x => x.id !== card);
    setPlaced(p => ({ ...p, [card]: bin }));
    setHeld(after?.id ?? null);
  };
  const back = (card: string) => { setPlaced(p => ({ ...p, [card]: "" })); setHeld(card); };
  return <div>
    {now && <div className={styles.hand}>
      <p className={styles.hint}>Thẻ {block.cards.length - loose.length + 1}/{block.cards.length}. Chạm vào cột đúng, hoặc kéo thẻ thả vào cột.</p>
      <p key={now.id} className={styles.card} draggable onDragStart={event => { event.dataTransfer.setData("text/plain", now.id); }}><Rich text={now.text} /></p>
      {loose.length > 1 && <button type="button" className={styles.textButton} onClick={() => { const k = loose.indexOf(now); setHeld(loose[(k + 1) % loose.length].id); }}>Để thẻ này lại sau</button>}
    </div>}
    <div className={styles.bins} data-count={block.bins.length} data-checked={checked}>
      {block.bins.map(bin => {
        const mine = block.cards.filter(card => at(card.id) === bin.id);
        return <section key={bin.id} data-ray={bin.ray} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); const card = event.dataTransfer.getData("text/plain"); if (block.cards.some(c => c.id === card)) put(bin.id, card); }}>
          <button type="button" className={styles.drop} disabled={!now} onClick={() => put(bin.id)}><b>{bin.label}</b><span>{mine.length} thẻ</span></button>
          <ul>{mine.map(card => {
            const state = checked ? (card.bin === bin.id ? "right" : "wrong") : undefined;
            return <li key={card.id} data-state={state}>
              <button type="button" onClick={() => back(card.id)} aria-label={`Lấy lại thẻ: ${card.text}`}><Rich text={card.text} /></button>
              {checked && <small>{state === "right" ? <Rich text={card.why} /> : "Chưa đúng cột. Chạm để lấy lại."}</small>}
            </li>;
          })}</ul>
        </section>;
      })}
    </div>
    <div className={styles.actions}>
      {!checked && !now && <button type="button" className={styles.primary} onClick={() => {
        work.commit(Object.fromEntries(block.cards.map(card => [qid(block.id, card.id), at(card.id)])));
        setPlaced({}); setHeld(null);
      }}>Kiểm tra</button>}
      <span className={styles.score} role="status">{checked && (wrong.length ? <>Còn <b>{wrong.length}</b> thẻ chưa đúng</> : "Xếp đúng hết")}</span>
    </div>
  </div>;
}

/* ---------- Tình huống ---------- */
export function CasesBlock({ block, work, code }: Props<"cases">) {
  const states = block.items.map((item): PageState => { const saved = work.last[qid(block.id, item.id)]; return saved === undefined ? "open" : saved === String(item.answer) ? "right" : "wrong"; });
  return <Pager states={states}>{index => {
    const item = block.items[index], id = qid(block.id, item.id), chosen = (work.last[`${id}.nt`] ?? "").split(",").filter(Boolean), answered = work.last[id] !== undefined;
    return <Question key={item.id} item={item} art={itemArt(code, block.id, item.id)} value={work.last[id]} onCheck={value => work.commit({ [id]: value })} before={<p className={styles.scene}><Rich text={item.scene} /></p>}>
      <fieldset className={styles.basis}>
        <legend>Căn cứ em dùng</legend>
        {item.principles.map(p => <label key={p.id} data-state={answered ? (p.right === chosen.includes(p.id) ? "right" : "wrong") : undefined}>
          <input type="checkbox" checked={chosen.includes(p.id)} onChange={event => work.type(`${id}.nt`, item.principles.map(x => x.id).filter(x => x === p.id ? event.target.checked : chosen.includes(x)).join(","))} />
          <span><Rich text={p.label} />{answered && <em>{p.right ? " (dùng được)" : " (không dùng ở đây)"}</em>}</span>
        </label>)}
      </fieldset>
    </Question>;
  }}</Pager>;
}

/* ---------- Quiz phân nhánh ---------- */
export function BranchBlock({ block, work, lesson }: Omit<Props<"branch">, "code"> & { lesson: Lesson }) {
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
      <Question once reveal={["fixed", "again"].includes(status[now])} item={node.first} art={itemArt(lesson.code, block.id, node.id)} value={work.first[qid(block.id, node.first.id)]} onCheck={v => { work.commit({ [qid(block.id, node.first.id)]: v }); setSeen(now); }} />
      {status[now] !== "open" && status[now] !== "right" && <>
        <div className={styles.repair}>
          <h3>{node.repair.title}</h3>
          <p><Rich text={node.repair.text} /></p>
          <Repair lesson={lesson} here={block.stage} goto={node.repair.goto}>{node.repair.gotoLabel}</Repair>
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
        : <><p>Phần cần học lại:</p><ul>{block.nodes.filter((_, i) => status[i] === "again").map(n => <li key={n.id}>{n.skill}: <Repair lesson={lesson} here={block.stage} goto={n.repair.goto}>{n.repair.gotoLabel}</Repair></li>)}</ul></>}
      <button type="button" className={styles.quiet} onClick={() => { work.clear([block.id]); setSeen(0); }}>Làm lại từ đầu</button>
    </div>}
  </div>;
}
/** Link tới đúng bước cần học lại. Cùng chặng thì chỉ đổi bước, khác chặng thì mở chặng đó. */
function Repair({ lesson, here, goto, children }: { lesson: Lesson; here: Stage; goto: string; children: ReactNode }) {
  if (goto.startsWith("/")) return <Link href={goto}>{children}</Link>;
  const target = lesson.blocks.find(block => block.id === goto), stage = target?.stage ?? "truoc";
  return stage === here ? <a href={`#${goto}`}>{children}</a> : <Link href={`/bai-hoc/${lesson.code}?giai-doan=${stage}#${goto}`}>{children}</Link>;
}

/* ---------- Phản tư, câu hỏi, mô phỏng có sẵn, video tóm tắt ---------- */
export function ReflectBlock({ block, work, lesson }: Omit<Props<"reflect">, "code"> & { lesson: Lesson }) {
  const recalled = (block.recall ?? []).flatMap(id => {
    const text = work.first[id];
    if (text === undefined) return [];
    const [blockId, item, extra] = id.split(".");
    const source = lesson.blocks.find(b => b.id === blockId && b.type === "predict") as BlockOf<"predict"> | undefined;
    const question = source?.items.find(q => q.id === item);
    return question ? [{ id, prompt: extra ? "Lí do" : question.prompt, answer: extra ? text : question.options[Number(text)] ?? text }] : [];
  });
  const goal = goalText(lesson, work.first) || goalText(lesson, work.last), result = work.last[qid(block.id, "dat")];
  return <div>
    <div className={styles.recall}>
      <h3>Mục tiêu em đặt ở đầu bài</h3>
      <p>{goal ? <Rich text={goal} /> : "Máy này chưa lưu mục tiêu của em. Nhớ lại điều em muốn chắc nhất rồi chọn."}{work.last["muctieu.dat"] && <> Em tự biết mình đạt khi: {work.last["muctieu.dat"]}</>}</p>
      <GoalResult value={result} onPick={v => work.commit({ [qid(block.id, "dat")]: v })} />
    </div>
    <div className={styles.recall}>
      <h3>Dự đoán ban đầu của em</h3>
      {recalled.length ? <dl>{recalled.map(r => <div key={r.id}><dt><Rich text={r.prompt} /></dt><dd><Rich text={r.answer} /></dd></div>)}</dl>
        : <p>Máy này chưa lưu phiếu dự đoán của em. Mở phiếu giấy hoặc nhớ lại rồi viết.</p>}
    </div>
    {block.prompts.map(p => <TextAnswer key={p.id} label={p.label} hint={p.hint} rows={4} value={work.last[qid(block.id, p.id)] ?? ""}
      onType={v => work.type(qid(block.id, p.id), v)} onSettle={() => work.settle(qid(block.id, p.id))} />)}
    <h3 className={styles.sub}>Em tự đánh giá</h3>
    {block.self.map(item => <SelfRating key={item.id} label={item.label} value={work.last[qid(block.id, item.id)]} onPick={v => work.commit({ [qid(block.id, item.id)]: v })} />)}
  </div>;
}
function GoalResult({ value, onPick }: { value: string | undefined; onPick: (value: string) => void }) {
  const name = useId();
  return <fieldset className={styles.verdict}><legend>Em đã đạt mục tiêu này chưa?</legend>
    {GOAL_RESULTS.map((label, i) => <label key={label} data-selected={value === String(i)}><input type="radio" name={name} checked={value === String(i)} onChange={() => onPick(String(i))} /><span>{label}</span></label>)}
  </fieldset>;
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
export function ActivityBlock({ block, work, code }: Props<"activity">) {
  const [open, setOpen] = useState(false);
  return <div>
    {hasSim(block.activity) ? <LessonSim name={block.activity} /> : open ? <div className={styles.stage}><PhysicsActivity activityKey={block.activity} /></div>
      : <button type="button" className={styles.launch} onClick={() => setOpen(true)}><Art name={blockArt(code, block.id)} plain /><b>Mở mô phỏng</b></button>}
    <PromptList block={block} work={work} />
  </div>;
}
export function ClipBlock({ block, code }: { block: BlockOf<"clip">; code: LessonCode }) {
  const [id, setId] = useState(block.versions[0].id), now = block.versions.find(v => v.id === id)!;
  return <>
    <div className={talk.versions} role="group" aria-label="Chọn bản bài giảng">{block.versions.map(v => <button key={v.id} type="button" aria-pressed={v.id === id} onClick={() => setId(v.id)}>{v.name}<span>{clock(v.seconds)}</span></button>)}</div>
    <Talk key={now.id} name={`${block.title}, bản ${now.name.toLowerCase()}`} src={now.src} light={now.light} poster={now.poster} captions={now.captions} parts={now.parts} />
    <LessonKeyPoints code={code} />
  </>;
}
