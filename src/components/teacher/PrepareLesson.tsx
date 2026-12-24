"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { LESSON_LIST, LESSONS } from "@/data/lessons/all";
import { CLASS_PATTERN, classLink, deploymentId } from "@/lib/lesson/submission";
import { STAGES, type LessonCode, type Stage } from "@/lib/lesson/types";
import { setIdentity, useIdentity } from "@/components/lesson/work";
import { LESSON_PLANS } from "./plans";
import styles from "./teacher.module.css";

const noop = () => () => {};
export function PrepareLesson() {
  const [code, setCode] = useState<LessonCode>("B23");
  const [stage, setStage] = useState<Stage>("truoc");
  const [klass, setKlass] = useState("");
  const [sheet, setSheet] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [identity] = useIdentity();
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => "");
  const lesson = LESSONS[code], plan = LESSON_PLANS.find(p => p.lesson === code);
  const sheetText = sheet ?? identity.deployment, id = sheetText.trim() ? deploymentId(sheetText) : null;
  const klassOk = CLASS_PATTERN.test(klass);
  const link = origin && klassOk ? classLink(origin, code, stage, klass, id ?? undefined) : "";
  const wrongSheet = sheetText.trim() !== "" && !id;

  return <div>
    <div className={styles.pick} role="group" aria-label="Chọn bài">
      {LESSON_LIST.map(l => <button key={l.code} type="button" aria-pressed={l.code === code} onClick={() => { setCode(l.code); setCopied(false); }}><b>{l.code.slice(1)}</b>{l.title}</button>)}
    </div>
    <div className={styles.prep}>
      <div className={styles.panel}>
        <h3>Bài {code.slice(1)}. {lesson.title}</h3>
        {STAGES.map(s => <div key={s.id} className={styles.stage}>
          <b>{s.name}<small>{lesson.minutes[s.id]}</small></b>
          <span>{lesson.blocks.filter(b => b.stage === s.id && !b.extra).map(b => b.title).join("; ").replace(/([^?])$/, "$1.")} <Link href={`/bai-hoc/${code}?giai-doan=${s.id}&gv=1`}>Mở kèm gợi ý giáo viên</Link></span>
        </div>)}
        <div className={styles.actions} style={{ marginTop: 14 }}>
          {plan && <><a className={styles.main} href={plan.file} download>Tải giáo án</a><a className={styles.ghost} href={plan.appendix} download>Phụ lục, đáp án</a></>}
          {lesson.worksheet && <a className={styles.ghost} href={lesson.worksheet} target="_blank" rel="noreferrer">Phiếu giấy (PDF)</a>}
        </div>
        {plan && <p className={styles.small}>Giáo án {plan.periods} tiết, có phiếu học tập và rubric. Số hoạt động trong giáo án trùng với số ghi trên web.</p>}
      </div>
      <form className={`${styles.panel} ${styles.form}`} onSubmit={e => e.preventDefault()}>
        <h3>Tạo link gửi lớp</h3>
        <label>Tên lớp<input value={klass} placeholder="12A1" maxLength={24} onChange={e => { setKlass(e.target.value.replace(/\s+/g, "")); setCopied(false); }} /></label>
        <label>Phần cần làm<select value={stage} onChange={e => { setStage(e.target.value as Stage); setCopied(false); }}>{STAGES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        <label>Đường dẫn nhận bài của Google Sheet (nếu có)<input value={sheetText} placeholder="https://script.google.com/macros/s/…/exec" aria-invalid={wrongSheet} onChange={e => { setSheet(e.target.value); setCopied(false); const next = deploymentId(e.target.value); if (next || !e.target.value.trim()) setIdentity({ deployment: next ?? "" }); }} /></label>
        {wrongSheet && <p className={styles.alert} role="alert">Đường dẫn chưa đúng. Đường dẫn cần bắt đầu bằng https://script.google.com/macros/s/ và kết thúc bằng /exec.</p>}
        <textarea className={styles.link} readOnly rows={3} aria-label="Link gửi lớp" value={link || "Nhập tên lớp để có link."} onFocus={e => e.currentTarget.select()} />
        <button type="button" className={styles.main} disabled={!link || wrongSheet} onClick={async () => { try { await navigator.clipboard.writeText(link); setCopied(true); } catch { setCopied(false); } }}>{copied ? "Đã sao chép, dán vào nhóm lớp" : "Sao chép link"}</button>
        <p className={styles.small}>{id ? "Học sinh bấm Nộp là bài vào thẳng bảng tính của thầy cô." : <>Chưa gắn Google Sheet thì học sinh gửi lại mã kết quả qua Zalo. <Link href="/giao-vien/nhan-bai" style={{ textDecoration: "underline" }}>Gắn Google Sheet trong 5 phút</Link></>}</p>
      </form>
    </div>
  </div>;
}
