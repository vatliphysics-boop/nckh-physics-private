"use client";

import { useId, useState, type ReactNode } from "react";
import type { ArtName } from "@/data/lessons/art";
import { NUDGES } from "@/data/lessons/nudges";
import type { Choice } from "@/lib/lesson/types";
import { Art } from "./Art";
import { Rich } from "./Rich";
import styles from "./lesson.module.css";

/** Câu hỏi một lựa chọn. Sai lần đầu chỉ nhận một câu gợi nghĩ để chọn lại; sai nữa, hoặc tự bấm xem, mới có lời giải thích. */
export function Question({ item, value, onCheck, children, before, art, headingLevel = 3, once, reveal }: {
  item: Choice;
  value: string | undefined;
  onCheck: (value: string) => void;
  children?: ReactNode;
  /** Lời dẫn đặt trước câu hỏi, ví dụ phần kể của một tình huống. Có hình thì lời kể nằm ngay dưới hình. */
  before?: ReactNode;
  art?: ArtName;
  headingLevel?: 3 | 4;
  /** Chỉ được trả lời một lần, dùng cho câu mở nhánh. */
  once?: boolean;
  /** Mở luôn lời giải thích. */
  reveal?: boolean;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null), [misses, setMisses] = useState(0), [asked, setAsked] = useState(false);
  const selected = draft ?? value;
  const checked = value !== undefined && (draft === null || draft === value);
  const right = checked && value === String(item.answer);
  const nudge = NUDGES[item.slip], explained = right || reveal || asked || misses > 1 || !nudge || item.options.length < 3;
  const check = () => {
    if (selected === undefined) return;
    if (selected !== String(item.answer)) setMisses(misses + 1);
    onCheck(selected); setDraft(null);
  };
  const Heading = `h${headingLevel}` as "h3" | "h4";
  return <div className={styles.question} data-art={!!art}>
    {art && (before ? <div className={styles.tale}><Art name={art} className={styles.art} />{before}</div> : <Art name={art} className={styles.art} />)}
    <div className={styles.say}>
    {!art && before}
    <fieldset>
      <legend><Heading className={styles.prompt}><Rich text={item.prompt} /></Heading></legend>
      <div className={styles.options}>
        {item.options.map((option, index) => {
          const mine = selected === String(index);
          const state = checked && mine ? (right ? "right" : "wrong") : undefined;
          return <label key={option} className={styles.option} data-selected={mine} data-state={state}>
            <input type="radio" name={id} checked={mine} disabled={once && checked} onChange={() => setDraft(String(index))} />
            <span><Rich text={option} /></span>
          </label>;
        })}
      </div>
    </fieldset>
    {children}
    {!checked && <button type="button" className={styles.primary} disabled={selected === undefined} onClick={check}>Kiểm tra</button>}
    <div role="status">
      {checked && <p className={styles.feedback} data-state={right ? "right" : "wrong"}>
        <strong>{right ? "Đúng." : explained ? "Chưa đúng." : "Chưa đúng, em nghĩ thêm nhé."}</strong> <Rich text={explained ? item.explain : nudge} />
        {!right && !once && (explained ? " Em có thể chọn lại." : " Rồi chọn lại.")}
      </p>}
    </div>
    {checked && !explained && !once && <button type="button" className={styles.quiet} onClick={() => setAsked(true)}>Xem giải thích</button>}
    </div>
  </div>;
}

export function TextAnswer({ label, hint, value, onType, onSettle, rows = 3 }: {
  label: string; hint?: string; value: string; onType: (value: string) => void; onSettle: () => void; rows?: number;
}) {
  const id = useId();
  return <div className={styles.field}>
    <label htmlFor={id}>{label}</label>
    <textarea id={id} rows={rows} maxLength={1200} value={value} aria-describedby={hint ? `${id}-h` : undefined}
      onChange={event => onType(event.target.value)} onBlur={onSettle} />
    {hint && <p id={`${id}-h`} className={styles.hint}>{hint}</p>}
  </div>;
}
