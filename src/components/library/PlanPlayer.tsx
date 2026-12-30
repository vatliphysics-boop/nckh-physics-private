"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Rich } from "@/components/lesson/Rich";
import { canCheck, gradeItem } from "@/lib/library/check";
import { isDone, NEED_TEXT, needOf } from "@/lib/library/gate";
import type { Item } from "@/lib/library/items";
import { asStudent, kindName, KINDS, type Entry } from "@/lib/library/kinds";
import { stepOf } from "@/lib/library/models";
import { blocksOf, decodePlan, minutesOf, type Pick } from "@/lib/library/plan";
import { STAGES } from "@/lib/lesson/types";
import { Face } from "./Library";
import { hasAnswer, ItemBody, ItemWork } from "./ItemView";
import { entryOfPick, useHash, usePicks } from "./load";
import styles from "./plan.module.css";

/** Bài làm của học sinh, lưu theo từng bài dạy trong máy của em. first: câu trả lời ở lần bấm Kiểm tra đầu tiên. */
type Work = { answers: Record<string, string>; first: Record<string, string>; seen: Record<string, boolean>; left?: Record<string, boolean>; code: string };
const NONE: Work = { answers: {}, first: {}, seen: {}, code: "" }, KEY = "bai-day.lam.v1";
let cache: Record<string, Work> | null = null;
const listeners = new Set<() => void>();
function all(): Record<string, Work> { if (!cache) { try { cache = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, Work>; } catch { cache = {}; } } return cache; }
function save(id: string, work: Work) {
  /* Giữ mười bài gần nhất. */
  const rest = Object.entries(all()).filter(([k]) => k !== id).slice(-9); cache = Object.fromEntries([...rest, [id, work]]);
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* Hết chỗ lưu: vẫn làm tiếp được. */ }
  listeners.forEach(f => f());
}
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
/** Hai bài khác nhau có thể cùng mã món tự soạn, nên bài làm lưu kèm dấu vết của nội dung. */
const mark = (text: string) => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h.toString(36); };
const still = () => () => {};
const clock = (seconds: number) => `${seconds < 0 ? "–" : ""}${Math.floor(Math.abs(seconds) / 60)}:${String(Math.abs(seconds) % 60).padStart(2, "0")}`;

export function PlanPlayer() {
  const query = useSearchParams(), hash = useHash(), asked = query.toString(), alive = useSyncExternalStore(still, () => true, () => false), plan = useMemo(() => decodePlan(new URLSearchParams(asked), hash), [asked, hash]), present = query.get("xem") === "chieu";
  const { picks, entries, key, lost } = useMemo(() => { const picks = plan.picks.filter(p => entryOfPick(p)), ids = picks.map(p => p.id), own = picks.some(p => p.own); return { picks, entries: new Map(picks.map(p => [p.id, entryOfPick(p)!])), key: ids.join(".") + (own ? `~${mark(hash)}` : ""), lost: (new URLSearchParams(asked).get("mon")?.match(/q0\d\d/g) ?? []).filter(id => !ids.includes(id)).length }; }, [plan, asked, hash]);
  const { items, ready, failed, retry } = usePicks(picks), saved = useSyncExternalStore(subscribe, () => all()[key] ?? NONE, () => NONE);
  /* Chiếu lên lớp thì vào thẳng món đầu tiên của phần Trên lớp. Phần trước giờ vẫn còn đó, bấm Quay lại là thấy. */
  const [index, setIndex] = useState(() => present ? Math.max(0, picks.findIndex(p => p.stage === "trong")) : 0), end = present ? picks.length - 1 : picks.length, at = Math.min(index, Math.max(0, end)), pick = picks[at], entry = pick && entries.get(pick.id), item: Item | undefined = pick && items[pick.id];
  const [open, setOpen] = useState(false), [shown, setShown] = useState<Record<string, string>>({}), stage = useRef<HTMLDivElement>(null), board = useRef<HTMLElement>(null);
  const change = (part: Partial<Work>) => save(key, { ...saved, ...part });
  /* Làm xong món này thì nút Tiếp mới hiện, món sau mới mở. Chiếu lên lớp, hoặc thầy cô chọn không bắt làm lần lượt, thì mở hết. */
  const free = present || query.get("mo") === "1", need = (id: string) => needOf(entries.get(id), items[id]);
  const gate = free || !ready ? -1 : picks.findIndex(p => !isDone(p.id, need(p.id), saved)), waiting = !!pick && gate === at, stuck = useStuck(pick?.id ?? "", pick?.minutes ?? 3, waiting);
  const turn = (to: number) => { setIndex(Math.max(0, Math.min(end, to))); setOpen(false); stage.current?.scrollIntoView({ block: "start" }); };
  /* Dải số dài hơn màn hình điện thoại thì luôn cuộn tới món đang làm. */
  useEffect(() => { const strip = stage.current?.querySelector<HTMLElement>("nav"), now = strip?.querySelector<HTMLElement>("[aria-current]"); if (strip && now) strip.scrollLeft = now.offsetLeft - strip.offsetLeft - strip.clientWidth / 2 + now.clientWidth / 2; }, [at]);
  /* Chiếu lên lớp mà phải cuộn thì bất tiện: món dài hơn màn thì chữ thu từng nấc cho vừa, nhỏ nhất còn 70%.
     Thầy cô đã tự phóng to trình duyệt thì thôi. Phim, hình có khung riêng nên không cần. Mô phỏng thì thu cả khung,
     và thu thêm khi lời nhận xét hiện ra làm khung dài hơn; đã thu thì không phình lại để hình khỏi nhảy. */
  const texty = !!entry && !"oaie".includes(entry.kind), lab = entry?.kind === "o";
  useLayoutEffect(() => {
    const node = board.current; if (!present || !texty || !node) return;
    const zoom = window.devicePixelRatio;
    const fit = () => { let k = 1; node.style.setProperty("--fit", "1"); if (window.devicePixelRatio > zoom * 1.05) return; while (k > .7 && document.documentElement.scrollHeight > window.innerHeight + 1) { k -= .04; node.style.setProperty("--fit", k.toFixed(2)); } };
    fit(); const late = setTimeout(fit, 350); window.addEventListener("resize", fit);
    return () => { clearTimeout(late); window.removeEventListener("resize", fit); node.style.removeProperty("--fit"); };
  }, [present, texty, at, open, item]);
  useLayoutEffect(() => {
    const node = board.current; if (!present || !lab || !node) return;
    const zoom = window.devicePixelRatio; let k = 1;
    const fit = () => { if (window.devicePixelRatio > zoom * 1.05) { node.style.setProperty("--shrink", "1"); return; } while (k > .68 && document.documentElement.scrollHeight > window.innerHeight + 1) { k -= .02; node.style.setProperty("--shrink", k.toFixed(2)); } };
    const again = () => { k = 1; node.style.setProperty("--shrink", "1"); fit(); }, watch = new ResizeObserver(fit);
    fit(); watch.observe(node); window.addEventListener("resize", again);
    return () => { watch.disconnect(); window.removeEventListener("resize", again); node.style.removeProperty("--shrink"); };
  }, [present, lab, at, item]);
  useEffect(() => {
    if (!present) return;
    const keys = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).closest("input, textarea, select, canvas, video, [role=slider]")) return;
      if (event.key === "ArrowRight" || event.key === "PageDown") { event.preventDefault(); turn(at + 1); }
      if (event.key === "ArrowLeft" || event.key === "PageUp") { event.preventDefault(); turn(at - 1); }
      if (event.key === "d" || event.key === "D") setOpen(o => !o);
    };
    window.addEventListener("keydown", keys); return () => window.removeEventListener("keydown", keys);
  });

  if (!alive && !picks.length) return <main className={styles.lost}><p role="status">Đang mở bài…</p></main>;
  if (!picks.length) return <main className={styles.lost}><h1>Link này chưa có món nào</h1><p>Có thể link bị cắt mất một đoạn khi gửi. Thầy cô mở lại trang Ghép bài dạy rồi chép link lần nữa.</p><p><Link href="/hoc-lieu">Vào kho học liệu</Link></p></main>;
  const mine = (id: string) => (present ? shown : saved.answers)[id], secret = entry?.kind === "l", heading = !entry || "ndspk".includes(entry.kind) ? "" : secret ? "Tìm lỗi trong lời giải" : entry.title;
  const next = <button type="button" className={styles.next} disabled={at >= end} onClick={() => { if (!present && pick) change({ seen: { ...saved.seen, [pick.id]: true } }); turn(at + 1); }}>{!present && at === picks.length - 1 ? "Xem kết quả" : "Tiếp"}</button>;
  const dot = (p: Pick) => { const i = picks.indexOf(p); return <button key={p.id} type="button" aria-current={i === at ? "step" : undefined} disabled={gate >= 0 && i > gate} data-done={!present && (saved.first[p.id] !== undefined || saved.seen[p.id]) || undefined} aria-label={`Món ${i + 1}: ${KINDS[entries.get(p.id)!.kind].name}`} onClick={() => turn(i)}>{i + 1}</button>; };
  /* Câu hỏi liền nhau thuộc cùng một bộ: gom vào một khung có tên, nhìn dải số là biết. */
  const blocks = blocksOf(picks), set = pick && blocks.find(b => b.set && b.picks.includes(pick));
  const dots = <nav className={styles.dots} aria-label="Các món trong bài">{blocks.map(b => b.set ? <span key={b.picks[0].id} className={styles.bundle} role="group" aria-label={`Bộ câu hỏi, ${b.picks.length} câu`}><small aria-hidden="true">Bộ câu hỏi</small>{b.picks.map(dot)}</span> : dot(b.picks[0]))}{!present && <button type="button" className={styles.finish} aria-current={at === picks.length ? "step" : undefined} onClick={() => turn(picks.length)}>Kết quả</button>}</nav>;
  return <div className={styles.player} data-present={present || undefined} ref={stage}>
    <header className={styles.top}>
      <div><p>{pick ? `${STAGES.find(s => s.id === pick.stage)!.name}. ${stepOf(plan.kieu, pick) ? `${stepOf(plan.kieu, pick)!.name}. ` : ""}Món ${at + 1} trong ${picks.length}` : "Kết quả"}</p><h1>{plan.name || "Bài dạy từ kho học liệu"}</h1></div>
      {present && pick && <Timer key={pick.id} minutes={pick.minutes} />}
      {!present && <p className={styles.whole}>{picks.length} món, khoảng {minutesOf(picks)} phút</p>}
    </header>
    {!present && dots}
    {alive && lost > 0 && <p className={styles.cut} role="alert">Thiếu {lost} món thầy cô tự soạn vì đường link bị cắt mất đuôi. Em xin thầy cô gửi lại link.</p>}
    <main className={styles.item} data-lab={lab || undefined} ref={board}>
      {pick && entry ? <>
        <p className={styles.kind}>{set && `Bộ câu hỏi, câu ${set.picks.indexOf(pick) + 1} trong ${set.picks.length}. `}{kindName(entry)}</p>{heading && <h2><Rich text={heading} /></h2>}
        {entry.href ? <div className={styles.away}><div className={styles.awayArt}><Face entry={entry} eager /></div><div><p>{entry.about}</p><a className={styles.next} href={present ? entry.href : asStudent(entry.href)} target="_blank" rel="noreferrer" onClick={() => { if (!present) change({ seen: { ...saved.seen, [pick.id]: true } }); }}>Mở ra làm</a></div></div>
          : item ? present ? <ItemBody key={pick.id} item={item} art={entry.art} mode="chieu" open={open} value={mine(pick.id)} onValue={value => setShown({ ...shown, [pick.id]: value })} />
            : <ItemWork key={pick.id} item={item} art={entry.art} value={mine(pick.id)} first={saved.first[pick.id]} onValue={value => change({ answers: { ...saved.answers, [pick.id]: value } })} onCheck={value => change({ first: { ...saved.first, [pick.id]: value } })} onSeen={() => change({ seen: { ...saved.seen, [pick.id]: true } })} />
          : failed ? <p role="alert">Chưa tải được món này. Kiểm tra mạng rồi <button type="button" className={styles.retry} onClick={retry}>thử lại</button>.</p> : !ready ? <p role="status">Đang mở…</p> : <p>Món này không còn trong kho.</p>}
      </> : <Result plan={plan.name} picks={picks.map(p => p.id)} entries={entries} items={items} work={saved} setCode={code => change({ code })} go={turn} />}
    </main>
    <footer className={styles.bar}><div>
      {present && <Link className={styles.back} href={`/giao-vien/ghep-bai`}>Thoát</Link>}
      <button type="button" className={styles.back} disabled={!at} onClick={() => turn(at - 1)}>Quay lại</button>
      {present && item && hasAnswer(item) && <button type="button" className={styles.show} aria-pressed={open} onClick={() => setOpen(!open)}>{open ? "Cất đáp án" : "Hiện đáp án"}</button>}
      {present && dots}
      {waiting ? <p className={styles.need} role="status"><b>{NEED_TEXT[need(pick.id)!]}</b>{stuck && <button type="button" className={styles.retry} onClick={() => { change({ left: { ...saved.left, [pick.id]: true } }); turn(at + 1); }}>Bị kẹt? Để lại, làm món sau</button>}</p> : (present || pick) && next}
    </div></footer>
  </div>;
}

/** Ở lại một món quá số phút dự kiến (từ 2 tới 8 phút) thì hiện lối để lại làm sau, không ai bị kẹt. */
function useStuck(id: string, minutes: number, active: boolean) {
  const [stuck, setStuck] = useState("");
  useEffect(() => { if (!active) return; const timer = setTimeout(() => setStuck(id), Math.min(8, Math.max(2, minutes)) * 60_000); return () => clearTimeout(timer); }, [id, minutes, active]);
  return active && stuck === id;
}

/** Đồng hồ đếm ngược theo số phút thầy cô đã đặt. Hết giờ thì đếm tiếp phần quá giờ, không cắt ngang lớp. */
function Timer({ minutes }: { minutes: number }) {
  const [left, setLeft] = useState(minutes * 60), [running, setRunning] = useState(false);
  useEffect(() => { if (!running) return; const tick = setInterval(() => setLeft(n => n - 1), 1000); return () => clearInterval(tick); }, [running]);
  return <div className={styles.timer} data-over={left <= 0 || undefined}><output>{clock(left)}</output><button type="button" onClick={() => setRunning(!running)}>{running ? "Dừng" : left === minutes * 60 ? "Bấm giờ" : "Chạy tiếp"}</button></div>;
}

/** Bài tự luận nhiều ý lưu chung một chuỗi, ghi ra thì tách lại a), b), c). */
const sayAll = (text: string) => { const parts = text.split(" ‖ "); return parts.length < 2 ? text.trim() : parts.map((t, i) => `${"abcdef"[i]}) ${t.trim() || "chưa làm"}`).join(" "); };
function Result({ plan, picks, entries, items, work, setCode, go }: { plan: string; picks: string[]; entries: Map<string, Entry>; items: Record<string, Item>; work: Work; setCode: (code: string) => void; go: (index: number) => void }) {
  const [note, setNote] = useState(""), [now] = useState(() => new Date());
  const rows = picks.map((id, i) => { const entry = entries.get(id)!, item = items[id], first = item ? gradeItem(item, work.first[id]) : null, last = item ? gradeItem(item, work.answers[id]) : null, text = work.answers[id] ?? ""; return { id, i, entry, first, last, text, written: first === null && text.trim().length > 0, tested: !!item && canCheck(item) }; });
  const tested = rows.filter(r => r.tested), right = tested.filter(r => r.first === 1), wrong = tested.filter(r => r.first !== null && r.first < 1), blank = tested.filter(r => r.first === null), written = rows.filter(r => r.written);
  const numbers = (list: typeof rows) => list.map(r => r.i + 1).join(", ");
  const report = [`${plan || "Bài dạy"} – mã số ${work.code || "chưa ghi"} – ${now.toLocaleDateString("vi-VN")}`, tested.length ? `Đúng ngay lần đầu ${right.length}/${tested.length} câu.` : "", wrong.length ? `Sai lần đầu: câu ${numbers(wrong)}.` : "", blank.length ? `Chưa làm: câu ${numbers(blank)}.` : "", ...written.map(r => `Câu ${r.i + 1}: ${sayAll(r.text)}`)].filter(Boolean).join("\n");
  const copy = async () => { try { await navigator.clipboard.writeText(report); setNote("Đã chép. Em dán vào tin nhắn gửi thầy cô."); } catch { setNote("Máy không cho chép tự động. Em bôi đen phần bên dưới rồi chép."); } };
  return <div className={styles.result}>
    <h2>Kết quả của em</h2>
    {!!tested.length && <p className={styles.score}><b>{right.length}/{tested.length}</b><span>câu đúng ngay lần đầu</span></p>}
    {!!wrong.length && <p>Xem lại: {wrong.map((r, k) => <span key={r.id}>{k > 0 && ", "}<button type="button" className={styles.retry} onClick={() => go(r.i)}>câu {r.i + 1}</button></span>)}. Câu nào làm lại đúng rồi thì em ghi một dòng vào vở: lần trước sai vì đâu.</p>}
    {!!blank.length && <p>Chưa làm: {blank.map((r, k) => <span key={r.id}>{k > 0 && ", "}<button type="button" className={styles.retry} onClick={() => go(r.i)}>câu {r.i + 1}</button></span>)}.</p>}
    <label className={styles.code}><span>Mã số của em</span><input value={work.code} maxLength={12} autoComplete="off" placeholder="Ví dụ: 07" onChange={event => setCode(event.target.value.replace(/[^\p{L}\p{N}-]/gu, ""))} /></label>
    <pre className={styles.report}>{report}</pre>
    <p className={styles.resultActions}><button type="button" className={styles.next} onClick={copy}>Chép để gửi thầy cô</button><button type="button" className={styles.back} onClick={() => window.print()}>In ra giấy</button></p>
    <p role="status">{note}</p>
  </div>;
}
