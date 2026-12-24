"use client";

import { useState, type ReactNode } from "react";
import styles from "./lesson.module.css";

export type PageState = "open" | "filled" | "right" | "wrong";
const SAY: Record<PageState, string> = { open: "chưa làm", filled: "đã trả lời", right: "đúng", wrong: "chưa đúng" };

/** Mỗi lần một câu: hàng số ở trên, nút sang câu ở dưới. last: nội dung thay cho nút khi đang ở câu cuối. */
export function Pager({ states, children, last }: { states: PageState[]; children: (index: number) => ReactNode; last?: ReactNode }) {
  const [index, setIndex] = useState(() => Math.max(0, states.indexOf("open")));
  const end = index === states.length - 1;
  return <div>
    {states.length > 1 && <div className={styles.tabs} role="group" aria-label="Chọn câu">
      {states.map((state, i) => <button key={i} type="button" aria-current={i === index ? "true" : undefined} data-state={state} aria-label={`Câu ${i + 1}, ${SAY[state]}`} onClick={() => setIndex(i)}>{i + 1}</button>)}
    </div>}
    {children(index)}
    {(states.length > 1 || last) && <div className={styles.actions}>
      {index > 0 && <button type="button" className={styles.quiet} onClick={() => setIndex(index - 1)}>Câu trước</button>}
      {!end && <button type="button" className={states[index] === "open" ? styles.quiet : styles.primary} onClick={() => setIndex(index + 1)}>Câu tiếp theo</button>}
      {end && last}
    </div>}
  </div>;
}
