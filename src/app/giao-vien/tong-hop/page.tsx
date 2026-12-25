import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/app/PublicShell";
import { ClassSummary } from "@/components/teacher/ClassSummary";
import styles from "@/components/teacher/teacher.module.css";
export const metadata: Metadata = { title: "Bảng tổng hợp lớp" };
export default function SummaryPage() {
  return <PublicShell>
    <header className={styles.band}><div className={styles.bandInner}><p className={styles.crumb}><Link href="/giao-vien">Giáo viên</Link> / Tổng hợp</p><h1>Lớp sai ở đâu?</h1><p>Dán bài nộp của lớp để thấy câu nào cần giảng lại, em nào chưa nộp và học sinh đang hỏi gì.</p></div></header>
    <div className={styles.wrap}><ClassSummary /></div>
  </PublicShell>;
}
