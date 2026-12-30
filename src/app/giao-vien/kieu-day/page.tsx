import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/app/PublicShell";
import styles from "@/components/teacher/teacher.module.css";
import { KINDS, type KindId } from "@/lib/library/kinds";
import { COMMON, MODEL_IDS, MODELS, type Model } from "@/lib/library/models";
import { STAGES } from "@/lib/lesson/types";
import own from "./kieu-day.module.css";
export const metadata: Metadata = { title: "Mười hai kiểu lớp học đảo ngược", description: "Mỗi kiểu dùng khi nào, làm từng bước ra sao, nghiên cứu nói gì. Gợi ý để thầy cô chọn, trộn và tự làm học liệu riêng." };

const PARTS: Record<string, string> = { phim: "Phim có câu hỏi", quiz: "Sáu câu kiểm tra", muctieu: "Đặt mục tiêu", dudoan: "Phiếu dự đoán", hoi: "Gửi câu hỏi", soloi: "Sổ lỗi", phantu: "Phản tư", nhanh: "Quiz phân nhánh" };
const MAKE: [string, string][] = [
  ["Sửa món có sẵn", "Mở một món trong kho, bấm “Sửa theo ý mình”. Đổi câu hỏi, đổi số, đổi tên nhân vật cho gần lớp mình. Bản gốc trong kho không đổi."],
  ["Tự viết món mới", "Vào Ghép bài dạy, bấm “Tự viết một món”. Có câu chọn đáp án, câu trả lời ngắn, đúng sai, câu hỏi mở, lời dặn. Bên cạnh hiện ngay thứ học sinh sẽ thấy."],
  ["Dán video của mình", "Quay bằng điện thoại, tải lên YouTube ở chế độ “Không công khai”, chép link rồi dán vào món “Lời dặn, link, video”. Video chiếu ngay trong bài."],
];
const CHECK = ["Đối chiếu lại với sách giáo khoa, tính lại mọi đáp số.", "Mỗi câu hỏi chỉ hỏi một ý.", "Video dưới sáu phút, mỗi video một ý, có chỗ dừng để hỏi.", "Hình và đoạn phim lấy ở đâu thì ghi nguồn.", "Không để tên, số điện thoại hay ảnh học sinh trong học liệu."];

export default function ModelsPage() {
  return <PublicShell>
    <header className={styles.band} data-slim><div className={styles.bandInner}><p className={styles.crumb}><Link href="/giao-vien">Giáo viên</Link> / Kiểu dạy</p><h1>Mười hai kiểu lớp học đảo ngược</h1><p>Đây là gợi ý. Thầy cô chọn một kiểu, trộn vài kiểu, hoặc bỏ qua và dạy theo cách của mình.</p></div></header>
    <div className={styles.wrap}>
      <section className={styles.section} aria-labelledby="chon"><h2 id="chon">Lớp của thầy cô đang cần gì?</h2>
        <ul className={own.choose}>{MODEL_IDS.map(id => <li key={id}><a href={`#${id}`}><span>{MODELS[id].when}</span><b>{MODELS[id].name}</b></a></li>)}</ul>
        <div className={own.common}><h3>Ba điều các nghiên cứu cùng nhắc, kiểu nào cũng cần</h3><ol>{COMMON.map(x => <li key={x}>{x}</li>)}</ol></div>
      </section>
      {MODEL_IDS.map(id => { const model: Model = MODELS[id]; return <section key={id} className={own.model} aria-labelledby={id}>
        <header><h2 id={id}>{model.name}</h2><p>{model.line}</p></header>
        <div className={own.stages}>{STAGES.map(stage => { const steps = model.steps.filter(s => s.stage === stage.id); return <div key={stage.id} data-empty={!steps.length || undefined}><h3>{stage.name}</h3>{steps.length ? <ol>{steps.map(step => <li key={step.name}><b>{step.name}.</b> {step.how}<small>{step.take.map((t, i) => <span key={i}>{i > 0 && ", "}{t.kind === "e" ? PARTS[t.part ?? ""] : <Link href={`/hoc-lieu?dang=${t.kind}&tat-ca=1`}>{KINDS[t.kind as KindId].name}</Link>}</span>)}</small></li>)}</ol> : <p>Không giao việc.</p>}</div>; })}</div>
        <div className={own.foot}><p><b>Cẩn thận.</b> {model.care}</p><p><b>Nghiên cứu nói gì.</b> {model.proof} <span>Nguồn: {model.sources.map((s, i) => <span key={s.href}>{i > 0 && "; "}<a href={s.href} target="_blank" rel="noreferrer">{s.text}</a></span>)}.</span></p><p className={own.links}><Link className={own.go} href={`/giao-vien/bai-dung-san?kieu=${id}`}>Xem ba bản dựng sẵn</Link><Link href={`/giao-vien/ghep-bai?kieu=${id}`}>Tự ghép bài theo kiểu này</Link></p></div>
      </section>; })}
      <section className={styles.section} aria-labelledby="tu-lam"><h2 id="tu-lam">Tự làm học liệu và bài giảng của riêng mình</h2>
        <p className={styles.note}>Bài nào cũng trộn được món trong kho với món thầy cô tự làm. Món tự làm nằm trong đường link gửi lớp và trong máy của thầy cô, không gửi lên máy chủ.</p>
        <ol className={own.make}>{MAKE.map(([what, how]) => <li key={what}><b>{what}</b><p>{how}</p></li>)}</ol>
        <div className={own.common}><h3>Trước khi giao cho lớp, xem lại năm điều</h3><ul>{CHECK.map(x => <li key={x}>{x}</li>)}</ul><p>Vì sao dưới sáu phút: phân tích lượt xem của các khoá học trực tuyến cho thấy video càng ngắn thì người học càng xem hết. Nguồn: <a href="https://doi.org/10.1145/2556325.2566239" target="_blank" rel="noreferrer">Guo, Kim và Rubin, 2014</a>.</p></div>
        <p className={own.last}><Link className={own.go} href="/giao-vien/ghep-bai">Bắt đầu ghép bài của tôi</Link></p>
      </section>
    </div>
  </PublicShell>;
}
