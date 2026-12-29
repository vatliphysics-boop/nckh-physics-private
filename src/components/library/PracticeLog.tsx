"use client";

import Link from "next/link";
import { vn } from "@/lib/library/items";
import { usePractice } from "./practice-store";
import styles from "@/components/lesson/journal.module.css";

/** Các lần luyện đề, đặt cuối nhật kí: em thấy điểm đi lên hay đi xuống và còn sai bao nhiêu câu. */
export function PracticeLog() {
  const { past } = usePractice(); if (!past.length) return null;
  return <section className={styles.practice} aria-labelledby="luyen"><h2 id="luyen">Các lần luyện đề</h2>
    <ol>{[...past].reverse().slice(-8).map(p => <li key={p.at}><b>{vn(p.score)}</b><span>{p.name}, ngày {new Date(p.at).toLocaleDateString("vi-VN", { day: "numeric", month: "numeric" })}. Sai {p.wrong} trong {p.total} câu.</span></li>)}</ol>
    <p><Link href="/bai-hoc/luyen-de">Luyện một đề mới</Link></p></section>;
}
