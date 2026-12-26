"use client";

import { COVER } from "@/data/lessons/art";
import { SELF_LEVELS } from "@/data/lessons/shared";
import { TH, type ThCode } from "@/data/lessons/tu-hoc";
import { evidenceOf, helpText, journalOf, type Trace } from "@/lib/lesson/journal";
import type { Level, Marks } from "@/lib/lesson/marks";
import { STAGES, type Lesson } from "@/lib/lesson/types";
import { Art } from "./Art";
import { Rich } from "./Rich";
import styles from "./journal.module.css";

const WEEKDAY = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
/** "2027-03-01" thành "Thứ hai, 1/3". */
export function dayName(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return `${WEEKDAY[new Date(y, m - 1, d).getDay()]}, ${d}/${m}`;
}

/** Nhật kí một bài của một học sinh. Học sinh và thầy cô xem cùng một mẫu; rating bày thêm chỗ đọc minh chứng và chọn mức theo từng chỉ báo. */
export function JournalView({ lesson, trace, who, rating }: { lesson: Lesson; trace: Trace; who?: string; rating?: { marks: Marks; onMark: (code: ThCode, level: Level) => void } }) {
  const j = journalOf(lesson, trace), fixed = j.mistakes.filter(m => m.fixed).length;
  const days = [...new Set(j.done.map(d => d.day).filter(Boolean))].sort(), undated = j.done.filter(d => !d.day);
  const evidence = j.writings.filter(w => /\.(bangchung|gioihan|quandiem)$/.test(w.id)), next = j.writings.filter(w => /\.(tieptheo|kehoach)$/.test(w.id)), notes = j.writings.filter(w => !evidence.includes(w) && !next.includes(w));
  return <article className={styles.book}>
    <div className={styles.top}>
      <Art name={COVER[lesson.code]} plain eager />
      <div><p>Nhật kí tự học{who && `, ${who}`}</p><h2>Bài {lesson.code.slice(1)}. {lesson.title}</h2>
        {days.length > 0 && <p>{days.length === 1 ? dayName(days[0]) : `${dayName(days[0])} đến ${dayName(days[days.length - 1])}`}</p>}</div>
    </div>

    <section className={styles.aim}>
      <h3>Mục tiêu của em</h3>
      {j.goal ? <><p className={styles.big}><Rich text={j.goal.text} /></p>{j.goal.sign && <p><b>Tự biết mình đạt khi:</b> {j.goal.sign}</p>}{j.goal.result && <p className={styles.stamp} data-result={j.goal.result}>{j.goal.result}</p>}</>
        : <p className={styles.none}>Chưa đặt mục tiêu.</p>}
    </section>

    <dl className={styles.figures}>
      <div><dt>hoạt động đã xong</dt><dd>{j.done.length}<small>/{j.total}</small></dd></div>
      <div><dt>câu đúng ngay lần đầu</dt><dd>{j.rightFirst}<small>/{j.graded}</small></dd></div>
      <div><dt>câu tự sửa đúng</dt><dd>{fixed}<small>/{j.mistakes.length}</small></dd></div>
      <div><dt>lần nhờ trợ giúp</dt><dd>{j.help.asked + j.help.hints.reduce((n, h) => n + h.count, 0)}</dd></div>
    </dl>

    {j.predictions.length + evidence.length > 0 && <section><h3>Em đoán gì, rồi thấy gì</h3>
      <div className={styles.versus}>
        <div><h4>Lúc đầu em đoán</h4>{!j.predictions.length && <p className={styles.none}>Chưa làm phiếu dự đoán.</p>}<ul>{j.predictions.map(p => <li key={p.id}><small><Rich text={p.prompt} /></small><b><Rich text={p.answer} /></b>{p.reason && <span>Vì: {p.reason}</span>}</li>)}</ul></div>
        <div><h4>Bằng chứng em tìm được</h4>{evidence.length ? evidence.map(w => <blockquote key={w.id}><small>{w.label}</small>{w.text}</blockquote>) : <p className={styles.none}>Chưa viết phản tư.</p>}</div>
      </div>
    </section>}

    <section><h3>Sổ lỗi</h3>
      {j.chosen && (j.chosen.why || j.chosen.mistake) && <div className={styles.lesson}>
        {j.chosen.mistake && <p><b>{j.chosen.mistake.slip}</b></p>}{j.chosen.why ? <p>{j.chosen.why}</p> : <p className={styles.none}>Đã chọn lỗi này, chưa viết nguyên nhân.</p>}
      </div>}
      {j.mistakes.length ? <ul className={styles.slips}>{j.mistakes.map(m => <li key={m.id}>
        <b>{m.slip}</b><small><Rich text={m.prompt} /></small>
        <span><s><Rich text={m.before} /></s>{m.after !== m.before && <><i aria-hidden="true">→</i><Rich text={m.after} /></>}<em data-fixed={m.fixed}>{m.fixed ? "đã sửa đúng" : "vẫn chưa đúng"}{m.tries > 2 && ` (chọn ${m.tries} lần)`}</em></span>
      </li>)}</ul> : <p className={styles.none}>{j.graded ? "Chưa có câu nào sai ở lần đầu." : "Chưa làm câu nào được chấm."}</p>}
    </section>

    {(j.questions.length > 0 || j.help.asked > 0 || j.help.hints.length > 0) && <section><h3>Em nhờ trợ giúp thế nào</h3>
      {j.questions.map(q => <blockquote key={q.label}><small>{q.label}</small>{q.text}</blockquote>)}
      <p>{helpText(j)}</p>
    </section>}

    {notes.length > 0 && <section><h3>Em ghi lại gì khi học</h3>{notes.map(w => <blockquote key={w.id}><small>{w.act && `Hoạt động ${w.act}. `}<Rich text={w.label} /></small>{w.text}</blockquote>)}</section>}

    {(j.self.length > 0 || next.length > 0) && <section><h3>Em nhìn lại</h3>
      {j.self.length > 0 && <ul className={styles.meters}>{j.self.map(s => <li key={s.label}><span>{s.label}</span><i aria-hidden="true">{SELF_LEVELS.map((_, i) => <u key={i} data-on={i < s.level} />)}</i><small>{SELF_LEVELS[s.level - 1]}</small></li>)}</ul>}
      {next.map(w => <blockquote key={w.id} data-next><small>{w.label}</small>{w.text}</blockquote>)}
    </section>}

    {j.done.length > 0 && <section><h3>Em học vào những ngày nào</h3>
      <ol className={styles.days}>{[...days, ...(undated.length ? [""] : [])].map(day => <li key={day || "khong"}><b>{day ? dayName(day) : "Không rõ ngày"}</b><span>{j.done.filter(d => d.day === day).map(d => `${d.title} (${STAGES.find(s => s.id === d.stage)!.name.toLowerCase()})`).join("; ")}</span></li>)}</ol>
    </section>}

    {rating && <section className={styles.proof}><h3>Chấm theo chỉ báo của bài</h3>
      <p>Web gom minh chứng, thầy cô quyết định mức. Bấm vào mức phù hợp, bấm lại để bỏ. Không đủ minh chứng thì chọn NA, đừng chọn mức 1.</p>
      {evidenceOf(lesson, trace).map(e => { const mine = rating.marks[e.code]; return <div key={e.code} className={styles.sign} role="group" aria-label={`Chỉ báo ${e.code}`}>
        <p><b>{e.code}. {TH[e.code][1]}</b><span>{e.quotes.length ? e.from : "Chưa có minh chứng trên web"}</span></p>
        {e.quotes.length > 0 && <ul>{e.quotes.map((q, i) => <li key={i}><Rich text={q} /></li>)}</ul>}
        <div>{(TH[e.code].slice(2) as string[]).map((text, i) => { const level = String(i + 1) as Level; return <button key={level} type="button" aria-pressed={mine === level} onClick={() => rating.onMark(e.code, level)}><b>Mức {level}</b>{text}</button>; })}
          <button type="button" data-na aria-pressed={mine === "NA"} onClick={() => rating.onMark(e.code, "NA")}><b>NA</b>Không đủ minh chứng</button></div>
      </div>; })}
    </section>}
  </article>;
}
