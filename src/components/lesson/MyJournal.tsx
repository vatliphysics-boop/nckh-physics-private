"use client";

import { useState } from "react";
import Link from "next/link";
import { LESSON_LIST, LESSONS } from "@/data/lessons/all";
import { stageTrace } from "@/lib/lesson/submission";
import type { Trace } from "@/lib/lesson/journal";
import { STAGES, type LessonCode } from "@/lib/lesson/types";
import { PracticeLog } from "@/components/library/PracticeLog";
import { Art } from "./Art";
import { JournalView } from "./JournalView";
import { useAllWork, useIdentity, useReady, type Work } from "./work";
import styles from "./journal.module.css";

const traceFrom = (code: LessonCode, work: Work): Trace => ({ ...work, days: Object.assign({}, ...STAGES.map(s => stageTrace(LESSONS[code], s.id, work).days)) });

/** Nhật kí của em đang dùng máy này. Không gửi đi đâu; muốn nộp thì bấm Nộp ở từng bài, hoặc in ra. */
export function MyJournal() {
  const all = useAllWork(), [identity] = useIdentity(), ready = useReady(), [chosen, setChosen] = useState<LessonCode | null>(null);
  const begun = LESSON_LIST.filter(l => Object.keys(all[l.code].last).length > 0);
  if (!ready) return <div className={styles.page} />;
  if (!begun.length) return <div className={styles.page}><div className={styles.empty}><Art name="nhat-ki" plain eager /><div>
    <h2>Nhật kí còn trống</h2><p>Em vào một bài, đặt mục tiêu rồi làm vài câu. Quay lại đây sẽ thấy nhật kí tự hiện ra.</p><Link href="/bai-hoc">Chọn bài để học</Link></div></div></div>;
  /* Mở sẵn bài làm gần đây nhất. */
  const latest = [...begun].sort((a, b) => (Object.values(all[b.code].days).sort().at(-1) ?? "").localeCompare(Object.values(all[a.code].days).sort().at(-1) ?? ""))[0];
  const code = chosen ?? latest.code;
  return <div className={styles.page}>
    <div className={styles.bar}>
      <div className={styles.picks} role="group" aria-label="Chọn bài">{begun.map(l => <button key={l.code} type="button" aria-pressed={l.code === code} onClick={() => setChosen(l.code)}>Bài {l.code.slice(1)}</button>)}</div>
      <button type="button" className={styles.print} onClick={() => window.print()}>In hoặc lưu PDF</button>
    </div>
    <JournalView lesson={LESSONS[code]} trace={traceFrom(code, all[code])} who={identity.student ? `mã số ${identity.student}${identity.klass ? `, lớp ${identity.klass}` : ""}` : undefined} />
    <PracticeLog />
  </div>;
}
