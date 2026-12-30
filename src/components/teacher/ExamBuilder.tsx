"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Rich } from "@/components/lesson/Rich";
import { LESSONS } from "@/data/lessons/all";
import { buildMatrix, cell, EXAM_KINDS, EXAM_LEVELS, EXAM_PRESETS, stock, swapQuestion, type Counts, type ExamKind, type Points } from "@/lib/lesson/exam-draft";
import { ownQuestionBank } from "@/lib/lesson/own-bank";
import { LESSON_CODES } from "@/lib/lesson/types";
import { assembleMatrixExam, matrixAssessmentSummary, type UnifiedQuestion } from "@/lib/unified-question-bank";
import { createWordDownload, startWordDownload } from "@/lib/word-download";
import shared from "./teacher.module.css";
import styles from "./exam.module.css";

const vi = (n: number) => n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
const PART: Record<ExamKind, string> = { choice: "Trắc nghiệm nhiều phương án", true_false: "Đúng sai", numeric: "Trả lời ngắn" };
/** Mẫu ở phụ lục Công văn 7991: biết, hiểu, vận dụng. */
const GUIDE = { Biết: 40, Hiểu: 30, "Vận dụng": 30 } as const;
type Paper = "de" | "dapan" | "dacta";
const bank = ownQuestionBank(), have = stock(bank);

export function ExamBuilder() {
  const [preset, setPreset] = useState(EXAM_PRESETS[0].id), [counts, setCounts] = useState<Counts>(EXAM_PRESETS[0].counts), [points, setPoints] = useState<Points>(EXAM_PRESETS[0].points);
  const [title, setTitle] = useState(EXAM_PRESETS[0].title), [minutes, setMinutes] = useState(EXAM_PRESETS[0].minutes), [versions, setVersions] = useState(1);
  const [exam, setExam] = useState<UnifiedQuestion[] | null>(null), [seed, setSeed] = useState(1), [answers, setAnswers] = useState(false), [notice, setNotice] = useState(""), [busy, setBusy] = useState<Paper | null>(null);
  const paper = useRef<HTMLElement>(null), jump = useRef(false);
  const matrix = useMemo(() => buildMatrix(title, minutes, counts, points), [title, minutes, counts, points]);
  const total = matrix.rows.reduce((n, r) => n + r.count, 0), sum = matrix.rows.reduce((n, r) => n + r.count * r.points, 0);
  const levels = total ? matrixAssessmentSummary(matrix).levelPercent : null;

  useEffect(() => { if (exam && jump.current) { jump.current = false; paper.current?.scrollIntoView({ block: "start", behavior: "smooth" }); } }, [exam]);
  const use = (id: string) => { const next = EXAM_PRESETS.find(p => p.id === id)!; setPreset(id); setCounts(next.counts); setPoints(next.points); setTitle(next.title); setMinutes(next.minutes); setExam(null); setNotice(""); };
  const set = (id: string, text: string) => { const value = Math.min(have[id] ?? 0, Math.max(0, Math.floor(Number(text) || 0))); setCounts(c => ({ ...c, [id]: value })); setExam(null); setNotice(""); };
  const pick = () => {
    try { jump.current = !exam; setExam(assembleMatrixExam(bank, matrix, `lan-${seed}`)); setSeed(seed + 1); setNotice(""); }
    catch (reason) { setNotice(reason instanceof Error ? reason.message : "Chưa chọn được câu."); }
  };
  const swap = (index: number) => { const next = exam && swapQuestion(bank, exam, index); if (next) { setExam(next); setNotice(""); } };
  async function download(kind: Paper) {
    if (!exam) return;
    setBusy(kind); setNotice("");
    try {
      const { matrixSpecificationDocx, reorderExam, unifiedExamDocx } = await import("@/lib/exam-word");
      const blob = kind === "dacta" ? await matrixSpecificationDocx(matrix, exam) : await unifiedExamDocx(matrix, Array.from({ length: versions }, (_, i) => reorderExam(exam, i)), new Map(), kind === "dapan");
      startWordDownload(await createWordDownload(blob, { de: "De-kiem-tra.docx", dapan: "Dap-an-va-huong-dan-cham.docx", dacta: "Ma-tran-va-ban-dac-ta.docx" }[kind]));
      setNotice("Đã tạo tệp Word. Xem trong mục Tải xuống của máy.");
    } catch (reason) { setNotice(reason instanceof Error ? reason.message : "Chưa tạo được tệp Word."); }
    finally { setBusy(null); }
  }

  return <div className={styles.exam}>
    <div>
      <h2 className={styles.head}>1. Chọn cỡ đề</h2>
      <div className={styles.presets} role="group" aria-label="Cỡ đề">{EXAM_PRESETS.map(p => <button key={p.id} type="button" aria-pressed={preset === p.id} onClick={() => use(p.id)}><b>{p.name}</b><span>{p.about}</span></button>)}</div>

      <h2 className={styles.head}>2. Sửa số câu nếu cần</h2>
      <p className={shared.note}>Mỗi ô là số câu lấy ra, số nhỏ bên dưới là số câu đang có trong ngân hàng.<span className={styles.swipe}> Vuốt ngang bảng để thấy phần Đúng sai và Trả lời ngắn.</span></p>
      <div className={styles.wrap}><table className={styles.matrix}>
        <thead>
          <tr><th rowSpan={2} scope="col">Bài</th>{EXAM_KINDS.map(k => <th key={k.id} colSpan={3} scope="colgroup" data-kind={k.id}>{k.name}</th>)}<th rowSpan={2} scope="col">Điểm</th></tr>
          <tr>{EXAM_KINDS.flatMap(k => EXAM_LEVELS.map(level => <th key={k.id + level} scope="col" data-kind={k.id}>{level}</th>))}</tr>
        </thead>
        <tbody>{LESSON_CODES.map(code => <tr key={code}>
          <th scope="row"><b>Bài {code.slice(1)}</b><span>{LESSONS[code].title}</span></th>
          {EXAM_KINDS.flatMap(k => EXAM_LEVELS.map(level => { const id = cell(code, k.id, level), max = have[id] ?? 0; return <td key={id} data-kind={k.id}>{max
            ? <label data-on={(counts[id] ?? 0) > 0}><input inputMode="numeric" value={counts[id] || ""} placeholder="0" aria-label={`Số câu ${k.name.toLowerCase()} mức ${level.toLowerCase()}, bài ${code.slice(1)}, ngân hàng có ${max} câu`} onChange={event => set(id, event.target.value)} onFocus={event => event.target.select()} /><small>/{max}</small></label>
            : <span aria-label="Ngân hàng chưa có câu">–</span>}</td>; }))}
          <td><b>{vi(matrix.rows.filter(r => r.topic === code).reduce((n, r) => n + r.count * r.points, 0))}</b></td>
        </tr>)}</tbody>
        <tfoot><tr><th scope="row">Điểm mỗi câu</th>{EXAM_KINDS.map(k => <td key={k.id} colSpan={3} data-kind={k.id}><select aria-label={`Điểm mỗi câu ${k.name.toLowerCase()}`} value={points[k.id]} onChange={event => { setPoints(p => ({ ...p, [k.id]: Number(event.target.value) })); setExam(null); }}>{[.25, .5, 1, 2].map(n => <option key={n} value={n}>{vi(n)} điểm</option>)}</select></td>)}<td><b>{vi(sum)}</b></td></tr></tfoot>
      </table></div>

      {exam && <section ref={paper} className={styles.paper} aria-labelledby="xemde">
        <div className={styles.paperHead}><h2 id="xemde" className={styles.head}>3. Đọc lại đề</h2><button type="button" className={shared.ghost} aria-pressed={answers} onClick={() => setAnswers(!answers)}>{answers ? "Ẩn đáp án" : "Hiện đáp án"}</button></div>
        {EXAM_KINDS.filter(k => exam.some(q => q.kind === k.id)).map((k, part) => <div key={k.id}>
          <h3>Phần {["I", "II", "III"][part]}. {PART[k.id]}</h3>
          <ol>{exam.map((q, index) => q.kind !== k.id ? null : <li key={q.id}>
            <div className={styles.meta}><b>Câu {index + 1}</b><span>Bài {q.topic.slice(1)}, {q.level.toLowerCase()}, {vi(q.points)} điểm</span>
              <button type="button" disabled={!swapQuestion(bank, exam, index)} onClick={() => swap(index)}>Đổi câu khác</button></div>
            <p className={styles.prompt}><Rich text={q.prompt} /></p>
            {q.options && <ul className={styles.options}>{q.options.map((option, i) => <li key={option} data-right={answers && i === q.answer}><b>{"ABCD"[i]}.</b> <Rich text={option} /></li>)}</ul>}
            {q.statements && <ul className={styles.statements}>{q.statements.map((s, i) => <li key={s.text}><b>{"abcd"[i]})</b> <Rich text={s.text} />{answers && <em>{s.answer ? "Đúng" : "Sai"}</em>}</li>)}</ul>}
            {answers && <p className={styles.key}>{q.answerText && <b>Đáp số: <Rich text={q.answerText} />. </b>}<Rich text={q.explanation ?? ""} /></p>}
          </li>)}</ol>
        </div>)}
      </section>}
    </div>

    <aside className={styles.side} aria-label="Tóm tắt đề">
      <dl className={styles.figures}><div><dt>câu</dt><dd>{total}</dd></div><div><dt>điểm</dt><dd>{vi(sum)}</dd></div><div><dt>phút</dt><dd>{minutes}</dd></div></dl>
      {total > 0 && Math.abs(sum - 10) > 1e-9 && <p className={shared.alert}>Tổng đang là {vi(sum)} điểm, chưa phải 10.</p>}
      {levels && <ul className={styles.levels}>{EXAM_LEVELS.map(level => <li key={level}><span>{level}</span><i><b style={{ width: `${levels[level] ?? 0}%` }} /><u style={{ left: `${GUIDE[level]}%` }} /></i><em>{vi(levels[level] ?? 0)}%</em></li>)}</ul>}
      <p className={shared.small}>Vạch đứng là tỉ lệ 40, 30, 30 của mẫu ở Công văn 7991, chỉ để tham khảo.</p>
      <div className={shared.form}>
        <label>Tên đề<input value={title} maxLength={120} onChange={event => setTitle(event.target.value)} /></label>
        <div className={shared.pair}><label>Thời gian (phút)<input type="number" min={5} max={180} value={minutes} onChange={event => setMinutes(Math.min(180, Math.max(5, Number(event.target.value) || 5)))} /></label>
          <label>Số mã đề<select value={versions} onChange={event => setVersions(Number(event.target.value))}>{[1, 2, 3, 4].map(n => <option key={n}>{n}</option>)}</select></label></div>
      </div>
      <button type="button" className={exam ? shared.ghost : shared.main} disabled={!total} onClick={pick}>{exam ? "Chọn bộ câu khác" : "Chọn câu"}</button>
      {exam && <div className={styles.downloads}>
        <button type="button" className={shared.main} disabled={!!busy} onClick={() => download("de")}>{busy === "de" ? "Đang tạo…" : "Tải đề (Word)"}</button>
        <button type="button" className={shared.ghost} disabled={!!busy} onClick={() => download("dapan")}>{busy === "dapan" ? "Đang tạo…" : "Tải đáp án"}</button>
        <button type="button" className={shared.ghost} disabled={!!busy} onClick={() => download("dacta")}>{busy === "dacta" ? "Đang tạo…" : "Tải ma trận, bản đặc tả"}</button>
      </div>}
      <p className={shared.small} role="status">{notice || (exam ? "Đọc lại từng câu trước khi in. Muốn sửa chữ thì sửa trong tệp Word." : "Câu do nhóm đề tài tự soạn, có đáp án và lời giải.")}</p>
    </aside>
  </div>;
}
