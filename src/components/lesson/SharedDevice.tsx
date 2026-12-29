"use client";

import { useState } from "react";
import Link from "next/link";
import type { LessonCode } from "@/lib/lesson/types";
import { resetDevice, useIdentity, useWork } from "./work";
import styles from "./step.module.css";

/** Phòng máy hoặc hai em chung một điện thoại: em sau xoá bài của em trước rồi làm từ đầu. */
export function SharedDevice({ code }: { code: LessonCode }) {
  const work = useWork(code), [identity] = useIdentity(), [asking, setAsking] = useState(false);
  if (!identity.student && Object.keys(work.last).length === 0) return null;
  const restart = () => {
    resetDevice();
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    window.location.reload();
  };
  return <div className={styles.owner} role="group" aria-label="Người đang làm trên máy này">
    {asking ? <>
      <span>Xoá bài cũ trên máy này để em làm từ đầu? Bài đã nộp cho thầy cô vẫn còn.</span>
      <button type="button" onClick={restart}>Xoá, làm từ đầu</button>
      <button type="button" onClick={() => setAsking(false)}>Thôi</button>
    </> : <>
      <span>{identity.student ? `Máy đang giữ bài của số ${identity.student}.` : "Máy đang giữ một bài làm dở."}</span>
      <Link href="/bai-hoc/nhat-ki">Xem nhật kí</Link>
      <button type="button" onClick={() => setAsking(true)}>Em là bạn khác</button>
    </>}
  </div>;
}
