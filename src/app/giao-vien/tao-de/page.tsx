import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/app/PublicShell";
import { TeacherWorkroom } from "@/components/learning/TeacherWorkroom";
import styles from "@/components/teacher/teacher.module.css";
export const metadata: Metadata = { title: "Tạo đề và phiếu học tập" };
export default function ExamPage() {
  return <PublicShell>
    <header className={styles.band}><div className={styles.bandInner}><p className={styles.crumb}><Link href="/giao-vien">Giáo viên</Link> / Tạo đề</p><h1>Tạo đề và phiếu học tập</h1><p>Chọn câu theo ma trận, trộn mã đề, xuất Word kèm đáp án.</p></div></header>
    <div className={styles.wide}><TeacherWorkroom demo /></div>
  </PublicShell>;
}
