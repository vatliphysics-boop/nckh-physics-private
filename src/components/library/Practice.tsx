"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Art } from "@/components/lesson/Art";
import { useReady } from "@/components/lesson/work";
import { vn, type Item } from "@/lib/library/items";
import { TOPICS } from "@/lib/library/kinds";
import { drawPaper, followUp, lessonRates, markPaper, PAPERS, PART_NAMES, scoreOf, weakTopics, type Mark, type Paper, type Part } from "@/lib/library/practice";
import { ItemBody } from "./ItemView";
import { ENTRIES, useItems } from "./load";
import { readPractice, usePractice, writePractice, type Sitting } from "./practice-store";
import styles from "./practice.module.css";

const LESSONS = [21, 22, 23, 24, 25], PARTS = ["n", "d", "s"] as Part[];
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const day = (time: number) => new Date(time).toLocaleDateString("vi-VN", { day: "numeric", month: "numeric" });

export function Practice() {
  const saved = usePractice(), ready = useReady();
  if (!ready) return <div className={styles.page} />;
  if (!saved.now) return <Start />;
  return saved.now.done ? <Result key={saved.now.begun} sitting={saved.now} /> : <Sit key={saved.now.begun} sitting={saved.now} />;
}
function begin(paper: Paper, lessons: number[], timed: boolean) {
  const now = Date.now(), { met } = readPractice(), ids = drawPaper(ENTRIES, paper, lessons, now, new Set(met));
  writePractice({ now: { paper: paper.id, name: paper.name, ids, points: paper.points, answers: {}, begun: now, end: timed ? now + paper.minutes * 60_000 : 0, done: 0 }, met: [...ids, ...met.filter(id => !ids.includes(id))].slice(0, 260) });
  window.scrollTo({ top: 0 });
}
/** Bộ luyện tiếp: làm lại câu sai, thêm câu mới cùng chủ đề. Không tính giờ. */
function beginFollowUp(marks: Mark[], met: string[]) {
  const now = Date.now(), ids = followUp(ENTRIES, marks, now, new Set(met));
  writePractice({ now: { paper: "tiep", name: "Luyện phần còn yếu", ids, points: { n: 1, d: 1, s: 1 }, answers: {}, begun: now, end: 0, done: 0 }, met: [...ids, ...met.filter(id => !ids.includes(id))].slice(0, 260) });
  window.scrollTo({ top: 0 });
}

function Start() {
  const { past } = usePractice(), [lessons, setLessons] = useState<number[]>(LESSONS), [timed, setTimed] = useState(true);
  const toggle = (lesson: number) => setLessons(lessons.includes(lesson) ? lessons.filter(l => l !== lesson) : [...lessons, lesson].sort());
  return <div className={styles.page}>
    <div className={styles.setup}>
      <fieldset className={styles.scope}><legend>Đề gồm những bài nào?</legend>{LESSONS.map(l => <label key={l} data-on={lessons.includes(l)}><input type="checkbox" checked={lessons.includes(l)} onChange={() => toggle(l)} />Bài {l}</label>)}</fieldset>
      <label className={styles.timed}><input type="checkbox" checked={timed} onChange={event => setTimed(event.target.checked)} />Tính giờ, hết giờ tự nộp</label>
    </div>
    <ul className={styles.papers}>{PAPERS.map(p => <li key={p.id}><button type="button" disabled={!lessons.length} onClick={() => begin(p, lessons, timed)}><b>{p.name}</b><span>{p.about}</span><em>Bắt đầu</em></button></li>)}</ul>
    {!lessons.length && <p role="status">Em chọn ít nhất một bài.</p>}
    {past.length ? <section className={styles.past}><h2>Các lần em đã luyện</h2><ol>{past.map(p => <li key={p.at}><b>{vn(p.score)}</b><span>{p.name}, ngày {day(p.at)}. Sai {p.wrong} trong {p.total} câu.</span></li>)}</ol></section>
      : <div className={styles.first}><Art name="luyen-de" plain eager wide="(max-width: 700px) 92vw, 420px" /><p>Mỗi lần bấm là một đề mới, lấy từ hơn bốn trăm câu trong kho. Làm xong em xem được lời giải từng câu và biết phần nào cần ôn.</p></div>}
  </div>;
}

function Sit({ sitting }: { sitting: Sitting }) {
  const { items, ready, failed, retry } = useItems(sitting.ids), [now, setNow] = useState(() => Date.now()), [asking, setAsking] = useState(false), bar = useRef<HTMLDivElement>(null);
  const filled = (id: string) => { const v = sitting.answers[id]; return !!v && !v.includes("-") && v.trim() !== ""; }, blank = sitting.ids.filter(id => !filled(id)), left = sitting.end ? Math.max(0, Math.ceil((sitting.end - now) / 1000)) : null;
  const answer = (id: string, value: string) => { const current = readPractice().now; if (current) writePractice({ now: { ...current, answers: { ...current.answers, [id]: value } } }); };
  const submit = () => {
    const { now: current, past } = readPractice(); if (!current || current.done) return;
    const marks = markPaper(current.ids, items, current.answers, current.points), time = Date.now();
    writePractice({ now: { ...current, done: time }, past: [{ at: time, name: current.name, score: scoreOf(marks), wrong: marks.filter(m => m.share < 1).length, total: marks.length }, ...past].slice(0, 20) }); window.scrollTo({ top: 0 });
  };
  const over = ready && !failed && left === 0;
  useEffect(() => { if (!sitting.end) return; const tick = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(tick); }, [sitting.end]);
  useEffect(() => { if (over) submit(); });
  if (failed) return <div className={styles.page}><p role="alert">Chưa tải được đề. Kiểm tra mạng rồi <button type="button" className={styles.link} onClick={retry}>thử lại</button>.</p></div>;
  let number = 0;
  return <div className={styles.page}>
    <div className={styles.bar} ref={bar}>
      <p><b>{sitting.name}</b><span>Đã làm {sitting.ids.length - blank.length}/{sitting.ids.length}</span></p>
      {left !== null && <output className={styles.clock} data-short={left < 300 || undefined}>{clock(left)}</output>}
      <button type="button" className={styles.submit} onClick={() => blank.length ? setAsking(true) : submit()}>Nộp bài</button>
    </div>
    {asking && <div className={styles.confirm} role="alertdialog" aria-label="Nộp bài khi còn câu trống"><p>Còn {blank.length} câu chưa làm xong. Em nộp luôn chứ?</p><div><button type="button" className={styles.submit} onClick={submit}>Nộp luôn</button><button type="button" className={styles.quiet} onClick={() => { setAsking(false); document.getElementById(`cau-${blank[0]}`)?.scrollIntoView({ block: "center" }); }}>Làm tiếp câu trống</button></div></div>}
    {!ready ? <p role="status">Đang mở đề…</p> : PARTS.filter(k => sitting.ids.some(id => id[0] === k)).map(part => <section key={part} className={styles.part}><h2>{PART_NAMES[part]}</h2>
      {sitting.ids.filter(id => id[0] === part).map(id => { const item = items[id]; number++; return item && <article key={id} id={`cau-${id}`} className={styles.question} data-done={filled(id) || undefined}><span className={styles.number}>{number}</span><ItemBody item={item} mode="lam" open={false} value={sitting.answers[id]} onValue={value => answer(id, value)} /></article>; })}
    </section>)}
    <p className={styles.end}><button type="button" className={styles.submit} onClick={() => blank.length ? setAsking(true) : submit()}>Nộp bài</button><button type="button" className={styles.link} onClick={() => { writePractice({ now: null }); window.scrollTo({ top: 0 }); }}>Bỏ đề này</button></p>
  </div>;
}

function Result({ sitting }: { sitting: Sitting }) {
  const { items, ready, failed, retry } = useItems(sitting.ids), { met } = usePractice(), [all, setAll] = useState(false);
  if (failed) return <div className={styles.page}><p role="alert">Chưa mở được lời giải. <button type="button" className={styles.link} onClick={retry}>Thử lại</button></p></div>;
  if (!ready) return <div className={styles.page}><p role="status">Đang chấm…</p></div>;
  const marks = markPaper(sitting.ids, items, sitting.answers, sitting.points), score = scoreOf(marks), weak = weakTopics(marks), wrong = marks.filter(m => m.share < 1), shown = all ? marks : wrong;
  const parts = PARTS.map(k => ({ k, own: marks.filter(m => m.part === k) })).filter(x => x.own.length), minutes = Math.max(1, Math.round((sitting.done - sitting.begun) / 60_000));
  return <div className={styles.page}>
    <section className={styles.summary}>
      <div className={styles.score}><b>{vn(score)}</b><span>điểm, {minutes} phút</span></div>
      <table><caption className="sr-only">Điểm từng phần</caption><tbody>{parts.map(({ k, own }) => <tr key={k}><th scope="row">{PART_NAMES[k]}</th><td>{own.filter(m => m.share === 1).length}/{own.length} câu</td><td>{vn(Math.round(own.reduce((s, m) => s + m.points, 0) * 100) / 100)} điểm</td></tr>)}</tbody></table>
      <ul className={styles.rates} aria-label="Theo từng bài">{lessonRates(marks).map(r => <li key={r.lesson}><span>Bài {r.lesson}</span><i><i style={{ width: `${Math.round(r.got / r.full * 100)}%` }} /></i><b>{Math.round(r.got / r.full * 100)}%</b></li>)}</ul>
    </section>
    {weak.length > 0 ? <section className={styles.weak}><h2>Em nên ôn</h2><ol>{weak.slice(0, 4).map(w => <li key={w.topic}><b>{TOPICS[w.topic].name}</b><span>sai {w.wrong} trong {w.total} câu</span><Link href={`/bai-hoc/B${w.lesson}`}>Học lại bài {w.lesson}</Link></li>)}</ol>
      <p><button type="button" className={styles.submit} onClick={() => beginFollowUp(marks, met)}>Luyện phần còn yếu</button><button type="button" className={styles.quiet} onClick={() => { writePractice({ now: null }); window.scrollTo({ top: 0 }); }}>Chọn đề khác</button></p></section>
      : <section className={styles.weak}><h2>Đúng hết rồi.</h2><p><button type="button" className={styles.submit} onClick={() => { writePractice({ now: null }); window.scrollTo({ top: 0 }); }}>Chọn đề khác</button></p></section>}
    <section className={styles.part}><h2>{all ? "Tất cả các câu" : wrong.length ? `${wrong.length} câu cần xem lại` : "Không có câu nào sai"}<button type="button" className={styles.link} onClick={() => setAll(!all)}>{all ? "Chỉ xem câu sai" : "Xem cả câu đúng"}</button></h2>
      {shown.map(m => <article key={m.id} className={styles.question} data-state={m.share === 1 ? "right" : "wrong"}><span className={styles.number}>{sitting.ids.indexOf(m.id) + 1}</span><div><p className={styles.note}>{m.blank ? "Em bỏ trống câu này." : m.share === 1 ? "Đúng." : m.share > 0 ? `Đúng một phần, được ${vn(Math.round(m.points * 100) / 100)} điểm.` : "Chưa đúng."}</p><ItemBody item={items[m.id] as Item} mode="lam" open value={sitting.answers[m.id]} /></div></article>)}
    </section>
  </div>;
}
