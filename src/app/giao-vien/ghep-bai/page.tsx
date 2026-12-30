import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PublicShell } from "@/app/PublicShell";
import { PlanBuilder } from "@/components/library/PlanBuilder";
import styles from "@/components/teacher/teacher.module.css";
export const metadata: Metadata = { title: "Ghép bài dạy", description: "Trộn món trong kho với câu hỏi, video thầy cô tự làm thành bài dạy của mình, rồi chiếu, gửi link cho lớp hoặc tải Word." };
export default function BuilderPage() {
  return <PublicShell>
    <header className={styles.band} data-slim><div className={styles.bandInner}><p className={styles.crumb}><Link href="/giao-vien">Giáo viên</Link> / Ghép bài dạy</p><h1>Ghép bài dạy</h1><p>Trộn món trong kho với món thầy cô tự viết, rồi chiếu lên lớp, gửi link cho học sinh hoặc tải Word.</p></div></header>
    <div className={styles.wrap}><Suspense fallback={<p className={styles.note}>Đang mở…</p>}><PlanBuilder /></Suspense></div>
  </PublicShell>;
}
