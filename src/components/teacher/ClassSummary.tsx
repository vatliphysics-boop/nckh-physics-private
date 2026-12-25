"use client";

import { NUDGES } from "@/data/lessons/nudges";
import { useMemo, useState } from "react";
import { LESSONS, LESSON_LIST } from "@/data/lessons/all";
import { decodeSubmissions, latestSubmissions, spssCsv, summarize, type Submission } from "@/lib/lesson/submission";
import { SAMPLE_CLASS, SAMPLE_SIZE, sampleClass } from "@/lib/lesson/sample-class";
import { STAGES, type LessonCode, type Stage } from "@/lib/lesson/types";
import { Art } from "@/components/lesson/Art";
import styles from "./teacher.module.css";

const percent = (part: number, whole: number) => (whole ? Math.round(part / whole * 100) : 0);

export function ClassSummary() {
  const [text, setText] = useState("");
  const [all, setAll] = useState<Submission[]>([]);
  const [damaged, setDamaged] = useState(0);
  const [read, setRead] = useState(false);
  const [lesson, setLesson] = useState<LessonCode>("B23");
  const [stage, setStage] = useState<Stage>("truoc");
  const [klass, setKlass] = useState("");
  const [size, setSize] = useState("");
  const [sample, setSample] = useState(false);

  async function analyse(input: string) {
    const result = await decodeSubmissions(input);
    if (sample) setSize("");
    setSample(false); setAll(result.submissions); setDamaged(result.damaged); setRead(true);
    const newest = [...result.submissions].sort((a, b) => b.at.localeCompare(a.at))[0];
    if (newest) { setLesson(newest.lesson); setStage(newest.stage); setKlass(new Set(result.submissions.map(s => s.klass)).size === 1 ? newest.klass : ""); }
  }
  function trySample() { setAll(sampleClass()); setDamaged(0); setRead(true); setSample(true); setLesson("B23"); setStage("truoc"); setKlass(SAMPLE_CLASS); setSize(String(SAMPLE_SIZE)); }
  function clearSample() { setAll([]); setRead(false); setSample(false); setKlass(""); setSize(""); }
  const latest = useMemo(() => latestSubmissions(all), [all]);
  const classes = [...new Set(all.map(s => s.klass))].sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
  const chosen = useMemo(() => latest.filter(s => !klass || s.klass === klass), [latest, klass]);
  const { stats, students } = useMemo(() => summarize(LESSONS[lesson], stage, chosen), [lesson, stage, chosen]);
  const ranked = stats.filter(s => s.answered > 0 && s.wrongFirst > 0).sort((a, b) => b.wrongFirst / b.answered - a.wrongFirst / a.answered).slice(0, 8);
  /** Gom các câu viết giống nhau của cả lớp, câu nhiều em viết nhất đứng đầu. */
  const gather = (id: string) => [...chosen.filter(s => s.lesson === lesson && s.stage === stage && s.last[id]?.trim()).reduce((map, s) => map.set(s.last[id].trim(), [...(map.get(s.last[id].trim()) ?? []), s.student]), new Map<string, string[]>())].sort((a, b) => b[1].length - a[1].length);
  const asked = gather("hoi.cauhoi"), proposed = gather("hoi.dexuat");
  const total = Number(size), missing = Number.isInteger(total) && total > 0 && total <= 200 && klass
    ? Array.from({ length: total }, (_, i) => i + 1).filter(n => !students.some(s => Number(s.student) === n)) : null;
  const graded = students.reduce((n, s) => n + s.graded, 0), rightFirst = students.reduce((n, s) => n + s.rightFirst, 0), rightLast = students.reduce((n, s) => n + s.rightLast, 0);
  const complete = students.filter(s => s.done === s.total).length;

  function save() {
    const url = URL.createObjectURL(new Blob([spssCsv(LESSONS[lesson], stage, chosen)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url; link.download = `${lesson}-${stage}${klass ? `-${klass}` : ""}.csv`; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <div>
    <section className={`${styles.section} ${styles.intake}`}>
      <div>
      <label htmlFor="ma" className={styles.big}>Dán mã kết quả của cả lớp</label>
      <p className={styles.note}>Chép cả cột “Mã kết quả” trong Google Sheet, hoặc dán các tin nhắn Zalo. Lẫn chữ khác cũng không sao. Mọi thứ xử lí ngay trên máy của thầy cô, không gửi đi đâu.</p>
      <textarea id="ma" className={styles.paste} value={text} onChange={e => setText(e.target.value)} spellCheck={false} />
      <div className={styles.actions} style={{ marginTop: 10 }}>
        <button type="button" className={styles.main} disabled={!text.trim()} onClick={() => analyse(text)}>Xem kết quả lớp</button>
        <label className={styles.ghost} style={{ cursor: "pointer" }}>Mở tệp CSV<input type="file" accept=".csv,.txt" className="sr-only" onChange={async e => { const file = e.target.files?.[0]; if (file && file.size < 5_000_000) { const content = await file.text(); setText(content); await analyse(content); } }} /></label>
        {!sample && <button type="button" className={styles.ghost} onClick={trySample}>Xem thử với lớp mẫu</button>}
      </div>
      <div role="status">
        {read && all.length === 0 && <p className={styles.alert}>Chưa tìm thấy mã nào đọc được. Mã bắt đầu bằng VLHN1 và phải chép đủ cả đoạn.</p>}
        {damaged > 0 && <p className={styles.alert}>Có {damaged} mã bị cắt mất một phần. Nhờ học sinh bấm “Sao chép mã” rồi gửi lại.</p>}
      </div>
      </div>
      {all.length === 0 && <Art name="tong-hop-lop" plain eager />}
    </section>
    {sample && <p className={styles.sample} role="status"><b>Đang xem lớp mẫu.</b> Số do máy tạo để thầy cô làm quen với bảng, không phải kết quả của học sinh thật. <button type="button" onClick={clearSample}>Bỏ lớp mẫu</button></p>}

    {all.length > 0 && <>
      <section className={styles.section} aria-labelledby="kq">
        <h2 id="kq">Lớp đang ở đâu</h2>
        <div className={styles.filters}>
          <label>Lớp<select value={klass} onChange={e => setKlass(e.target.value)}><option value="">Tất cả</option>{classes.map(c => <option key={c}>{c}</option>)}</select></label>
          <label>Bài<select value={lesson} onChange={e => setLesson(e.target.value as LessonCode)}>{LESSON_LIST.map(l => <option key={l.code} value={l.code}>{l.code.slice(1)}. {l.title}</option>)}</select></label>
          <label>Phần<select value={stage} onChange={e => setStage(e.target.value as Stage)}>{STAGES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <label>Sĩ số<input inputMode="numeric" value={size} placeholder="45" onChange={e => setSize(e.target.value)} /></label>
        </div>
        <dl className={styles.figures}>
          <div><dt>học sinh đã nộp</dt><dd>{students.length}</dd></div>
          <div><dt>làm đủ mọi hoạt động</dt><dd>{complete}</dd></div>
          <div><dt>đúng ngay lần đầu</dt><dd>{percent(rightFirst, graded)}%</dd></div>
          <div><dt>đúng sau khi sửa</dt><dd>{percent(rightLast, graded)}%</dd></div>
        </dl>
        {missing && <p className={styles.alert}>{missing.length === 0 ? "Cả lớp đã nộp." : `Chưa thấy bài của mã số: ${missing.join(", ")}. Hỏi xem các em vướng máy, vướng mạng hay chưa làm.`}</p>}
        {size && !klass && <p className={styles.small}>Chọn một lớp để tìm mã số chưa nộp.</p>}
      </section>

      <section className={styles.section} aria-labelledby="loi">
        <h2 id="loi">Nên giảng lại chỗ nào</h2>
        {ranked.length === 0 ? <p className={styles.note}>Phần này chưa có câu nào bị sai.</p> : <>
          <p className={styles.note}>Xếp theo tỉ lệ sai ở lần đầu. Vạch đậm dài nghĩa là sửa rồi vẫn sai, cần thầy cô giảng lại.</p>
          <p className={styles.legend}><span><i style={{ background: "#a7b4d3" }} />Sai ở lần đầu</span><span><i style={{ background: "var(--text-primary)" }} />Vẫn sai khi nộp</span></p>
          <ol className={styles.bars}>{ranked.map(item => <li key={item.id} title={`${item.wrongFirst}/${item.answered} sai lần đầu, ${item.wrongLast}/${item.answered} vẫn sai khi nộp`}>
            <h3>{item.slip}</h3>
            <p>{item.blockTitle}: {item.prompt}</p>
            <div className={styles.track} aria-hidden="true"><span className={styles.first} style={{ width: `${percent(item.wrongFirst, item.answered)}%` }} /><span className={styles.last} style={{ width: `${percent(item.wrongLast, item.answered)}%` }} /></div>
            <p>{item.wrongFirst}/{item.answered} em sai lần đầu, {item.wrongLast} em vẫn sai khi nộp.{item.topWrong[0] && ` Hay chọn nhầm: “${item.topWrong[0].text}” (${item.topWrong[0].count} em).`}</p>
            {NUDGES[item.slip] && <p className={styles.nudge}><b>Gợi hỏi lớp:</b> {NUDGES[item.slip]}</p>}
          </li>)}</ol>
        </>}
      </section>

      {asked.length > 0 && <section className={styles.section} aria-labelledby="hoi">
        <h2 id="hoi">Học sinh hỏi gì</h2>
        <p className={styles.note}>Chọn hai, ba câu lặp lại nhiều nhất để mở đầu tiết học.</p>
        <ul className={styles.asks}>{asked.map(([text, who]) => <li key={text}>{text}<small>{who.length > 1 ? `${who.length} em hỏi, ` : ""}mã số {who.join(", ")}</small></li>)}</ul>
      </section>}

      {proposed.length > 0 && <section className={styles.section} aria-labelledby="dexuat">
        <h2 id="dexuat">Học sinh đề xuất cách giải quyết</h2>
        <p className={styles.note}>Dùng để chốt phương án ở hoạt động 2.1. Chấm theo dòng T3 trong Rubric 1 của giáo án.</p>
        <ul className={styles.asks}>{proposed.map(([text, who]) => <li key={text}>{text}<small>{who.length > 1 ? `${who.length} em viết, ` : ""}mã số {who.join(", ")}</small></li>)}</ul>
      </section>}

      <section className={styles.section} aria-labelledby="ds">
        <h2 id="ds">Từng học sinh</h2>
        <p className={styles.note}>Dòng tô vàng là em làm chưa tới một nửa số hoạt động.</p>
        <div className={styles.scroll}><table className={styles.table}>
          <thead><tr><th scope="col">Lớp</th><th scope="col">Mã số</th><th scope="col">Hoạt động xong</th><th scope="col">Đúng lần đầu</th><th scope="col">Đúng khi nộp</th><th scope="col">Số lần nộp</th></tr></thead>
          <tbody>{students.map(s => <tr key={`${s.klass}-${s.student}`} data-low={s.done * 2 < s.total}><td>{s.klass}</td><td>{s.student}</td><td>{s.done}/{s.total}</td><td>{s.rightFirst}/{s.graded}</td><td>{s.rightLast}/{s.graded}</td><td>{s.attempts}</td></tr>)}</tbody>
        </table></div>
        {!sample && <div className={styles.actions} style={{ marginTop: 14 }}><button type="button" className={styles.main} onClick={save}>Tải bảng cho SPSS (CSV)</button></div>}
        <p className={styles.small}>Mỗi câu có hai cột: l1 là lần trả lời đầu, l2 là khi nộp; 1 đúng, 0 sai, để trống là chưa làm. Đây là dữ liệu quá trình học, không thay cho bài kiểm tra trước và sau thực nghiệm.</p>
      </section>
    </>}
  </div>;
}
