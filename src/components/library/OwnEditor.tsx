"use client";

import { useEffect, useRef, useState, type FocusEvent } from "react";
import { sub, sup, type Item } from "@/lib/library/items";
import { KINDS, type Entry, type KindId } from "@/lib/library/kinds";
import { MATCH_MODES, type MatchMode } from "@/lib/library/match";
import { blankOwn, changesFrom, COMMON_FORMS, FORMS, fieldsOf, itemOf, MATCH_HINT, missing, MORE_FORMS, ownFrom, safeLink, viewOf, type Field, type Own } from "@/lib/library/own";
import { hasAnswer, ItemBody } from "./ItemView";
import styles from "./library.module.css";
import own from "./own.module.css";

const SIGNS = ["α", "β⁻", "β⁺", "γ", "λ", "Δ", "→", "·", "×", "−", "≈", "¹²C", "10⁶", "½"];
type Props = {
  /** Món của kho đang sửa, kèm nội dung gốc. */ from?: { entry: Entry; item: Item };
  /** Món tự soạn đang sửa lại. */ value?: Own; mine?: Own[]; stage?: string; onSave: (own: Own) => void; onForget?: (index: number) => void; onClose: () => void;
};
/** Khung soạn: thầy cô tự viết một món, hoặc sửa lời một món của kho. Bên cạnh là hình học sinh sẽ thấy. */
export function OwnEditor({ from, value, mine = [], stage, onSave, onForget, onClose }: Props) {
  const start = value ? (from ? { ...ownFrom(from.item), ...value } : { ...blankOwn(value.loai), ...value }) : from ? ownFrom(from.item) : null;
  const box = useRef<HTMLDialogElement>(null), last = useRef<{ node: HTMLInputElement | HTMLTextAreaElement; write: (text: string) => void } | null>(null);
  const [draft, setDraft] = useState<Own | null>(start), [open, setOpen] = useState(false), [tried, setTried] = useState(false), [seen, setSeen] = useState<string>();
  useEffect(() => { const dialog = box.current; if (dialog && !dialog.open) dialog.showModal(); }, []);
  const set = (key: string, next: unknown) => setDraft(d => d && { ...d, [key]: next }), wrong = draft ? missing(draft) : [], shown = draft ? itemOf({ ...draft, goc: undefined }, from?.item) : undefined;
  const save = () => { if (!draft) return; if (wrong.length) { setTried(true); return; } const tidy: Own = { ...draft, ...(draft.loai === "q" && { link: safeLink(draft.link) }) }; if (from) { const change = changesFrom(from.item, from.entry.id, tidy); if (change || value) onSave(change ?? { loai: tidy.loai, goc: from.entry.id }); onClose(); } else { onSave(tidy); onClose(); } };
  /* Kí hiệu chèn vào đúng chỗ con trỏ đang đứng trong ô vừa gõ. */
  const insert = (text: string) => { const now = last.current; if (!now) return; const { node } = now, a = node.selectionStart ?? node.value.length, b = node.selectionEnd ?? a; now.write(node.value.slice(0, a) + text + node.value.slice(b)); requestAnimationFrame(() => { node.focus(); node.setSelectionRange(a + text.length, a + text.length); }); };
  const track = (write: (text: string) => void) => ({ onFocus: (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => { last.current = { node: event.currentTarget, write }; } });
  const title = from ? "Sửa theo ý mình" : value ? "Sửa món của tôi" : draft ? FORMS[draft.loai]!.name : "Thầy cô muốn thêm gì?";
  return <dialog ref={box} className={`${styles.dialog} ${own.dialog}`} aria-labelledby="ten-khung" onClose={onClose}>
    <div className={styles.sheet}>
      <header><div><p>{from ? `${KINDS[from.entry.kind].name}. Bản gốc trong kho không đổi.` : stage ? `Thêm vào phần ${stage.toLowerCase()}` : "Món của tôi"}</p><h2 id="ten-khung">{title}</h2></div><button type="button" className={styles.close} onClick={() => box.current?.close()}>Đóng</button></header>
      <div className={styles.body}>
        {!draft ? <Pick mine={mine} onPick={kind => setDraft(blankOwn(kind))} onReuse={item => { onSave(item); onClose(); }} onForget={onForget} /> : <div className={own.split}>
          <form onSubmit={event => { event.preventDefault(); save(); }}>
            {fieldsOf(draft.loai).map(field => <Box key={field.key} field={field} draft={draft} set={set} track={track} />)}
            <Signs insert={insert} />
          </form>
          <section aria-label="Học sinh sẽ thấy"><h3>Học sinh sẽ thấy</h3>
            <div className={own.look}>{shown && !wrong.length ? <ItemBody item={shown} mode="xem" open={open} value={seen} onValue={setSeen} /> : <p>{wrong[0] ? `${wrong[0]}. Điền xong thì bản xem trước hiện ở đây.` : ""}</p>}</div>
            {shown && !wrong.length && hasAnswer(shown) && <button type="button" className={own.quiet} aria-pressed={open} onClick={() => setOpen(!open)}>{open ? "Cất đáp án" : "Xem đáp án"}</button>}
          </section>
        </div>}
      </div>
      {draft && <footer>
        <button type="button" className={styles.choose} onClick={save}>{from || value ? "Lưu" : "Cho vào bài dạy"}</button>
        {!from && !value && <button type="button" onClick={() => { setDraft(null); setTried(false); }}>Chọn dạng khác</button>}
        <p role="status" className={own.missing}>{tried && wrong.length ? `${wrong.join(". ")}.` : ""}</p>
      </footer>}
    </div>
  </dialog>;
}

function Pick({ mine, onPick, onReuse, onForget }: { mine: Own[]; onPick: (kind: KindId) => void; onReuse: (item: Own) => void; onForget?: (index: number) => void }) {
  const button = (kind: KindId) => <li key={kind}><button type="button" onClick={() => onPick(kind)}><b>{FORMS[kind]!.name}</b><span>{FORMS[kind]!.about}</span></button></li>;
  return <div className={own.pick}>
    <ul>{COMMON_FORMS.map(button)}</ul>
    <details><summary>Dạng khác: tình huống, trò chơi, nhiệm vụ nhóm…</summary><ul>{MORE_FORMS.map(button)}</ul></details>
    {!!mine.length && <section><h3>Món thầy cô đã soạn trên máy này</h3><ul className={own.mine}>{mine.map((item, i) => <li key={i}><button type="button" onClick={() => onReuse(item)}><b>{String(item.ten || item.cau || FORMS[item.loai]?.name)}</b><span>{FORMS[item.loai]?.name}</span></button>{onForget && <button type="button" aria-label={`Xoá món ${String(item.ten || item.cau)}`} onClick={() => onForget(i)}>Xoá</button>}</li>)}</ul></section>}
  </div>;
}

type Track = (write: (text: string) => void) => { onFocus: (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void };
function Box({ field, draft, set, track }: { field: Field; draft: Own; set: (key: string, value: unknown) => void; track: Track }) {
  const value = draft[field.key], label = <span>{field.label}{field.need ? "" : <small> không bắt buộc</small>}</span>, mode = (draft.kieu ?? "ghep") as MatchMode, hint = draft.loai === "j" && field.key === "dong" ? <small>{MATCH_HINT[mode]}</small> : field.hint && <small>{field.hint}</small>;
  if (field.as === "kieu") return <fieldset><legend>{field.label}</legend><div className={own.modes}>{(Object.keys(MATCH_MODES) as MatchMode[]).map(id => <label key={id}><input type="radio" name="kieu-ghep" checked={mode === id} onChange={() => set(field.key, id)} /><span>{MATCH_MODES[id]}</span></label>)}</div></fieldset>;
  if (draft.loai === "j" && field.key === "thua" && (mode === "xep" || mode === "nhom")) return null;
  if (field.as === "phuong-an") { const list = value as string[], put = (i: number, text: string) => set(field.key, list.map((x, k) => k === i ? text : x)); return <fieldset><legend>{field.label}</legend>{[0, 1, 2, 3].map(i => <div key={i} className={own.choice}><label title="Phương án đúng"><input type="radio" name="dung" checked={draft.dapAn === i} onChange={() => set("dapAn", i)} /><span>{"ABCD"[i]}</span></label><input value={list[i] ?? ""} maxLength={300} aria-label={`Phương án ${"ABCD"[i]}`} placeholder={i > 1 ? "Để trống nếu không cần" : ""} onChange={event => put(i, event.target.value)} {...track(text => put(i, text))} /></div>)}</fieldset>; }
  if (field.as === "dung-sai") { const list = value as { cau: string; dung: boolean; giai: string }[], put = (i: number, part: Partial<{ cau: string; dung: boolean; giai: string }>) => set(field.key, list.map((x, k) => k === i ? { ...x, ...part } : x)); return <fieldset><legend>{field.label}</legend>{list.map((y, i) => <div key={i} className={own.mark}><b>{"abcd"[i]})</b><div><input value={y.cau} maxLength={400} aria-label={`Ý ${"abcd"[i]}`} onChange={event => put(i, { cau: event.target.value })} {...track(text => put(i, { cau: text }))} /><input value={y.giai} maxLength={400} aria-label={`Vì sao ý ${"abcd"[i]} như vậy`} placeholder="Vì sao? Không bắt buộc" onChange={event => put(i, { giai: event.target.value })} {...track(text => put(i, { giai: text }))} /></div><label><input type="checkbox" checked={y.dung} onChange={event => put(i, { dung: event.target.checked })} /> đúng</label></div>)}</fieldset>; }
  if (field.as === "danh-sach") { const lines = Array.isArray(value) ? (value as string[]).join("\n") : ""; return <Lines key={field.key} label={label} hint={hint} start={lines} onLines={list => set(field.key, list)} track={track} />; }
  const text = String(value ?? ""), put = (next: string) => set(field.key, next), bad = field.as === "link" && text.trim() !== "" && !safeLink(text), kind = field.as === "link" && !bad && text.trim() ? viewOf(safeLink(text)).as : "";
  return <label className={own.box}>{label}{field.as === "doan" ? <textarea rows={["ke", "chu", "de", "dap"].includes(field.key) ? 5 : 3} maxLength={1600} value={text} onChange={event => put(event.target.value)} {...track(put)} /> : <input value={text} maxLength={field.as === "link" ? 600 : 160} inputMode={field.as === "so" ? "decimal" : field.as === "link" ? "url" : undefined} autoComplete="off" onChange={event => put(event.target.value)} {...track(put)} />}{bad ? <small role="alert">Link chưa đúng. Chép lại cả dòng địa chỉ của trang.</small> : kind ? <small>{kind === "video" ? "Video này sẽ chiếu ngay trong bài." : kind === "hinh" ? "Hình này sẽ hiện ngay trong bài." : "Học sinh bấm nút để mở trang này."}</small> : hint}</label>;
}
/** Danh sách gõ mỗi dòng một ý. Giữ nguyên chữ đang gõ, kể cả dòng trống ở cuối. */
function Lines({ label, hint, start, onLines, track }: { label: React.ReactNode; hint: React.ReactNode; start: string; onLines: (list: string[]) => void; track: Track }) {
  const [text, setText] = useState(start), put = (next: string) => { setText(next); onLines(next.split("\n").map(x => x.trim()).filter(Boolean)); };
  return <label className={own.box}>{label}<textarea rows={5} value={text} onChange={event => put(event.target.value)} {...track(put)} />{hint}</label>;
}
/** Kí hiệu hay dùng trong chương, và ô ghép kí hiệu hạt nhân từ số khối, số proton, tên nguyên tố. */
function Signs({ insert }: { insert: (text: string) => void }) {
  const [a, setA] = useState(""), [z, setZ] = useState(""), [name, setName] = useState(""), keep = (event: React.PointerEvent) => event.preventDefault();
  return <details className={own.signs}><summary>Chèn kí hiệu Vật lí</summary>
    <div>{SIGNS.map(x => <button key={x} type="button" onPointerDown={keep} onClick={() => insert(x)}>{x}</button>)}</div>
    <p><label>Số khối<input inputMode="numeric" value={a} maxLength={3} onChange={event => setA(event.target.value.replace(/\D/g, ""))} /></label><label>Số proton<input inputMode="numeric" value={z} maxLength={3} onChange={event => setZ(event.target.value.replace(/\D/g, ""))} /></label><label>Kí hiệu<input value={name} maxLength={3} onChange={event => setName(event.target.value.replace(/[^A-Za-z]/g, ""))} /></label><button type="button" disabled={!a || !name} onClick={() => insert(`${sup(a)}${z && sub(z)}${name}`)}>Chèn {a && name ? `${sup(a)}${z && sub(z)}${name}` : "²³⁵₉₂U"}</button></p>
  </details>;
}
