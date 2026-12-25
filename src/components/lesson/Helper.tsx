"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AI_SERVICES } from "@/lib/ai-services";
import { findHint, type Hint } from "@/lib/lesson/hint";
import { helperKey } from "@/lib/lesson/submission";
import type { Lesson, Stage } from "@/lib/lesson/types";
import { Rich } from "./Rich";
import type { WorkApi } from "./work";
import styles from "./helper.module.css";

/** Bộ hiện công thức khá nặng, chỉ tải khi có câu trả lời từ mô hình AI. */
const AIResponseText = dynamic(() => import("@/components/learning/AIResponseText").then(m => m.AIResponseText), { ssr: false, loading: () => <p>Đang mở câu trả lời…</p> });
type Answer = { mode: "hint" | "explain"; written: boolean; hint?: Hint; reply?: string; sources: { id: string; text: string }[] };
/** Lời soạn sẵn của máy chủ có dấu nhấn và mã nguồn chỉ hợp với trang cũ. */
const tidy = (text: string) => text.replace(/\*\*/g, "").replace(/\s*\[H\d+\]/g, "");

/** Trợ lí gợi ý. Học sinh phải ghi điều đã thử trước khi hỏi, nhận gợi ý trước rồi mới xem giải thích.
 * Số lần hỏi được ghi vào bài nộp để giáo viên và người nghiên cứu biết mức trợ giúp. */
export function Helper({ lesson, stage, work }: { lesson: Lesson; stage: Stage; work: WorkApi }) {
  const [open, setOpen] = useState(false), [tried, setTried] = useState(""), [stuck, setStuck] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null), [busy, setBusy] = useState(false), [error, setError] = useState(""), [copied, setCopied] = useState("");
  const trigger = useRef<HTMLButtonElement>(null), panel = useRef<HTMLElement>(null), pending = useRef<AbortController | null>(null);
  const ready = tried.trim().length >= 8 && stuck.trim().length >= 5;
  const question = `Em đã thử: ${tried.trim()}\nEm hỏi: ${stuck.trim()}`;

  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector("textarea")?.focus();
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  async function ask(mode: "hint" | "explain") {
    const control = new AbortController();
    pending.current?.abort(); pending.current = control;
    setBusy(true); setError("");
    const hint = findHint(lesson, `${tried} . ${stuck}`) ?? undefined;
    const show = (next: Omit<Answer, "mode">) => {
      setAnswer({ mode, ...next });
      const id = helperKey(stage);
      work.commit({ [id]: String(Number(work.last[id] ?? 0) + 1) });
    };
    const timer = setTimeout(() => control.abort("lâu"), 15000);
    try {
      const response = await fetch("/api/ai/student", { method: "POST", headers: { "Content-Type": "application/json" }, signal: control.signal, body: JSON.stringify({ lesson: lesson.code, mode, messages: [{ role: "user", content: question.slice(0, 1400) }] }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      const written = String(data.model ?? "").includes("socratic");
      show(written && hint ? { written, hint, sources: [] } : { written, reply: written ? tidy(data.reply) : data.reply, sources: data.sources ?? [] });
    } catch (reason) {
      if (pending.current !== control) return;
      // Mất mạng hay máy chủ bận: gợi ý soạn sẵn vẫn có trong máy.
      if (hint) show({ written: true, hint, sources: [] });
      else setError(reason instanceof Error && reason.message && !control.signal.aborted && navigator.onLine ? reason.message : "Chưa tìm được gợi ý hợp với câu này. Em ghi rõ hơn phép tính hoặc câu hỏi, hoặc hỏi thầy cô.");
    } finally { clearTimeout(timer); if (pending.current === control) setBusy(false); }
  }
  async function copyPrompt() {
    const prompt = `Em là học sinh lớp 12, đang học bài ${lesson.code.slice(1)} "${lesson.title}" (SGK Vật lí 12, Kết nối tri thức).\n${question}\nHãy hỏi em từng câu một để em tự tìm ra chỗ sai. Không đưa đáp số ngay. Nếu em vẫn sai sau ba câu, hãy giải thích ngắn gọn và nói rõ công thức, đơn vị đã dùng.`;
    try { await navigator.clipboard.writeText(prompt); setCopied("Đã chép lời nhắc."); } catch { setCopied("Trình duyệt chặn chép. Em bôi đen phần câu hỏi rồi chép tay."); }
  }

  return <aside className={styles.dock} aria-label="Hỏi gợi ý">
    {open && <section ref={panel} className={styles.panel} role="dialog" aria-labelledby="hoi-goi-y">
      <header><h2 id="hoi-goi-y">Hỏi gợi ý</h2><button type="button" onClick={() => { setOpen(false); trigger.current?.focus(); }}>Đóng</button></header>
      <div className={styles.body}>
        <p>Em ghi điều đã thử trước. Trợ lí gợi ý từng bước, không làm bài thay em.</p>
        <label>Em đã thử gì?<textarea rows={2} maxLength={600} value={tried} placeholder="Ví dụ: em lấy 800 – 400 – 400 = 0." onChange={e => setTried(e.target.value)} /></label>
        <label>Em vướng ở đâu?<textarea rows={2} maxLength={600} value={stuck} placeholder="Ví dụ: vì sao phim nói còn 200 hạt?" onChange={e => setStuck(e.target.value)} /></label>
        <button type="button" className={styles.main} disabled={!ready || busy} onClick={() => ask("hint")}>{busy ? "Đang tìm gợi ý…" : "Xin gợi ý"}</button>
        {error && <p role="alert" className={styles.error}>{error}</p>}
        <div aria-live="polite">{answer && <div className={styles.answer}>
          {answer.hint ? <>
            <p>Nhiều bạn vướng ở chỗ này: <Rich text={answer.hint.slip.charAt(0).toLowerCase() + answer.hint.slip.slice(1)} />.</p>
            <p className={styles.nudge}><Rich text={answer.mode === "hint" ? answer.hint.ask : answer.hint.explain} /></p>
            {answer.hint.see && <p><Link href={answer.hint.see.href}>{answer.hint.see.label}</Link></p>}
          </> : <AIResponseText text={answer.reply ?? ""} />}
          <p className={styles.note}>{answer.written ? "Gợi ý do nhóm soạn sẵn, tìm theo từ khoá nên có lúc lệch câu hỏi." : "Trả lời từ mô hình AI, có thể sai."} Đối chiếu SGK trang {lesson.pages} trước khi ghi vào bài.</p>
          {answer.sources.length > 0 && <details><summary>Căn cứ</summary>{answer.sources.map(source => <p key={source.id}>{source.text}</p>)}</details>}
          <div className={styles.row}>{answer.mode === "hint" && <button type="button" disabled={busy} onClick={() => ask("explain")}>Vẫn chưa rõ, giải thích kĩ hơn</button>}
            <button type="button" onClick={() => { setAnswer(null); setTried(""); setStuck(""); }}>Hỏi câu khác</button></div>
        </div>}</div>
        {ready && <details className={styles.outside}><summary>Muốn hỏi Gemini hoặc ChatGPT?</summary>
          <p>Chép lời nhắc bên dưới để AI hỏi dẫn dắt em thay vì đưa đáp án. Không gửi họ tên, hình ảnh hay điểm số.</p>
          <div className={styles.row}><button type="button" onClick={copyPrompt}>Chép lời nhắc</button>{AI_SERVICES.map(s => <a key={s.id} href={s.url} target="_blank" rel="noreferrer">Mở {s.label}</a>)}</div>
          {copied && <p role="status">{copied}</p>}
        </details>}
      </div>
    </section>}
    <button ref={trigger} type="button" className={styles.trigger} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Thu gọn" : "Hỏi gợi ý"}</button>
  </aside>;
}
