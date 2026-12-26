import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/app/PublicShell";
import { MyJournal } from "@/components/lesson/MyJournal";
import styles from "@/components/teacher/teacher.module.css";

export const metadata: Metadata = { title: "Nhật kí tự học", description: "Mục tiêu, dự đoán, lỗi đã sửa và kế hoạch của em, gom lại theo từng bài." };

export default function JournalPage() {
  return <PublicShell>
    <header className={styles.band} data-slim><div className={styles.bandInner}><p className={styles.crumb}><Link href="/bai-hoc">Bài học</Link> / Nhật kí</p><h1>Nhật kí tự học của em</h1><p>Web tự gom lại từ bài em làm trên máy này: em đặt mục tiêu gì, từng sai ở đâu, đã sửa thế nào.</p></div></header>
    <MyJournal />
  </PublicShell>;
}
