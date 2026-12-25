"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { KIND_ART, LIBRARY, LIBRARY_KINDS, type LibraryKind } from "@/data/lessons/library";
import { Art } from "@/components/lesson/Art";
import { Rich } from "@/components/lesson/Rich";
import { LESSON_CODES } from "@/lib/lesson/types";
import styles from "./library.module.css";

const fold = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
const KINDS = Object.entries(LIBRARY_KINDS) as [LibraryKind, string][];
/** Bộ lọc nằm trong địa chỉ trang, nên gửi link hay bấm nút lùi đều giữ đúng chỗ. */
const url = (lesson: string, kind: string) => {
  const query = new URLSearchParams({ ...(lesson && { bai: lesson }), ...(kind && { loai: kind }) }).toString();
  return query ? `/hoc-lieu?${query}` : "/hoc-lieu";
};

export function Library({ lesson, kind, all }: { lesson: string; kind: string; all: boolean }) {
  const [search, setSearch] = useState("");
  const inLesson = useMemo(() => LIBRARY.filter(item => !lesson || item.lesson === lesson || item.lesson === "chung"), [lesson]);
  const words = fold(search.trim());
  const shown = inLesson.filter(item => (!kind || item.kind === kind) && (!words || fold(`${item.title} ${item.about} ${LIBRARY_KINDS[item.kind]}`).includes(words)));
  const gallery = !kind && !lesson && !words && !all;
  return <div>
    <div className={styles.filters}>
      <nav aria-label="Lọc theo bài" className={styles.pills}>
        <Link href={url("", kind)} scroll={false} aria-current={!lesson ? "true" : undefined}>Cả chương</Link>
        {LESSON_CODES.map(code => <Link key={code} href={url(code, kind)} scroll={false} aria-current={lesson === code ? "true" : undefined}>Bài {code.slice(1)}</Link>)}
      </nav>
      <label className={styles.search}><span className="sr-only">Tìm học liệu</span><input type="search" value={search} placeholder="Tìm: chu kì, PET, thẻ…" onChange={event => setSearch(event.target.value)} /></label>
    </div>
    {gallery ? <ul className={styles.kinds}>
      {KINDS.map(([id, name], index) => <li key={id}><Link href={url("", id)}>
        <Art name={KIND_ART[id]} plain eager={index < 4} wide="(max-width: 700px) 45vw, 280px" /><b>{name}</b><span>{LIBRARY.filter(item => item.kind === id).length} học liệu</span>
      </Link></li>)}
      <li><Link href="/hoc-lieu?tat-ca=1" className={styles.every}><b>{LIBRARY.length}</b><span>Xem tất cả học liệu</span></Link></li>
    </ul> : <>
      <nav aria-label="Lọc theo loại" className={styles.chips}>
        <Link href={lesson ? url(lesson, "") : "/hoc-lieu?tat-ca=1"} scroll={false} aria-current={!kind ? "true" : undefined}>Mọi loại</Link>
        {KINDS.filter(([id]) => id === kind || inLesson.some(item => item.kind === id)).map(([id, name]) => <Link key={id} href={url(lesson, id)} scroll={false} aria-current={kind === id ? "true" : undefined}>{name}</Link>)}
      </nav>
      <p className={styles.count} role="status">{shown.length} học liệu. <Link href="/hoc-lieu" onClick={() => setSearch("")}>Về các ngăn</Link></p>
      <ul className={styles.cards}>{shown.map((item, index) => {
        const body = <><span className={styles.shot}><Art name={item.art} plain eager={index < 4} wide="(max-width: 700px) 45vw, 280px" />{item.lesson !== lesson && <i>{item.lesson === "chung" ? "Cả chương" : `Bài ${item.lesson.slice(1)}`}</i>}</span>
          <span className={styles.text}>{!kind && <small>{LIBRARY_KINDS[item.kind]}</small>}<b>{item.title}{item.external && <span className="sr-only"> (mở trang mới)</span>}</b><span><Rich text={item.about} /></span></span></>;
        return <li key={`${item.href}-${item.title}`}>{item.external ? <a href={item.href} target="_blank" rel="noreferrer">{body}</a> : <Link href={item.href}>{body}</Link>}</li>;
      })}</ul>
      {!shown.length && <p className={styles.empty}>Chưa có học liệu nào khớp. Thử một từ ngắn hơn, hoặc <Link href="/hoc-lieu" onClick={() => setSearch("")}>quay về các ngăn</Link>.</p>}
    </>}
  </div>;
}
