"use client";

import { useState, useSyncExternalStore } from "react";
import { LESSON_LIST, LESSONS } from "@/data/lessons/all";
import { defaultItems, PERIOD_MINUTES, placesOf, planDocument, type Place, type PlanInfo, type PlanItem } from "@/lib/lesson/plan-word";
import { type LessonCode } from "@/lib/lesson/types";
import { createWordDownload, startWordDownload } from "@/lib/word-download";
import { Art } from "@/components/lesson/Art";
import { blockArt, COVER } from "@/data/lessons/art";
import styles from "./teacher.module.css";

type Draft = { off: string[]; minutes: Record<string, number>; place: Record<string, Place>; own: PlanItem[] };
type Saved = { drafts: Partial<Record<LessonCode, Draft>>; info: PlanInfo };
const BLANK: Draft = { off: [], minutes: {}, place: {}, own: [] };
const EMPTY: Saved = { drafts: {}, info: { school: "", teacher: "", klass: "", date: "", note: "", paper: true, answers: true } };
const KEY = "soan-bai.v1";
let cache: Saved | null = null;
const listeners = new Set<() => void>();
/** Bản nháp nằm trong máy của giáo viên, không gửi đi đâu. */
function read(): Saved {
  if (cache) return cache;
  try { const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}"); cache = { drafts: saved.drafts ?? {}, info: { ...EMPTY.info, ...saved.info } }; } catch { cache = EMPTY; }
  return cache;
}
function write(next: Saved) { cache = next; try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* Hết chỗ lưu: vẫn dùng được trong phiên này. */ } listeners.forEach(f => f()); }
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

const clampMinutes = (value: string) => Math.max(1, Math.min(90, Math.round(Number(value)) || 1));
export function PlanComposer({ initial }: { initial?: LessonCode }) {
  const saved = useSyncExternalStore(subscribe, read, () => EMPTY);
  const [code, setCode] = useState<LessonCode>(initial ?? "B23");
  const [busy, setBusy] = useState(false), [status, setStatus] = useState("");
  const [title, setTitle] = useState(""), [content, setContent] = useState(""), [where, setWhere] = useState<Place>("t1"), [long, setLong] = useState("5");
  const lesson = LESSONS[code], places = placesOf(lesson), draft = saved.drafts[code] ?? BLANK, info = saved.info;
  const items = [...defaultItems(lesson), ...draft.own].map(i => ({ ...i, minutes: draft.minutes[i.id] ?? i.minutes, place: draft.place[i.id] ?? i.place }));
  const chosen = items.filter(i => !draft.off.includes(i.id));
  const change = (part: Partial<Draft>) => { setStatus(""); write({ ...saved, drafts: { ...saved.drafts, [code]: { ...draft, ...part } } }); };
  const tell = (part: Partial<PlanInfo>) => write({ ...saved, info: { ...info, ...part } });
  const total = (place: Place) => chosen.filter(i => i.place === place).reduce((sum, i) => sum + i.minutes, 0);

  function add() {
    const own: PlanItem = { id: `rieng-${Math.max(0, ...draft.own.map(i => Number(i.id.slice(6)))) + 1}`, own: true, title: title.trim(), lead: content.trim() || "Theo hướng dẫn của giáo viên.", minutes: clampMinutes(long), place: places.some(p => p.id === where) ? where : "t1", product: "Sản phẩm do giáo viên quy định", teacher: "Hoạt động giáo viên tự thêm", answers: [], yc: [] };
    change({ own: [...draft.own, own] }); setTitle(""); setContent("");
  }
  async function download() {
    setBusy(true); setStatus("");
    try {
      const { Packer } = await import("docx");
      const ordered = places.flatMap(p => chosen.filter(i => i.place === p.id));
      const klass = info.klass.replace(/[^\p{L}\p{N}]/gu, "");
      startWordDownload(await createWordDownload(await Packer.toBlob(await planDocument(lesson, ordered, info)), `Ke-hoach-bai-${code.slice(1)}${klass ? `-${klass}` : ""}.docx`));
      setStatus("Đã tạo tệp Word. Xem trong mục Tải xuống của máy.");
    } catch { setStatus("Chưa tạo được tệp. Thử lại, hoặc dùng trình duyệt khác."); }
    finally { setBusy(false); }
  }

  return <div className={styles.section}>
    <div className={styles.covers} role="group" aria-label="Chọn bài">
      {LESSON_LIST.map(l => <button key={l.code} type="button" aria-pressed={l.code === code} onClick={() => { setCode(l.code); setStatus(""); }}><Art name={COVER[l.code]} plain eager wide="(max-width: 700px) 60px, 230px" /><span><small>Bài {l.code.slice(1)}</small>{l.title}</span></button>)}
    </div>
    <div className={styles.compose}>
      <div className={styles.panel}>
        {places.map(place => {
          const list = items.filter(i => i.place === place.id), minutes = total(place.id), lesson45 = place.id.startsWith("t") && place.id !== "truoc", over = minutes - PERIOD_MINUTES;
          return <section key={place.id} className={styles.slot} aria-label={place.name}>
            <h2>{place.name}<span data-over={lesson45 && over > 0 || undefined}>{lesson45 ? `${minutes}/${PERIOD_MINUTES} phút${over > 0 ? `, quá ${over} phút` : ""}` : `${minutes} phút`}</span></h2>
            <ul>{list.map(i => {
              const on = !draft.off.includes(i.id);
              return <li key={i.id} data-off={!on || undefined}>
                <label><input type="checkbox" checked={on} onChange={() => change({ off: on ? [...draft.off, i.id] : draft.off.filter(x => x !== i.id) })} />{!i.own && <Art name={blockArt(code, i.id)} plain wide="80px" />}<span><b>{i.title}</b><small>{i.own ? i.lead : i.product}</small></span></label>
                <input type="number" min={1} max={90} value={i.minutes} aria-label={`Số phút của ${i.title}`} onChange={e => change({ minutes: { ...draft.minutes, [i.id]: clampMinutes(e.target.value) } })} /><span aria-hidden="true">phút</span>
                <select value={i.place} aria-label={`Đặt ${i.title} vào`} onChange={e => change({ place: { ...draft.place, [i.id]: e.target.value as Place } })}>{places.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
                {i.own && <button type="button" className={styles.remove} aria-label={`Xoá ${i.title}`} onClick={() => change({ own: draft.own.filter(x => x.id !== i.id) })}>Xoá</button>}
              </li>;
            })}{!list.length && <li className={styles.small}>Chưa có hoạt động nào.</li>}</ul>
          </section>;
        })}
        <details className={styles.ownBox}><summary>Thêm hoạt động của thầy cô</summary>
          <div className={styles.form}>
            <label>Tên hoạt động<input value={title} maxLength={90} onChange={e => setTitle(e.target.value)} /></label>
            <label>Học sinh làm gì<input value={content} maxLength={240} onChange={e => setContent(e.target.value)} /></label>
            <div className={styles.pair}><label>Số phút<input type="number" min={1} max={90} value={long} onChange={e => setLong(e.target.value)} /></label><label>Đặt vào<select value={where} onChange={e => setWhere(e.target.value as Place)}>{places.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label></div>
            <button type="button" className={styles.ghost} disabled={title.trim().length < 3} onClick={add}>Thêm vào kế hoạch</button>
          </div>
        </details>
      </div>
      <form className={`${styles.panel} ${styles.form} ${styles.stick}`} onSubmit={e => { e.preventDefault(); void download(); }}>
        <h2>Tải bản Word</h2>
        <div className={styles.pair}><label>Lớp<input value={info.klass} maxLength={20} placeholder="12A1" onChange={e => tell({ klass: e.target.value })} /></label><label>Ngày dạy<input value={info.date} maxLength={30} placeholder="08/03/2027" onChange={e => tell({ date: e.target.value })} /></label></div>
        <label>Trường<input value={info.school} maxLength={90} onChange={e => tell({ school: e.target.value })} /></label>
        <label>Giáo viên<input value={info.teacher} maxLength={60} onChange={e => tell({ teacher: e.target.value })} /></label>
        <label>Điều cần nhớ về lớp<textarea rows={2} value={info.note} maxLength={400} placeholder="Ví dụ: 42 em, tính toán chậm, phòng không có wifi" onChange={e => tell({ note: e.target.value })} /></label>
        <label className={styles.tick}><input type="checkbox" checked={info.answers} onChange={e => tell({ answers: e.target.checked })} />Kèm đáp án</label>
        <label className={styles.tick}><input type="checkbox" checked={info.paper} onChange={e => tell({ paper: e.target.checked })} />Kèm cách làm khi thiếu máy, mất mạng</label>
        <button type="submit" className={styles.main} disabled={busy || !chosen.length}>{busy ? "Đang tạo…" : `Tải Word, ${chosen.length} hoạt động`}</button>
        <p className={styles.small} role="status">{status || "Bản nháp tự lưu trên máy này, không gửi đi đâu."}</p>
        {(draft.off.length > 0 || draft.own.length > 0 || Object.keys(draft.minutes).length > 0 || Object.keys(draft.place).length > 0) && <button type="button" className={styles.ghost} onClick={() => change(BLANK)}>Trả bài này về ban đầu</button>}
      </form>
    </div>
  </div>;
}
