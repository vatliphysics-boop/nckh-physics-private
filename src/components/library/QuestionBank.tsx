"use client";

import { Fragment, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { Rich } from "@/components/lesson/Rich";
import { BANK_LESSONS, draw, FORM_IDS, FORM_NAMES, formsIn, isForm, LESSON_NAMES, sectionsOf, type Section } from "@/lib/library/bank";
import { LEVELS, type Entry, type Level } from "@/lib/library/kinds";
import { basket } from "./basket";
import { ENTRIES } from "./load";
import styles from "./bank.module.css";

/** Mục của từng bài, tính một lần từ cả kho nên không đổi khi lọc. */
export const SECTIONS = new Map<number, Section[]>(BANK_LESSONS.map(lesson => [lesson, sectionsOf(ENTRIES, lesson)]));
export type BankFilter = { bai: string; loai: string; "chu-de": string; dang: string; muc: string; tim: string; mon: string };
type Goto = (next: Partial<BankFilter>) => { href: string; onClick: (event: MouseEvent) => void };
const STEP = 20, DRAW = 5;
const within = (entry: Entry, section?: Section) => !section || (!!entry.topic && section.topics.includes(entry.topic));
const end = (title: string) => /[.?!…]$/.test(title) ? title : `${title}.`;

/** Bộ câu hỏi: bên trái là các mục, bên phải là câu hỏi, mỗi câu một dòng. hits: câu khớp từ khoá và kiểu dạy đang chọn; shown: câu của mục đang mở. */
export function QuestionBank({ hits, shown, lesson, section, dang, level, here, link, go, chosen, searching }: {
  hits: Entry[]; shown: Entry[]; lesson: number; section?: Section; dang: string; level: string; here: Partial<BankFilter>; link: Goto; go: (next: Partial<BankFilter>) => void; chosen: Set<string>; searching: string;
}) {
  const place = [lesson, section?.key, dang, level, searching].join("|"), [more, setMore] = useState({ at: place, count: STEP }), count = more.at === place ? more.count : STEP;
  const [taken, setTaken] = useState<{ ids: string[]; text: string; undo: () => void } | null>(null), panel = useRef<HTMLElement>(null), last = useRef(place);
  /* Đang ở cuối danh sách mà đổi mục thì đưa về đầu danh sách mới. */
  useEffect(() => { if (last.current === place) return; last.current = place; const top = panel.current?.getBoundingClientRect().top ?? 0; if (top < 0) panel.current?.scrollIntoView({ block: "start" }); }, [place]);
  const sheet = dang === "e", fits = useMemo(() => hits.filter(e => (sheet ? e.kind === "e" : e.kind !== "e" && (!dang || e.kind === dang)) && (!level || e.level === level)), [hits, dang, level, sheet]);
  const inLesson = (n: number) => fits.filter(e => e.lesson === n), sheets = hits.filter(e => e.kind === "e").length;
  const scope = useMemo(() => hits.filter(e => e.kind !== "e" && (!lesson || e.lesson === lesson) && within(e, section)), [hits, lesson, section]);
  const forms = FORM_IDS.map(id => ({ id, n: scope.filter(e => e.kind === id && (!level || e.level === level)).length })).filter(f => f.n || f.id === dang);
  const levels = (Object.keys(LEVELS) as Level[]).filter(l => l === level || scope.some(e => e.level === l && (!isForm(dang) || e.kind === dang)));
  const name = sheet ? "Phiếu có sẵn trong bài học" : section ? section.name : lesson ? `Bài ${lesson}. ${LESSON_NAMES[lesson]}` : "Cả chương", free = shown.filter(e => !e.href && !chosen.has(e.id));
  const take = () => { const picked = draw(free, DRAW), undo = basket.mark(); basket.many(picked.map(e => e.id)); setTaken({ ids: picked.map(e => e.id), text: `Đã lấy ${picked.length} câu: ${formsIn(picked.map(e => e.kind))}.`, undo }); };
  /* Đổi mục thì về đúng dạng câu: đang xem phiếu trong bài mà bấm một mục thì quay lại câu hỏi. */
  const to = (bai: number, key = "") => link({ ...here, bai: bai ? `B${bai}` : "", "chu-de": key, dang: sheet ? "" : dang });
  const rows = shown.slice(0, count);

  return <div className={styles.bank}>
    <nav className={styles.toc} aria-label="Các mục câu hỏi">
      <a {...to(0)} aria-current={!lesson && !sheet ? "true" : undefined}><span>Cả chương</span><b>{fits.filter(e => e.kind !== "e").length || (sheet ? hits.length - sheets : 0)}</b></a>
      {BANK_LESSONS.map(n => { const all = sheet ? hits.filter(e => e.kind !== "e" && e.lesson === n) : inLesson(n), open = lesson === n && !sheet; return !all.length && !open ? null : <Fragment key={n}>
        <a {...to(n)} aria-current={open && !section ? "true" : undefined} aria-expanded={open}><span>Bài {n}. {LESSON_NAMES[n]}</span><b>{all.length}</b></a>
        {open && <div className={styles.parts}>{SECTIONS.get(n)!.map(s => { const list = all.filter(e => within(e, s)); return list.length || s === section ? <a key={s.key} {...to(n, s.key)} aria-current={s === section ? "true" : undefined}><span>{s.name}</span><b>{list.length}</b></a> : null; })}</div>}
      </Fragment>; })}
      {sheets > 0 && <a {...link({ ...here, bai: "", "chu-de": "", dang: "e", muc: "" })} aria-current={sheet ? "true" : undefined}><span>Phiếu có sẵn trong bài học</span><b>{sheets}</b></a>}
      <Link href="/giao-vien/tao-de" className={styles.exam}>Ra đề kiểm tra có ma trận</Link>
    </nav>
    <section className={styles.panel} aria-label={name} ref={panel}>
      <header>
        <h3>{name}</h3><p role="status">{shown.length} {sheet ? "phiếu" : "câu"}{searching && <> có “{searching}”</>}</p>
        {/* Điện thoại không đủ chỗ cho danh sách mục bên trái: dùng một ô chọn. */}
        <label className={styles.part}><span className="sr-only">Mục câu hỏi</span><select value={sheet ? "e" : section ? `${lesson}.${section.key}` : ""} onChange={event => { const [bai, key = ""] = event.target.value.split("."); go(bai === "e" ? { ...here, bai: "", "chu-de": "", dang: "e", muc: "" } : { ...here, bai: bai ? `B${bai}` : here.bai, "chu-de": key, dang: sheet ? "" : dang }); }}>
          <option value="">{lesson ? `Mọi mục của bài ${lesson}` : "Mọi mục"}</option>
          {BANK_LESSONS.filter(n => !lesson || n === lesson).map(n => <optgroup key={n} label={`Bài ${n}. ${LESSON_NAMES[n]}`}>{SECTIONS.get(n)!.map(s => <option key={s.key} value={`${n}.${s.key}`}>{s.name} ({inLesson(n).filter(e => within(e, s)).length})</option>)}</optgroup>)}
          {sheets > 0 && !lesson && <option value="e">Phiếu có sẵn trong bài học ({sheets})</option>}
        </select></label>
        {!sheet && levels.length > 1 && <label className={styles.level}><span className="sr-only">Mức độ</span><select value={level} onChange={event => go({ ...here, muc: event.target.value })}><option value="">Mọi mức độ</option>{levels.map(l => <option key={l} value={l}>{LEVELS[l]}</option>)}</select></label>}
        {!sheet && free.length >= DRAW && <button type="button" className={styles.take} onClick={take}>Lấy 5 câu bất kì</button>}
      </header>
      {!sheet && <nav className={styles.forms} aria-label="Dạng câu"><a {...link({ ...here, dang: "" })} aria-current={!dang ? "true" : undefined}>Mọi dạng</a>{forms.map(f => <a key={f.id} {...link({ ...here, dang: f.id })} aria-current={dang === f.id ? "true" : undefined}>{FORM_NAMES[f.id]} <b>{f.n}</b></a>)}</nav>}
      {taken && taken.ids.some(id => chosen.has(id)) && <p className={styles.taken} role="status"><span>{taken.text}</span><button type="button" onClick={() => { basket.remove(...taken.ids); setTaken(null); }}>Bỏ {taken.ids.length} câu này</button></p>}
      <ul className={styles.rows} data-one={(!!dang && !sheet && !!lesson) || undefined}>{rows.map(entry => {
        const picked = chosen.has(entry.id), named = "jlfmr".includes(entry.kind);
        const text = <><small>{isForm(entry.kind) && !dang ? `${FORM_NAMES[entry.kind]}${lesson ? "" : `, bài ${entry.lesson}`}` : `Bài ${entry.lesson}`}</small><span>{named || entry.href ? <><b><Rich text={end(entry.title)} /></b> <Rich text={entry.about} /></> : <Rich text={entry.title} />}</span><i>{entry.level && <><span className="sr-only">Mức độ: </span>{LEVELS[entry.level]}</>}</i></>;
        return <li key={entry.id} data-picked={picked || undefined}>
          {entry.href ? <Link href={entry.href} className={styles.ask}>{text}</Link> : <a {...link({ ...here, mon: entry.id })} className={styles.ask}>{text}</a>}
          <button type="button" className={styles.pick} aria-pressed={picked} onClick={() => basket.toggle(entry.id)}>{picked ? "Đã chọn" : "Chọn"}<span className="sr-only">: {entry.title}</span></button>
        </li>;
      })}</ul>
      {shown.length > count && <p className={styles.more}><button type="button" onClick={() => setMore({ at: place, count: count + STEP })}>Xem thêm {Math.min(STEP, shown.length - count)} câu</button><span>Đang hiện {count} trong {shown.length}</span></p>}
      {!shown.length && <p className={styles.none}>Mục này chưa có câu nào khớp. <a {...link({ loai: "cau-hoi" })}>Xem mọi câu hỏi</a></p>}
    </section>
  </div>;
}
