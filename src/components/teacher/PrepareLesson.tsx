"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { LESSON_LIST, LESSONS } from "@/data/lessons/all";
import { blockArt, COVER, type ArtName } from "@/data/lessons/art";
import { Art } from "@/components/lesson/Art";
import { setIdentity, useIdentity } from "@/components/lesson/work";
import { tidyClass } from "@/lib/lesson/class-view";
import { CLASS_PATTERN, classLink, deploymentId } from "@/lib/lesson/submission";
import { STAGES, type LessonCode, type Stage } from "@/lib/lesson/types";
import { LESSON_PLANS, readable } from "./plans";
import { QrCode } from "./QrCode";
import styles from "./teacher.module.css";

const noop = () => () => {};
/** Điện thoại: gửi thẳng tin nhắn sang Zalo bằng bảng chia sẻ của máy. Máy tính thì chép rồi dán. */
const onPhone = () => window.matchMedia("(pointer: coarse)").matches, canSend = () => onPhone() && typeof navigator.share === "function";
/** Tin nhắn soạn sẵn để dán vào nhóm lớp. Thầy cô sửa lại được trước khi chép. */
function message(code: LessonCode, stage: Stage, link: string, sheet: boolean, inOrder: boolean) {
  const lesson = LESSONS[code], name = `bài ${code.slice(1)}, ${lesson.title}`, end = sheet ? "Làm xong các em bấm Nộp bài." : "Làm xong các em bấm Nộp bài, rồi gửi mã kết quả cho thầy cô.";
  if (stage === "trong") return `Các em mở link này để làm việc nhóm trong tiết học ${name}:\n${link}`;
  if (stage === "sau") return `Các em làm phần sau giờ của ${name} (${lesson.minutes.sau}):\n${link}\n${inOrder ? "Xong bước nào thì bước kế mới mở. " : ""}${end}`;
  return `Các em làm phần trước giờ của ${name} (${lesson.minutes.truoc}), xong trước buổi học tới:\n${link}\n${inOrder ? "Các em xem hết phim, làm xong bước nào thì bước kế mới mở. " : ""}${end}\nBạn nào không có máy thì đọc bài ${code.slice(1)} trong sách giáo khoa và làm phiếu giấy.`;
}

export function PrepareLesson() {
  const [code, setCode] = useState<LessonCode>("B23");
  const [stage, setStage] = useState<Stage>("truoc");
  const [klass, setKlass] = useState("");
  const [inOrder, setInOrder] = useState(true);
  const [sheet, setSheet] = useState<string | null>(null);
  const [copied, setCopied] = useState<"tin" | "link" | "tay" | null>(null);
  const [taken, setTaken] = useState<string | null>(null);
  const [identity] = useIdentity();
  const big = useRef<HTMLDialogElement>(null), draft = useRef<HTMLTextAreaElement>(null);
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => "");
  const phone = useSyncExternalStore(noop, onPhone, () => false), send = useSyncExternalStore(noop, canSend, () => false);
  const lesson = LESSONS[code], number = code.slice(1), plan = LESSON_PLANS.find(p => p.lesson === code)!;
  const sheetText = sheet ?? identity.deployment, id = sheetText.trim() ? deploymentId(sheetText) : null;
  const wrongSheet = sheetText.trim() !== "" && !id;
  const room = tidyClass(klass);
  const link = origin && CLASS_PATTERN.test(room) && !wrongSheet ? classLink(origin, code, stage, room, id ?? undefined, !inOrder) : "";
  const stageName = STAGES.find(s => s.id === stage)!.name;
  const files: { art: ArtName; name: string; about: string; href: string; print?: boolean }[] = [
    { art: "giao-an", name: "Giáo án", about: `Word, ${plan.periods} tiết, theo Công văn 5512`, href: plan.file },
    { art: "phu-luc", name: "Phụ lục", about: "Word, có đáp án, thẻ, rubric", href: plan.appendix },
    { art: "phieu-in", name: "Phiếu in", about: "PDF, dùng khi mất mạng", href: lesson.worksheet!, print: true },
  ];
  async function copy(what: "tin" | "link") {
    try { await navigator.clipboard.writeText(what === "tin" ? draft.current!.value : link); setCopied(what); }
    catch { draft.current?.select(); setCopied("tay"); }
  }

  return <div>
    <div className={styles.covers} role="group" aria-label="Chọn bài">
      {LESSON_LIST.map(l => <button key={l.code} type="button" aria-pressed={l.code === code} onClick={() => { setCode(l.code); setCopied(null); setTaken(null); }}>
        <Art name={COVER[l.code]} plain eager wide="(max-width: 700px) 60px, 230px" /><span><small>Bài {l.code.slice(1)}</small>{l.title}</span></button>)}
    </div>
    <h3 className={styles.now}>Bài {number}. {lesson.title}</h3>
    <div className={styles.prep}>
      <section className={styles.panel} aria-labelledby="viec-1">
        <h4 id="viec-1"><i>1</i>Tải giáo án<small>Trước tiết học một tuần</small></h4>
        <ul className={styles.files}>{files.map(file => <li key={file.name}><a href={file.href} onClick={() => setTaken(file.print ? null : file.name)} {...(file.print ? { target: "_blank", rel: "noreferrer" } : { download: true })}>
          <Art name={file.art} plain wide="(max-width: 700px) 100px, 200px" /><b>{file.name}</b><span>{file.about}</span></a></li>)}</ul>
        <p className={styles.small}>Muốn đọc ngay, không cần Word: <a className={styles.inline} href={readable(plan.file)} target="_blank" rel="noreferrer">giáo án (PDF)</a>, <a className={styles.inline} href={readable(plan.appendix)} target="_blank" rel="noreferrer">phụ lục có đáp án (PDF)</a>.</p>
        <p role="status" className={styles.done} hidden={!taken}>{taken && `Đang tải ${taken.toLowerCase()} bài ${number}. Tệp nằm trong thư mục Tải xuống (Downloads) của máy, mở bằng Word.`}</p>
      </section>
      <form className={`${styles.panel} ${styles.form}`} aria-labelledby="viec-2" onSubmit={e => e.preventDefault()}>
        <h4 id="viec-2"><i>2</i>Gửi bài cho lớp<small>Trước 2–3 ngày</small></h4>
        <div className={styles.pair}>
          <label>Tên lớp<input value={klass} placeholder="12A1" maxLength={24} onChange={e => { setKlass(e.target.value); setCopied(null); }} /></label>
          <label>Phần cần làm<select value={stage} onChange={e => { setStage(e.target.value as Stage); setCopied(null); }}>{STAGES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        </div>
        <label className={styles.tick}><input type="checkbox" checked={inOrder} onChange={e => { setInOrder(e.target.checked); setCopied(null); }} /><span>Bắt làm lần lượt: xem hết phim, xong bước này mới mở bước sau</span></label>
        {link ? <>
          <label>Tin nhắn gửi lớp, thầy cô sửa lại được<textarea key={link} ref={draft} rows={stage === "truoc" ? 9 : 5} defaultValue={message(code, stage, link, !!id, inOrder)} onChange={() => setCopied(null)} /></label>
          {send && <button type="button" className={styles.go} onClick={() => { navigator.share({ text: draft.current!.value }).catch(() => { /* Thầy cô đóng bảng chia sẻ: tin nhắn vẫn còn trong khung. */ }); }}>Gửi vào nhóm lớp</button>}
          <button type="button" className={send ? styles.ghost : styles.go} onClick={() => copy("tin")}>{copied === "tin" ? "Đã chép tin nhắn" : "Chép tin nhắn"}</button>
          <p role="status" className={styles.done} hidden={!copied}>{copied === "tay" ? (phone ? "Máy không cho chép tự động. Thầy cô chạm giữ vào khung chữ, chọn tất cả rồi sao chép." : "Máy không cho chép tự động. Chữ đã được bôi đen, thầy cô nhấn Ctrl và C để chép.") : copied && (phone ? "Đã chép. Mở nhóm Zalo của lớp, chạm giữ ô nhắn tin, chọn Dán rồi gửi." : "Đã chép. Mở nhóm Zalo của lớp, bấm vào ô nhắn tin, nhấn Ctrl và V rồi gửi.")}</p>
          <div className={styles.share}>
            <button type="button" className={styles.qr} onClick={() => big.current?.showModal()} aria-label="Phóng to mã QR"><QrCode text={link} /></button>
            <div>
              <p className={styles.small}>Hoặc chiếu mã này cho cả lớp quét.</p>
              <button type="button" className={styles.ghost} onClick={() => big.current?.showModal()}>Phóng to mã QR</button>
              <button type="button" className={styles.ghost} onClick={() => copy("link")}>{copied === "link" ? "Đã sao chép" : "Sao chép link"}</button>
            </div>
          </div>
        </> : <p className={styles.waiting}>Gõ tên lớp vào ô trên. Tin nhắn soạn sẵn và mã QR sẽ hiện ở đây.</p>}
        <details className={styles.ownBox} open={wrongSheet || undefined}>
          <summary>{id ? "Đã gắn Google Sheet" : "Nhận bài vào Google Sheet"}</summary>
          <label>Đường dẫn nhận bài<input value={sheetText} placeholder="https://script.google.com/macros/s/…/exec" aria-invalid={wrongSheet} onChange={e => { setSheet(e.target.value); setCopied(null); const next = deploymentId(e.target.value); if (next || !e.target.value.trim()) setIdentity({ deployment: next ?? "" }); }} /></label>
          {wrongSheet && <p className={styles.alert} role="alert">Đường dẫn cần bắt đầu bằng https://script.google.com/macros/s/ và kết thúc bằng /exec.</p>}
          <p className={styles.small}><Link className={styles.inline} href="/giao-vien/nhan-bai">Cách tạo đường dẫn này, làm một lần</Link></p>
        </details>
        <p className={styles.small}>{id ? "Học sinh bấm Nộp là bài vào thẳng bảng tính của thầy cô." : "Không cần cài gì: học sinh gửi mã kết quả qua Zalo, thầy cô dán vào bảng tổng hợp ở việc 3."}</p>
      </form>
      <section className={styles.panel} aria-labelledby="viec-3">
        <h4 id="viec-3"><i>3</i>Xem lớp vướng ở đâu<small>Tối hôm trước</small></h4>
        <div className={styles.step}><p>Biết em nào chưa làm, lớp dự đoán thế nào, câu nào nhiều em sai để giảng lại.</p><Link className={styles.ghost} href="/giao-vien/tong-hop">Mở bảng tổng hợp</Link></div>
      </section>
      <section className={styles.panel} aria-labelledby="viec-4">
        <h4 id="viec-4"><i>4</i>Lên lớp<small>{lesson.minutes.trong}</small></h4>
        <div className={styles.step}><p>Chiếu từng hoạt động theo đúng thứ tự trong giáo án. Cuối tiết, quay lại việc 2 để gửi phần Sau giờ.</p><Link className={styles.go} href={`/bai-hoc/${code}?giai-doan=trong&gv=1&chieu=1`}>Trình chiếu bài {number}</Link></div>
      </section>
    </div>
    <section className={`${styles.panel} ${styles.inside} ${styles.own}`} aria-labelledby="tu-ghep">
      <div><h3 id="tu-ghep">Muốn dạy theo ý mình?</h3><p>Kho có hơn 2 500 học liệu. Chọn món mình thích, ghép thành bài dạy riêng, rồi chiếu lên lớp, gửi link hoặc tải Word.</p></div>
      <p><Link className={styles.ghost} href={`/hoc-lieu?bai=${code}`}>Chọn món cho bài {number}</Link><Link className={styles.ghost} href="/giao-vien/ghep-bai">Dùng bài mẫu 45 phút</Link></p>
    </section>
    <details className={`${styles.panel} ${styles.inside} ${styles.fold}`}>
      <summary><h3 id="rieng">Mở riêng từng hoạt động</h3><span>{lesson.blocks.filter(b => !b.extra).length} hoạt động của bài {number}</span></summary>
      <p className={styles.small}>Bấm vào hình để xem trước, có gợi ý cho giáo viên. Số hoạt động trong giáo án trùng với số ghi trên web.</p>
      {STAGES.map(s => <section key={s.id} className={styles.stage}>
        <h4>{s.name}<small>{lesson.minutes[s.id]}</small></h4>
        <ol>{lesson.blocks.filter(b => b.stage === s.id && !b.extra).map(b => <li key={b.id}><Link href={`/bai-hoc/${code}?giai-doan=${s.id}&gv=1#${b.id}`}><Art name={blockArt(code, b.id)} plain wide="180px" />{b.title}</Link></li>)}</ol>
      </section>)}
    </details>
    <dialog ref={big} className={styles.poster} aria-label="Mã QR để chiếu cho lớp" onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <p>Lớp {room}. Bài {number}, phần {stageName.toLowerCase()}</p>
      {link && <QrCode text={link} />}
      <button type="button" className={styles.main} onClick={() => big.current?.close()}>Đóng</button>
    </dialog>
  </div>;
}
