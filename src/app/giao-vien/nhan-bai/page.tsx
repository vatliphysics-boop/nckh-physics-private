import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { PublicShell } from "@/app/PublicShell";
import { SheetSetup } from "@/components/teacher/SheetSetup";
import styles from "@/components/teacher/teacher.module.css";
export const metadata: Metadata = { title: "Nhận bài vào Google Sheet" };
export const dynamic = "force-static";
export default async function CollectPage() {
  const script = await readFile(path.join(process.cwd(), "public/giao-vien/nop-bai.gs"), "utf8");
  return <PublicShell>
    <header className={styles.band}><div className={styles.bandInner}><p className={styles.crumb}><Link href="/giao-vien">Giáo viên</Link> / Nhận bài</p><h1>Nhận bài vào Google Sheet</h1><p>Làm một lần, dùng cho mọi lớp. Học sinh bấm Nộp là bài hiện thành một dòng trong bảng tính của thầy cô. Chưa quen thì nhờ đồng nghiệp dạy Tin làm giúp, chỉ cần một lần.</p></div></header>
    <div className={styles.wrap}>
      <SheetSetup script={script} />
      <p className={styles.small} style={{ marginTop: 16 }}>Xong thì tự mở link lớp, làm thử một câu với mã số 00 và bấm Nộp. Thấy dòng mới trong bảng tính là dùng được.</p>
      <details className={styles.ownBox}><summary>Xem đoạn mã trước khi dán</summary>
        <pre className={styles.script} tabIndex={0} aria-label="Đoạn mã Apps Script">{script}</pre>
        <a className={styles.ghost} href="/giao-vien/nop-bai.gs" download>Tải đoạn mã</a>
      </details>
      <section className={styles.section}><h2>Dữ liệu đi đâu?</h2>
        <ul className={styles.rules}>
          <li>Bài nộp đi thẳng từ máy học sinh tới Google Sheet của thầy cô. Web này không giữ bản nào.</li>
          <li>Chỉ có mã số, lớp và câu trả lời. Thầy cô giữ riêng danh sách mã số và họ tên.</li>
          <li>Ai có link cũng gửi được dòng mới, nhưng không ai đọc được bài của người khác qua link đó.</li>
          <li>Bảng tổng hợp đọc bài bằng một khoá riêng, web tạo sẵn trong đoạn mã lúc thầy cô bấm sao chép. Khoá không nằm trong link lớp.</li>
          <li>Muốn ngừng nhận bài, vào Apps Script, chọn <b>Quản lí các lần triển khai</b> rồi lưu trữ lần triển khai ấy.</li>
        </ul>
      </section>
    </div>
  </PublicShell>;
}
