"use client";

import { useId, useState, type ReactNode } from "react";
import type { ArtName } from "@/data/lessons/art";
import type { Choice } from "@/lib/lesson/types";
import { Art } from "./Art";
import { Rich } from "./Rich";
import styles from "./lesson.module.css";

/** Câu hỏi một lựa chọn: chọn, kiểm tra, đọc giải thích, được sửa. */
export function Question({ item, value, onCheck, children, before, art, headingLevel = 3 }: {
  item: Choice;
  value: string | undefined;
  onCheck: (value: string) => void;
  children?: ReactNode;
  /** Lời dẫn đặt trước câu hỏi, ví dụ phần kể của một tình huống. */
  before?: ReactNode;
  art?: ArtName;
  headingLevel?: 3 | 4;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const selected = draft ?? value;
  const checked = value !== undefined && (draft === null || draft === value);
  const right = checked && value === String(item.answer);
  const Heading = `h${headingLevel}` as "h3" | "h4";
  return <div className={styles.question} data-art={!!art}>
    {art && <Art name={art} className={styles.art} />}
    <div className={styles.say}>
    {before}
    <fieldset>
      <legend><Heading className={styles.prompt}><Rich text={item.prompt} /></Heading></legend>
      <div className={styles.options}>
        {item.options.map((option, index) => {
          const mine = selected === String(index);
          const state = checked && mine ? (right ? "right" : "wrong") : undefined;
          return <label key={option} className={styles.option} data-selected={mine} data-state={state}>
            <input type="radio" name={id} checked={mine} onChange={() => setDraft(String(index))} />
            <span><Rich text={option} /></span>
          </label>;
        })}
      </div>
    </fieldset>
    {children}
    {!checked && <button type="button" className={styles.primary} disabled={selected === undefined} onClick={() => { if (selected !== undefined) { onCheck(selected); setDraft(null); } }}>Kiểm tra</button>}
    <div role="status">
      {checked && <p className={styles.feedback} data-state={right ? "right" : "wrong"}>
        <strong>{right ? "Đúng." : "Chưa đúng."}</strong> <Rich text={item.explain} />
        {!right && " Em có thể chọn lại."}
      </p>}
    </div>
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
