"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { askSheet, collect, readFailure, readLink } from "@/lib/lesson/sheet";
import { forgetAccess, useAccess } from "./sheet-access";
import styles from "./teacher.module.css";

const EVERY = 30_000, time = () => new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
/** Lấy bài nộp thẳng từ Google Sheet. Lần đầu lấy hết, sau đó chỉ hỏi các dòng mới. onCodes trả về số bài đọc được. */
export function SheetReader({ onCodes }: { onCodes: (codes: string[], first: boolean) => Promise<number> }) {
  const access = useAccess(), [busy, setBusy] = useState(false), [auto, setAuto] = useState(true), [note, setNote] = useState(""), [bad, setBad] = useState(false), [loaded, setLoaded] = useState(false), place = useRef(2);
  async function load(quiet = false) {
    if (busy) return; if (!quiet) setBusy(true);
    try {
      const first = place.current === 2, { codes, next } = await collect(askSheet(access.deployment), access.key, place.current); place.current = next;
      const fresh = codes.length || first ? await onCodes(codes, first) : 0;
      setBad(false); setLoaded(true); setNote(first ? `Đã lấy ${fresh} bài lúc ${time()}.` : fresh ? `Thêm ${fresh} bài mới lúc ${time()}.` : `Chưa có bài mới, xem lúc ${time()}.`);
    } catch (error) { setBad(true); setNote(readFailure(error)); } finally { setBusy(false); }
  }
  const latest = useRef(load); useEffect(() => { latest.current = load; });
  useEffect(() => {
    if (!auto || !loaded || bad) return;
    const tick = setInterval(() => { if (document.visibilityState === "visible") void latest.current(true); }, EVERY); return () => clearInterval(tick);
  }, [auto, loaded, bad]);
  if (!access.deployment || !access.key) return <p className={styles.connect}>Khỏi phải chép mã: <Link href="/giao-vien/nhan-bai">nối Google Sheet</Link>, web sẽ tự lấy bài của lớp về đây.</p>;
  return <div className={styles.reader2}>
    <div className={styles.actions}><button type="button" className={styles.main} disabled={busy} onClick={() => load()}>{busy ? "Đang lấy bài…" : loaded ? "Lấy bài mới" : "Lấy bài từ Google Sheet"}</button>
      <label className={styles.tick}><input type="checkbox" checked={auto} onChange={event => setAuto(event.target.checked)} />Tự lấy bài mới mỗi nửa phút</label></div>
    <p role="status" className={bad ? styles.alert : styles.small}>{note || "Bài đi thẳng từ bảng tính của thầy cô về máy này, không qua máy chủ nào khác."}</p>
    <details className={styles.reasons}><summary>Mở ở máy khác, hoặc máy này dùng chung</summary>
      <p className={styles.note}>Link dưới đây mang theo khoá đọc bài. Thầy cô chỉ gửi cho chính mình, đừng gửi vào nhóm lớp. Máy dùng chung thì bấm Quên sau khi xem xong.</p>
      <div className={styles.actions}><button type="button" className={styles.ghost} onClick={async () => { try { await navigator.clipboard.writeText(readLink(window.location.origin, access)); setNote("Đã chép link mở ở máy khác."); setBad(false); } catch { setNote("Máy không cho chép tự động."); setBad(true); } }}>Chép link cho máy khác của tôi</button>
        <button type="button" className={styles.ghost} onClick={() => { forgetAccess(); setNote(""); setLoaded(false); place.current = 2; }}>Quên bảng tính trên máy này</button></div>
    </details>
  </div>;
}
