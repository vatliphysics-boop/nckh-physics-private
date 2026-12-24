import Link from "next/link";
import { PublicShell } from "./PublicShell";
import { PlateHero } from "@/components/home/PlateHero";
import { LESSON_LIST } from "@/data/lessons/all";
import { STAGES } from "@/lib/lesson/types";
import styles from "@/components/home/home.module.css";

export default function Home() {
  return <PublicShell>
    <PlateHero />
    <section className={styles.lessons} aria-labelledby="bai">
      <div className={styles.wrap}>
        <h2 id="bai">Năm bài, mỗi bài ba chặng</h2>
        <p className={styles.intro}>Chọn đúng chặng cần dùng. Học sinh làm chặng đầu và chặng cuối ở nhà, chặng giữa làm trên lớp cùng thầy cô.</p>
        <ol className={styles.list}>
          {LESSON_LIST.map(lesson => <li key={lesson.code} className={styles.row}>
            <span className={styles.num} aria-hidden="true">{lesson.code.slice(1)}</span>
            <div>
              <h3><Link href={`/bai-hoc/${lesson.code}`}><span className="sr-only">Bài {lesson.code.slice(1)}: </span>{lesson.title}</Link></h3>
              <p>{lesson.hook}</p>
            </div>
            <nav className={styles.stages} aria-label={`Ba chặng của bài ${lesson.code.slice(1)}`}>
              {STAGES.map(stage => <Link key={stage.id} href={`/bai-hoc/${lesson.code}?giai-doan=${stage.id}`}>
                {stage.name}<small>{lesson.minutes[stage.id]}</small>
              </Link>)}
            </nav>
          </li>)}
        </ol>
      </div>
    </section>
    <section className={styles.teach} aria-labelledby="day">
      <div className={styles.wrap}>
        <h2 id="day">Thầy cô dạy một bài như thế nào?</h2>
        <p className={styles.intro}>Không phải cài gì, không phải tạo tài khoản cho học sinh.</p>
        <ol className={styles.steps}>
          <li><h3>Gửi một đường link</h3><p>Tạo link có sẵn tên lớp, gửi vào nhóm Zalo trước tiết học vài ngày. Học sinh xem phim, dự đoán, làm sáu câu quiz.</p></li>
          <li><h3>Xem lớp sai ở đâu</h3><p>Bảng tổng hợp chỉ ra câu nào nhiều em sai, em nào chưa làm, câu hỏi nào lặp lại. Thầy cô biết nên giảng kĩ chỗ nào.</p></li>
          <li><h3>Lên lớp theo giáo án</h3><p>Giáo án Word, phiếu học tập và mô phỏng khớp nhau từng hoạt động. Mất mạng thì có bản giấy thay thế.</p></li>
        </ol>
        <Link href="/giao-vien" className={styles.go}>Vào trang giáo viên</Link>
      </div>
    </section>
  </PublicShell>;
}
