import type { ReactNode } from "react";
import Link from "next/link";
import { Art } from "@/components/lesson/Art";
import { LESSON_LIST } from "@/data/lessons/all";
import { COVER } from "@/data/lessons/art";
import { STAGES } from "@/lib/lesson/types";
import styles from "./home.module.css";

/** Năm bài, mỗi bài một thẻ có hình. last: thẻ thứ sáu, dành cho giáo viên. */
export function LessonCards({ level = 3, last }: { level?: 2 | 3; last?: ReactNode }) {
  const Heading = `h${level}` as "h2" | "h3";
  return <ol className={styles.cards}>
    {LESSON_LIST.map((lesson, index) => <li key={lesson.code} className={styles.card}>
      <Link href={`/bai-hoc/${lesson.code}`} className={styles.cover} tabIndex={-1} aria-hidden="true"><Art name={COVER[lesson.code]} plain eager={index < 3} wide="(max-width: 700px) 140px, 380px" /></Link>
      <div className={styles.about}>
        <Heading><Link href={`/bai-hoc/${lesson.code}`}><small>Bài {lesson.code.slice(1)}</small>{lesson.title}</Link></Heading>
        <p>{lesson.hook}</p>
      </div>
      <nav className={styles.stages} aria-label={`Ba chặng của bài ${lesson.code.slice(1)}`}>
        {STAGES.map(stage => <Link key={stage.id} href={`/bai-hoc/${lesson.code}?giai-doan=${stage.id}`}>{stage.name}<small>{lesson.minutes[stage.id]}</small></Link>)}
      </nav>
    </li>)}
    {last && <li className={styles.extra}>{last}</li>}
  </ol>;
}
