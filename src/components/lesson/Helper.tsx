"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AI_SERVICES } from "@/lib/ai-services";
import { findHelp, nameOf, topicsOf, type Found, type Help } from "@/lib/lesson/hint";
import { helperKey } from "@/lib/lesson/submission";
import type { Lesson, Stage } from "@/lib/lesson/types";
import { Rich } from "./Rich";
import type { WorkApi } from "./work";
import styles from "./helper.module.css";

/** Chỉ bật khi máy chủ của trường có mô hình AI riêng. Mặc định tắt: trợ lí trả lời ngay trên máy học sinh, không gửi câu hỏi đi đâu. */
const MODEL = process.env.NEXT_PUBLIC_TRO_LI_AI === "1";
/** Bộ hiện công thức khá nặng, chỉ tải khi có câu trả lời từ mô hình AI. */
const AIResponseText = dynamic(() => import("@/components/learning/AIResponseText").then(m => m.AIResponseText), { ssr: false, loading: () => <p>Đang mở câu trả lời…</p> });
/** open: ý đang xem. deep: đã xin giải thích kĩ hơn. all: hiện mọi ý của bài. */
type Answer = { help: Help; open: Found | null; deep: boolean; all: boolean };

/** Trợ lí gợi ý. Học sinh phải ghi điều đã thử trước khi hỏi, nhận gợi ý trước rồi mới xem giải thích.
 * Máy tìm theo từ khoá nên có lúc hiểu chưa trúng: khi chưa chắc, trợ lí đưa danh sách ý gần nhất để học sinh tự chọn, không đoán bừa.
 * Số lần hỏi được ghi vào bài nộp để giáo viên và người nghiên cứu biết mức trợ giúp. */
export function Helper({ lesson, stage, work }: { lesson: Lesson; stage: Stage; work: WorkApi }) {
  const [open, setOpen] = useState(false), [tried, setTried] = useState(""), [stuck, setStuck] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null), [model, setModel] = useState(""), [copied, setCopied] = useState("");
  const trigger = useRef<HTMLButtonElement>(null), panel = useRef<HTMLElement>(null), result = useRef<HTMLDivElement>(null), pending = useRef<AbortController | null>(null);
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
  useEffect(() => { if (answer) result.current?.scrollIntoView({ block: "nearest" }); }, [answer]);

  const count = () => { const id = helperKey(stage); work.commit({ [id]: String(Number(work.last[id] ?? 0) + 1) }); };
  async function askModel() {
    const control = new AbortController(), timer = setTimeout(() => control.abort(), 20000);
    pending.current?.abort(); pending.current = control; setModel("");
    try {
      const response = await fetch("/api/ai/student", { method: "POST", headers: { "Content-Type": "application/json" }, signal: control.signal, body: JSON.stringify({ lesson: lesson.code, mode: "hint", messages: [{ role: "user", content: question.slice(0, 1400) }] }) });
      const data = await response.json();
      if (response.ok && !String(data.model ?? "").includes("socratic")) setModel(data.reply);
    } catch { /* Máy chủ AI bận hay mất mạng: gợi ý soạn sẵn vẫn còn đó. */ } finally { clearTimeout(timer); }
  }
  function ask() {
    const help = findHelp(lesson, stuck, tried);
    setAnswer({ help, open: help.best, deep: false, all: !help.best && !help.near.length }); count();
    if (MODEL) void askModel();
  }
  async function copyPrompt() {
    const prompt = `Em là học sinh lớp 12, đang học bài ${lesson.code.slice(1)} "${lesson.title}" (SGK Vật lí 12, Kết nối tri thức).\n${question}\nHãy hỏi em từng câu một để em tự tìm ra chỗ sai. Không đưa đáp số ngay. Nếu em vẫn sai sau ba câu, hãy giải thích ngắn gọn và nói rõ công thức, đơn vị đã dùng.`;
    try { await navigator.clipboard.writeText(prompt); setCopied("Đã chép lời nhắc."); } catch { setCopied("Trình duyệt chặn chép. Em bôi đen phần câu hỏi rồi chép tay."); }
  }
  const shown = answer?.open, near = answer ? answer.help.near.filter(x => x !== shown) : [];
  const choices = !answer ? [] : answer.all ? topicsOf(lesson).map((topic): Found => ({ kind: "topic", ...topic })).filter(x => !shown || nameOf(x) !== nameOf(shown)) : near.slice(0, shown ? 3 : 4);
  return <aside className={styles.dock} aria-label="Hỏi gợi ý">
    {open && <section ref={panel} className={styles.panel} role="dialog" aria-labelledby="hoi-goi-y">
      <header><h2 id="hoi-goi-y">Hỏi gợi ý</h2><button type="button" onClick={() => { setOpen(false); trigger.current?.focus(); }}>Đóng</button></header>
      <div className={styles.body}>
        <p>Em ghi điều đã thử trước. Trợ lí gợi ý từng bước, không làm bài thay em.</p>
        <label>Em đã thử gì?<textarea rows={2} maxLength={600} value={tried} placeholder="Ví dụ: em lấy 800 – 400 – 400 = 0." onChange={e => setTried(e.target.value)} /></label>
        <label>Em vướng ở đâu?<textarea rows={2} maxLength={600} value={stuck} placeholder="Ví dụ: vì sao phim nói còn 200 hạt?" onChange={e => setStuck(e.target.value)} /></label>
        <button type="button" className={styles.main} disabled={!ready} onClick={ask}>Xin gợi ý</button>
        <div aria-live="polite">{answer && <div ref={result} className={styles.answer}>
          {!shown && <p><b>{near.length ? "Em đang hỏi về ý nào?" : "Trợ lí chưa rõ em hỏi phần nào. Em chọn một ý của bài:"}</b></p>}
          {shown?.kind === "slip" && <>
            <p>Nhiều bạn vướng ở chỗ này: <Rich text={shown.slip.charAt(0).toLowerCase() + shown.slip.slice(1)} />.</p>
            <p className={styles.nudge}><Rich text={answer.deep ? shown.explain : shown.ask} /></p>
          </>}
          {shown?.kind === "topic" && <>
            <p><b><Rich text={shown.name} /></b></p>
            <p><Rich text={shown.text} />{shown.more && <> <Rich text={shown.more} /></>}</p>
            <p className={styles.nudge}><small>Em thử trả lời:</small> <Rich text={shown.ask} /></p>
          </>}
          {shown?.see && <p><Link href={shown.see.href}>{shown.see.label}</Link></p>}
          {choices.length > 0 && <div className={styles.choices} role="group" aria-label={answer.all ? "Mọi ý của bài" : "Các ý gần với câu hỏi"}>
            {shown && <p>{answer.all ? "Mọi ý của bài:" : "Chưa đúng điều em hỏi? Chọn ý khác:"}</p>}
            {choices.map(x => <button key={nameOf(x)} type="button" onClick={() => setAnswer({ ...answer, open: x, deep: false, all: false })}><Rich text={nameOf(x)} /></button>)}
          </div>}
          {model && <div className={styles.model}><p><b>Trả lời từ mô hình AI, có thể sai:</b></p><AIResponseText text={model} /></div>}
          <div className={styles.row}>
            {shown?.kind === "slip" && !answer.deep && <button type="button" onClick={() => { setAnswer({ ...answer, deep: true }); count(); }}>Vẫn chưa rõ, giải thích kĩ hơn</button>}
            {!answer.all && <button type="button" onClick={() => setAnswer({ ...answer, all: true })}>Xem mọi ý của bài</button>}
            <button type="button" onClick={() => { setAnswer(null); setModel(""); setTried(""); setStuck(""); }}>Hỏi câu khác</button></div>
          <p className={styles.note}>Gợi ý do nhóm đề tài soạn, máy tìm theo từ khoá. Đối chiếu SGK trang {lesson.pages} trước khi ghi vào bài.</p>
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
