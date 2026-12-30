"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Art } from "@/components/lesson/Art";
import { Rich } from "@/components/lesson/Rich";
import { QrCode } from "@/components/teacher/QrCode";
import teacher from "@/components/teacher/teacher.module.css";
import { COVER } from "@/data/lessons/art";
import type { Item } from "@/lib/library/items";
import { kindName, type Entry } from "@/lib/library/kinds";
import { composeModel, isModel, MODEL_IDS, MODELS, type ModelId, type ModelStep } from "@/lib/library/models";
import { canChange } from "@/lib/library/own";
import { formsIn } from "@/lib/library/bank";
import { blocksOf, cleanMinutes, compose, decodePlan, kindIdOf, minutesOf, planLink, RECIPES, samePlan as same, STAGE_IDS, type Pick } from "@/lib/library/plan";
import type { Sheet } from "@/lib/library/plan-docx";
import { STAGES, type LessonCode, type Stage } from "@/lib/lesson/types";
import { createWordDownload, startWordDownload } from "@/lib/word-download";
import { basket, useBasket } from "./basket";
import { toPng } from "./download";
import { pictureOf } from "./picture";
import { ItemDialog } from "./ItemDialog";
import { Face } from "./Library";
import { ALL_ENTRIES, entryOf, entryOfPick, loadPicks, useHash } from "./load";
import { OwnEditor } from "./OwnEditor";
import styles from "./plan.module.css";
import { tuGoc } from "@/lib/goc-web";

/** Dài hơn mức này thì mã QR dày đặc, máy khó quét; dài hơn mức sau thì có ứng dụng nhắn tin cắt mất đuôi. */
const QR_MAX = 900, CHAT_MAX = 2000;
export function PlanBuilder() {
  const saved = useBasket(), plan = saved.now, picks = plan.picks, query = useSearchParams(), hash = useHash(), sent = decodePlan(new URLSearchParams(query.toString()), hash);
  const [seed, setSeed] = useState(0), [recipe, setRecipe] = useState<number | null>(null), [note, setNote] = useState(""), [busy, setBusy] = useState(false), [look, setLook] = useState<string | null>(null), [skip, setSkip] = useState(false), [qr, setQr] = useState(false), [inOrder, setInOrder] = useState(true), [edit, setEdit] = useState<string | null>(null), [wide, setWide] = useState<string | null>(null), [back, setBack] = useState<{ text: string; restore: () => void } | null>(null);
  /* writing: đang soạn món mới cho giai đoạn nào. fixing: đang sửa lời món nào. frame: kiểu dạy chọn trước khi lấy bài mẫu. */
  const [writing, setWriting] = useState<Stage | null>(null), [fixing, setFixing] = useState<{ pick: Pick; from?: { entry: Entry; item: Item } } | null>(null), [frame, setFrame] = useState<ModelId | "">(isModel(query.get("kieu")) && !query.get("mon") ? query.get("kieu") as ModelId : "");
  const asked = isModel(query.get("kieu")) && !query.get("mon") ? query.get("kieu") as ModelId : null, offer = asked && picks.length > 0 && plan.kieu !== asked && !skip;
  const model = isModel(plan.kieu) ? MODELS[plan.kieu] : null, stepsIn = (stage: Stage) => ((model?.steps ?? []) as ModelStep[]).filter(s => s.stage === stage);
  const origin = typeof window === "undefined" ? "" : window.location.origin, link = planLink(`${origin}${tuGoc("/bai-day")}`, plan, inOrder ? "" : "&mo=1"), known = saved.kept.some(k => same(k, plan));
  const waiting = sent.picks.length > 0 && !skip && !same(sent, plan);
  /** Lỡ tay thì lấy lại được: ghi lại bài trước khi bỏ món, đổi bộ hay xoá bài đã cất. */
  const undoable = (text: string, act: () => void) => { const restore = basket.mark(); act(); setBack({ text, restore }); };
  const start = (index: number, next = 0, kieu: string | undefined = frame || undefined) => { setRecipe(index); setSeed(next); basket.open(isModel(kieu) ? composeModel(ALL_ENTRIES, RECIPES[index].lesson, kieu, next) : compose(ALL_ENTRIES, RECIPES[index], next)); setNote(""); };
  /** Sửa lời một món. Món của kho thì phải có nội dung gốc trong tay mới biết đổi chỗ nào. */
  const rewrite = async (pick: Pick) => { const source = pick.own?.goc ?? (pick.own ? "" : pick.id), entry = source ? entryOf(source) : undefined; if (!entry) { setFixing({ pick }); return; } try { const items = await loadPicks([{ ...pick, id: source, own: undefined }]); if (items[source]) setFixing({ pick, from: { entry, item: items[source] } }); } catch { setNote("Chưa mở được món này. Kiểm tra mạng rồi thử lại."); } };
  const copy = async (text: string, done: string) => { try { await navigator.clipboard.writeText(text); setNote(done); } catch { setNote(`Chép tay link này: ${text}`); } };
  async function word(forTeacher: boolean) {
    setBusy(true); setNote("");
    try {
      const [{ Packer }, { planDocx }, items] = await Promise.all([import("docx"), import("@/lib/library/plan-docx"), loadPicks(picks)]), sheets = new Map<string, Sheet>();
      for (const pick of picks) {
        const entry = entryOfPick(pick); if (!entry) continue;
        const item = items[pick.id], from = pictureOf(item, forTeacher);
        const image = from ? await toPng(from.src, from.wide).then(async x => ({ data: await x.blob.arrayBuffer(), width: x.width, height: x.height }), () => undefined) : undefined;
        sheets.set(pick.id, { entry, item, minutes: pick.minutes, picture: image });
      }
      startWordDownload(await createWordDownload(await Packer.toBlob(await planDocx(plan, sheets, forTeacher, origin)), forTeacher ? "Bai-day-ban-giao-vien.docx" : "Phieu-hoc-tap.docx"));
      setNote("Đã tạo tệp Word. Xem trong mục Tải xuống của máy.");
    } catch { setNote("Chưa tạo được tệp. Kiểm tra mạng rồi thử lại."); }
    finally { setBusy(false); }
  }

  /** Một món trong danh sách; câu hỏi nằm trong bộ cũng dùng chung dòng này. at: thứ tự trong khối, of: số món của khối. */
  const row = (pick: Pick, at: number, of: number) => { const entry = entryOfPick(pick); if (!entry) return null; return <li key={pick.id} data-open={edit === pick.id || undefined}>
    <div className={styles.thumb}><Face entry={entry} /></div>
    <div className={styles.what}><small>{kindName(entry)}{pick.own ? pick.own.goc ? ", thầy cô đã sửa" : ", tự soạn" : entry.lesson ? `, bài ${entry.lesson}` : ""}</small>{entry.href ? <a href={entry.href} target="_blank" rel="noreferrer"><Rich text={entry.title} /></a> : <button type="button" onClick={() => pick.own ? void rewrite(pick) : setLook(pick.id)}><Rich text={entry.title} /></button>}</div>
    <button type="button" className={styles.more} aria-expanded={edit === pick.id} aria-label={`Sửa ${entry.title}, ${pick.minutes} phút`} onClick={() => setEdit(edit === pick.id ? null : pick.id)}><small>{pick.minutes} phút</small>{edit === pick.id ? "Xong" : "Sửa"}</button>
    <div className={styles.tune}>
      <label><span className="sr-only">Số phút của {entry.title}</span><input type="number" min={1} max={180} value={pick.minutes} onChange={event => basket.minutes(pick.id, cleanMinutes(event.target.value))} /> phút</label>
      <button type="button" disabled={!at} aria-label={`Đưa ${entry.title} lên`} onClick={() => basket.move(pick.id, -1)}>Lên</button><button type="button" disabled={at === of - 1} aria-label={`Đưa ${entry.title} xuống`} onClick={() => basket.move(pick.id, 1)}>Xuống</button>
      <select value={pick.stage} aria-label={`Đặt ${entry.title} vào`} onChange={event => basket.stage([pick.id], event.target.value as Stage)}>{STAGES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
      {!entry.href && canChange(entry.kind) && <button type="button" aria-label={`Sửa nội dung ${entry.title}`} onClick={() => void rewrite(pick)}>Sửa nội dung</button>}
      <button type="button" aria-label={`Bỏ ${entry.title}`} onClick={() => undoable("Đã bỏ một món.", () => basket.remove(pick.id))}>Bỏ</button>
    </div>
  </li>; };

  return <div className={styles.builder}>
    {waiting && <div className={styles.arrived} role="status"><p>Có bài dạy được gửi tới thầy cô: <b>{sent.name || "chưa đặt tên"}</b>, {sent.picks.length} món.{picks.length > 0 && " Bài đang ghép sẽ được cất lại."}</p><div className={teacher.actions}><button type="button" className={teacher.main} onClick={() => { if (picks.length) basket.keep(); basket.open(sent); setSkip(true); }}>Mở bài này</button><button type="button" className={teacher.ghost} onClick={() => setSkip(true)}>Để sau</button></div></div>}
    {offer && <div className={styles.arrived} role="status"><p>Kiểu <b>{MODELS[asked].name}</b>: dùng làm gợi ý cho bài đang ghép, hay ghép một bài mới?</p><div className={teacher.actions}><button type="button" className={teacher.main} onClick={() => { basket.model(asked); setSkip(true); }}>Gợi ý cho bài này</button><button type="button" className={teacher.ghost} onClick={() => { if (!known) basket.keep(); basket.clear(); setRecipe(null); setFrame(asked); setSkip(true); }}>Cất bài này, ghép bài mới</button></div></div>}
    {!picks.length ? <>
      <h2 className={styles.title}>Lấy một bài mẫu rồi sửa</h2>
      <p className={teacher.note}>Bấm một bài, web chọn sẵn món để học ở nhà, trên lớp trong 45 phút và sau giờ. Món nào không hợp thì bỏ, thay, hoặc viết lại theo ý thầy cô.</p>
      <div className={styles.frame}><label><span>Kiểu dạy</span><select value={frame} onChange={event => setFrame(event.target.value as ModelId | "")}><option value="">Một tiết thông thường</option>{MODEL_IDS.map(id => <option key={id} value={id}>{MODELS[id].name}</option>)}</select></label><p>{frame ? <>{MODELS[frame].line} <Link href={`/giao-vien/kieu-day#${frame}`}>Làm thế nào?</Link></> : <Link href="/giao-vien/kieu-day">Chín kiểu lớp học đảo ngược khác nhau ở đâu?</Link>}</p></div>
      <ul className={styles.recipes}>{RECIPES.map((r, i) => <li key={r.lesson}><button type="button" onClick={() => start(i)}><Art name={COVER[`B${r.lesson}` as LessonCode]} plain eager wide="(max-width: 700px) 45vw, 230px" /><b>Bài {r.lesson}</b><span>{frame ? MODELS[frame].name : "một tiết 45 phút"}</span></button></li>)}</ul>
      <h2 className={styles.title}>Hoặc bắt đầu từ trang trắng</h2>
      <ul className={styles.blank}><li><button type="button" onClick={() => setWriting("trong")}><b>Tự viết món đầu tiên</b><span>Câu hỏi, lời dặn, video của thầy cô</span></button></li><li><Link href="/hoc-lieu"><b>Chọn từng món trong kho</b><span>Bấm Chọn, rồi quay lại đây xếp thứ tự</span></Link></li></ul>
    </> : <div className={styles.columns}>
      <div>
        <label className={styles.name}><span>Tên bài dạy</span><input value={plan.name} maxLength={80} placeholder="Ví dụ: Ôn chu kì bán rã, 12A1" onChange={event => basket.name(event.target.value)} /></label>
        <div className={styles.frame}><label><span>Gợi ý theo kiểu dạy</span><select value={isModel(plan.kieu) ? plan.kieu : ""} onChange={event => basket.model(event.target.value || undefined)}><option value="">Không cần gợi ý</option>{MODEL_IDS.map(id => <option key={id} value={id}>{MODELS[id].name}</option>)}</select></label><p>{model && <>{model.line} <Link href={`/giao-vien/kieu-day#${plan.kieu}`}>Xem kiểu này</Link></>}{recipe !== null && <button type="button" onClick={() => undoable("Đã đổi sang bộ khác.", () => start(recipe, seed + 1, plan.kieu))}>Đổi bộ món khác</button>}</p></div>
        <p className={styles.jump}><a href="#dung">{picks.length} món, {minutesOf(picks)} phút. Tới phần chiếu và gửi lớp</a></p>
        {STAGE_IDS.map(id => { const stage = STAGES.find(s => s.id === id)!, list = picks.filter(p => p.stage === id), blocks = blocksOf(list); return <section key={id} className={styles.slot} aria-label={stage.name}>
          <h2>{stage.name}<span>{list.length ? `${minutesOf(picks, id)} phút` : "chưa có món"}</span></h2>
          {stepsIn(id).length > 0 && <ul className={styles.hints}>{stepsIn(id).map(s => <li key={s.name}><b>{s.name}.</b> {s.how}</li>)}</ul>}
          <ol>{blocks.map((block, i) => { const first = block.picks[0]; if (!block.set) return row(first, i, blocks.length); const ids = block.picks.map(p => p.id), open = ids.includes(wide ?? ""), about = `Bộ ${ids.length} câu hỏi`; return <li key={`bo-${first.id}`} data-set data-open={open || undefined}>
            <div className={styles.thumb}><Art name="quiz-nhanh" plain wide="150px" /></div>
            <div className={styles.what}><small>{formsIn(block.picks.map(kindIdOf))}</small><button type="button" aria-expanded={open} onClick={() => setWide(open ? null : first.id)}>Bộ câu hỏi: {ids.length} câu</button></div>
            <button type="button" className={styles.unfold} aria-expanded={open} aria-label={`${open ? "Thu gọn" : "Mở"} ${about}, ${minutesOf(block.picks)} phút`} onClick={() => setWide(open ? null : first.id)}><small>{minutesOf(block.picks)} phút</small>{open ? "Thu gọn" : "Mở ra"}</button>
            <div className={styles.tune}>
              <button type="button" disabled={!i} aria-label={`Đưa ${about} lên`} onClick={() => basket.moveSet(first.id, -1)}>Lên</button><button type="button" disabled={i === blocks.length - 1} aria-label={`Đưa ${about} xuống`} onClick={() => basket.moveSet(first.id, 1)}>Xuống</button>
              <select value={first.stage} aria-label={`Đặt ${about} vào`} onChange={event => basket.stage(ids, event.target.value as Stage)}>{STAGES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
              <Link href="/hoc-lieu?loai=cau-hoi">Thêm câu</Link>
              <button type="button" aria-label={`Bỏ ${about}`} onClick={() => undoable(`Đã bỏ ${ids.length} câu.`, () => basket.remove(...ids))}>Bỏ cả bộ</button>
            </div>
            {open && <ol className={styles.inner}>{block.picks.map((pick, k) => row(pick, k, ids.length))}</ol>}
          </li>; })}</ol>
          <p className={styles.write}><button type="button" aria-label={`Tự viết một món cho phần ${stage.name.toLowerCase()}`} onClick={() => setWriting(id)}>Tự viết một món</button></p>
        </section>; })}
        <p className={styles.addMore}><Link href="/hoc-lieu?tat-ca=1">Thêm món từ kho</Link></p>
      </div>
      <aside className={styles.use} id="dung">
        <h2>Dùng bài này</h2>
        <p className={styles.sum}><b>{picks.length}</b> món, <b>{minutesOf(picks)}</b> phút</p>
        <a className={styles.go} href={planLink("/bai-day", plan, "&xem=chieu")} target="_blank" rel="noreferrer">Chiếu lên lớp</a>
        <button type="button" className={styles.wide} onClick={() => { setQr(true); void copy(link, "Đã chép link. Dán vào nhóm lớp."); }}>Chép link cho học sinh</button>
        <label className={styles.tick}><input type="checkbox" checked={inOrder} onChange={event => { setInOrder(event.target.checked); setNote("Đã đổi. Thầy cô chép lại link cho học sinh."); }} /><span>Bắt làm lần lượt: xong món này mới mở món sau</span></label>
        {qr && (link.length <= QR_MAX ? <div className={styles.qr}><QrCode text={link} /><p>Học sinh quét mã để mở bài, không cần tài khoản.</p></div> : <p className={styles.long}>Bài có nhiều chữ thầy cô tự viết nên không làm được mã QR. Thầy cô gửi link vào nhóm lớp.{link.length > CHAT_MAX && ` Link dài ${link.length} kí tự: gửi xong thầy cô bấm thử, nếu mở thiếu món thì gửi qua email hoặc Google Classroom.`}</p>)}
        <button type="button" className={styles.wide} disabled={busy} onClick={() => word(false)}>Tải phiếu học sinh (Word)</button>
        <button type="button" className={styles.wide} disabled={busy} onClick={() => word(true)}>Tải bản giáo viên, có đáp án</button>
        <button type="button" className={styles.wide} onClick={() => copy(planLink(`${origin}${tuGoc("/giao-vien/ghep-bai")}`, plan), "Đã chép link cho đồng nghiệp. Người nhận sửa thoải mái, bài của thầy cô không đổi.")}>Gửi đồng nghiệp cùng sửa</button>
        <p role="status" className={styles.note}>{busy ? "Đang tạo tệp Word…" : note}</p>
        <div className={styles.keep}><button type="button" onClick={() => { basket.keep(); setNote("Đã cất. Bài nằm trong danh sách bên dưới."); }} disabled={known}>{known ? "Đã cất bài này" : "Cất bài này"}</button><button type="button" onClick={() => { if (!known) basket.keep(); basket.clear(); setRecipe(null); setNote(""); }}>Ghép bài mới</button></div>
      </aside>
    </div>}
    {!!saved.kept.length && <section className={styles.kept}><h2 className={styles.title}>Bài đã cất trên máy này</h2><ul>{saved.kept.map(k => <li key={k.name}><button type="button" className={styles.openKept} onClick={() => { if (picks.length && !known) basket.keep(); basket.open(k); setRecipe(null); window.scrollTo({ top: 0 }); }}><b>{k.name}</b><span>{k.picks.length} món, {minutesOf(k.picks)} phút</span></button><button type="button" aria-label={`Xoá ${k.name}`} onClick={() => undoable(`Đã xoá “${k.name}”.`, () => basket.drop(k.name))}>Xoá</button></li>)}</ul></section>}
    {back && <div className={styles.undo} role="status"><span>{back.text}</span><button type="button" onClick={() => { back.restore(); setBack(null); }}>Lấy lại</button><button type="button" aria-label="Đóng dòng báo này" onClick={() => setBack(null)}>✕</button></div>}
    {writing && <OwnEditor key={writing} stage={STAGES.find(s => s.id === writing)!.name} mine={saved.mine} onForget={basket.forget} onSave={own => basket.add(own, writing)} onClose={() => setWriting(null)} />}
    {fixing && <OwnEditor key={fixing.pick.id} from={fixing.from} value={fixing.pick.own} onSave={own => undoable("Đã sửa nội dung.", () => basket.change(fixing.pick.id, own))} onClose={() => setFixing(null)} />}
    {look && entryOf(look) && <ItemDialog key={look} entry={entryOf(look)!} picked onClose={() => setLook(null)} />}
  </div>;
}
