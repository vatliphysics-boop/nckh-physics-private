import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicShell } from "@/app/PublicShell";
import { Library } from "@/components/library/Library";
import styles from "@/components/teacher/teacher.module.css";
export const metadata: Metadata = { title: "Kho học liệu", description: "Hơn một nghìn học liệu cho chương Vật lí hạt nhân: phim, mô phỏng, câu hỏi, tình huống, bộ số liệu, trò chơi. Lọc, chọn rồi ghép thành bài dạy." };
export default function LibraryPage() {
  return <PublicShell>
    <header className={styles.band}><div className={styles.bandInner}><h1>Kho học liệu</h1><p>Mở một ngăn, xem thử, bấm Chọn món mình thích rồi ghép thành bài dạy của riêng thầy cô.</p></div></header>
    <div className={styles.wrap}><Suspense fallback={<p className={styles.note}>Đang mở kho…</p>}><Library /></Suspense></div>
  </PublicShell>;
}
