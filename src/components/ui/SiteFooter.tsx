import Link from "next/link";
import { LESSON_LIST } from "@/data/lessons/all";
import { OUTCOME_SOURCE, TEXTBOOK, TEXTBOOK_NOTE } from "@/lib/lesson/outcomes";
import { TextSize } from "./TextSize";
import styles from "./SiteChrome.module.css";

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  if (compact) return <footer className={styles.workspaceFooter}><span>Vật lí hạt nhân 12</span><nav aria-label="Liên kết cuối trang"><Link href="/hoc-lieu">Kho học liệu</Link><Link href="/gioi-thieu">Về đề tài</Link></nav></footer>;
  return <footer className={styles.footer}>
    <div className={styles.footerGrid}>
      <div>
        <h2>Năm bài trong chương</h2>
        <ul>{LESSON_LIST.map(lesson => <li key={lesson.code}><Link href={`/bai-hoc/${lesson.code}`}>Bài {lesson.code.slice(1)}. {lesson.title}</Link></li>)}</ul>
      </div>
      <div>
        <h2>Căn cứ nội dung</h2>
        <p>{TEXTBOOK}. {TEXTBOOK_NOTE}</p>
        <p>Yêu cầu cần đạt: {OUTCOME_SOURCE}.</p>
      </div>
      <div>
        <h2>Nhóm thực hiện</h2>
        <p>Võ Đoàn Đăng Khôi, Nguyễn Bảo Thy, Bùi Ngọc Xuân Phương</p>
        <p>Giảng viên hướng dẫn: PGS.TS. Nguyễn Thị Nhị</p>
        <p>Khoa Sư phạm Khoa học Tự nhiên, Trường Đại học Sài Gòn. <Link href="/gioi-thieu">Về đề tài</Link></p>
        <TextSize />
      </div>
    </div>
  </footer>;
}
