"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Art } from "@/components/lesson/Art";
import { Rich } from "@/components/lesson/Rich";
import { QrCode } from "@/components/teacher/QrCode";
import teacher from "@/components/teacher/teacher.module.css";
import { artSrc, COVER, type ArtName } from "@/data/lessons/art";
import { chartSvg } from "@/lib/library/chart";
import { KINDS } from "@/lib/library/kinds";
import { cleanMinutes, compose, decodePlan, encodePlan, minutesOf, RECIPES, STAGE_IDS, type Plan } from "@/lib/library/plan";
import type { Sheet } from "@/lib/library/plan-docx";
import { STAGES, type LessonCode, type Stage } from "@/lib/lesson/types";
import { createWordDownload, startWordDownload } from "@/lib/word-download";
import { basket, useBasket } from "./basket";
import { toPng } from "./download";
import { ItemDialog } from "./ItemDialog";
import { nuclideArt } from "./ItemView";
import { Face } from "./Library";
import { ENTRIES, entryOf, loadItems } from "./load";
import styles from "./plan.module.css";

const same = (a: Plan, b: Plan) => encodePlan(a) === encodePlan(b);
export function PlanBuilder() {
  const saved = useBasket(), plan = saved.now, picks = plan.picks, query = useSearchParams(), sent = decodePlan(new URLSearchParams(query.toString()));
  const [seed, setSeed] = useState(0), [recipe, setRecipe] = useState<number | null>(null), [note, setNote] = useState(""), [busy, setBusy] = useState(false), [look, setLook] = useState<string | null>(null), [skip, setSkip] = useState(false), [qr, setQr] = useState(false), [inOrder, setInOrder] = useState(true), [edit, setEdit] = useState<string | null>(null), [back, setBack] = useState<{ text: string; restore: () => void } | null>(null);
  const origin = typeof window === "undefined" ? "" : window.location.origin, link = `${origin}/bai-day?${encodePlan(plan)}${inOrder ? "" : "&mo=1"}`, known = saved.kept.some(k => same(k, plan));
  const waiting = sent.picks.length > 0 && !skip && !same(sent, plan);
  /** Lỡ tay thì lấy lại được: ghi lại bài trước khi bỏ món, đổi bộ hay xoá bài đã cất. */
  const undoable = (text: string, act: () => void) => { const restore = basket.mark(); act(); setBack({ text, restore }); };
  const start = (index: number, next = 0) => { setRecipe(index); setSeed(next); basket.open(compose(ENTRIES, RECIPES[index], next)); setNote(""); };
  const copy = async (text: string, done: string) => { try { await navigator.clipboard.writeText(text); setNote(done); } catch { setNote(`Chép tay link này: ${text}`); } };
  async function word(forTeacher: boolean) {
    setBusy(true); setNote("");
    try {
      const [{ Packer }, { planDocx }, items] = await Promise.all([import("docx"), import("@/lib/library/plan-docx"), loadItems(picks.map(p => p.id))]), sheets = new Map<string, Sheet>();
      for (const pick of picks) {
        const entry = entryOf(pick.id); if (!entry) continue;
        const item = items[pick.id], source = item?.loai === "i" ? artSrc(item.hinh as ArtName) : item?.loai === "h" ? nuclideArt(item) : item?.loai === "y" ? `/kho/anh-dong/${item.ma}.webp` : item?.loai === "b" && item.ve ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(chartSvg({ cot: item.cot, hang: item.hang, ve: item.ve }, { points: forTeacher, name: item.ten }))}` : "";
        const image = source ? await toPng(source, item?.loai === "b" ? 1520 : undefined).then(async x => ({ data: await x.blob.arrayBuffer(), width: x.width, height: x.height }), () => undefined) : undefined;
        sheets.set(pick.id, { entry, item, minutes: pick.minutes, picture: image });
      }
      startWordDownload(await createWordDownload(await Packer.toBlob(await planDocx(plan, sheets, forTeacher, origin)), forTeacher ? "Bai-day-ban-giao-vien.docx" : "Phieu-hoc-tap.docx"));
      setNote("Đã tạo tệp Word. Xem trong mục Tải xuống của máy.");
    } catch { setNote("Chưa tạo được tệp. Kiểm tra mạng rồi thử lại."); }
    finally { setBusy(false); }
  }

  return <div className={styles.builder}>
    {waiting && <div className={styles.arrived} role="status"><p>Có bài dạy được gửi tới thầy cô: <b>{sent.name || "chưa đặt tên"}</b>, {sent.picks.length} món.{picks.length > 0 && " Bài đang ghép sẽ được cất lại."}</p><div className={teacher.actions}><button type="button" className={teacher.main} onClick={() => { if (picks.length) basket.keep(); basket.open(sent); setSkip(true); }}>Mở bài này</button><button type="button" className={teacher.ghost} onClick={() => setSkip(true)}>Để sau</button></div></div>}
    {!picks.length ? <>
      <h2 className={styles.title}>Bắt đầu từ một bài mẫu</h2>
      <p className={teacher.note}>Bấm một bài, web chọn sẵn phần tự học ở nhà, tám món vừa đúng 45 phút trên lớp và phần làm sau giờ. Món nào không hợp thì bỏ, thay món khác.</p>
      <ul className={styles.recipes}>{RECIPES.map((r, i) => <li key={r.lesson}><button type="button" onClick={() => start(i)}><Art name={COVER[`B${r.lesson}` as LessonCode]} plain eager wide="(max-width: 700px) 45vw, 230px" /><b>Bài {r.lesson}</b><span>một tiết 45 phút</span></button></li>)}</ul>
      <p className={styles.or}>Hoặc <Link href="/hoc-lieu">vào kho tự chọn từng món</Link>.</p>
    </> : <div className={styles.columns}>
      <div>
        <label className={styles.name}><span>Tên bài dạy</span><input value={plan.name} maxLength={80} placeholder="Ví dụ: Ôn chu kì bán rã, 12A1" onChange={event => basket.name(event.target.value)} /></label>
        {recipe !== null && <p className={styles.swap}>Đang dùng bài mẫu. <button type="button" onClick={() => undoable("Đã đổi sang bộ khác.", () => start(recipe, seed + 1))}>Đổi bộ khác</button></p>}
        <p className={styles.jump}><a href="#dung">{picks.length} món, {minutesOf(picks)} phút. Tới phần chiếu và gửi lớp</a></p>
        {STAGE_IDS.map(id => { const stage = STAGES.find(s => s.id === id)!, list = picks.filter(p => p.stage === id); return <section key={id} className={styles.slot} aria-label={stage.name}>
          <h2>{stage.name}<span>{list.length ? `${minutesOf(picks, id)} phút` : "chưa có món"}</span></h2>
          <ol>{list.map((pick, i) => { const entry = entryOf(pick.id); if (!entry) return null; return <li key={pick.id} data-open={edit === pick.id || undefined}>
            <div className={styles.thumb}><Face entry={entry} /></div>
            <div className={styles.what}><small>{KINDS[entry.kind].name}{entry.lesson ? `, bài ${entry.lesson}` : ""}</small>{entry.href ? <a href={entry.href} target="_blank" rel="noreferrer"><Rich text={entry.title} /></a> : <button type="button" onClick={() => setLook(pick.id)}><Rich text={entry.title} /></button>}</div>
            <button type="button" className={styles.more} aria-expanded={edit === pick.id} aria-label={`Sửa ${entry.title}, ${pick.minutes} phút`} onClick={() => setEdit(edit === pick.id ? null : pick.id)}><small>{pick.minutes} phút</small>{edit === pick.id ? "Xong" : "Sửa"}</button>
            <div className={styles.tune}>
              <label><span className="sr-only">Số phút của {entry.title}</span><input type="number" min={1} max={180} value={pick.minutes} onChange={event => basket.minutes(pick.id, cleanMinutes(event.target.value))} /> phút</label>
              <button type="button" disabled={!i} aria-label={`Đưa ${entry.title} lên`} onClick={() => basket.move(pick.id, -1)}>Lên</button><button type="button" disabled={i === list.length - 1} aria-label={`Đưa ${entry.title} xuống`} onClick={() => basket.move(pick.id, 1)}>Xuống</button>
              <select value={pick.stage} aria-label={`Đặt ${entry.title} vào`} onChange={event => basket.stage(pick.id, event.target.value as Stage)}>{STAGES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
              <button type="button" aria-label={`Bỏ ${entry.title}`} onClick={() => undoable("Đã bỏ một món.", () => basket.remove(pick.id))}>Bỏ</button>
            </div>
          </li>; })}</ol>
        </section>; })}
        <p className={styles.addMore}><Link href="/hoc-lieu?tat-ca=1">Thêm món từ kho</Link></p>
      </div>
      <aside className={styles.use} id="dung">
        <h2>Dùng bài này</h2>
        <p className={styles.sum}><b>{picks.length}</b> món, <b>{minutesOf(picks)}</b> phút</p>
        <a className={styles.go} href={`/bai-day?${encodePlan(plan)}&xem=chieu`} target="_blank" rel="noreferrer">Chiếu lên lớp</a>
        <button type="button" className={styles.wide} onClick={() => { setQr(true); void copy(link, "Đã chép link. Dán vào nhóm lớp."); }}>Chép link cho học sinh</button>
        <label className={styles.tick}><input type="checkbox" checked={inOrder} onChange={event => { setInOrder(event.target.checked); setNote("Đã đổi. Thầy cô chép lại link cho học sinh."); }} /><span>Bắt làm lần lượt: xong món này mới mở món sau</span></label>
        {qr && <div className={styles.qr}><QrCode text={link} /><p>Học sinh quét mã để mở bài, không cần tài khoản.</p></div>}
        <button type="button" className={styles.wide} disabled={busy} onClick={() => word(false)}>Tải phiếu học sinh (Word)</button>
        <button type="button" className={styles.wide} disabled={busy} onClick={() => word(true)}>Tải bản giáo viên, có đáp án</button>
        <button type="button" className={styles.wide} onClick={() => copy(`${origin}/giao-vien/ghep-bai?${encodePlan(plan)}`, "Đã chép link cho đồng nghiệp. Người nhận sửa thoải mái, bài của thầy cô không đổi.")}>Gửi đồng nghiệp cùng sửa</button>
        <p role="status" className={styles.note}>{busy ? "Đang tạo tệp Word…" : note}</p>
        <div className={styles.keep}><button type="button" onClick={() => { basket.keep(); setNote("Đã cất. Bài nằm trong danh sách bên dưới."); }} disabled={known}>{known ? "Đã cất bài này" : "Cất bài này"}</button><button type="button" onClick={() => { if (!known) basket.keep(); basket.clear(); setRecipe(null); setNote(""); }}>Ghép bài mới</button></div>
      </aside>
    </div>}
    {!!saved.kept.length && <section className={styles.kept}><h2 className={styles.title}>Bài đã cất trên máy này</h2><ul>{saved.kept.map(k => <li key={k.name}><button type="button" className={styles.openKept} onClick={() => { if (picks.length && !known) basket.keep(); basket.open(k); setRecipe(null); window.scrollTo({ top: 0 }); }}><b>{k.name}</b><span>{k.picks.length} món, {minutesOf(k.picks)} phút</span></button><button type="button" aria-label={`Xoá ${k.name}`} onClick={() => undoable(`Đã xoá “${k.name}”.`, () => basket.drop(k.name))}>Xoá</button></li>)}</ul></section>}
    {back && <div className={styles.undo} role="status"><span>{back.text}</span><button type="button" onClick={() => { back.restore(); setBack(null); }}>Lấy lại</button><button type="button" aria-label="Đóng dòng báo này" onClick={() => setBack(null)}>✕</button></div>}
    {look && entryOf(look) && <ItemDialog key={look} entry={entryOf(look)!} picked onClose={() => setLook(null)} />}
  </div>;
}
