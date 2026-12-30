import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/app/PublicShell";
import { PrepareLesson } from "@/components/teacher/PrepareLesson";
import { GUIDE, GUIDE_FILM, PROJECT_FILES, QUICK_GUIDE } from "@/components/teacher/plans";
import { Art } from "@/components/lesson/Art";
import type { ArtName } from "@/data/lessons/art";
import styles from "@/components/teacher/teacher.module.css";

export const metadata: Metadata = { title: "Giáo viên", description: "Chọn bài, gửi link cho lớp, xem lớp sai ở đâu, tải giáo án." };

const TROUBLE: [string, string][] = [
  ["Chữ nhỏ, khó đọc", "Bấm “Chữ to” ở góc trên bên phải, cả trang phóng to và máy nhớ cho lần sau. Cần to hơn nữa thì giữ phím Ctrl rồi nhấn dấu cộng."],
  ["Trường mất mạng", "Phát phiếu giấy (PDF). Phần mô phỏng thay bằng tung đồng xu hoặc hạt đậu hai màu, cách làm ghi trong phụ lục giáo án."],
  ["Chỉ có một máy chiếu", "Bấm “Trình chiếu” ở việc 4. Lớp đoán trước bằng giơ tay, một bạn lên thao tác, cả lớp ghi vào phiếu."],
  ["Học sinh không có điện thoại hoặc hết dung lượng", "Cho làm ở phòng máy, mượn máy bạn, hoặc đọc bản chữ của phim và làm phiếu giấy. Không trừ điểm vì thiếu máy."],
  ["Nhiều em chưa làm phần trước giờ", "Dành 8 phút đầu chiếu phim ở các điểm dừng rồi làm tiếp. Ghi lại tên hoạt động đã bỏ bớt."],
  ["Bấm Nộp mà không gửi được", "Bài vẫn nằm trong máy và tự gửi khi có mạng. Cần gấp thì học sinh sao chép mã kết quả gửi Zalo."],
  ["Trợ lí gợi ý trả lời lạc", "Trợ lí tìm theo từ khoá trong phần gợi ý soạn sẵn. Học sinh bấm “Xem mọi ý của bài” để tự chọn ý, rồi đối chiếu sách giáo khoa."],
];

const TOOLS: { art: ArtName; name: string; about: string; href: string }[] = [
  { art: "muc-tieu", name: "Bài dạy dựng sẵn", about: "Chọn bài, chọn một trong mười hai kiểu dạy, chọn bản. Đủ phần ở nhà, 45 phút trên lớp và sau giờ. Sửa lại được hết.", href: "/giao-vien/bai-dung-san" },
  { art: "ghep-bai", name: "Ghép bài dạy của tôi", about: "Trộn món trong kho với câu hỏi, video thầy cô tự làm. Rồi chiếu, gửi link cho lớp hoặc tải Word.", href: "/giao-vien/ghep-bai" },
  { art: "hai-mat", name: "Mười hai kiểu lớp học đảo ngược", about: "Mỗi kiểu dùng khi nào, làm ra sao, nghiên cứu nói gì. Chỉ là gợi ý, thầy cô chọn hoặc trộn.", href: "/giao-vien/kieu-day" },
  { art: "tong-hop-lop", name: "Bảng tổng hợp lớp", about: "Câu nào nhiều em sai, em nào chưa nộp, học sinh hỏi gì. Xuất bảng cho SPSS.", href: "/giao-vien/tong-hop" },
  { art: "bang-tinh", name: "Nhận bài vào Google Sheet", about: "Làm một lần, dùng cho mọi lớp. Dữ liệu nằm trong tài khoản của thầy cô.", href: "/giao-vien/nhan-bai" },
  { art: "tao-de", name: "Tạo đề kiểm tra", about: "Hơn bốn trăm câu có lời giải. Đổi số câu theo ma trận, trộn mã đề, xuất Word.", href: "/giao-vien/tao-de" },
  { art: "luyen-de", name: "Phòng luyện đề cho học sinh", about: "Gửi link cho lớp tự luyện. Mỗi em một đề, chấm ngay theo thang điểm tốt nghiệp.", href: "/bai-hoc/luyen-de" },
  { art: "soan-ke-hoach", name: "Bàn soạn kế hoạch", about: "Bỏ bớt hoạt động của giáo án, chỉnh số phút theo lớp, tải bản Word rút gọn.", href: "/giao-vien/soan-ke-hoach" },
];

export default function TeacherPage() {
  return <PublicShell>
    <header className={styles.band}><div className={`${styles.bandInner} ${styles.withFilm}`}><div>
      <h1>Dành cho giáo viên</h1>
      <p>Chọn bài, tải giáo án, gửi link cho lớp. Không cần tài khoản.</p>
      <p className={styles.starts}><a className={styles.start} href={GUIDE} target="_blank" rel="noreferrer">Mới dùng lần đầu? Mở cuốn hướng dẫn có hình từng bước</a><a href={QUICK_GUIDE} target="_blank" rel="noreferrer">Bảng tra nhanh, một trang</a></p>
      </div>
      <figure className={styles.guideFilm}><video controls playsInline preload="none" poster={`${GUIDE_FILM}.webp`} src={`${GUIDE_FILM}.mp4`} width={1280} height={720} aria-label="Phim hướng dẫn một phút"><track kind="captions" srcLang="vi" label="Tiếng Việt" src={`${GUIDE_FILM}.vi.vtt`} /></video><figcaption>Xem một phút là dùng được</figcaption></figure>
    </div></header>
    <div className={styles.wrap}>
      <section className={styles.section} aria-labelledby="tl"><h2 id="tl">Chuẩn bị một bài</h2><p className={styles.note}>Chọn bài, rồi làm lần lượt bốn việc bên dưới.</p><PrepareLesson /></section>

      <section className={styles.section} aria-labelledby="cc"><h2 id="cc">Công cụ</h2>
        <ul className={styles.tools}>{TOOLS.map(tool => <li key={tool.href}><Link href={tool.href}><Art name={tool.art} plain wide="(max-width: 700px) 130px, 280px" /><b>{tool.name}</b><span>{tool.about}</span></Link></li>)}</ul>
      </section>

      <section className={styles.section} aria-labelledby="tt"><h2 id="tt">Khi gặp trục trặc</h2>
        <div className={styles.folds}>
          {TROUBLE.map(([what, how]) => <details key={what}><summary>{what}</summary><p>{how}</p></details>)}
          <details><summary>Dùng AI thế nào cho đúng?</summary>
            <p>Nguyên tắc của đề tài: AI hỗ trợ, giáo viên kiểm duyệt, học sinh chịu trách nhiệm.</p>
            <ul className={styles.rules}>
              <li>AI chỉ gợi ý và phản hồi sơ bộ. AI không chấm điểm chính thức, không thay phần suy luận của học sinh.</li>
              <li>Nội dung vật lí phải được giáo viên đối chiếu với sách giáo khoa trước khi giao.</li>
              <li>Học sinh ghi cách làm của mình trước khi hỏi, rồi tự kiểm tra câu trả lời nhận được.</li>
              <li>Không đưa họ tên, số điện thoại, hình ảnh hay điểm của học sinh vào công cụ AI.</li>
            </ul>
          </details>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="hs"><h2 id="hs">Hồ sơ đề tài</h2>
        <ul className={styles.rows}>
          {PROJECT_FILES.map(file => <li key={file.file}><div><h3>{file.title}</h3><p>{file.about}</p></div><a className={styles.ghost} href={file.file} download>Tải Word</a></li>)}
        </ul>
      </section>
    </div>
  </PublicShell>;
}
