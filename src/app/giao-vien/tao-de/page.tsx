import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/app/PublicShell";
import { ExamBuilder } from "@/components/teacher/ExamBuilder";
import styles from "@/components/teacher/teacher.module.css";
export const metadata: Metadata = { title: "Tạo đề kiểm tra" };
export default function ExamPage() {
  return <PublicShell>
    <header className={styles.band} data-slim><div className={styles.bandInner}><p className={styles.crumb}><Link href="/giao-vien">Giáo viên</Link> / Tạo đề</p><h1>Tạo đề kiểm tra</h1><p>Chọn cỡ đề, đọc lại câu hỏi, tải Word kèm đáp án và bản đặc tả.</p></div></header>
    <div className={styles.wide}><ExamBuilder /></div>
  </PublicShell>;
}
