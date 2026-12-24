import Link from "next/link";
import { PublicShell } from "./PublicShell";
import { LessonCards } from "@/components/home/LessonCards";
import { PlateHero } from "@/components/home/PlateHero";
import { Art } from "@/components/lesson/Art";
import type { ArtName } from "@/data/lessons/art";
import styles from "@/components/home/home.module.css";

const STEPS: [ArtName, string, string][] = [
  ["gui-link", "Gửi một đường link", "Gửi vào nhóm lớp hoặc chiếu mã QR. Học sinh dự đoán, xem phim, làm quiz trước giờ học."],
  ["tong-hop-lop", "Xem lớp sai ở đâu", "Bảng tổng hợp chỉ ra câu nào nhiều em sai, em nào chưa làm, câu hỏi nào lặp lại."],
  ["giao-an", "Lên lớp theo giáo án", "Giáo án, phiếu học tập và mô phỏng khớp nhau từng hoạt động. Mất mạng thì có bản giấy."],
];
export default function Home() {
  return <PublicShell>
    <PlateHero />
    <section className={styles.lessons} aria-labelledby="bai">
      <div className={styles.wrap}>
        <h2 id="bai">Năm bài, mỗi bài ba chặng</h2>
        <p className={styles.intro}>Học sinh làm chặng đầu và chặng cuối ở nhà, chặng giữa làm trên lớp cùng thầy cô.</p>
        <LessonCards last={<Link href="/giao-vien"><b>Dành cho thầy cô</b><span>Giáo án, link gửi lớp, bảng tổng hợp và đề kiểm tra</span></Link>} />
      </div>
    </section>
    <section className={styles.teach} aria-labelledby="day">
      <div className={styles.wrap}>
        <h2 id="day">Thầy cô dạy một bài như thế nào?</h2>
        <p className={styles.intro}>Không phải cài gì, không phải tạo tài khoản cho học sinh.</p>
        <ol className={styles.steps}>{STEPS.map(([art, name, about]) => <li key={name}><Art name={art} plain /><h3>{name}</h3><p>{about}</p></li>)}</ol>
      </div>
    </section>
  </PublicShell>;
}
