"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { LESSONS, LESSON_LIST } from "@/data/lessons/all";
import { blockArt, COVER, type ArtName } from "@/data/lessons/art";
import { OUTCOMES } from "@/lib/lesson/outcomes";
import { tidyClass } from "@/lib/lesson/class-view";
import { blockDone, CLASS_PATTERN, deploymentId } from "@/lib/lesson/submission";
import { requiredIds } from "@/lib/lesson/scoring";
import { MATERIAL_KINDS, STAGES, type Block, type Lesson, type LessonCode, type Stage } from "@/lib/lesson/types";
import { Art } from "./Art";
import { ActivityBlock, BranchBlock, CasesBlock, ClipBlock, ExerciseBlock, GoalBlock, MistakesBlock, PredictBlock, PromptList, QuizBlock, ReflectBlock, SortBlock, VideoBlock } from "./Blocks";
import { GroupBlock } from "./Groups";
import { Helper } from "./Helper";
import { InfographicBlock } from "./Infographics";
import { KeyPoints, keyPointsOf } from "./KeyPoints";
import { LabBlock } from "./Labs";
import { Rich } from "./Rich";
import { SharedDevice } from "./SharedDevice";
import { goTo, useHash } from "./steps";
import { SubmitPanel } from "./SubmitPanel";
import { savedWork, setIdentity, useWork, type WorkApi } from "./work";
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

function Body({ block, work, lesson }: { block: Block; work: WorkApi; lesson: Lesson }) {
  const code = lesson.code;
  switch (block.type) {
    case "video": return <VideoBlock block={block} work={work} />;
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

function TeacherNote({ block, code }: { block: Block; code: LessonCode }) {
  return <aside className={styles.teacher} aria-label="Gợi ý cho giáo viên">
    <p><b>Thầy cô làm gì.</b> <Rich text={block.teacher} /></p>
    <p><b>Sản phẩm.</b> {block.product}. <b>Loại học liệu.</b> {MATERIAL_KINDS[block.kind]}.{block.sgk && <> <b>Sách giáo khoa.</b> {block.sgk}.</>}</p>
    <ul>{block.yc.map(id => <li key={id}><Rich text={OUTCOMES[id]} /></li>)}</ul>
    {block.kind !== "bai-giang" && <p className={styles.swap}><Link href={`/hoc-lieu?bai=${code}&loai=${block.kind}`}>Tìm món cùng loại trong kho để thay</Link></p>}
  </aside>;
}

/** Mỗi chặng là một chuỗi bước. Màn hình chỉ hiện một bước, bước đã mở vẫn được giữ nguyên khi quay lại. */
export function LessonPage({ code, stage, klass, deployment, teacherView, startPresent }: { code: LessonCode; stage: Stage; klass?: string; deployment?: string; teacherView?: boolean; /** Mở ra là trình chiếu ngay, dùng cho nút ở trang giáo viên. */ startPresent?: boolean }) {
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
  const move = (id: string) => { moved.current = true; goTo(id); };

  const nextStage = STAGES[STAGES.findIndex(s => s.id === stage) + 1], nextLesson = LESSON_LIST[LESSON_LIST.findIndex(l => l.code === code) + 1];
  const following = steps[index + 1], onward = !following || (current.id === SUBMIT);
  const extras = steps.filter(s => s.block?.extra);
  const row = (step: Step, i: number) => {
    const done = finished(step) && !!step.block && counts(step.block), period = step.block?.period;
    const label = period && period !== steps[i - 1]?.block?.period ? `Tiết ${period}` : step.block?.extra && !steps[i - 1]?.block?.extra ? "Xem thêm" : null;
    return <li key={step.id} data-label={label ?? undefined}>
      {label && <p className={shell.label}>{label}</p>}
      <button type="button" className={shell.stop} aria-current={step.id === current.id ? "step" : undefined} data-done={done} onClick={() => move(step.id)}>
        <span className={shell.thumb}><Art name={step.art} plain wide="80px" /></span>
        <span className={shell.name}><b>{step.title}</b><small>{done ? "Đã xong" : step.block ? `${step.block.minutes} phút` : "Gửi thầy cô"}</small></span>
      </button>
    </li>;
  };
  /* Thầy cô đang đứng lớp thì nút trình chiếu nằm ngay đầu trang. Học sinh tự học ở nhà thì các nút này nằm dưới danh sách bước. */
  const leading = stage === "trong" || !!teacherView;
  const tools = <>
    <button type="button" className={shell.show} onClick={start}>Trình chiếu</button>
    <button type="button" aria-pressed={teacher} onClick={() => setTeacher(!teacher)}>{teacher ? "Ẩn gợi ý giáo viên" : "Gợi ý cho giáo viên"}</button>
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

    <div className={shell.layout}>
      <nav className={shell.rail} aria-label="Các bước của phần này">
        <ol>{steps.map(row)}</ol>
        {!leading && <div className={shell.tools}>{tools}</div>}
        <details className={shell.goals}><summary>Học xong em làm được gì?</summary>{goals}</details>
      </nav>
      <div className={shell.stage} ref={top}>
        {steps.filter(s => s.id === current.id || opened.includes(s.id)).map(step => <section key={step.id} id={step.id} data-step hidden={step.id !== current.id} aria-labelledby={`${step.id}-t`} className={shell.step}>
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
            <div hidden={present && closing === step.id}><Body block={step.block} work={work} lesson={lesson} /></div>
            {keyPointsOf(code, step.block) && <KeyPoints lines={keyPointsOf(code, step.block)!} leader={teacher || present} open={closing === step.id} done={finished(step)} onToggle={present ? undefined : () => setClosing(closing === step.id ? null : step.id)} />}
          </> : <SubmitPanel lesson={lesson} stage={stage} work={work} headingId={`${step.id}-t`} />}
        </section>)}
        <details className={shell.more}><summary>Mục tiêu bài học và công cụ cho thầy cô</summary>{goals}<div className={shell.tools}>{tools}</div></details>
      </div>
    </div>

    <div className={shell.bar}><div className={shell.barInner}>
      <button type="button" className={shell.back} aria-label="Quay lại" disabled={index === 0} onClick={() => move(steps[index - 1].id)}><span aria-hidden="true">←</span><span>Quay lại</span></button>
      {present ? <>{keyPointsOf(code, current.block) && <button type="button" className={`${shell.back} ${shell.key}`} aria-pressed={closing === current.id} onClick={toggleClosing}><span>{closing === current.id ? "Về hoạt động" : "Chốt kiến thức"}</span></button>}<button type="button" className={shell.back} onClick={stop}><span>Thoát trình chiếu</span></button>{screen === "window" && <button type="button" className={shell.back} onClick={enterFull}><span>Toàn màn hình</span></button>}</> : <Helper lesson={lesson} stage={stage} work={work} />}
      <span className={shell.where} role="status">{current.block?.extra ? "Xem thêm" : `Bước ${index + 1}/${steps.length - extras.length}`}</span>
      {!onward ? <button type="button" className={shell.next} data-quiet={!finished(current)} onClick={() => move(following.id)}><span>Bước tiếp theo</span><span aria-hidden="true">→</span></button>
        : nextStage ? <Link className={shell.next} data-quiet={current.id === SUBMIT} href={`/bai-hoc/${code}?giai-doan=${nextStage.id}`}><span>Phần {nextStage.name.toLowerCase()}</span><span aria-hidden="true">→</span></Link>
        : nextLesson ? <Link className={shell.next} data-quiet={current.id === SUBMIT} href={`/bai-hoc/${nextLesson.code}`}><span>Sang bài {nextLesson.code.slice(1)}</span><span aria-hidden="true">→</span></Link>
        : <Link className={shell.next} data-quiet href="/bai-hoc"><span>Về danh sách bài</span></Link>}
    </div></div>
  </div>;
}
