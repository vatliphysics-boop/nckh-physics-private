import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/app/PublicShell";
import { LESSON_LIST } from "@/data/lessons/all";
import { STAGES } from "@/lib/lesson/types";
import styles from "@/components/home/home.module.css";

export const metadata: Metadata = { title: "Bài học" };

export default function LessonsPage() {
  return <PublicShell>
    <section className={styles.lessons}>
      <div className={styles.wrap}>
        <h1 className={styles.pageTitle}>Chương Vật lí hạt nhân</h1>
        <p className={styles.intro}>Năm bài, dạy trong khoảng mười tiết. Chọn đúng chặng cần dùng.</p>
        <ol className={styles.list}>
          {LESSON_LIST.map(lesson => <li key={lesson.code} className={styles.row}>
            <span className={styles.num} aria-hidden="true">{lesson.code.slice(1)}</span>
            <div><h2><Link href={`/bai-hoc/${lesson.code}`}><span className="sr-only">Bài {lesson.code.slice(1)}: </span>{lesson.title}</Link></h2><p>{lesson.hook}</p></div>
            <nav className={styles.stages} aria-label={`Ba chặng của bài ${lesson.code.slice(1)}`}>
              {STAGES.map(stage => <Link key={stage.id} href={`/bai-hoc/${lesson.code}?giai-doan=${stage.id}`}>{stage.name}<small>{lesson.minutes[stage.id]}</small></Link>)}
            </nav>
          </li>)}
        </ol>
      </div>
    </section>
  </PublicShell>;
}
