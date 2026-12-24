import type { Metadata } from "next";
import { PublicShell } from "@/app/PublicShell";
import { LessonCards } from "@/components/home/LessonCards";
import styles from "@/components/home/home.module.css";

export const metadata: Metadata = { title: "Bài học" };

export default function LessonsPage() {
  return <PublicShell>
    <section className={styles.lessons}>
      <div className={styles.wrap}>
        <h1 className={styles.pageTitle}>Chương Vật lí hạt nhân</h1>
        <p className={styles.intro}>Năm bài, mười tiết. Chọn đúng chặng cần dùng.</p>
        <LessonCards level={2} />
      </div>
    </section>
  </PublicShell>;
}
