"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { LESSON_LIST, LESSONS } from "@/data/lessons/all";
import { blockArt, COVER, type ArtName } from "@/data/lessons/art";
import { Art } from "@/components/lesson/Art";
import { setIdentity, useIdentity } from "@/components/lesson/work";
import { CLASS_PATTERN, classLink, deploymentId } from "@/lib/lesson/submission";
import { STAGES, type LessonCode, type Stage } from "@/lib/lesson/types";
import { LESSON_PLANS } from "./plans";
import { QrCode } from "./QrCode";
import styles from "./teacher.module.css";

const noop = () => () => {};
export function PrepareLesson() {
  const [code, setCode] = useState<LessonCode>("B23");
  const [stage, setStage] = useState<Stage>("truoc");
  const [klass, setKlass] = useState("");
  const [sheet, setSheet] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [identity] = useIdentity();
  const big = useRef<HTMLDialogElement>(null);
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => "");
  const lesson = LESSONS[code], number = code.slice(1), plan = LESSON_PLANS.find(p => p.lesson === code)!;
  const sheetText = sheet ?? identity.deployment, id = sheetText.trim() ? deploymentId(sheetText) : null;
  const wrongSheet = sheetText.trim() !== "" && !id;
  const link = origin && CLASS_PATTERN.test(klass) && !wrongSheet ? classLink(origin, code, stage, klass, id ?? undefined) : "";
  const stageName = STAGES.find(s => s.id === stage)!.name;
  const files: { art: ArtName; name: string; about: string; href: string; print?: boolean }[] = [
    { art: "giao-an", name: "Giáo án", about: `Word, ${plan.periods} tiết, có rubric`, href: plan.file },
    { art: "phu-luc", name: "Phụ lục", about: "Word, có đáp án và thẻ", href: plan.appendix },
    { art: "phieu-in", name: "Phiếu in", about: "PDF, dùng khi mất mạng", href: lesson.worksheet!, print: true },
  ];

  return <div>
    <div className={styles.covers} role="group" aria-label="Chọn bài">
      {LESSON_LIST.map(l => <button key={l.code} type="button" aria-pressed={l.code === code} onClick={() => { setCode(l.code); setCopied(false); }}>
        <Art name={COVER[l.code]} plain eager /><span><small>Bài {l.code.slice(1)}</small>{l.title}</span></button>)}
    </div>
    <div className={styles.prep}>
      <div className={styles.panel}>
        <h3>Bài {number}. {lesson.title}</h3>
        <ul className={styles.files}>{files.map(file => <li key={file.name}><a href={file.href} {...(file.print ? { target: "_blank", rel: "noreferrer" } : { download: true })}>
          <Art name={file.art} plain /><b>{file.name}</b><span>{file.about}</span></a></li>)}</ul>
      </div>
      <div className={`${styles.panel} ${styles.inside}`}>
        <h3>Các hoạt động của bài</h3>
        {STAGES.map(s => <section key={s.id} className={styles.stage}>
          <h4>{s.name}<small>{lesson.minutes[s.id]}</small></h4>
          <ol>{lesson.blocks.filter(b => b.stage === s.id && !b.extra).map(b => <li key={b.id}><Link href={`/bai-hoc/${code}?giai-doan=${s.id}&gv=1#${b.id}`}><Art name={blockArt(code, b.id)} plain />{b.title}</Link></li>)}</ol>
        </section>)}
        <p className={styles.small}>Bấm vào một hoạt động để mở trên web kèm gợi ý cho giáo viên. Số hoạt động trong giáo án trùng với số ghi trên web.</p>
      </div>
      <form className={`${styles.panel} ${styles.form} ${styles.stick}`} onSubmit={e => e.preventDefault()}>
        <h3>Gửi bài {number} cho lớp</h3>
        <div className={styles.pair}>
          <label>Tên lớp<input value={klass} placeholder="12A1" maxLength={24} onChange={e => { setKlass(e.target.value.replace(/\s+/g, "")); setCopied(false); }} /></label>
          <label>Phần cần làm<select value={stage} onChange={e => { setStage(e.target.value as Stage); setCopied(false); }}>{STAGES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        </div>
        {link ? <div className={styles.share}>
          <button type="button" className={styles.qr} onClick={() => big.current?.showModal()} aria-label="Phóng to mã QR"><QrCode text={link} /></button>
          <div>
            <button type="button" className={styles.main} onClick={async () => { try { await navigator.clipboard.writeText(link); setCopied(true); } catch { setCopied(false); } }}>{copied ? "Đã sao chép" : "Sao chép link"}</button>
            <button type="button" className={styles.ghost} onClick={() => big.current?.showModal()}>Phóng to mã QR</button>
          </div>
          <textarea className={styles.link} readOnly rows={3} aria-label="Link gửi lớp" value={link} onFocus={e => e.currentTarget.select()} />
        </div> : <p className={styles.waiting}>Nhập tên lớp để có link và mã QR.</p>}
        <details className={styles.ownBox} open={wrongSheet || undefined}>
          <summary>{id ? "Đã gắn Google Sheet" : "Nhận bài vào Google Sheet"}</summary>
          <label>Đường dẫn nhận bài<input value={sheetText} placeholder="https://script.google.com/macros/s/…/exec" aria-invalid={wrongSheet} onChange={e => { setSheet(e.target.value); setCopied(false); const next = deploymentId(e.target.value); if (next || !e.target.value.trim()) setIdentity({ deployment: next ?? "" }); }} /></label>
          {wrongSheet && <p className={styles.alert} role="alert">Đường dẫn cần bắt đầu bằng https://script.google.com/macros/s/ và kết thúc bằng /exec.</p>}
          <p className={styles.small}><Link className={styles.inline} href="/giao-vien/nhan-bai">Cách tạo đường dẫn này, làm một lần khoảng 5 phút</Link></p>
        </details>
        <p className={styles.small}>{id ? "Học sinh bấm Nộp là bài vào thẳng bảng tính của thầy cô." : "Chưa gắn Google Sheet thì học sinh gửi lại mã kết quả qua Zalo, thầy cô dán vào bảng tổng hợp."}</p>
      </form>
    </div>
    <dialog ref={big} className={styles.poster} aria-label="Mã QR để chiếu cho lớp" onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <p>Lớp {klass}. Bài {number}, phần {stageName.toLowerCase()}</p>
      {link && <QrCode text={link} />}
      <button type="button" className={styles.main} onClick={() => big.current?.close()}>Đóng</button>
    </dialog>
  </div>;
}
