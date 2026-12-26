import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/app/PublicShell";
import { Practice } from "@/components/library/Practice";
import styles from "@/components/teacher/teacher.module.css";
export const metadata: Metadata = { title: "Phòng luyện đề", description: "Mỗi lần một đề mới, chấm theo thang điểm tốt nghiệp, chỉ ra phần cần ôn." };
export default function PracticePage() {
  return <PublicShell>
    <header className={styles.band} data-slim><div className={styles.bandInner}><p className={styles.crumb}><Link href="/bai-hoc">Bài học</Link> / Luyện đề</p><h1>Phòng luyện đề</h1><p>Mỗi lần một đề mới. Nộp xong biết ngay điểm và phần cần ôn.</p></div></header>
    <div className={styles.wrap}><Practice /></div>
  </PublicShell>;
}
