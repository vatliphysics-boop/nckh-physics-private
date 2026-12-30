import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PublicShell } from "@/app/PublicShell";
import { ReadyPlans } from "@/components/library/ReadyPlans";
import styles from "@/components/teacher/teacher.module.css";
export const metadata: Metadata = { title: "Bài dạy dựng sẵn", description: "Học liệu của từng bài chia sẵn cho mười hai kiểu lớp học đảo ngược, mỗi kiểu ba bản. Chiếu, gửi lớp, tải Word hoặc sửa lại." };
export default function ReadyPage() {
  return <PublicShell>
    <header className={styles.band} data-slim><div className={styles.bandInner}><p className={styles.crumb}><Link href="/giao-vien">Giáo viên</Link> / Bài dạy dựng sẵn</p><h1>Bài dạy dựng sẵn</h1><p>Mỗi bài có mười hai kiểu dạy, mỗi kiểu ba bản khác nhau. Bản nào cũng đủ phần ở nhà, 45 phút trên lớp và phần sau giờ. Đây là gợi ý, thầy cô sửa lại thoải mái.</p></div></header>
    <div className={styles.wrap}><Suspense fallback={<p className={styles.note}>Đang mở…</p>}><ReadyPlans /></Suspense></div>
  </PublicShell>;
}
