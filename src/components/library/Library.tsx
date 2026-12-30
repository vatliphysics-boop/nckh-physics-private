"use client";

import { useDeferredValue, useEffect, useMemo, useState, type MouseEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Art } from "@/components/lesson/Art";
import { Rich } from "@/components/lesson/Rich";
import type { ArtName } from "@/data/lessons/art";
import { DECKS, isDeck, kindName, KINDS, LEVELS, SHELF_ART, SHELVES, TOPICS, type Entry, type KindId, type Level, type Shelf, type TopicId } from "@/lib/library/kinds";
import { MODELS, MODEL_IDS, isModel, modelsFor, stepsFor, type ModelId, type ModelStep } from "@/lib/library/models";
import { minutesOf } from "@/lib/library/plan";
import { LESSON_CODES } from "@/lib/lesson/types";
import { FORM_IDS, isForm, isQuestion } from "@/lib/library/bank";
import { basket, useBasket } from "./basket";
import { ItemDialog } from "./ItemDialog";
import { ALL_ENTRIES, ENTRIES } from "./load";
import { QuestionBank, SECTIONS } from "./QuestionBank";
import styles from "./library.module.css";
import { tuGoc } from "@/lib/goc-web";

const fold = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
/* Trong mỗi ngăn, phim trọn vẹn và hoạt động lớn của bài đứng trước các món nhỏ. Câu hỏi nằm riêng trong Bộ câu hỏi, không lẫn vào các thẻ. */
const whole = (e: Entry) => e.kind === "e" ? 0 : 1, inBank = (e: Entry) => e.shelf === "cau-hoi", BANK = ALL_ENTRIES.filter(inBank), SORTED = ALL_ENTRIES.filter(e => !inBank(e)).sort((a, b) => whole(a) - whole(b)), QUESTIONS = BANK.filter(isQuestion).length;
const shelfName = (id: Shelf) => id === "cau-hoi" ? "Bộ câu hỏi" : SHELVES[id];
const WORDS = new Map(ALL_ENTRIES.map(e => [e.id, fold(`${e.title} ${e.about} ${kindName(e)} ${SHELVES[e.shelf]} ${e.topic ? TOPICS[e.topic].name : ""}`)]));
const stepAt = (model: ModelId | "", at: string): ModelStep | undefined => model ? (MODELS[model].steps as ModelStep[])[Number(at) - 1] : undefined;
/** Món nào hợp kiểu dạy nào, tính một lần. */
const FITS = new Map(ALL_ENTRIES.map(e => [e.id, modelsFor(e)]));
/** Bước khuôn chung của bài học chỉ hiện khi đang xem theo một kiểu dạy. */
const inModel = (entry: Entry, model: ModelId | "", at: string) => { if (entry.step && !model) return false; const step = stepAt(model, at); return !model || (step ? stepsFor(entry, model).includes(step) : FITS.get(entry.id)!.includes(model)); };
/** Chọn kiểu dạy thì món xếp theo thứ tự các bước của tiết, để đọc từ trên xuống là thấy cả tiến trình. */
const byStep = (list: Entry[], model: ModelId | "") => { if (!model) return list; const steps = MODELS[model].steps as ModelStep[], at = new Map(list.map(e => { const first = stepsFor(e, model)[0]; return [e.id, first ? steps.indexOf(first) : steps.length]; })); return [...list].sort((a, b) => at.get(a.id)! - at.get(b.id)!); };
const WHEN = { truoc: "Ở nhà", trong: "Trên lớp", sau: "Sau giờ" };
const SHELF_IDS = Object.keys(SHELVES) as Shelf[], STEP = 24;
/** Món chữ: mặt thẻ in luôn nội dung, đọc lướt là chọn được. */
const TEXT_KINDS = "ndslrpkfj";
type Filter = { bai: string; loai: string; kieu: string; buoc: string; dang: string; muc: string; "chu-de": string; tim: string; "tat-ca": string; mon: string };
const NAMES = ["bai", "loai", "kieu", "buoc", "dang", "muc", "chu-de", "tim", "tat-ca", "mon"] as const;
const url = (filter: Partial<Filter>) => { const query = new URLSearchParams(NAMES.flatMap(name => filter[name] ? [[name, filter[name]]] : [])).toString(); return query ? `/hoc-lieu?${query}` : "/hoc-lieu"; };

export function Face({ entry, eager }: { entry: Entry; eager?: boolean }) {
  /* eslint-disable-next-line @next/next/no-img-element -- hình nhỏ đã nén sẵn */
  if (entry.art.startsWith("hn/")) return <span className={styles.nucleus}><img src={`/kho/hat-nhan/${entry.art.slice(3)}.webp`} alt="" width={360} height={360} loading={eager ? "eager" : "lazy"} decoding="async" /></span>;
  /* eslint-disable-next-line @next/next/no-img-element -- ảnh nhỏ đã nén sẵn */
  if (entry.art.startsWith("ba-chieu/")) return <span className={styles.shot}><img src={`/kho/${entry.art}.webp`} alt="" width={480} height={270} loading={eager ? "eager" : "lazy"} decoding="async" /></span>;
  /* eslint-disable-next-line @next/next/no-img-element -- ảnh nhỏ đã nén sẵn */
  if (entry.art.startsWith("bai-giang")) return <span className={styles.shot} data-play><img src={`/videos/${entry.art}.webp`} alt="" width={480} height={270} loading={eager ? "eager" : "lazy"} decoding="async" /></span>;
  /* eslint-disable-next-line @next/next/no-img-element -- ảnh nhỏ đã nén sẵn */
  if (entry.art.startsWith("nkh/")) return <span className={styles.shot} data-face><img src={`/nha-khoa-hoc/${entry.art.slice(4)}.webp`} alt="" width={480} height={600} loading={eager ? "eager" : "lazy"} decoding="async" /></span>;
  if (TEXT_KINDS.includes(entry.kind)) return <span className={styles.words} data-kind={entry.kind} data-size={entry.title.length < 34 ? "l" : entry.title.length < 80 ? "m" : "s"}><span><Rich text={entry.title} /></span></span>;
  return <span className={styles.shot}><Art name={entry.art as ArtName} plain eager={eager} wide="(max-width: 700px) 45vw, 280px" /></span>;
}
const place = (entry: Entry) => entry.lesson ? `Bài ${entry.lesson}` : "Cả chương";

/** 1453 viết thành 1 453, đúng lối viết số trong sách. */
const tachNghin = (n: number) => n.toLocaleString("vi-VN").replace(/\./g, "\u00a0");
const CARDS = ENTRIES.filter(e => isDeck(e.kind)).length;
/** Số ghi dưới mỗi ngăn: thẻ của một bộ đếm là một bộ. */
const shelfCount = (id: Shelf) => { const list = ENTRIES.filter(e => e.shelf === id), loose = list.filter(e => !isDeck(e.kind)).length, sets = new Set(list.filter(e => isDeck(e.kind)).map(e => e.kind)).size; return `${tachNghin(loose)} học liệu${sets ? `, ${sets} bộ thẻ` : ""}`; };
export function Library() {
  const query = useSearchParams(), filter = Object.fromEntries(NAMES.map(name => [name, query.get(name) ?? ""])) as Filter;
  const saved = useBasket(), chosen = new Set(saved.now.picks.map(p => p.id));
  const [search, setSearch] = useState(filter.tim), words = fold(useDeferredValue(search).trim());
  const lesson = Number(filter.bai.slice(1)) || 0;
  /* Bộ câu hỏi lọc theo mục (bài, chủ đề), dạng câu và mức độ. Link cũ chỉ ghi dạng câu thì cũng mở vào đây. */
  const form = isForm(filter.dang) || filter.dang === "e" ? filter.dang : "", hard = filter.muc in LEVELS ? filter.muc : "", shelf: Shelf | "" = filter.loai in SHELVES ? filter.loai as Shelf : form && form !== "e" ? "cau-hoi" : "", bank = shelf === "cau-hoi";
  const part = filter["chu-de"], section = bank && lesson ? SECTIONS.get(lesson)?.find(s => s.key === part) : undefined;

  /* Mỗi hàng lọc chỉ đưa ra lựa chọn còn món, nên không bao giờ bấm vào ngõ cụt. */
  const model: ModelId | "" = isModel(filter.kieu) ? filter.kieu : "", step = stepAt(model, filter.buoc), at_ = step ? filter.buoc : "";
  const inLesson = useMemo(() => byStep(SORTED.filter(e => (!lesson || e.lesson === lesson || (e.lesson === 0 && e.kind !== "e")) && inModel(e, model, at_)), model), [lesson, model, at_]);
  const inShelf = useMemo(() => inLesson.filter(e => !shelf || e.shelf === shelf), [inLesson, shelf]);
  const kinds = useMemo(() => [...new Set(inShelf.map(e => e.kind))], [inShelf]), kind = kinds.includes(filter.dang as KindId) ? filter.dang : "";
  const inKind = useMemo(() => inShelf.filter(e => !kind || e.kind === kind), [inShelf, kind]);
  const topics = useMemo(() => (Object.keys(TOPICS) as TopicId[]).filter(t => inKind.some(e => e.topic === t)), [inKind]), topic = topics.includes(filter["chu-de"] as TopicId) ? filter["chu-de"] : "";
  const levels = useMemo(() => (Object.keys(LEVELS) as Level[]).filter(l => inKind.some(e => e.level === l)), [inKind]), level = levels.includes(filter.muc as Level) ? filter.muc : "";
  const matched = useMemo(() => inKind.filter(e => (!topic || e.topic === topic) && (!level || e.level === level) && (!words || words.split(/\s+/).every(w => WORDS.get(e.id)!.includes(w)))), [inKind, topic, level, words]);
  /* Thẻ hạt nhân, thẻ khái niệm gom thành từng bộ. Mở bộ ra mới thấy từng thẻ. */
  const deck = isDeck(kind) ? kind : "", cards = useMemo(() => deck ? matched : matched.filter(e => !isDeck(e.kind)), [matched, deck]);
  const decks = deck || bank ? [] : (Object.keys(DECKS) as (keyof typeof DECKS)[]).map(id => ({ id, n: matched.filter(e => e.kind === id).length })).filter(d => d.n);
  const hits = useMemo(() => byStep(BANK.filter(e => inModel(e, model, at_) && (!words || words.split(/\s+/).every(w => WORDS.get(e.id)!.includes(w)))), model), [model, at_, words]);
  const asked = useMemo(() => hits.filter(e => (!lesson || e.lesson === lesson) && (form ? e.kind === form : e.kind !== "e") && (!section || (!!e.topic && section.topics.includes(e.topic))) && (!hard || e.level === hard)), [hits, lesson, form, section, hard]);
  const shown = bank ? asked : cards;
  const place_ = [filter.bai, shelf, model, at_, kind, topic, level, words].join("|"), [more, setMore] = useState({ at: place_, count: STEP }), count = more.at === place_ ? more.count : STEP;
  const gallery = !shelf && !lesson && !model && !words && !kind && !topic && !level && !filter["tat-ca"];

  const go = (next: Partial<Filter>, replace = false) => window.history[replace ? "replaceState" : "pushState"](null, "", tuGoc(url(next)));
  const link = (next: Partial<Filter>) => ({ href: url(next), onClick: (event: MouseEvent) => { if (event.metaKey || event.ctrlKey || event.shiftKey) return; event.preventDefault(); go(next); if (gallery) window.scrollTo({ top: 0 }); } });
  const way = { kieu: model, buoc: at_ }, base: Partial<Filter> = { bai: lesson ? `B${lesson}` : "", loai: shelf, tim: search, ...way };
  const narrow = (part: Partial<Filter>) => go({ ...base, dang: kind, muc: level, "chu-de": topic, "tat-ca": "1", ...part });
  const clear = () => { setSearch(""); go({}); };
  /* Ghi từ khoá vào địa chỉ trang sau khi ngừng gõ, để nút lùi và link gửi đi giữ đúng chỗ. */
  useEffect(() => { if (search === filter.tim) return; const wait = setTimeout(() => window.history.replaceState(null, "", tuGoc(url({ ...filter, tim: search, mon: "" }))), 400); return () => clearTimeout(wait); });

  const open = filter.mon && ENTRIES.find(e => e.id === filter.mon && !e.href), at = open ? shown.findIndex(e => e.id === open.id) : -1, steps = shown.filter(e => !e.href);
  const here: Partial<Filter> = bank ? { bai: base.bai, loai: "cau-hoi", tim: search, ...way, dang: form, muc: hard, "chu-de": section?.key ?? "" } : { ...base, dang: kind, muc: level, "chu-de": topic, "tat-ca": gallery ? "" : "1" };
  /* Ở các trang thẻ, mọi câu hỏi khớp chỗ đang lọc gom vào đúng một thẻ. */
  const questions = bank || shelf || kind ? 0 : hits.filter(e => isQuestion(e) && (!lesson || e.lesson === lesson) && (!topic || e.topic === topic) && (!level || e.level === level)).length;
  const beside = (by: number) => { const i = steps.findIndex(e => e.id === filter.mon), next = i < 0 ? undefined : steps[i + by]; return next && (() => go({ ...here, mon: next.id }, true)); };

  return <div className={styles.library}>
    <div className={styles.filters} data-bank={bank || undefined}>
      {bank && <div className={styles.bankTitle}><a {...link({})}>Về các ngăn</a><h2>Bộ câu hỏi</h2></div>}
      <nav aria-label="Lọc theo bài" className={styles.pills}>
        <a {...link({ loai: shelf, tim: search, "tat-ca": gallery ? "" : "1", ...way })} aria-current={!lesson ? "true" : undefined}>Cả chương</a>
        {LESSON_CODES.map(code => <a key={code} {...link({ bai: code, loai: shelf, tim: search, ...way })} aria-current={lesson === Number(code.slice(1)) ? "true" : undefined}>Bài {code.slice(1)}</a>)}
      </nav>
      <label className={styles.search}><span className="sr-only">Tìm học liệu</span><input type="search" value={search} placeholder="Tìm: chu kì, PET, cobalt…" onChange={event => setSearch(event.target.value)} /></label>
    </div>
    {gallery ? <ul className={styles.kinds}>
      {SHELF_IDS.map((id, index) => <li key={id}><a {...link({ loai: id })}><Art name={SHELF_ART[id]} plain eager={index < 4} wide="(max-width: 700px) 45vw, 280px" /><b>{shelfName(id)}</b><span>{id === "cau-hoi" ? `${tachNghin(QUESTIONS)} câu, ${FORM_IDS.length} dạng` : shelfCount(id)}</span></a></li>)}
      <li><a {...link({ "tat-ca": "1" })} className={styles.every}><b>{tachNghin(ENTRIES.length)}</b><span>{tachNghin(QUESTIONS)} câu hỏi, {tachNghin(CARDS)} thẻ, {tachNghin(ENTRIES.length - QUESTIONS - CARDS)} học liệu khác. Xem tất cả</span></a></li>
      <li className={styles.byModel}><p className={styles.ready}><b>Không muốn chọn từng món?</b> <Link href="/giao-vien/bai-dung-san">Mở bài dạy dựng sẵn</Link></p><h2>Hoặc tìm món theo kiểu dạy</h2><nav aria-label="Tìm theo kiểu dạy" className={styles.chips}>{MODEL_IDS.map(id => <a key={id} {...link({ kieu: id })} title={MODELS[id].line}>{MODELS[id].name}</a>)}</nav></li>
    </ul> : <>
      {model && <div className={styles.model}>
        <p><b>{MODELS[model].name}.</b> {step ? <>{WHEN[step.stage]}: {step.how}</> : MODELS[model].line}</p>
        <nav aria-label={`Các bước của kiểu ${MODELS[model].name}`} className={styles.chips}><a {...link({ ...base, buoc: "", "tat-ca": "1" })} aria-current={!step ? "true" : undefined}>Mọi bước</a>{(MODELS[model].steps as ModelStep[]).map((s, i) => <a key={s.name} {...link({ bai: base.bai, kieu: model, buoc: String(i + 1), tim: search })} aria-current={s === step ? "true" : undefined}>{i + 1}. {s.name}</a>)}</nav>
        <p className={styles.ways}><Link href={`/giao-vien/kieu-day#${model}`}>Kiểu này dạy thế nào?</Link><Link href={`/giao-vien/bai-dung-san?${base.bai ? `bai=${base.bai.slice(1)}&` : ""}kieu=${model}`}>Xem ba bản dựng sẵn</Link></p>
      </div>}
      {bank ? <QuestionBank hits={hits} shown={asked} lesson={lesson} section={section} dang={form} level={hard} here={here} link={link} go={go} chosen={chosen} searching={search.trim()} /> : <>
      <nav aria-label="Lọc theo ngăn" className={styles.chips}>
        <a {...link({ bai: base.bai, tim: search, "tat-ca": "1", ...way })} aria-current={!shelf ? "true" : undefined}>Mọi ngăn</a>
        {SHELF_IDS.filter(id => id === shelf || id === "cau-hoi" || inLesson.some(e => e.shelf === id)).map(id => <a key={id} {...link({ bai: base.bai, loai: id, tim: search, ...way })} aria-current={shelf === id ? "true" : undefined}>{shelfName(id)}</a>)}
      </nav>
      <div className={styles.narrow}>
        <label><span>Kiểu dạy</span><select value={model} onChange={event => go({ ...base, kieu: event.target.value, buoc: "", "tat-ca": "1" })}><option value="">Mọi kiểu dạy</option>{MODEL_IDS.map(id => <option key={id} value={id}>{MODELS[id].name}</option>)}</select></label>
        {kinds.length > 1 && <label><span>Dạng</span><select value={kind} onChange={event => narrow({ dang: event.target.value, muc: "", "chu-de": "" })}><option value="">Mọi dạng</option>{kinds.map(k => <option key={k} value={k}>{kindName({ kind: k })} ({inShelf.filter(e => e.kind === k).length})</option>)}</select></label>}
        {topics.length > 1 && <label><span>Chủ đề</span><select value={topic} onChange={event => narrow({ "chu-de": event.target.value })}><option value="">Mọi chủ đề</option>{topics.map(t => <option key={t} value={t}>{TOPICS[t].name}</option>)}</select></label>}
        {levels.length > 1 && <label><span>Mức độ</span><select value={level} onChange={event => narrow({ muc: event.target.value })}><option value="">Mọi mức độ</option>{levels.map(l => <option key={l} value={l}>{LEVELS[l]}</option>)}</select></label>}
        <p role="status">{tachNghin(shown.length)} {deck ? "thẻ" : "học liệu"}{decks.length > 0 && `, ${decks.length} bộ thẻ`}{questions > 0 && ", 1 bộ câu hỏi"}. {deck && <><a {...link({ bai: base.bai, loai: shelf, tim: search, ...way })}>Cất bộ thẻ</a> </>}<a href="/hoc-lieu" onClick={event => { event.preventDefault(); clear(); }}>Về các ngăn</a></p>
      </div>
      <div><ul className={styles.cards}>{questions > 0 && <li><a {...link({ bai: base.bai, loai: "cau-hoi", tim: search, "chu-de": lesson ? topic : "", muc: level, ...way })} className={styles.card}><span className={styles.shot}><Art name="quiz-nhanh" plain eager wide="(max-width: 700px) 45vw, 280px" /></span><span className={styles.text}><small>{lesson ? `Bài ${lesson}` : "Cả chương"}</small><b>Bộ câu hỏi: {tachNghin(questions)} câu</b><span className={styles.about}>Chọn đáp án, đúng sai, trả lời ngắn, ghép, tự luận, xếp sẵn theo mục.</span></span><span className={styles.openBank}>Mở bộ câu hỏi</span></a></li>}{decks.map(({ id, n }) => <li key={id}><a {...link({ bai: base.bai, loai: KINDS[id].shelf, dang: id, tim: search, "chu-de": topic, ...way })} className={styles.card}><span className={styles.shot}><Art name={KINDS[id].art} plain eager wide="(max-width: 700px) 45vw, 280px" /></span><span className={styles.text}><small>{lesson ? `Bài ${lesson}` : "Cả chương"}</small><b>{DECKS[id].name}: {tachNghin(n)} thẻ</b><span className={styles.about}>{DECKS[id].about}</span></span><span className={styles.openBank}>Mở bộ thẻ</span></a></li>)}{shown.slice(0, count).map((entry, index) => {
        const picked = chosen.has(entry.id), textual = TEXT_KINDS.includes(entry.kind), name = entry.href ? (entry.shelf === "in" || entry.shelf === "ngoai" ? "" : SHELVES[entry.shelf]) : kindName(entry);
        const body = <><Face entry={entry} eager={index < 4} /><span className={styles.text}>
          <small>{[name, !lesson && (name ? place(entry).toLowerCase() : place(entry))].filter(Boolean).join(", ")}</small>
          {textual ? <span className={styles.topic}>{entry.topic && TOPICS[entry.topic].name}</span> : <><b><Rich text={entry.title} /></b><span className={styles.about}><Rich text={entry.about} /></span></>}
        </span>{entry.level && <span className={styles.level}><span className="sr-only">Mức độ: </span>{LEVELS[entry.level]}</span>}</>;
        return <li key={entry.id} data-picked={picked}>
          {!entry.href ? <a {...link({ ...here, mon: entry.id })} className={styles.card}>{body}</a>
            : /^https?:|\.(pdf|html)$/.test(entry.href) ? <a href={entry.href} target="_blank" rel="noreferrer" className={styles.card}>{body}<span className="sr-only"> (mở trang mới)</span></a> : <Link href={entry.href} className={styles.card}>{body}</Link>}
          <button type="button" className={styles.add} aria-pressed={picked} onClick={() => basket.toggle(entry.id)}>{picked ? "Đã chọn" : "Chọn"}<span className="sr-only">: {entry.title}</span></button>
        </li>;
      })}</ul></div>
      {shown.length > count && <p className={styles.more}><button type="button" onClick={() => setMore({ at: place_, count: count + STEP })}>Xem thêm {Math.min(STEP, shown.length - count)} món</button><span>Đang hiện {count} trong {shown.length}</span></p>}
      {!shown.length && !questions && !decks.length && <p className={styles.empty}>Chưa có học liệu nào khớp. Thử một từ ngắn hơn, hoặc <a href="/hoc-lieu" onClick={event => { event.preventDefault(); clear(); }}>quay về các ngăn</a>.</p>}
      </>}
    </>}
    {!!chosen.size && <div className={styles.basket} role="region" aria-label="Bài dạy đang ghép"><p><b>{chosen.size} món</b><span>{minutesOf(saved.now.picks)} phút</span></p><Link href="/giao-vien/ghep-bai">Ghép thành bài dạy</Link></div>}
    {open && <ItemDialog key={open.id} entry={open} picked={chosen.has(open.id)} onClose={() => go(here)} onBack={at >= 0 ? beside(-1) : undefined} onNext={at >= 0 ? beside(1) : undefined} />}
  </div>;
}
