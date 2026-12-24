import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/app/PublicShell";
import { PrepareLesson } from "@/components/teacher/PrepareLesson";
import { LESSON_PLANS, PROJECT_FILES } from "@/components/teacher/plans";
import styles from "@/components/teacher/teacher.module.css";

export const metadata: Metadata = { title: "Giáo viên", description: "Chọn bài, gửi link cho lớp, xem lớp sai ở đâu, tải giáo án." };

const TROUBLE: [string, string][] = [
  ["Trường mất mạng", "Phát phiếu giấy (PDF). Phần mô phỏng thay bằng tung đồng xu hoặc hạt đậu hai màu, cách làm ghi trong phụ lục giáo án."],
  ["Chỉ có một máy chiếu", "Bấm “Trình chiếu” trong bài. Lớp đoán trước bằng giơ tay, một bạn lên thao tác, cả lớp ghi vào phiếu."],
  ["Học sinh không có điện thoại hoặc hết dung lượng", "Cho làm ở phòng máy, mượn máy bạn, hoặc đọc bản chữ của phim và làm phiếu giấy. Không trừ điểm vì thiếu máy."],
  ["Nhiều em chưa làm phần trước giờ", "Dành 8 phút đầu chiếu phim ở các điểm dừng rồi làm tiếp. Ghi lại tên hoạt động đã bỏ bớt."],
  ["Bấm Nộp mà không gửi được", "Bài vẫn nằm trong máy và tự gửi khi có mạng. Cần gấp thì học sinh sao chép mã kết quả gửi Zalo."],
  ["Trợ lí AI trả lời sai", "Trợ lí chỉ gợi ý. Đối chiếu sách giáo khoa; lấy đúng câu trả lời sai đó làm bài tập tìm lỗi."],
];

export default function TeacherPage() {
  return <PublicShell>
    <header className={styles.band}><div className={styles.bandInner}>
      <h1>Dành cho giáo viên</h1>
      <p>Chọn bài, gửi link cho lớp, xem lớp sai ở đâu rồi lên lớp theo giáo án. Không cần tài khoản.</p>
    </div></header>
    <div className={styles.wrap}>
      <section className={styles.section} aria-labelledby="cb"><h2 id="cb">Chuẩn bị một bài</h2><p className={styles.note}>Gửi link phần trước giờ khoảng hai, ba ngày trước tiết học.</p><PrepareLesson /></section>

      <section className={styles.section} aria-labelledby="sau"><h2 id="sau">Sau khi lớp nộp bài</h2>
        <ul className={styles.rows}>
          <li><div><h3>Xem lớp sai ở đâu</h3><p>Câu nào nhiều em sai, em nào chưa nộp, học sinh hỏi gì. Xuất bảng cho SPSS.</p></div><Link className={styles.main} href="/giao-vien/tong-hop">Mở bảng tổng hợp</Link></li>
          <li><div><h3>Nhận bài thẳng vào Google Sheet</h3><p>Làm một lần, dùng cho mọi lớp. Dữ liệu nằm trong tài khoản Google của thầy cô.</p></div><Link className={styles.ghost} href="/giao-vien/nhan-bai">Xem cách làm</Link></li>
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="soan"><h2 id="soan">Tự soạn thêm</h2>
        <ul className={styles.rows}>
          <li><div><h3>Soạn kế hoạch bài dạy</h3><p>Bỏ bớt hoạt động, chỉnh số phút theo lớp, tải bản Word rút gọn để mang lên lớp.</p></div><Link className={styles.ghost} href="/giao-vien/soan-ke-hoach">Mở bàn soạn</Link></li>
          <li><div><h3>Tạo đề kiểm tra</h3><p>Có sẵn ma trận 18 trắc nghiệm, 4 đúng sai, 6 trả lời ngắn. Đổi số câu, trộn mã đề, xuất Word kèm đáp án.</p></div><Link className={styles.ghost} href="/giao-vien/tao-de">Mở công cụ tạo đề</Link></li>
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="tl"><h2 id="tl">Giáo án và hồ sơ thực nghiệm</h2>
        <p className={styles.note}>Mỗi bài một giáo án có phiếu học tập và rubric. Phụ lục có phiếu in, thẻ, đáp án và cách xử lí khi mất mạng. Tệp Word, thầy cô sửa trực tiếp được.</p>
        <ul className={styles.rows}>
          {LESSON_PLANS.map(plan => <li key={plan.file}><div><h3>Bài {plan.lesson.slice(1)}. {plan.title}</h3><p>{plan.periods} tiết</p></div><span className={styles.pair}><a className={styles.ghost} href={plan.file} download>Giáo án</a><a className={styles.ghost} href={plan.appendix} download>Phụ lục</a></span></li>)}
          {PROJECT_FILES.map(file => <li key={file.file}><div><h3>{file.title}</h3><p>{file.about}</p></div><a className={styles.ghost} href={file.file} download>Tải Word</a></li>)}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="tt"><h2 id="tt">Khi gặp trục trặc</h2>
        <table className={styles.trouble}><tbody>{TROUBLE.map(([what, how]) => <tr key={what}><th scope="row">{what}</th><td>{how}</td></tr>)}</tbody></table>
      </section>

      <section className={styles.section} aria-labelledby="ai"><h2 id="ai">Dùng AI có kiểm soát</h2>
        <p className={styles.note}>Nguyên tắc của đề tài: AI hỗ trợ, giáo viên kiểm duyệt, học sinh chịu trách nhiệm.</p>
        <ul className={styles.rules}>
          <li>AI chỉ gợi ý và phản hồi sơ bộ. AI không chấm điểm chính thức, không thay phần suy luận của học sinh.</li>
          <li>Nội dung vật lí phải được giáo viên đối chiếu với sách giáo khoa trước khi giao.</li>
          <li>Học sinh ghi cách làm của mình trước khi hỏi, rồi tự kiểm tra câu trả lời nhận được.</li>
          <li>Không đưa họ tên, số điện thoại, hình ảnh hay điểm của học sinh vào công cụ AI.</li>
        </ul>
      </section>
    </div>
  </PublicShell>;
}
