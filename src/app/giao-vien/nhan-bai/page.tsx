import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { PublicShell } from "@/app/PublicShell";
import styles from "@/components/teacher/teacher.module.css";
export const metadata: Metadata = { title: "Nhận bài vào Google Sheet" };
export const dynamic = "force-static";
export default async function CollectPage() {
  const script = await readFile(path.join(process.cwd(), "public/giao-vien/nop-bai.gs"), "utf8");
  return <PublicShell>
    <header className={styles.band}><div className={styles.bandInner}><p className={styles.crumb}><Link href="/giao-vien">Giáo viên</Link> / Nhận bài</p><h1>Nhận bài vào Google Sheet</h1><p>Làm một lần, khoảng năm phút. Học sinh bấm Nộp là bài hiện thành một dòng trong bảng tính của thầy cô.</p></div></header>
    <div className={styles.wrap}>
      <section className={styles.section}>
        <ol className={styles.steps}>
          <li>Tạo một Google Sheet mới, đặt tên ví dụ “Bài nộp Vật lí hạt nhân 12”.</li>
          <li>Trong Sheet, vào <b>Tiện ích mở rộng</b> rồi chọn <b>Apps Script</b>. Xoá đoạn mã có sẵn, dán toàn bộ đoạn mã bên dưới, bấm lưu.</li>
          <li>Bấm <b>Triển khai</b>, chọn <b>Tuỳ chọn triển khai mới</b>, loại <b>Ứng dụng web</b>.</li>
          <li>Mục “Thực thi với tư cách” chọn <b>Tôi</b>. Mục “Người có quyền truy cập” chọn <b>Bất kỳ ai</b>. Bấm Triển khai và cấp quyền khi Google hỏi.</li>
          <li>Chép đường dẫn kết thúc bằng <code>/exec</code>, dán vào ô “Đường dẫn nhận bài” ở <Link href="/giao-vien" style={{ textDecoration: "underline" }}>trang giáo viên</Link> khi tạo link gửi lớp.</li>
          <li>Tự mở link đó, làm thử một câu với mã số 00 và bấm Nộp. Thấy dòng mới trong Sheet là xong.</li>
        </ol>
        <pre className={styles.script} tabIndex={0} aria-label="Đoạn mã Apps Script">{script}</pre>
        <a className={styles.main} href="/giao-vien/nop-bai.gs" download>Tải đoạn mã</a>
      </section>
      <section className={styles.section}><h2>Dữ liệu đi đâu?</h2>
        <ul className={styles.rules}>
          <li>Bài nộp đi thẳng từ máy học sinh tới Google Sheet của thầy cô. Web này không giữ bản nào.</li>
          <li>Chỉ có mã số, lớp và câu trả lời. Thầy cô giữ riêng danh sách mã số và họ tên.</li>
          <li>Ai có link cũng gửi được dòng mới, nhưng không ai đọc được bài của người khác qua link đó.</li>
          <li>Muốn ngừng nhận bài, vào Apps Script, chọn <b>Quản lí các lần triển khai</b> rồi lưu trữ lần triển khai ấy.</li>
        </ul>
      </section>
    </div>
  </PublicShell>;
}
