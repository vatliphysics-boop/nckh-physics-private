"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Art } from "@/components/lesson/Art";
import { Rich } from "@/components/lesson/Rich";
import { QrCode } from "@/components/teacher/QrCode";
import teacher from "@/components/teacher/teacher.module.css";
import { COVER, type ArtName } from "@/data/lessons/art";
import { LESSONS } from "@/data/lessons/all";
import { tuGoc } from "@/lib/goc-web";
import { kindName, LEVELS } from "@/lib/library/kinds";
import { isModel, MODEL_IDS, MODELS, stepsIn, type ModelId } from "@/lib/library/models";
import { blocksOf, minutesOf, planLink, samePlan, STAGE_IDS, type Pick } from "@/lib/library/plan";
import { READY_LESSONS, readyHref, readyPlan, VERSIONS, type ReadyLesson } from "@/lib/library/ready";
import { STAGES, type LessonCode, type Stage } from "@/lib/lesson/types";
import { basket, useBasket } from "./basket";
import { ItemDialog } from "./ItemDialog";
import { Face } from "./Library";
import { entryOf } from "./load";
import { planWord } from "./plan-word";
import styles from "./ready.module.css";

const PICTURE: Record<ModelId, ArtName> = { "co-ban": "bai-giang", "tu-theo-doi": "nhat-ki", "dat-roi-di-tiep": "re-nhanh", "theo-cap": "gui-cau-hoi", "thu-suc": "so-loi", "tai-lop": "phieu-in", "du-an": "hoi-dong", "tro-choi": "dau-truong", "kham-pha": "man-quan-sat", "hoc-doi": "quiz-nhanh", "day-lai": "so-do-tu-duy", "tranh-luan": "hai-mat" };
type At = { lesson: ReadyLesson; kieu: ModelId | null; version: number };
const isVideo = (pick: Pick) => { const entry = entryOf(pick.id); return entry?.kind === "a" || !!entry?.href?.endsWith("#phim"); };

/** Chọn bài, chọn kiểu dạy, chọn một trong ba bản, rồi dùng ngay hoặc đem đi sửa. */
export function ReadyPlans() {
  const query = useSearchParams(), saved = useBasket(), use = useRef<HTMLElement>(null), arrived = useRef(isModel(query.get("kieu")));
  const [at, setAt] = useState<At>(() => ({ lesson: READY_LESSONS.find(b => String(b) === query.get("bai")) ?? 21, kieu: isModel(query.get("kieu")) ? query.get("kieu") as ModelId : null, version: Math.min(VERSIONS.length, Math.max(1, Number(query.get("ban")) || 1)) - 1 }));
  const [note, setNote] = useState(""), [busy, setBusy] = useState(false), [look, setLook] = useState<string | null>(null), [sending, setSending] = useState<Stage | null>(null);
  const plan = at.kieu ? readyPlan(at.lesson, at.kieu, at.version) : null, model = at.kieu ? MODELS[at.kieu] : null;
  /* Mở bằng link đã có kiểu dạy thì cuộn thẳng tới bản ấy. */
  useEffect(() => { if (arrived.current) use.current?.scrollIntoView({ block: "start" }); }, []);
  const choose = (next: Partial<At>, down = false) => {
    const to = { ...at, ...next }; setAt(to); setNote(""); setSending(null);
    window.history.replaceState(null, "", tuGoc(to.kieu ? readyHref({ lesson: to.lesson, kieu: to.kieu, version: to.version }) : `/giao-vien/bai-dung-san?bai=${to.lesson}`));
    if (down) requestAnimationFrame(() => use.current?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  };
  const word = async (forTeacher: boolean) => { if (!plan) return; setBusy(true); setNote(""); try { await planWord(plan, forTeacher); setNote("Đã tạo tệp Word. Xem trong mục Tải xuống của máy."); } catch { setNote("Chưa tạo được tệp. Kiểm tra mạng rồi thử lại."); } finally { setBusy(false); } };
  /** Link chỉ gồm phần học sinh cần làm lúc này, nên lớp không thấy trước việc của tiết sau. */
  const linkOf = (stage: Stage) => plan ? planLink(`${window.location.origin}${tuGoc("/bai-day")}`, { ...plan, name: "", picks: plan.picks.filter(p => p.stage === stage) }, `&bai=${at.lesson}`) : "";
  const messageOf = (stage: Stage) => `Cả lớp làm phần ${STAGES.find(s => s.id === stage)!.name} của bài ${at.lesson} nhé: ${linkOf(stage)}`;
  const send = async (stage: Stage) => { setSending(stage); try { await navigator.clipboard.writeText(messageOf(stage)); setNote("Đã chép tin nhắn kèm link. Dán vào nhóm lớp."); } catch { setNote("Máy không cho chép tự động. Bôi đen tin nhắn bên dưới rồi chép."); } };
  const take = () => { if (!plan) return; if (saved.now.picks.length && !samePlan(saved.now, plan) && !saved.kept.some(k => samePlan(k, saved.now))) basket.keep(); basket.open(plan); };

  const line = (pick: Pick) => { const entry = entryOf(pick.id); if (!entry) return null; const about = [kindName(entry), entry.level && LEVELS[entry.level], `${pick.minutes} phút`].filter(Boolean).join(", "); return <>
    {entry.href ? <a href={entry.href} target="_blank" rel="noreferrer"><Rich text={entry.title} /></a> : <button type="button" onClick={() => setLook(pick.id)}><Rich text={entry.title} /></button>}<small>{about}</small></>; };
  const list = (picks: Pick[]) => <ol className={styles.items}>{blocksOf(picks).map(block => { const first = block.picks[0], entry = entryOf(first.id); return block.set
    ? <li key={first.id} data-set><div className={styles.thumb}><Art name="quiz-nhanh" plain wide="120px" /></div><div className={styles.set}><b>Bộ {block.picks.length} câu hỏi, {minutesOf(block.picks)} phút</b><ol>{block.picks.map(p => <li key={p.id}>{line(p)}</li>)}</ol></div></li>
    : <li key={first.id}><div className={styles.thumb}>{entry && <Face entry={entry} />}</div><div className={styles.what}>{line(first)}</div></li>; })}</ol>;

  return <div className={styles.ready}>
    <section aria-labelledby="chon-bai"><h2 id="chon-bai" className={styles.step}><span>1</span>Chọn bài</h2>
      <ul className={styles.lessons}>{READY_LESSONS.map(b => { const code = `B${b}` as LessonCode; return <li key={b}><button type="button" aria-pressed={at.lesson === b} onClick={() => choose({ lesson: b })}><Art name={COVER[code]} plain eager wide="(max-width: 700px) 45vw, 230px" /><b>Bài {b}</b><span>{LESSONS[code].title}</span></button></li>; })}</ul>
    </section>
    <section aria-labelledby="chon-kieu"><h2 id="chon-kieu" className={styles.step}><span>2</span>Chọn kiểu dạy</h2>
      <p className={teacher.note}>Lớp của thầy cô đang giống dòng nào? Chưa rõ thì bắt đầu từ kiểu cơ bản. <Link className={teacher.inline} href="/giao-vien/kieu-day">Đọc kĩ mười hai kiểu, kèm nghiên cứu</Link></p>
      <ul className={styles.kinds}>{MODEL_IDS.map(id => <li key={id}><button type="button" aria-pressed={at.kieu === id} onClick={() => choose({ kieu: id }, true)}><Art name={PICTURE[id]} plain wide="(max-width: 700px) 120px, 260px" /><span className={styles.kindText}><b>{MODELS[id].name}</b><span>{MODELS[id].when}</span></span></button></li>)}</ul>
    </section>
    {plan && model && <section ref={use} className={styles.use} aria-labelledby="chon-ban">
      <h2 id="chon-ban" className={styles.step}><span>3</span>Chọn bản</h2>
      <p className={teacher.note}>Ba bản cùng kiểu dạy <b>{model.name.toLowerCase()}</b>, khác video, khác hoạt động và khác câu hỏi. Dạy hai tiết thì lấy hai bản, không món nào trùng.</p>
      <ul className={styles.versions}>{VERSIONS.map((name, v) => { const film = readyPlan(at.lesson, at.kieu!, v).picks.find(isVideo), entry = film && entryOf(film.id); return <li key={name}><button type="button" aria-pressed={at.version === v} onClick={() => choose({ version: v })}><span className={styles.thumb}>{entry && (entry.kind === "a" ? <Face entry={entry} eager /> : <Art name={COVER[`B${at.lesson}` as LessonCode]} plain wide="200px" />)}</span><span className={styles.kindText}><b>Bản {v + 1}</b><span>{name}: {entry?.title.replace(/^[^:]+: /, "")}</span></span></button></li>; })}</ul>

      <article className={styles.plan} aria-labelledby="ten-ban">
        <header><h3 id="ten-ban">{plan.name}</h3><p>{model.line}</p><p><b>Cẩn thận.</b> {model.care}</p>
          <div className={styles.tools}><Link className={teacher.main} href="/giao-vien/ghep-bai" onClick={take}>Sửa lại cho lớp mình</Link><button type="button" className={teacher.ghost} disabled={busy} onClick={() => word(true)}>Tải Word, bản giáo viên</button><button type="button" className={teacher.ghost} disabled={busy} onClick={() => word(false)}>Tải Word, phiếu học sinh</button></div>
          <p role="status" className={styles.note}>{busy ? "Đang tạo tệp Word…" : note}</p></header>
        {STAGE_IDS.map(id => { const stage = STAGES.find(s => s.id === id)!, picks = plan.picks.filter(p => p.stage === id); if (!picks.length) return id === "truoc" ? <section key={id} className={styles.stage}><h4>{stage.name}<span>Không giao việc ở nhà</span></h4></section> : null; return <section key={id} className={styles.stage} aria-label={stage.name}>
          <h4>{stage.name}<span>{minutesOf(picks)} phút</span>{id === "trong" ? <a className={styles.act} href={planLink("/bai-day", plan, "&xem=chieu")} target="_blank" rel="noreferrer">Chiếu lên lớp</a> : <button type="button" className={styles.act} onClick={() => send(id)}>Gửi cho lớp</button>}</h4>
          {sending === id && <div className={styles.sending}><textarea readOnly rows={3} aria-label="Tin nhắn gửi lớp" value={messageOf(id)} onFocus={event => event.target.select()} />{linkOf(id).length <= 900 && <QrCode text={linkOf(id)} />}</div>}
          {stepsIn(at.kieu, id).map((step, k) => { const inside = picks.filter(p => p.step === k); return inside.length > 0 && <div key={step.name} className={styles.part}><div className={styles.how}><b>{step.name}</b><p>{step.how}</p></div>{list(inside)}</div>; })}
        </section>; })}
      </article>
    </section>}
    {look && entryOf(look) && <ItemDialog key={look} entry={entryOf(look)!} picked={saved.now.picks.some(p => p.id === look)} onClose={() => setLook(null)} />}
  </div>;
}
