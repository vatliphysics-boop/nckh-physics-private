"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { STAGES, type Lesson, type Stage } from "@/lib/lesson/types";
import { tidyClass } from "@/lib/lesson/class-view";
import { blockDone, countedBlocks, CLASS_PATTERN, deploymentUrl, encodeSubmission, readableRow, stageAnswers, stageTrace, STUDENT_PATTERN, type Submission } from "@/lib/lesson/submission";
import { Art } from "./Art";
import { setIdentity, useIdentity, type WorkApi } from "./work";
import styles from "./lesson.module.css";

type Waiting = { deployment: string; body: string; at: string };
const QUEUE = "vlhn12.v1.cho";
const listeners = new Set<() => void>();
let snapshot = "";
function readQueue() { try { return localStorage.getItem(QUEUE) ?? "[]"; } catch { return snapshot || "[]"; } }
function parseQueue(text: string): Waiting[] { try { const v: unknown = JSON.parse(text); return Array.isArray(v) ? v as Waiting[] : []; } catch { return []; } }
function writeQueue(items: Waiting[]) {
  snapshot = JSON.stringify(items);
  try { localStorage.setItem(QUEUE, snapshot); } catch { /* Chỉ giữ trong lần mở này. */ }
  listeners.forEach(f => f());
}
const subscribe = (notify: () => void) => { listeners.add(notify); return () => { listeners.delete(notify); }; };

async function post(item: Waiting) {
  const response = await fetch(deploymentUrl(item.deployment), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: item.body, redirect: "follow" });
  const answer: unknown = await response.json();
  if (!answer || typeof answer !== "object" || (answer as { ok?: unknown }).ok !== true) throw new Error("Bảng tính từ chối bài nộp.");
}
/** Điện thoại mở được bảng chia sẻ thì gửi thẳng sang Zalo, khỏi chép rồi dán. */
const canShare = () => typeof navigator.share === "function", still = () => () => {};
const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
let flushing = false;
/** Gửi lần lượt các bài đang chờ. Cả lớp bấm nộp cùng lúc thì mỗi máy tự giãn ra rồi thử lại. */
async function flush() {
  if (flushing) return;
  flushing = true;
  try {
    for (const item of parseQueue(readQueue())) {
      for (let attempt = 0; attempt < 4; attempt++) {
        try {
          await post(item);
          writeQueue(parseQueue(readQueue()).filter(x => x.body !== item.body));
          break;
        } catch {
          if (attempt === 3) return;
          await pause(700 * 2 ** attempt + Math.random() * 900);
        }
      }
    }
  } finally { flushing = false; }
}

export function SubmitPanel({ lesson, stage, work, headingId }: { lesson: Lesson; stage: Stage; work: WorkApi; headingId: string }) {
  const id = useId();
  const [identity] = useIdentity();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "waiting">("idle");
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
  const share = useSyncExternalStore(still, canShare, () => false);
  const queue = parseQueue(useSyncExternalStore(subscribe, readQueue, () => "[]"));
  const blocks = countedBlocks(lesson, stage);
  const left = blocks.filter(block => !blockDone(block, work.last));
  const valid = CLASS_PATTERN.test(identity.klass) && STUDENT_PATTERN.test(identity.student);
  const answers = stageAnswers(lesson, stage, work.last);
  const empty = Object.keys(answers).length === 0;

  useEffect(() => {
    const retry = () => { void flush(); };
    if (parseQueue(readQueue()).length) retry();
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, []);

  async function submit() {
    const submission: Submission = { v: 1, id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.floor(Math.random() * 1e9)}`, lesson: lesson.code, stage,
      klass: identity.klass, student: identity.student, at: new Date().toISOString(), first: stageAnswers(lesson, stage, work.first), last: answers, ...stageTrace(lesson, stage, work) };
    const text = await encodeSubmission(submission);
    setCode(text); setCopied(false);
    if (!identity.deployment) { setState("idle"); return; }
    setState("sending");
    writeQueue([...parseQueue(readQueue()), { deployment: identity.deployment, at: submission.at, body: JSON.stringify({ ...submission, first: undefined, last: undefined, tries: undefined, days: undefined, code: text, view: readableRow(lesson, submission) }) }].slice(-12));
    await flush();
    setState(parseQueue(readQueue()).length ? "waiting" : "sent");
  }
  async function copy() {
    try { await navigator.clipboard.writeText(code); setCopied(true); }
    catch { (document.getElementById(`${id}-code`) as HTMLTextAreaElement | null)?.select(); }
  }
  return <div className={styles.submit}>
    <div className={styles.submitTop}><div>
    <h2 id={headingId} tabIndex={-1}>Nộp phần {STAGES.find(s => s.id === stage)!.name.toLowerCase()}</h2>
    <p role="status">{left.length === 0 ? "Em đã làm xong mọi hoạt động của phần này." : `Còn ${left.length} hoạt động chưa xong. Em vẫn nộp được, và nộp lại khi làm thêm.`}</p>
    {left.length > 0 && <ul className={styles.left}>{left.map(block => <li key={block.id}><a href={`#${block.id}`}>{block.title}</a></li>)}</ul>}
    </div><Art name="nop-bai" plain /></div>
    <div className={styles.who}>
      <label htmlFor={`${id}-k`}>Lớp<input id={`${id}-k`} value={identity.klass} maxLength={24} autoComplete="off" placeholder="12A1" onChange={e => setIdentity({ klass: tidyClass(e.target.value) })} /></label>
      <label htmlFor={`${id}-s`}>Mã số của em<input id={`${id}-s`} value={identity.student} maxLength={24} autoComplete="off" placeholder="07" onChange={e => setIdentity({ student: e.target.value.replace(/\s+/g, "") })} /></label>
      <button type="button" className={styles.primary} disabled={!valid || empty || state === "sending"} onClick={submit}>{state === "sending" ? "Đang nộp…" : identity.deployment ? "Nộp cho thầy cô" : "Lấy mã kết quả"}</button>
    </div>
    <p className={styles.hint}>Dùng mã số thầy cô phát. Không ghi họ tên, số điện thoại hay email. <Link href="/bai-hoc/nhat-ki">Xem lại nhật kí tự học của em</Link></p>
    <div role="status">
      {state === "sent" && <p className={styles.feedback} data-state="right"><strong>Đã nộp.</strong> Bài đã vào bảng tính của thầy cô. Em có thể nộp lại nếu làm thêm.</p>}
      {(state === "waiting" || (state === "idle" && queue.length > 0)) && <p className={styles.feedback} data-state="note"><strong>Chưa gửi được vì mạng.</strong> Bài vẫn được giữ trên máy và sẽ tự gửi khi có mạng. Cần nộp gấp thì gửi mã bên dưới qua Zalo.</p>}
    </div>
    {code && (state !== "sent") && state !== "sending" && <div className={styles.code}>
      <label htmlFor={`${id}-code`}>{share ? "Mã kết quả. Bấm Gửi cho thầy cô, chọn Zalo rồi chọn nhóm lớp." : "Mã kết quả. Sao chép cả đoạn rồi gửi cho thầy cô."}</label>
      <textarea id={`${id}-code`} readOnly rows={3} value={code} onFocus={e => e.currentTarget.select()} />
      <div className={styles.actions}>
        {share && <button type="button" className={styles.primary} onClick={() => { navigator.share({ text: code }).catch(() => { /* Em đóng bảng chia sẻ: mã vẫn nằm trên màn hình. */ }); }}>Gửi cho thầy cô</button>}
        <button type="button" className={share ? styles.quiet : styles.primary} onClick={copy}>{copied ? "Đã sao chép" : "Sao chép mã"}</button>
      </div>
    </div>}
  </div>;
}
