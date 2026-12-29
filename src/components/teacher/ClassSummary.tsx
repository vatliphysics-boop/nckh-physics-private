"use client";

import { NUDGES } from "@/data/lessons/nudges";
import { useMemo, useRef, useState } from "react";
import { LESSONS, LESSON_LIST } from "@/data/lessons/all";
import { decodeSubmissions, latestSubmissions, spssCsv, summarize, type Submission } from "@/lib/lesson/submission";
import { predictions, tidyClass, writings } from "@/lib/lesson/class-view";
import { digest } from "@/lib/lesson/digest";
import { traceOf } from "@/lib/lesson/journal";
import { markKey, marksCsv } from "@/lib/lesson/marks";
import { SAMPLE_CLASS, SAMPLE_SIZE, sampleClass } from "@/lib/lesson/sample-class";
import { STAGES, type LessonCode, type Stage } from "@/lib/lesson/types";
import { Art } from "@/components/lesson/Art";
import { JournalView } from "@/components/lesson/JournalView";
import { Rich } from "@/components/lesson/Rich";
import { setMark, useMarks } from "./marks";
import { useAccess } from "./sheet-access";
import { SheetReader } from "./SheetReader";
import styles from "./teacher.module.css";

/** Bỏ dấu ghi chỉ số, vì trong ô chọn của trình duyệt chỉ có chữ thường. */
const plain = (text: string) => text.replace(/\^\(([^)]*)\)|_\(([^)]*)\)/g, "$1$2");
const percent = (part: number, whole: number) => (whole ? Math.round(part / whole * 100) : 0);

/** Em xem hết phim thật, hay đọc bản chữ vì mạng yếu. */
const FILM: Record<string, string> = { xem: "Xem hết", chu: "Đọc bản chữ" };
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
  const [asking, setAsking] = useState("");
  const access = useAccess(), linked = !!(access.deployment && access.key);
  /** Em đang được đọc nhật kí. */
  const [reader, setReader] = useState<{ klass: string; student: string } | null>(null), book = useRef<HTMLDialogElement>(null);

  const decode = async (input: string) => { const decoded = await decodeSubmissions(input); return { ...decoded, submissions: decoded.submissions.map(s => ({ ...s, klass: tidyClass(s.klass) || s.klass })) }; };
  /** Bài lấy tự động từ bảng tính: lần đầu như dán tay, các lần sau chỉ thêm vào, không đổi lớp hay bài đang xem. */
  async function fromSheet(codes: string[], first: boolean) {
    if (first || sample) return analyse(codes.join("\n"));
    const { submissions } = await decode(codes.join("\n"));
    setAll(old => { const known = new Set(old.map(s => s.id)); return [...old, ...submissions.filter(s => !known.has(s.id))]; });
    return submissions.length;
  }
  async function analyse(input: string) {
    const result = await decode(input);
    if (sample) setSize("");
    setSample(false); setAll(result.submissions); setDamaged(result.damaged); setRead(true);
    const newest = [...result.submissions].sort((a, b) => b.at.localeCompare(a.at))[0];
    if (newest) { setLesson(newest.lesson); setStage(newest.stage); setKlass(new Set(result.submissions.map(s => s.klass)).size === 1 ? newest.klass : ""); }
    return result.submissions.length;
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
  const polls = useMemo(() => predictions(LESSONS[lesson], stage, chosen), [lesson, stage, chosen]);
  /* Câu hỏi và đề xuất trước giờ học đã có mục riêng ở trên. */
  const written = useMemo(() => writings(LESSONS[lesson], stage, chosen).filter(w => !w.id.startsWith("hoi.")), [lesson, stage, chosen]);
  const reading = written.find(w => w.id === asking) ?? written[0];
  const total = Number(size), missing = Number.isInteger(total) && total > 0 && total <= 200 && klass
    ? Array.from({ length: total }, (_, i) => i + 1).filter(n => !students.some(s => Number(s.student) === n)) : null;
  const graded = students.reduce((n, s) => n + s.graded, 0), rightFirst = students.reduce((n, s) => n + s.rightFirst, 0), rightLast = students.reduce((n, s) => n + s.rightLast, 0);
  const openBook = (klass: string, student: string) => { setReader({ klass, student }); book.current?.showModal(); book.current?.scrollTo(0, 0); };
  const pages = reader ? latest.filter(s => s.lesson === lesson && s.klass === reader.klass && s.student === reader.student) : [];
  const place = reader ? students.findIndex(s => s.klass === reader.klass && s.student === reader.student) : -1;
  const complete = students.filter(s => s.done === s.total).length, brief = digest({ students, missing, polls, stats, asked });

  function download(name: string, content: string) {
    const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url; link.download = name; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const save = () => download(`${lesson}-${stage}${klass ? `-${klass}` : ""}.csv`, spssCsv(LESSONS[lesson], stage, chosen));
  /* Điểm chấm thử trên lớp mẫu không lẫn vào bảng điểm thật. */
  const marks = useMarks(), [rater, setRater] = useState("");
  const real = Object.fromEntries(Object.entries(marks).filter(([key]) => !key.startsWith(`${SAMPLE_CLASS}|`)));

  return <div className={styles.report}>
    <section className={`${styles.section} ${styles.intake}`}>
      <div>
      <SheetReader onCodes={fromSheet} />
      <details className={styles.manual} open={!linked || undefined} key={linked ? "gap" : "mo"}><summary>{linked ? "Hoặc dán mã bằng tay" : "Dán mã kết quả của cả lớp"}</summary>
      <p className={styles.note}>Chép cả cột “Mã kết quả” trong Google Sheet, hoặc dán các tin nhắn Zalo. Lẫn chữ khác cũng không sao. Mọi thứ xử lí ngay trên máy của thầy cô, không gửi đi đâu.</p>
      <textarea id="ma" aria-label="Mã kết quả của cả lớp" className={styles.paste} value={text} onChange={e => setText(e.target.value)} spellCheck={false} />
      <div className={styles.actions} style={{ marginTop: 10 }}>
        <button type="button" className={styles.main} disabled={!text.trim()} onClick={() => analyse(text)}>Xem kết quả lớp</button>
        <label className={styles.ghost} style={{ cursor: "pointer" }}>Mở tệp CSV<input type="file" accept=".csv,.txt" className="sr-only" onChange={async e => { const file = e.target.files?.[0]; if (file && file.size < 5_000_000) { const content = await file.text(); setText(content); await analyse(content); } }} /></label>
      </div>
      <details className={styles.reasons}><summary>Chép mã từ Zalo sao cho nhanh?</summary>
        <p className={styles.note}>Mở Zalo trên máy tính. Bấm chuột phải vào một tin có mã, chọn “Chọn nhiều tin nhắn”, đánh dấu các tin còn lại rồi sao chép. Dán một lần vào ô trên, không cần xoá tên hay lời chào.</p>
      </details>
      </details>
      {!sample && <button type="button" className={styles.ghost} onClick={trySample}>Xem thử với lớp mẫu</button>}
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
          <button type="button" className={styles.ghost} onClick={() => window.print()}>In ra giấy</button>
        </div>
        <p className={styles.printed}>{sample ? "Lớp mẫu, số do máy tạo." : klass ? `Lớp ${klass}.` : "Tất cả các lớp."} Bài {lesson.slice(1)}, {LESSONS[lesson].title}. Phần {STAGES.find(s => s.id === stage)!.name.toLowerCase()}.</p>
        <dl className={styles.figures}>
          <div><dt>học sinh đã nộp</dt><dd>{students.length}</dd></div>
          <div><dt>làm đủ mọi hoạt động</dt><dd>{complete}</dd></div>
          <div><dt>đúng ngay lần đầu</dt><dd>{percent(rightFirst, graded)}%</dd></div>
          <div><dt>đúng sau khi sửa</dt><dd>{percent(rightLast, graded)}%</dd></div>
        </dl>
        {missing?.length === 0 && <p className={styles.alert}>Cả lớp đã nộp.</p>}
        {size && !klass && <p className={styles.small}>Chọn một lớp để tìm mã số chưa nộp.</p>}
      </section>

      {brief.length > 0 && <section className={styles.section} aria-labelledby="nhanh">
        <h2 id="nhanh">Đọc nhanh trước giờ dạy</h2>
        <ul className={styles.brief}>{brief.map(line => <li key={line.to}><b>{line.label}</b><p><Rich text={line.text} /></p><a href={`#${line.to}`}>Xem kĩ</a></li>)}</ul>
      </section>}

      {polls.length > 0 && <section className={styles.section} aria-labelledby="doan">
        <h2 id="doan">Lớp dự đoán thế nào</h2>
        <p className={styles.note}>Đếm theo lần chốt đầu tiên. Lấy hai ý kiến trái ngược nhiều em chọn nhất để mở đầu tiết học, chưa vội nói ý nào đúng.</p>
        <ol className={styles.polls}>{polls.map(poll => <li key={poll.id}>
          <h3><Rich text={poll.prompt} /></h3>
          <ul>{poll.options.map(option => <li key={option.text}>
            <span className={styles.choice}><Rich text={option.text} /></span>
            <span className={styles.meter} aria-hidden="true"><i style={{ width: `${percent(option.who.length, poll.total)}%` }} /></span>
            <b>{option.who.length} em<small>{percent(option.who.length, poll.total)}%</small></b>
          </li>)}</ul>
          {poll.options.some(option => option.reasons.length > 0) && <details className={styles.reasons}><summary>Đọc lí do các em viết</summary>
            {poll.options.filter(option => option.reasons.length > 0).map(option => <div key={option.text}><h4><Rich text={option.text} /></h4>
              <ul>{[...option.reasons.reduce((map, r) => map.set(r.text, [...(map.get(r.text) ?? []), r.student]), new Map<string, string[]>())].map(([text, who]) => <li key={text}>{text}<small>mã số {who.join(", ")}</small></li>)}</ul></div>)}
          </details>}
        </li>)}</ol>
      </section>}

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

      {reading && <section className={styles.section} aria-labelledby="viet">
        <h2 id="viet">Học sinh viết gì</h2>
        <p className={styles.note}>{stage === "sau" ? "Chọn hai bài có dẫn bằng chứng rõ để đọc ở đầu tiết sau, không nêu mã số. Bài chỉ ghi “em đã hiểu” thì hỏi lại: số liệu nào cho em thấy điều đó?" : "Đọc để biết các em giải thích tới đâu. Mức chấm ghi trong rubric của giáo án."}</p>
        {written.length > 1 && <div className={styles.filters}><label className={styles.long}>Câu hỏi<select value={reading.id} onChange={e => setAsking(e.target.value)}>{written.map(w => <option key={w.id} value={w.id}>{plain(w.label)} ({w.count} em)</option>)}</select></label></div>}
        <h3 className={styles.asking}><Rich text={reading.label} /></h3>
        <ul className={styles.asks}>{reading.answers.map(({ text, who }) => <li key={who[0]}>{text}<small>{who.length > 1 ? `${who.length} em viết giống nhau, ` : ""}mã số {who.join(", ")}</small></li>)}</ul>
      </section>}

      <section className={styles.section} aria-labelledby="ds">
        <h2 id="ds">Từng học sinh</h2>
        <p className={styles.note}>Bấm mã số để đọc nhật kí tự học của em đó: mục tiêu, dự đoán, câu đã sửa, cách nhờ trợ giúp. Dòng tô vàng là em làm chưa tới một nửa số hoạt động.</p>
        <div className={styles.scroll}><table className={styles.table}>
          <thead><tr><th scope="col">Lớp</th><th scope="col">Mã số</th><th scope="col">Hoạt động xong</th>{stage === "truoc" && <th scope="col">Xem phim</th>}<th scope="col">Đúng lần đầu</th><th scope="col">Đúng khi nộp</th><th scope="col">Số lần nộp</th></tr></thead>
          <tbody>{students.map(s => <tr key={`${s.klass}-${s.student}`} data-low={s.done * 2 < s.total}><td>{s.klass}</td><td><button type="button" className={styles.open} aria-label={`Đọc nhật kí của mã số ${s.student}`} onClick={() => openBook(s.klass, s.student)}>{s.student}</button></td><td>{s.done}/{s.total}</td>{stage === "truoc" && <td>{FILM[s.film ?? ""] ?? "Chưa hết"}</td>}<td>{s.rightFirst}/{s.graded}</td><td>{s.rightLast}/{s.graded}</td><td>{s.attempts}</td></tr>)}</tbody>
        </table></div>
        {!sample && <div className={styles.actions} style={{ marginTop: 14 }}><button type="button" className={styles.main} onClick={save}>Tải bảng cho SPSS (CSV)</button></div>}
        {Object.keys(real).length > 0 && <div className={styles.rate}>
          <p><b>Điểm tự học đã chấm: {Object.keys(real).length} tờ nhật kí.</b> Hai người chấm độc lập thì mỗi người chấm trên máy của mình, ghi mã người chấm rồi tải về.</p>
          <label>Người chấm<input value={rater} maxLength={12} placeholder="GV1" onChange={e => setRater(e.target.value.replace(/\s+/g, ""))} /></label>
          <button type="button" className={styles.main} disabled={!rater} onClick={() => download(`diem-tu-hoc-${rater}.csv`, marksCsv(real, rater))}>Tải điểm tự học (CSV)</button>
        </div>}
        <p className={styles.small}>Mỗi câu có hai cột: l1 là lần trả lời đầu, l2 là khi nộp; 1 đúng, 0 sai, để trống là chưa làm. Đây là dữ liệu quá trình học, không thay cho bài kiểm tra trước và sau thực nghiệm.</p>
      </section>
    </>}
    <dialog ref={book} className={styles.reader} aria-label="Nhật kí tự học của học sinh" onClose={() => setReader(null)} onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      {reader && <>
        <div className={styles.readerBar}>
          <button type="button" className={styles.ghost} disabled={place <= 0} onClick={() => openBook(students[place - 1].klass, students[place - 1].student)}>Em trước</button>
          <button type="button" className={styles.ghost} disabled={place < 0 || place >= students.length - 1} onClick={() => openBook(students[place + 1].klass, students[place + 1].student)}>Em tiếp theo</button>
          <button type="button" className={styles.ghost} onClick={() => window.print()}>In nhật kí này</button>
          <button type="button" className={styles.main} onClick={() => book.current?.close()}>Đóng</button>
        </div>
        <JournalView lesson={LESSONS[lesson]} trace={traceOf(pages)} who={`mã số ${reader.student}, lớp ${reader.klass}`} rating={{ marks: marks[markKey(reader.klass, reader.student, lesson)] ?? {}, onMark: (code, level) => setMark(markKey(reader.klass, reader.student, lesson), code, level) }} />
      </>}
    </dialog>
  </div>;
}
