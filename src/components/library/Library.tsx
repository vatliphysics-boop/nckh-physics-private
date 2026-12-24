"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { LIBRARY, LIBRARY_KINDS, type LibraryKind } from "@/data/lessons/library";
import { Rich } from "@/components/lesson/Rich";
import { LESSON_CODES } from "@/lib/lesson/types";
import styles from "./library.module.css";

const fold = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();

export function Library({ lesson: startLesson = "", kind: startKind = "" }: { lesson?: string; kind?: string }) {
  const [lesson, setLesson] = useState(startLesson), [kind, setKind] = useState(startKind), [search, setSearch] = useState("");
  const shown = useMemo(() => LIBRARY.filter(item => (!lesson || item.lesson === lesson || item.lesson === "chung") && (!kind || item.kind === kind)
    && fold(`${item.title} ${item.about}`).includes(fold(search.trim()))), [lesson, kind, search]);
  const groups = (Object.keys(LIBRARY_KINDS) as LibraryKind[]).map(id => ({ id, items: shown.filter(item => item.kind === id) })).filter(g => g.items.length);
  return <div>
    <div className={styles.filters}>
      <div role="group" aria-label="Lọc theo bài" className={styles.lessons}>
        <button type="button" aria-pressed={!lesson} onClick={() => setLesson("")}>Cả chương</button>
        {LESSON_CODES.map(code => <button key={code} type="button" aria-pressed={lesson === code} onClick={() => setLesson(code)}>Bài {code.slice(1)}</button>)}
      </div>
      <label>Loại<select value={kind} onChange={e => setKind(e.target.value)}><option value="">Tất cả</option>{Object.entries(LIBRARY_KINDS).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <label>Tìm<input type="search" value={search} placeholder="chu kì, PET, thẻ…" onChange={e => setSearch(e.target.value)} /></label>
    </div>
    <p className={styles.count} role="status">{shown.length} học liệu</p>
    {groups.map(group => <section key={group.id} className={styles.group}>
      <h2>{LIBRARY_KINDS[group.id]}</h2>
      <ul>{group.items.map(item => {
        const body = <><b>{item.title}</b><span><Rich text={item.about} /></span></>;
        return <li key={`${item.href}-${item.title}`}>
          <small>{item.lesson === "chung" ? "Cả chương" : `Bài ${item.lesson.slice(1)}`}</small>
          {item.external ? <a href={item.href} target="_blank" rel="noreferrer">{body}</a> : <Link href={item.href}>{body}</Link>}
        </li>;
      })}</ul>
    </section>)}
    {!groups.length && <p className={styles.count}>Không có học liệu nào khớp. <button type="button" onClick={() => { setLesson(""); setKind(""); setSearch(""); }}>Bỏ các bộ lọc</button></p>}
  </div>;
}
