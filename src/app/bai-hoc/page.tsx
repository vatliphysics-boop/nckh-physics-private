import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/app/PublicShell";
import { LessonCards } from "@/components/home/LessonCards";
import { Art } from "@/components/lesson/Art";
import styles from "@/components/home/home.module.css";

export const metadata: Metadata = { title: "Bài học" };

export default function LessonsPage() {
  return <PublicShell>
    <section className={styles.lessons}>
      <div className={styles.wrap}>
        <h1 className={styles.pageTitle}>Chương Vật lí hạt nhân</h1>
        <p className={styles.intro}>Năm bài, mười tiết. Chọn đúng chặng cần dùng.</p>
        <LessonCards level={2} last={<div className={styles.pair}>
          <Link href="/bai-hoc/luyen-de"><Art name="luyen-de" plain wide="180px" /><span><b>Phòng luyện đề</b><small>Mỗi lần một đề mới, chấm ngay, chỉ ra phần cần ôn</small></span></Link>
          <Link href="/bai-hoc/nhat-ki"><Art name="nhat-ki" plain wide="180px" /><span><b>Nhật kí tự học</b><small>Mục tiêu, câu từng sai và cách em đã sửa</small></span></Link>
        </div>} />
      </div>
    </section>
  </PublicShell>;
}
