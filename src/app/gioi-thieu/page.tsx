import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/app/PublicShell";
import { OUTCOME_SOURCE, TEXTBOOK, TEXTBOOK_NOTE } from "@/lib/lesson/outcomes";
import { GUIDE } from "@/components/teacher/plans";
import styles from "@/components/teacher/teacher.module.css";
export const metadata: Metadata = { title: "Về đề tài" };
export default function AboutPage() {
  return <PublicShell>
    <header className={styles.band}><div className={styles.bandInner}><h1>Về đề tài</h1><p>Xây dựng và sử dụng học liệu số có hỗ trợ trí tuệ nhân tạo trong tổ chức dạy học theo mô hình lớp học đảo ngược nhằm phát triển năng lực tự học của học sinh qua chủ đề “Vật lí hạt nhân” môn Vật lí lớp 12 ở trường THPT.</p></div></header>
    <div className={styles.wrap}>
      <section className={styles.section}><h2>Mục tiêu</h2><p className={styles.note}>Xây dựng và sử dụng bộ học liệu số được thiết kế với sự hỗ trợ của AI tạo sinh theo mô hình lớp học đảo ngược, nhằm phát triển năng lực tự học của học sinh trong dạy học chủ đề Vật lí hạt nhân lớp 12.</p></section>
      <section className={styles.section}><h2>Năm sản phẩm của đề tài</h2><ul className={styles.rules}>
        <li>Quy trình thiết kế học liệu số và <Link className={styles.inline} href="/hoc-lieu">bộ học liệu số</Link> theo Chương trình giáo dục phổ thông 2018, kèm <a className={styles.inline} href={GUIDE} target="_blank" rel="noreferrer">cuốn hướng dẫn sử dụng</a>.</li>
        <li><a className={styles.inline} href="/giao-vien/huong-dan-dung-ai-tao-hoc-lieu.docx" download>Hướng dẫn dùng AI tạo sinh</a> để tạo học liệu số ở trường THPT.</li>
        <li><Link className={styles.inline} href="/giao-vien#tl">Ba kế hoạch dạy học</Link> chương Vật lí hạt nhân theo tiến trình ba giai đoạn, soạn thành năm giáo án, mỗi bài một giáo án.</li>
        <li>Bộ công cụ đánh giá năng lực tự học. Tiêu chí có trong <a className={styles.inline} href="/giao-vien/phuong-an-thuc-nghiem-su-pham.docx" download>phương án thực nghiệm</a>; phiếu và đề đo gửi riêng cho thầy cô tham gia.</li>
        <li>Kết quả thử nghiệm tại một trường THPT. Chưa có, sẽ bổ sung sau khi dạy thật.</li></ul></section>
      <section className={styles.section}><h2>Đang ở đâu</h2><p className={styles.note}>Học liệu và giáo án đã có, đang chờ giảng viên hướng dẫn duyệt. Chưa tổ chức thực nghiệm, nên trang này chưa đưa ra nhận định nào về hiệu quả đối với học sinh.</p></section>
      <section className={styles.section}><h2>AI được dùng ở đâu</h2><ul className={styles.rules}>
        <li>Hỗ trợ soạn nháp câu hỏi, kịch bản phim, mã mô phỏng. Nhóm đối chiếu với sách giáo khoa và kiểm tra lại từng phép tính.</li>
        <li>Giọng đọc trong phim là giọng tổng hợp tiếng Việt.</li>
        <li>Trợ lí trong bài học chỉ gợi ý. Giáo viên kiểm duyệt nội dung, học sinh chịu trách nhiệm về bài làm của mình.</li></ul></section>
      <section className={styles.section}><h2>Căn cứ</h2><ul className={styles.rules}><li>{TEXTBOOK}. {TEXTBOOK_NOTE}</li><li>{OUTCOME_SOURCE}.</li><li>Khối lượng hạt nhân đối chiếu với bảng AME2020; số hạt và tính bền của hạt nhân đối chiếu với cơ sở dữ liệu của IAEA. Mô phỏng ghi rõ là dữ liệu mô hình, không phải số đo.</li></ul></section>
      <section className={styles.section}><h2>Nhóm thực hiện</h2><p className={styles.note}>Võ Đoàn Đăng Khôi (chủ nhiệm), Nguyễn Bảo Thy, Bùi Ngọc Xuân Phương. Giảng viên hướng dẫn: PGS.TS. Nguyễn Thị Nhị. Khoa Sư phạm Khoa học Tự nhiên, Trường Đại học Sài Gòn.</p></section>
    </div>
  </PublicShell>;
}
