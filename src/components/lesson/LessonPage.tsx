"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LESSONS, LESSON_LIST } from "@/data/lessons/all";
import { blockDone, CLASS_PATTERN, deploymentId } from "@/lib/lesson/submission";
import { requiredIds } from "@/lib/lesson/scoring";
import { MATERIAL_KINDS, STAGES, type Block, type Lesson, type LessonCode, type Stage } from "@/lib/lesson/types";
import { OUTCOMES } from "@/lib/lesson/outcomes";
import { ActivityBlock, BranchBlock, CasesBlock, ClipBlock, ExerciseBlock, PredictBlock, PromptList, QuizBlock, ReflectBlock, SortBlock, VideoBlock } from "./Blocks";
import { GroupBlock } from "./Groups";
import { Helper } from "./Helper";
import { InfographicBlock } from "./Infographics";
import { LabBlock } from "./Labs";
import { Rich } from "./Rich";
import { SubmitPanel } from "./SubmitPanel";
import { setIdentity, useWork, type WorkApi } from "./work";
import styles from "./lesson.module.css";

function Body({ block, work, lesson }: { block: Block; work: WorkApi; lesson: Lesson }) {
  switch (block.type) {
    case "video": return <VideoBlock block={block} work={work} />;
    case "predict": return <PredictBlock block={block} work={work} />;
    case "quiz": return <QuizBlock block={block} work={work} />;
    case "exercises": return <ExerciseBlock block={block} work={work} />;
    case "sort": return <SortBlock block={block} work={work} />;
    case "cases": return <CasesBlock block={block} work={work} />;
    case "branch": return <BranchBlock block={block} work={work} lesson={lesson} />;
    case "reflect": return <ReflectBlock block={block} work={work} lesson={lesson} />;
    case "ask": return <PromptList block={block} work={work} />;
    case "activity": return <ActivityBlock block={block} work={work} />;
    case "lab": return <LabBlock block={block} work={work} />;
    case "clip": return <ClipBlock block={block} />;
    case "group": return <GroupBlock block={block} work={work} />;
    case "infographic": return <InfographicBlock block={block} work={work} lesson={lesson} />;
  }
}

function Frame({ block, work, lesson, teacher }: { block: Block; work: WorkApi; lesson: Lesson; teacher: boolean }) {
  const done = requiredIds(block).length > 0 && blockDone(block, work.last);
  return <article id={block.id} className={styles.block} data-done={done} aria-labelledby={`${block.id}-t`}>
    <div className={styles.rail}>
      <span className={styles.minutes}><b>{block.minutes}</b> phút</span>
      <span className={styles.mark} role="status">{done ? "Đã xong" : block.extra ? "Mở rộng" : ""}</span>
    </div>
    <div className={styles.body}>
      {block.act && <p className={styles.act}>Hoạt động {block.act}</p>}
      <h2 id={`${block.id}-t`}>{block.title}</h2>
      <p className={styles.lead}><Rich text={block.lead} /></p>
      {teacher && <aside className={styles.teacher} aria-label="Gợi ý cho giáo viên">
        <p><b>Thầy cô làm gì.</b> <Rich text={block.teacher} /></p>
        <p><b>Sản phẩm.</b> {block.product}. <b>Loại học liệu.</b> {MATERIAL_KINDS[block.kind]}.{block.sgk && <> <b>Sách giáo khoa.</b> {block.sgk}.</>}</p>
        <ul>{block.yc.map(id => <li key={id}><Rich text={OUTCOMES[id]} /></li>)}</ul>
      </aside>}
      <Body block={block} work={work} lesson={lesson} />
    </div>
  </article>;
}

export function LessonPage({ code, stage, klass, deployment, teacherView }: { code: LessonCode; stage: Stage; klass?: string; deployment?: string; teacherView?: boolean }) {
  const lesson = LESSONS[code];
  const work = useWork(code);
  const [teacher, setTeacher] = useState(!!teacherView);
  const [slide, setSlide] = useState<number | null>(null);
  const blocks = useMemo(() => lesson.blocks.filter(block => block.stage === stage), [lesson, stage]);
  const showing = slide !== null;

  useEffect(() => {
    const id = deployment ? deploymentId(deployment) : null;
    if (klass && CLASS_PATTERN.test(klass)) setIdentity({ klass, ...(id ? { deployment: id } : {}) });
  }, [klass, deployment]);
  useEffect(() => {
    if (!showing) return;
    const key = (event: KeyboardEvent) => {
      if ((event.target as Element).closest("input, textarea, select")) return;
      if (event.key === "ArrowRight" || event.key === "PageDown") setSlide(s => Math.min(blocks.length - 1, (s ?? 0) + 1));
      if (event.key === "ArrowLeft" || event.key === "PageUp") setSlide(s => Math.max(0, (s ?? 0) - 1));
      if (event.key === "Escape") setSlide(null);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [showing, blocks.length]);

  const next = STAGES[STAGES.findIndex(s => s.id === stage) + 1];
  const nextLesson = LESSON_LIST[LESSON_LIST.findIndex(l => l.code === code) + 1];

  if (showing) return <div className={styles.show}>
    <div className={styles.showBar}>
      <span>Bài {code.slice(1)}. {lesson.title}</span>
      <span>{slide + 1}/{blocks.length}</span>
      <button type="button" onClick={() => setSlide(Math.max(0, slide - 1))} disabled={slide === 0}>Trước</button>
      <button type="button" onClick={() => setSlide(Math.min(blocks.length - 1, slide + 1))} disabled={slide === blocks.length - 1}>Sau</button>
      <button type="button" onClick={() => setSlide(null)}>Thoát</button>
    </div>
    <div className={styles.showBody}><Frame key={blocks[slide].id} block={blocks[slide]} work={work} lesson={lesson} teacher={false} /></div>
  </div>;

  return <div className={styles.page}>
    <header className={styles.head}>
      <div className={styles.headInner}>
        <span className={styles.number} aria-hidden="true">{code.slice(1)}</span>
        <div>
          <p className={styles.crumb}><Link href="/bai-hoc">Bài học</Link> / SGK trang {lesson.pages}</p>
          <h1><span className="sr-only">Bài {code.slice(1)}: </span>{lesson.title}</h1>
          <p className={styles.bigQuestion}>{lesson.question}</p>
        </div>
        <details className={styles.goals}><summary>Học xong em làm được gì?</summary><ul>{lesson.goals.map(goal => <li key={goal}><Rich text={goal} /></li>)}</ul></details>
      </div>
      <nav className={styles.stages} aria-label="Ba chặng của bài">
        {STAGES.map(item => {
          const list = lesson.blocks.filter(b => b.stage === item.id && !b.extra && requiredIds(b).length > 0), done = list.filter(b => blockDone(b, work.last)).length;
          return <Link key={item.id} href={`/bai-hoc/${code}?giai-doan=${item.id}`} aria-current={item.id === stage ? "page" : undefined}>
            <b>{item.name}</b><span>{lesson.minutes[item.id]}, xong {done}/{list.length}</span>
          </Link>;
        })}
      </nav>
    </header>
    <div className={styles.main}>
      <div className={styles.tools}>
        <button type="button" aria-pressed={teacher} onClick={() => setTeacher(!teacher)}>{teacher ? "Ẩn gợi ý giáo viên" : "Gợi ý cho giáo viên"}</button>
        <button type="button" onClick={() => setSlide(0)}>Trình chiếu</button>
        {lesson.worksheet && <a href={lesson.worksheet} target="_blank" rel="noreferrer">Phiếu giấy (PDF)</a>}
      </div>
      {blocks.map((block, index) => <div key={block.id}>
        {block.period && block.period !== blocks[index - 1]?.period && <p className={styles.period}>Tiết {block.period}</p>}
        <Frame block={block} work={work} lesson={lesson} teacher={teacher} />
      </div>)}
      <SubmitPanel key={stage} lesson={lesson} stage={stage} work={work} />
      <nav className={styles.after} aria-label="Đi tiếp">
        {next ? <Link href={`/bai-hoc/${code}?giai-doan=${next.id}`}>Sang phần {next.name.toLowerCase()}</Link>
          : nextLesson ? <Link href={`/bai-hoc/${nextLesson.code}`}>Sang bài {nextLesson.code.slice(1)}: {nextLesson.title}</Link>
          : <Link href="/bai-hoc">Về danh sách bài học</Link>}
      </nav>
    </div>
    <Helper lesson={lesson} stage={stage} work={work} />
  </div>;
}
