import type { Metadata } from "next";
import Link from "next/link";
import { Art } from "@/components/lesson/Art";
import styles from "@/components/teacher/teacher.module.css";
import { PublicShell } from "./PublicShell";

export const metadata: Metadata = { title: "Không tìm thấy trang" };
export default function NotFound() {
  return <PublicShell>
    <div className={styles.lost}>
      <div>
        <h1>Không tìm thấy trang này</h1>
        <p>Có thể đường dẫn bị thiếu một đoạn khi sao chép. Học sinh nhờ thầy cô gửi lại link, hoặc chọn bài ở dưới.</p>
        <nav aria-label="Đi tiếp" className={styles.actions}>
          <Link className={styles.main} href="/bai-hoc">Chọn bài học</Link>
          <Link className={styles.ghost} href="/hoc-lieu">Kho học liệu</Link>
          <Link className={styles.ghost} href="/giao-vien">Giáo viên</Link>
        </nav>
      </div>
      <Art name="nguyen-tu" plain eager />
    </div>
  </PublicShell>;
}
