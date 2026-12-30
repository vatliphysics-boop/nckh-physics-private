"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { LESSONS, LESSON_LIST } from "@/data/lessons/all";
import { blockArt, COVER, type ArtName } from "@/data/lessons/art";
import { OUTCOMES } from "@/lib/lesson/outcomes";
import { tidyClass } from "@/lib/lesson/class-view";
import { blockDone, CLASS_PATTERN, deploymentId } from "@/lib/lesson/submission";
import { requiredIds, WATCHED } from "@/lib/lesson/scoring";
import { MATERIAL_KINDS, STAGES, type Block, type Lesson, type LessonCode, type Stage } from "@/lib/lesson/types";
import { Art } from "./Art";
import { ActivityBlock, BranchBlock, CasesBlock, ClipBlock, ExerciseBlock, GoalBlock, MistakesBlock, PredictBlock, PromptList, QuizBlock, ReflectBlock, SortBlock, useWatched, VideoBlock } from "./Blocks";
import { GroupBlock } from "./Groups";
import { Helper } from "./Helper";
import { InfographicBlock } from "./Infographics";
import { KeyPoints, keyPointsOf } from "./KeyPoints";
import { LabBlock } from "./Labs";
import { Rich } from "./Rich";
import { SharedDevice } from "./SharedDevice";
import { goTo, useHash } from "./steps";
import { SubmitPanel } from "./SubmitPanel";
import { savedWork, setIdentity, useReady, useWork, type WorkApi } from "./work";
import styles from "./lesson.module.css";
import shell from "./step.module.css";

/** Toàn màn hình của trình duyệt. Máy không có chức năng này thì vẫn trình chiếu trong cửa sổ. */
const onFull = (notify: () => void) => { document.addEventListener("fullscreenchange", notify); return () => document.removeEventListener("fullscreenchange", notify); };
const fullState = () => (document.fullscreenElement ? "full" : document.fullscreenEnabled ? "window" : "none");
const enterFull = () => { document.documentElement.requestFullscreen?.().catch(() => { /* Trình duyệt từ chối: giữ nguyên cửa sổ. */ }); };
const leaveFull = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => { /* Đã thoát từ trước. */ }); };

const SUBMIT = "nop";
type Step = { id: string; title: string; art: ArtName; block?: Block };
const counts = (block: Block) => !block.extra && requiredIds(block).length > 0;

/** Tên gọi phần còn thiếu của từng loại hoạt động, để em biết còn phải làm gì thì nút đi tiếp mới hiện. */
const UNIT: Partial<Record<Block["type"], string>> = { quiz: "câu", cases: "câu", branch: "câu", exercises: "bài", sort: "thẻ", predict: "câu dự đoán" };
function todo(block: Block, last: Record<string, string>, percent: number) {
  const left = requiredIds(block).filter(id => !(last[id] ?? "").trim());
  if (block.type === "video") {
    const asks = left.filter(id => !id.endsWith(`.${WATCHED}`)).length;
    return { main: "Xem hết phim để đi tiếp", left: `Đã xem ${percent}%${asks ? `, còn ${asks} câu hỏi` : ""}`, share: percent };
  }
  if (block.type === "group") return { main: "Làm xong việc của nhóm để đi tiếp", left: "Chưa chốt kết quả nhóm", share: 0 };
  const all = requiredIds(block).length;
  return { main: "Làm xong để đi tiếp", left: `Còn ${left.length} ${UNIT[block.type] ?? "ô"} chưa ${UNIT[block.type] ? "làm" : "điền"}`, share: Math.round(100 * (all - left.length) / all) };
}

/** Thầy cô đã bấm mở hết các bước, hoặc em đã được vào một phần khi phần trước chưa xong. Chỉ nhớ trong lần mở web này. */
const PASS = "vlhn12:mo", passes = new Set<string>();
const passKey = (id: string) => `vlhn12.mo.${id}`;
function readPass(id: string) {
  if (passes.has(id)) return true;
  try { return sessionStorage.getItem(passKey(id)) === "1"; } catch { return false; }
}
function givePass(id: string) {
  passes.add(id);
  try { sessionStorage.setItem(passKey(id), "1"); } catch { /* Trình duyệt chặn lưu thì chỉ nhớ trong bộ nhớ. */ }
  window.dispatchEvent(new Event(PASS));
}
const onPass = (notify: () => void) => { window.addEventListener(PASS, notify); return () => window.removeEventListener(PASS, notify); };
const usePass = (id: string) => useSyncExternalStore(onPass, () => readPass(id), () => false);
const ALL_STEPS = "thay-co";

/** Em ở một bước lâu hơn thời gian dự kiến mà chưa xong thì cho để lại, làm bước sau. */
function useStuck(id: string, minutes: number, active: boolean) {
  const [stuck, setStuck] = useState<string | null>(null);
  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => setStuck(id), Math.min(10, Math.max(3, minutes)) * 60_000);
    return () => window.clearTimeout(timer);
  }, [id, minutes, active]);
  return active && stuck === id;
}

function Body({ block, work, lesson, free }: { block: Block; work: WorkApi; lesson: Lesson; free: boolean }) {
  const code = lesson.code;
  switch (block.type) {
    case "video": return <VideoBlock block={block} work={work} code={code} free={free} />;
    case "predict": return <PredictBlock block={block} work={work} code={code} />;
    case "quiz": return <QuizBlock block={block} work={work} code={code} />;
    case "exercises": return <ExerciseBlock block={block} work={work} code={code} />;
    case "sort": return <SortBlock block={block} work={work} />;
    case "cases": return <CasesBlock block={block} work={work} code={code} />;
    case "branch": return <BranchBlock block={block} work={work} lesson={lesson} />;
    case "reflect": return <ReflectBlock block={block} work={work} lesson={lesson} />;
    case "ask": return <PromptList block={block} work={work} />;
    case "goal": return <GoalBlock block={block} work={work} lesson={lesson} />;
    case "mistakes": return <MistakesBlock block={block} work={work} lesson={lesson} />;
    case "activity": return <ActivityBlock block={block} work={work} code={code} />;
    case "lab": return <LabBlock block={block} work={work} />;
    case "clip": return <ClipBlock block={block} code={code} />;
    case "group": return <GroupBlock block={block} work={work} />;
    case "infographic": return <InfographicBlock block={block} work={work} lesson={lesson} />;
  }
}

const Lock = () => <span className={shell.lock} aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M7 10V7.5a5 5 0 0 1 10 0V10" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /><rect x="4.5" y="10" width="15" height="10.5" rx="3" fill="currentColor" /></svg></span>;

function TeacherNote({ block, code }: { block: Block; code: LessonCode }) {
  return <aside className={styles.teacher} aria-label="Gợi ý cho giáo viên">
    <p><b>Thầy cô làm gì.</b> <Rich text={block.teacher} /></p>
    <p><b>Sản phẩm.</b> {block.product}. <b>Loại học liệu.</b> {MATERIAL_KINDS[block.kind]}.{block.sgk && <> <b>Sách giáo khoa.</b> {block.sgk}.</>}</p>
    <ul>{block.yc.map(id => <li key={id}><Rich text={OUTCOMES[id]} /></li>)}</ul>
    {block.kind !== "bai-giang" && <p className={styles.swap}><Link href={`/hoc-lieu?bai=${code}&loai=${block.kind}`}>Tìm món cùng loại trong kho để thay</Link></p>}
  </aside>;
}

/** Màn chiếu cuối: lớp nhìn lại những việc đã làm, biết phải nộp bài ở đâu. Ô nhập mã số chỉ có trên máy học sinh. */
function ClassEnd({ steps, stage, headingId }: { steps: Step[]; stage: Stage; headingId: string }) {
  return <div className={shell.end}>
    <h2 id={headingId} tabIndex={-1}>Hết phần {STAGES.find(s => s.id === stage)!.name.toLowerCase()}</h2>
    <p>Các em mở lại bài trên máy của mình, xem bước nào còn trống thì làm nốt, rồi bấm <b>Nộp bài</b>.</p>
    <ol>{steps.filter(s => s.block && !s.block.extra).map(s => <li key={s.id}><Art name={s.art} plain wide="220px" /><b>{s.title}</b></li>)}</ol>
    {stage !== "sau" && <p>Thầy cô vào trang Giáo viên, chọn phần {stage === "truoc" ? "Trên lớp" : "Sau giờ"} rồi gửi link cho lớp.</p>}
  </div>;
}

/** Mỗi chặng là một chuỗi bước. Màn hình chỉ hiện một bước, bước đã mở vẫn được giữ nguyên khi quay lại. */
export function LessonPage({ code, stage, klass, deployment, teacherView, startPresent, open, student }: { code: LessonCode; stage: Stage; klass?: string; deployment?: string; teacherView?: boolean; /** Mở ra là trình chiếu ngay, dùng cho nút ở trang giáo viên. */ startPresent?: boolean; /** Link lớp mà thầy cô chọn không bắt làm lần lượt. */ open?: boolean; /** Học sinh mở từ một bài dạy ghép sẵn: không có tên lớp nhưng vẫn là học sinh, nên không có nút của thầy cô. */ student?: boolean }) {
  const lesson = LESSONS[code], work = useWork(code), hash = useHash();
  const [teacher, setTeacher] = useState(!!teacherView);
  const [present, setPresent] = useState(!!startPresent);
  const screen = useSyncExternalStore(onFull, fullState, () => "none");
  const start = () => { setPresent(true); enterFull(); }, stop = () => { setPresent(false); leaveFull(); };
  const steps = useMemo<Step[]>(() => {
    const blocks = lesson.blocks.filter(b => b.stage === stage), step = (b: Block): Step => ({ id: b.id, title: b.title, art: blockArt(code, b.id), block: b });
    return [...blocks.filter(b => !b.extra).map(step), { id: SUBMIT, title: "Nộp bài", art: "nop-bai" }, ...blocks.filter(b => b.extra).map(step)];
  }, [lesson, stage, code]);
  const index = Math.max(0, steps.findIndex(s => s.id === hash)), current = steps[index];
  const [opened, setOpened] = useState<string[]>([]);
  /** Bước đang mở phần chốt kiến thức. Sang bước khác thì tự đóng. */
  const [closing, setClosing] = useState<string | null>(null), toggleClosing = () => { setClosing(closing === current.id ? null : current.id); top.current?.scrollIntoView({ block: "start" }); };
  if (!opened.includes(current.id)) setOpened([...opened, current.id]);
  const page = useRef<HTMLDivElement>(null), top = useRef<HTMLDivElement>(null), moved = useRef(false);
  const finished = (step: Step) => step.block ? !counts(step.block) || blockDone(step.block, work.last) : false;

  /* Học sinh làm xong bước nào thì bước kế mới mở. Thầy cô xem trước hay trình chiếu thì mọi bước đều mở. */
  const ready = useReady(), allowed = usePass(ALL_STEPS), door = `${code}.${stage}`, entered = usePass(door);
  /** Mở bằng link lớp là học sinh: không có nút của thầy cô. Thầy cô vào từ trang giáo viên thì có đủ. */
  /* guide: thầy cô xem trước hoặc trình chiếu. free: thêm trường hợp thầy cô bỏ dấu “Bắt làm lần lượt”; khi ấy học sinh mở bước nào cũng được, nhưng phim vẫn dừng hỏi. */
  const pupil = (!!klass || !!student) && !teacherView, guide = teacher || present || (allowed && !pupil), free = guide || open, gated = ready && !free;
  const gate = gated ? steps.findIndex(s => s.block && counts(s.block) && !finished(s)) : -1;
  const locked = (step: Step, i: number) => gate >= 0 && i > gate && !!step.block && !step.block.extra && !opened.includes(step.id);
  const [nudge, setNudge] = useState<string | null>(null), nudged = steps.find(s => s.id === nudge);
  const film = useWatched(code, lesson.blocks.find(b => b.type === "video")?.id ?? "phim");
  const waiting = gated && !!current.block && counts(current.block) && !finished(current);
  const need = waiting ? todo(current.block!, work.last, film.percent) : null;
  const stuck = useStuck(current.id, current.block?.minutes ?? 5, waiting);
  /** Phần trước còn bước chưa xong. Em vào bằng link lớp thì không hỏi, vì thầy cô đã gửi đúng phần cần làm. */
  const before = STAGES[STAGES.findIndex(s => s.id === stage) - 1];
  const debt = gated && before && !klass && !entered ? lesson.blocks.filter(b => b.stage === before.id && counts(b) && !blockDone(b, work.last)) : [];

  /* Vào từ trang giáo viên: sang phần khác hay bài khác vẫn mở hết các bước, cho tới khi đóng thẻ trình duyệt. */
  useEffect(() => { if (teacherView) givePass(ALL_STEPS); }, [teacherView]);
  useEffect(() => {
    const id = deployment ? deploymentId(deployment) : null;
    const room = tidyClass(klass ?? "");
    if (CLASS_PATTERN.test(room)) setIdentity({ klass: room, ...(id ? { deployment: id } : {}) });
  }, [klass, deployment]);
  /* Mở lại bài đang làm dở thì vào đúng bước chưa xong. */
  useEffect(() => {
    if (steps.some(s => `#${s.id}` === window.location.hash)) return;
    const saved = savedWork(code).last, next = steps.find(s => s.block && counts(s.block) && !blockDone(s.block, saved));
    goTo(next?.id ?? SUBMIT, { replace: true });
  }, [code, steps]);
  useEffect(() => {
    const mark = () => { moved.current = true; };
    window.addEventListener("hashchange", mark);
    return () => window.removeEventListener("hashchange", mark);
  }, []);
  useEffect(() => {
    page.current?.querySelectorAll<HTMLVideoElement>("[data-step][hidden] video").forEach(video => video.pause());
    /* Vào thẳng một bước ở giữa thì cuộn qua phần đầu trang, để cả phim hay mô phỏng nằm gọn trong màn hình. */
    if (!moved.current && index === 0) return;
    top.current?.scrollIntoView({ block: "start" });
    if (moved.current) document.getElementById(`${current.id}-t`)?.focus({ preventScroll: true });
  }, [current.id, index]);
  useEffect(() => {
    if (!present) return;
    const key = (event: KeyboardEvent) => {
      if ((event.target as Element).closest("input, textarea, select, video")) return;
      const to = event.key === "ArrowRight" || event.key === "PageDown" ? index + 1 : event.key === "ArrowLeft" || event.key === "PageUp" ? index - 1 : null;
      if (event.key === "Escape") { setPresent(false); leaveFull(); }
      if (to !== null && steps[to]) { moved.current = true; goTo(steps[to].id); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [present, index, steps]);
  const move = (id: string) => { moved.current = true; setNudge(null); goTo(id); };
  const pick = (step: Step, i: number) => { if (locked(step, i)) setNudge(step.id); else move(step.id); };
  const letIn = (id: string) => { setOpened(list => list.includes(id) ? list : [...list, id]); move(id); };
  const openAll = () => { givePass(ALL_STEPS); setNudge(null); };

  const nextStage = STAGES[STAGES.findIndex(s => s.id === stage) + 1], nextLesson = LESSON_LIST[LESSON_LIST.findIndex(l => l.code === code) + 1];
  const following = steps[index + 1], onward = !following || (current.id === SUBMIT);
  const extras = steps.filter(s => s.block?.extra);
  const row = (step: Step, i: number) => {
    const done = finished(step) && !!step.block && counts(step.block), period = step.block?.period, shut = locked(step, i);
    const label = period && period !== steps[i - 1]?.block?.period ? `Tiết ${period}` : step.block?.extra && !steps[i - 1]?.block?.extra ? "Xem thêm" : null;
    return <li key={step.id} data-label={label ?? undefined}>
      {label && <p className={shell.label}>{label}</p>}
      <button type="button" className={shell.stop} aria-current={step.id === current.id ? "step" : undefined} data-done={done} data-shut={shut} onClick={() => pick(step, i)}>
        <span className={shell.thumb}><Art name={step.art} plain wide="80px" />{shut && <Lock />}</span>
        <span className={shell.name}><b>{step.title}</b><small>{done ? "Đã xong" : shut ? "Chưa mở" : step.block ? `${step.block.minutes} phút` : "Gửi thầy cô"}</small></span>
      </button>
    </li>;
  };
  /* Thầy cô đang đứng lớp thì nút trình chiếu nằm ngay đầu trang. Học sinh tự học ở nhà thì các nút này nằm dưới danh sách bước. */
  const leading = stage === "trong" || !!teacherView;
  const tools = <>
    {!pupil && <button type="button" className={shell.show} onClick={start}>Trình chiếu</button>}
    {!pupil && <button type="button" aria-pressed={teacher} onClick={() => setTeacher(!teacher)}>{teacher ? "Ẩn gợi ý giáo viên" : "Gợi ý cho giáo viên"}</button>}
    {lesson.worksheet && <a href={lesson.worksheet} target="_blank" rel="noreferrer">Phiếu giấy (PDF)</a>}
  </>;
  const goals = <ul>{lesson.goals.map(goal => <li key={goal}><Rich text={goal} /></li>)}</ul>;

  return <div ref={page} className={shell.page} data-present={present}>
    <header className={shell.head}>
      <Art name={COVER[code]} plain eager wide="(max-width: 700px) 100px, 560px" className={shell.cover} />
      <div className={shell.headInner}>
        <div className={shell.title}>
          <p><Link href="/bai-hoc">Bài học</Link> / Bài {code.slice(1)}, SGK <span className={shell.whole}>trang {lesson.pages}</span></p>
          <h1>{lesson.title}</h1>
          <p className={shell.question}>{lesson.question}</p>
          {!teacher && <SharedDevice code={code} />}
        </div>
        <div className={shell.headRow}><nav className={shell.stages} aria-label="Ba chặng của bài">
          {STAGES.map(item => {
            const list = lesson.blocks.filter(b => b.stage === item.id && counts(b)), done = list.filter(b => blockDone(b, work.last)).length;
            return <Link key={item.id} href={`/bai-hoc/${code}?giai-doan=${item.id}`} aria-current={item.id === stage ? "page" : undefined}>
              <b>{item.name}</b><span>{lesson.minutes[item.id]}{done > 0 && `, xong ${done}/${list.length}`}</span>
            </Link>;
          })}
        </nav>
        {leading && <div className={shell.headTools}>{tools}</div>}</div>
      </div>
    </header>

    <div className={shell.layout} data-door={debt.length > 0}>
      {debt.length === 0 && <nav className={shell.rail} aria-label="Các bước của phần này">
        <ol>{steps.map(row)}</ol>
        {!leading && <div className={shell.tools}>{tools}</div>}
        <details className={shell.goals}><summary>Học xong em làm được gì?</summary>{goals}</details>
      </nav>}
      <div className={shell.stage} ref={top}>
        {debt.length > 0 && <section className={shell.door} aria-labelledby="cua-vao">
          <h2 id="cua-vao">Phần {before.name.toLowerCase()} còn {debt.length} bước chưa xong</h2>
          <p>{stage === "trong" ? "Làm xong ở nhà thì vào lớp em mới có dự đoán để đối chiếu với kết quả." : "Em cần kết quả trên lớp để làm phần sau giờ."}</p>
          <ul>{debt.map(b => <li key={b.id}><Link href={`/bai-hoc/${code}?giai-doan=${before.id}#${b.id}`}>{b.title}</Link><span>{b.minutes} phút</span></li>)}</ul>
          <div className={shell.doorRow}>
            <Link className={shell.next} href={`/bai-hoc/${code}?giai-doan=${before.id}#${debt[0].id}`}><span>Làm nốt phần {before.name.toLowerCase()}</span><span aria-hidden="true">→</span></Link>
            <button type="button" className={shell.back} onClick={() => givePass(door)}>{stage === "trong" ? "Em đang ngồi trong lớp, cho em vào" : "Em đã học trên lớp, cho em vào"}</button>
            <button type="button" className={shell.plain} onClick={openAll}>Tôi là giáo viên</button>
          </div>
        </section>}
        {debt.length === 0 && steps.filter(s => s.id === current.id || opened.includes(s.id)).map(step => <section key={step.id} id={step.id} data-step hidden={step.id !== current.id} aria-labelledby={`${step.id}-t`} className={shell.step}>
          {step.block ? <>
            <div className={shell.intro} data-art={["ask", "goal", "mistakes", "reflect"].includes(step.block.type)}>
              <div>
                <p className={shell.act}>{step.block.act && `Hoạt động ${step.block.act}, `}{step.block.minutes} phút</p>
                <h2 id={`${step.id}-t`} tabIndex={-1}>{step.title}</h2>
                <p className={shell.lead}><Rich text={step.block.lead} /></p>
              </div>
              {["ask", "goal", "mistakes", "reflect"].includes(step.block.type) && <Art name={step.art} plain />}
            </div>
            {teacher && !present && <TeacherNote block={step.block} code={code} />}
            <div hidden={present && closing === step.id}><Body block={step.block} work={work} lesson={lesson} free={guide} /></div>
            {keyPointsOf(code, step.block) && <KeyPoints lines={keyPointsOf(code, step.block)!} leader={teacher || present} open={closing === step.id} done={finished(step)} onToggle={present ? undefined : () => setClosing(closing === step.id ? null : step.id)} />}
          </> : present ? <ClassEnd steps={steps} stage={stage} headingId={`${step.id}-t`} />
            : <SubmitPanel lesson={lesson} stage={stage} work={work} headingId={`${step.id}-t`} />}
        </section>)}
        <details className={shell.more}><summary>{pupil ? "Mục tiêu bài học và phiếu giấy" : "Mục tiêu bài học và công cụ cho thầy cô"}</summary>{goals}<div className={shell.tools}>{tools}</div></details>
      </div>
    </div>

    {nudged && gate >= 0 && <div className={shell.nudge} role="alert"><div>
      <p><b>“{nudged.title}” chưa mở.</b> Em làm xong bước {gate + 1}, “{steps[gate].title}”, thì bước này mở ra.</p>
      <div className={shell.doorRow}>
        <button type="button" className={shell.next} onClick={() => move(steps[gate].id)}><span>Làm bước {gate + 1}</span></button>
        {stage === "trong" && <button type="button" className={shell.back} onClick={() => letIn(nudged.id)}>Lớp đang ở bước này, cho em vào</button>}
        {!pupil && <button type="button" className={shell.plain} onClick={openAll}>Tôi là giáo viên, mở hết</button>}
        <button type="button" className={shell.plain} onClick={() => setNudge(null)}>Đóng</button>
      </div>
    </div></div>}
    {debt.length === 0 && <div className={shell.bar}><div className={shell.barInner}>
      <button type="button" className={shell.back} aria-label="Quay lại" disabled={index === 0} onClick={() => move(steps[index - 1].id)}><span aria-hidden="true">←</span><span>Quay lại</span></button>
      {present ? <>{keyPointsOf(code, current.block) && <button type="button" className={`${shell.back} ${shell.key}`} aria-pressed={closing === current.id} onClick={toggleClosing}><span>{closing === current.id ? "Về hoạt động" : "Chốt kiến thức"}</span></button>}<button type="button" className={shell.back} onClick={stop}><span>Thoát trình chiếu</span></button>{screen === "window" && <button type="button" className={shell.back} onClick={enterFull}><span>Toàn màn hình</span></button>}</> : <Helper lesson={lesson} stage={stage} work={work} />}
      <span className={shell.where} role="status">{current.block?.extra ? "Xem thêm" : `Bước ${index + 1}/${steps.length - extras.length}`}</span>
      {need && <p className={shell.wait} role="status">
        <span className={shell.meter} aria-hidden="true"><i style={{ width: `${need.share}%` }} /></span>
        <span><b>{need.main}</b> <small>{need.left}</small></span>
        {following && (current.block?.type === "group" || stuck) && <button type="button" onClick={() => letIn(following.id)}>{current.block?.type === "group" ? "Nhóm làm trên máy khác? Đi tiếp" : "Bị kẹt? Để lại, làm bước sau"}</button>}
      </p>}
      {need ? null : current.id === SUBMIT && gate >= 0 ? <button type="button" className={shell.next} data-quiet onClick={() => move(steps[gate].id)}><span>Còn bước {gate + 1} chưa xong</span><span aria-hidden="true">←</span></button>
        : !onward ? <button type="button" className={shell.next} data-quiet={!free && !finished(current)} onClick={() => move(following.id)}><span>Bước tiếp theo</span><span aria-hidden="true">→</span></button>
        : nextStage ? <Link className={shell.next} data-quiet={current.id === SUBMIT} href={`/bai-hoc/${code}?giai-doan=${nextStage.id}`}><span>Phần {nextStage.name.toLowerCase()}</span><span aria-hidden="true">→</span></Link>
        : nextLesson ? <Link className={shell.next} data-quiet={current.id === SUBMIT} href={`/bai-hoc/${nextLesson.code}`}><span>Sang bài {nextLesson.code.slice(1)}</span><span aria-hidden="true">→</span></Link>
        : <Link className={shell.next} data-quiet href="/bai-hoc"><span>Về danh sách bài</span></Link>}
    </div></div>}
  </div>;
}
