import type { Metadata } from "next";
import { PublicShell } from "@/app/PublicShell";
import { Library } from "@/components/library/Library";
import { LIBRARY_KINDS } from "@/data/lessons/library";
import { isLessonCode } from "@/lib/lesson/types";
import styles from "@/components/teacher/teacher.module.css";
export const metadata: Metadata = { title: "Kho học liệu", description: "Phim, mô phỏng, quiz, infographic, tình huống, trò chơi và tài liệu in cho năm bài." };
export default async function LibraryPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams, one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const lesson = one(query.bai), kind = one(query.loai);
  return <PublicShell>
    <header className={styles.band}><div className={styles.bandInner}><h1>Kho học liệu</h1><p>Mở một ngăn để lấy phim, mô phỏng hay tờ phiếu. Muốn dạy trọn bài thì vào mục Bài học.</p></div></header>
    <div className={styles.wrap}><Library lesson={isLessonCode(lesson) ? lesson : ""} kind={kind in LIBRARY_KINDS ? kind : ""} all={one(query["tat-ca"]) === "1"} /></div>
  </PublicShell>;
}
