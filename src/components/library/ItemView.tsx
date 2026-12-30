"use client";

import { Fragment, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { Art } from "@/components/lesson/Art";
import { Rich } from "@/components/lesson/Rich";
import type { ArtName } from "@/data/lessons/art";
import { chartSvg, plotSvg } from "@/lib/library/chart";
import { canCheck, gradeItem, isFilled } from "@/lib/library/check";
import { ENOUGH, playedThrough } from "@/lib/library/gate";
import { cellText, columnDigits, sub, sup, vn, type DataItem, type EquationItem, type EssayItem, type Item, type NoteItem, type NuclideItem, type Plot } from "@/lib/library/items";
import { askedParticle, balanceText, energyText, hiddenEquation, nuclideFacts } from "@/lib/library/text";
import { viewOf } from "@/lib/library/own";
import styles from "./item.module.css";
import { MatchBoard } from "./Match";
import { ScientistCard } from "./Scientist";

const SimulationView = dynamic(() => import("./SimulationView").then(m => m.SimulationView), { ssr: false, loading: () => <p>Đang mở mô phỏng…</p> });
/** xem: thầy cô xem trước trong kho. chieu: chiếu lên lớp. lam: học sinh tự làm trên máy mình. */
export type Mode = "xem" | "chieu" | "lam";
type Props = { item: Item; mode: Mode; open: boolean; value?: string; onValue?: (value: string) => void; /** Hình bìa của món trong kho. */ art?: string; /** Học sinh đã xem hết đoạn hình. */ onSeen?: () => void };
const letter = (index: number) => "ABCD"[index];

/** Phần chỉ hiện khi đã mở đáp án. */
function Answer({ show, label, children }: { show: boolean; label?: string; children: ReactNode }) {
  return <div role="status" className={styles.answerSlot}>{show && <div className={styles.answer}>{label && <b>{label}</b>}{children}</div>}</div>;
}

function Choices({ item, show, value, pick }: { item: Extract<Item, { loai: "n" }>; show: boolean; value?: string; pick: (value: string) => void }) {
  return <>
    <h3 className={styles.ask}><Rich text={item.cau} /></h3>
    <ul className={styles.options} data-short={item.chon.every(c => c.length < 26)}>{item.chon.map((text, i) => {
      const mine = value === String(i), state = show ? (i === item.dapAn ? "right" : mine ? "wrong" : undefined) : undefined;
      return <li key={text}><button type="button" aria-pressed={mine} data-state={state} onClick={() => pick(String(i))}><i>{letter(i)}</i><span><Rich text={text} /></span>{state && <em>{state === "right" ? "Đúng" : "Chưa đúng"}</em>}</button></li>;
    })}</ul>
    <Answer show={show}><p><Rich text={item.giai} /></p></Answer>
  </>;
}
function TrueFalse({ item, show, value, pick }: { item: Extract<Item, { loai: "d" }>; show: boolean; value?: string; pick: (value: string) => void }) {
  const marks = (value ?? "----").padEnd(4, "-"), set = (i: number, mark: string) => pick(marks.slice(0, i) + mark + marks.slice(i + 1));
  return <>
    <h3 className={styles.ask}><Rich text={item.cau} /></h3>
    <ol className={styles.statements}>{item.y.map((y, i) => <li key={y.cau}>
      <p><Rich text={y.cau} /></p>
      <div role="group" aria-label={`Ý ${"abcd"[i]}`}>{(["Đ", "S"] as const).map(mark => { const mine = marks[i] === mark, right = mark === (y.dung ? "Đ" : "S"); return <button key={mark} type="button" aria-pressed={mine} data-state={show ? (right ? "right" : mine ? "wrong" : undefined) : undefined} onClick={() => set(i, mark)}>{mark === "Đ" ? "Đúng" : "Sai"}</button>; })}</div>
      {show && <p className={styles.why}><b>{y.dung ? "Đúng." : "Sai."}</b> <Rich text={y.giai} /></p>}
    </li>)}</ol>
  </>;
}
function NumberAnswer({ item, show, value, pick }: { item: Extract<Item, { loai: "s" }>; show: boolean; value?: string; pick: (value: string) => void }) {
  const right = show && gradeItem(item, value) === 1;
  return <>
    <h3 className={styles.ask}><Rich text={item.cau} /></h3>
    <label className={styles.number}><span>Đáp số</span><input inputMode="decimal" autoComplete="off" value={value ?? ""} data-state={show && value ? (right ? "right" : "wrong") : undefined} onChange={event => pick(event.target.value)} />{item.donVi && <span><Rich text={item.donVi} /></span>}</label>
    <Answer show={show} label={`Đáp số: ${item.dapSo} ${item.donVi}`}><p><Rich text={item.giai} /></p></Answer>
  </>;
}
function Equation({ item, show, value, pick }: { item: EquationItem; show: boolean; value?: string; pick: (value: string) => void }) {
  const [a = "", z = ""] = (value ?? "").split(","), wanted = askedParticle(item);
  return <>
    <p className={styles.small}>{wanted ? "Tìm hạt còn thiếu: số khối và điện tích của nó là bao nhiêu?" : "Có bao nhiêu neutron bay ra?"}</p>
    <p className={styles.equation}>{(show ? item.pt : hiddenEquation(item)).split(" → ").map((side, i) => <Fragment key={i}>{i > 0 && <i> → </i>}<span>{side.split(" + ").map((part, k) => <Fragment key={k}>{k > 0 && <i> + </i>}{part === "?" ? <b className={styles.hole}>?</b> : <Rich text={part} />}</Fragment>)}</span></Fragment>)}</p>
    <div className={styles.number}>{wanted
      ? <><label><span>Số khối A</span><input inputMode="numeric" autoComplete="off" value={a} onChange={event => pick(`${event.target.value},${z}`)} /></label><label><span>Điện tích Z</span><input inputMode="text" autoComplete="off" value={z} onChange={event => pick(`${a},${event.target.value}`)} /></label></>
      : <label><span>Số neutron x</span><input inputMode="numeric" autoComplete="off" value={a} onChange={event => pick(event.target.value)} /></label>}</div>
    <Answer show={show}>{balanceText(item).map(text => <p key={text}>{text}</p>)}<p>{item.nho} {energyText(item.q)}</p></Answer>
  </>;
}

/** Câu có hình hoặc đồ thị: hình một bên, câu hỏi một bên. */
function Shown({ item, children }: { item: { hinh?: string; dt?: Plot }; children: ReactNode }) {
  if (!item.hinh && !item.dt) return children;
  return <div className={styles.shown}>{item.dt ? <div className={styles.chart} dangerouslySetInnerHTML={{ __html: plotSvg(item.dt) }} /> : <Art name={item.hinh as ArtName} plain wide="(max-width: 760px) 92vw, 460px" />}<div>{children}</div></div>;
}
/** Câu tự luận: từng ý có điểm; gợi ý mở riêng, lời giải hiện khi mở đáp án. */
const PART = " ‖ ";
function Essay({ item, show, mode, value, pick }: { item: EssayItem; show: boolean; mode: Mode; value?: string; pick: (value: string) => void }) {
  const many = item.y.length > 1, mine = (value ?? "").split(PART), write = (i: number, text: string) => pick(item.y.map((_, k) => k === i ? text.replaceAll(PART.trim(), "") : mine[k] ?? "").join(PART));
  return <>
    {item.de && item.de.split("\n").map((line, i) => <Tale key={i}>{line}</Tale>)}
    <ol className={styles.essay} data-many={many || undefined}>{item.y.map((y, i) => <li key={i}>
      {y.hoi && <p><Rich text={y.hoi} />{!!y.diem && <span className={styles.points}> {vn(y.diem)} điểm</span>}</p>}
      {y.goi && !show && mode !== "chieu" && <details><summary>Gợi ý</summary><p><Rich text={y.goi} /></p></details>}
      {mode === "lam" && <label className={styles.write}><span className={many ? "sr-only" : undefined}>{many ? `Bài làm ý ${"abcdef"[i]}` : "Bài làm của em"}</span><textarea rows={many ? 2 : 4} maxLength={1500} value={mine[i] ?? ""} onChange={event => write(i, event.target.value)} /></label>}
      {show && <div className={styles.why}>{y.dap.split("\n").map((line, k) => <p key={k}><Rich text={line} /></p>)}</div>}
    </li>)}</ol>
  </>;
}

/** Thẻ hạt nhân: mặt trước là hình và kí hiệu, mặt sau là số liệu. */
function NuclideCard({ item }: { item: NuclideItem }) {
  return <div className={styles.nuclide}>
    <div className={styles.face}>
      {/* eslint-disable-next-line @next/next/no-img-element -- hình nhỏ đã nén sẵn */}
      <img src={nuclideArt(item)} alt={`Hạt nhân ${item.ten} gồm ${item.z} proton và ${item.a - item.z} neutron`} width={360} height={360} />
      <p><Rich text={`${sup(item.a)}${item.kich ? "ᵐ" : ""}${sub(item.z)}${item.kh}`} /></p><span>{item.viet ? `${item.viet} (${item.ten})` : item.ten}</span>
    </div>
    <div><p className={styles.story}><Rich text={item.nho} /></p><dl>{nuclideFacts(item).map(([name, text]) => <div key={name}><dt>{name}</dt><dd><Rich text={text} /></dd></div>)}</dl></div>
  </div>;
}
export const nuclideArt = (item: { kh: string; a: number }) => `/kho/hat-nhan/${item.kh}-${item.a}.webp`;

function DataSet({ item, show, mode }: { item: DataItem; show: boolean; mode: Mode }) {
  const [drawn, setDrawn] = useState(false), digits = item.cot.map((_, c) => columnDigits(item.hang.map(row => row[c])));
  /* Bảng ít cột mà nhiều dòng thì gấp thành hai phần đặt cạnh nhau; trên màn chiếu gấp nhiều hơn để khỏi phải cuộn. */
  const total = item.hang.length, wide = mode === "chieu", folds = item.cot.length === 2 ? Math.min(wide ? 3 : 2, Math.ceil(total / 10)) : wide && item.cot.length === 3 && total > 14 ? 2 : 1, size = Math.ceil(total / folds);
  const halves = Array.from({ length: folds }, (_, i) => item.hang.slice(i * size, (i + 1) * size));
  return <>
    <p className={styles.source}>{item.nguon}</p>
    <div className={styles.data} data-chart={!!item.ve} data-open={show}>
      <div className={styles.tables} data-halves={halves.length} data-wide={item.cot.length > 2 || undefined}>{halves.map((rows, half) => <div key={half} className={styles.scroll} tabIndex={item.cot.length > 3 ? 0 : undefined} role={item.cot.length > 3 ? "region" : undefined} aria-label={item.cot.length > 3 ? "Bảng số liệu" : undefined}><table><thead><tr>{item.cot.map(name => <th key={name} scope="col"><Rich text={name} /></th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, c) => <td key={c} data-number={typeof cell === "number"}><Rich text={cellText(cell, digits[c])} /></td>)}</tr>)}</tbody></table></div>)}</div>
      {item.ve && <figure><div className={styles.chart} dangerouslySetInnerHTML={{ __html: chartSvg({ cot: item.cot, hang: item.hang, ve: item.ve }, { points: drawn, name: item.ten }) }} /><button type="button" className={styles.quiet} aria-pressed={drawn} onClick={() => setDrawn(!drawn)}>{drawn ? "Cất các điểm, để học sinh tự vẽ" : "Vẽ đồ thị giúp"}</button></figure>}
      <ol className={styles.questions}>{item.hoi.map((ask, i) => <li key={ask}><Rich text={ask} />{show && <p className={styles.why}><Rich text={item.dap[i]} /></p>}</li>)}</ol>
    </div>
    {mode === "xem" && !show && <p className={styles.small}>Lời giải mở bằng nút Hiện đáp án.</p>}
  </>;
}
const Steps = ({ lines, ordered = true }: { lines: string[]; ordered?: boolean }) => ordered ? <ol className={styles.questions}>{lines.map(line => <li key={line}><Rich text={line} /></li>)}</ol> : <ul className={styles.bullets} data-many={lines.length > 5 || undefined}>{lines.map(line => <li key={line}><Rich text={line} /></li>)}</ul>;
const Tale = ({ children }: { children: string }) => <p className={styles.story}><Rich text={children} /></p>;
const Ask = ({ children }: { children: string }) => <h3 className={styles.ask}><Rich text={children} /></h3>;

/** Lời dặn của thầy cô, kèm video hoặc hình hiện ngay trong bài, hoặc nút mở trang khác. */
function Note({ item, mode, onSeen }: { item: NoteItem; mode: Mode; onSeen?: () => void }) {
  const view = item.link ? viewOf(item.link) : null;
  return <>
    {item.chu.split("\n").filter(x => x.trim()).map((line, i) => <Tale key={i}>{line}</Tale>)}
    {view?.as === "video" && <div className={styles.embed}><iframe src={view.src} title={item.ten || "Video thầy cô gửi"} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>}
    {/* eslint-disable-next-line @next/next/no-img-element -- hình thầy cô dán từ trang khác */}
    {view?.as === "hinh" && <img className={styles.pasted} src={view.src} alt={item.ten} referrerPolicy="no-referrer" />}
    {view?.as === "trang" && view.src && <p className={styles.workBar}><a className={styles.check} href={view.src} target="_blank" rel="noreferrer" onClick={onSeen}>Mở ra làm</a><span className={styles.small}>{new URL(view.src).hostname}</span></p>}
    {view?.as === "video" && mode === "lam" && <div className={styles.workBar}><button type="button" className={styles.check} onClick={onSeen}>Em xem xong rồi</button></div>}
  </>;
}
/** Nội dung một món. Phần cần học sinh nghĩ luôn hiện trước, đáp án chỉ mở khi open. */
export function ItemBody({ art, ...props }: Props) {
  /* Món chỉ có chữ thì đặt hình bìa bên cạnh; điện thoại không đủ chỗ nên không hiện và cũng không tải hình. */
  const side = !!art && PICTURED.includes(props.item.loai);
  return side ? <div className={`${styles.root} ${styles.beside}`}><div><Body {...props} /></div><Art name={art as ArtName} plain wide="(max-width: 760px) 1px, 420px" /></div> : <div className={styles.root}><Body {...props} /></div>;
}
const PICTURED = "mtcxgw";
function Body({ item, mode, open: show, value, onValue, onSeen }: Props) {
  const pick = onValue ?? (() => {});
  switch (item.loai) {
    case "n": return <Shown item={item}><Choices item={item} show={show} value={value} pick={pick} /></Shown>;
    case "d": return <Shown item={item}><TrueFalse item={item} show={show} value={value} pick={pick} /></Shown>;
    case "s": return <Shown item={item}><NumberAnswer item={item} show={show} value={value} pick={pick} /></Shown>;
    case "f": return <Shown item={item}><Essay item={item} show={show} mode={mode} value={value} pick={pick} /></Shown>;
    case "j": return <><MatchBoard item={item} show={show} value={value} pick={pick} />{item.giai && <Answer show={show}><p><Rich text={item.giai} /></p></Answer>}</>;
    case "p": return <Equation item={item} show={show} value={value} pick={pick} />;
    case "h": return <NuclideCard item={item} />;
    case "b": return <DataSet item={item} show={show} mode={mode} />;
    case "t": return <><Tale>{item.ke}</Tale><Steps lines={item.hoi} /><Answer show={show} label="Gợi ý"><p><Rich text={item.goiY} /></p></Answer></>;
    case "l": return <><p className={styles.small}>Lời giải dưới đây có một chỗ sai. Chỗ nào?</p><ol className={styles.work}>{item.baiLam.map(line => <li key={line}><Rich text={line} /></li>)}</ol><Answer show={show} label="Chỗ sai"><p><Rich text={item.loiSai} /></p><p><strong>Sửa lại:</strong> <Rich text={item.sua} /></p></Answer></>;
    case "m": return <><Ask>{item.hoi}</Ask>{item.cach && mode !== "lam" && <p className={styles.note}><b>Cách làm:</b> <Rich text={item.cach} /></p>}<Answer show={show} label="Chốt lại"><p><Rich text={item.chot} /></p></Answer></>;
    case "v": return <><div className={styles.sides}><section><h4>Bên ủng hộ</h4><p><Rich text={item.ungHo} /></p></section><section><h4>Bên phản đối</h4><p><Rich text={item.phanDoi} /></p></section></div><Answer show={show} label="Điều cần kiểm chứng"><p><Rich text={item.kiem} /></p></Answer></>;
    case "c": return <><p className={styles.year}>{item.nam}</p><Tale>{item.ke}</Tale><Ask>{item.hoi}</Ask><Answer show={show} label="Gợi ý"><p><Rich text={item.goiY} /></p></Answer></>;
    case "q": return <Note item={item} mode={mode} onSeen={onSeen} />;
    case "y": return <ScientistCard who={item}><Ask>{item.hoi}</Ask><Answer show={show} label="Gợi ý"><p><Rich text={item.goiY} /></p></Answer></ScientistCard>;
    case "x": return <><p className={styles.note}><b>Cần có:</b> <Rich text={item.canCo} /></p><Steps lines={item.buoc} /><Ask>{item.hoi}</Ask><Answer show={show} label="Chốt lại"><p><Rich text={item.chot} /></p></Answer></>;
    case "g": return <><Tale>{item.cach}</Tale><Steps lines={item.noiDung} ordered={false} /><Answer show={show} label="Đáp án"><p><Rich text={item.dapAn} /></p></Answer></>;
    case "r": return <>{item.hoi.map(ask => <Ask key={ask}>{ask}</Ask>)}{mode !== "lam" && <Answer show={show} label="Thế nào là đạt"><p><Rich text={item.xem} /></p></Answer>}</>;
    case "w": return <><p className={styles.note}><b>Sản phẩm:</b> <Rich text={item.sanPham} /></p><Steps lines={item.buoc} /><Answer show={show || mode === "lam"} label="Cách chấm"><p><Rich text={item.cham} /></p></Answer></>;
    case "k": return <><p className={styles.term}><Rich text={item.ten} /></p><Answer show={show}><p className={styles.meaning}><Rich text={item.nghia} /></p></Answer></>;
    case "i": return <figure className={styles.picture}><Art name={item.hinh as ArtName} eager wide="(max-width: 700px) 92vw, 900px" /><figcaption><Ask>{item.hoi}</Ask></figcaption></figure>;
    case "a": return <figure className={styles.picture}><video src={item.tep} poster={item.tep.replace(".mp4", ".webp")} autoPlay={!item.loi} muted={!item.loi} loop={!item.loi && mode !== "lam"} playsInline controls aria-label={item.ten} onEnded={onSeen && (event => { const film = event.currentTarget; if (playedThrough(film.played, film.duration)) onSeen(); })}>{item.loi && <track kind="captions" srcLang="vi" label="Tiếng Việt" src={item.tep.replace(".mp4", ".vtt")} />}</video><figcaption><Ask>{item.hoi}</Ask><Answer show={show} label="Gợi ý"><p><Rich text={item.goiY} /></p></Answer></figcaption></figure>;
    case "o": return <div className={styles.trial}><Ask>{item.hoi}</Ask><div className={styles.lab}><SimulationView name={item.moPhong} /></div><Answer show={show} label="Gợi ý"><p><Rich text={item.goiY} /></p></Answer></div>;
  }
}
/** Loại món có phần đáp án để giấu đi. */
export const hasAnswer = (item: Item) => item.loai !== "h" && item.loai !== "i" && item.loai !== "q";

/** Học sinh tự làm: câu có đáp án thì bấm Kiểm tra, câu mở thì viết vài dòng rồi mới xem gợi ý. */
export function ItemWork({ item, art, value, first, onValue, onCheck, onSeen }: { item: Item; art?: string; value?: string; first?: string; onValue: (value: string) => void; onCheck: (value: string) => void; onSeen?: () => void }) {
  const [shown, setShown] = useState(false), checked = first !== undefined, score = gradeItem(item, value);
  if (canCheck(item)) return <>
    <ItemBody item={item} mode="lam" open={shown} value={value} onValue={next => { setShown(false); onValue(next); }} />
    <div className={styles.workBar}>{!shown && <button type="button" className={styles.check} disabled={!isFilled(item, value)} onClick={() => { if (value !== undefined && !checked) onCheck(value); setShown(true); }}>Kiểm tra</button>}
      {shown && <p className={styles.verdict} data-state={score === 1 ? "right" : "wrong"} role="status">{score === 1 ? "Đúng rồi." : (item.loai === "d" || item.loai === "j") && score ? "Đúng một phần, xem lại các ý còn sai." : "Chưa đúng. Em đọc lời giải rồi làm lại một lần."}</p>}</div>
  </>;
  if (item.loai === "q") return <ItemBody item={item} mode="lam" open={false} onSeen={onSeen} />;
  if (item.loai === "h" || item.loai === "i" && !item.hoi) return <ItemBody item={item} mode="lam" open={false} />;
  if (item.loai === "k") return <><ItemBody item={item} mode="lam" open={shown} /><div className={styles.workBar}><button type="button" className={styles.check} onClick={() => setShown(!shown)}>{shown ? "Úp thẻ lại" : "Lật thẻ"}</button></div></>;
  const long = item.loai === "w" || item.loai === "g", enough = (value ?? "").replaceAll(PART, "").trim().length >= ENOUGH, essay = item.loai === "f";
  return <>
    <ItemBody item={item} art={art} mode="lam" open={shown} value={essay ? value : undefined} onValue={essay ? onValue : undefined} onSeen={onSeen} />
    {!long && !essay && <label className={styles.write}><span>Ý của em</span><textarea rows={3} maxLength={1500} value={value ?? ""} onChange={event => onValue(event.target.value)} /></label>}
    {hasAnswer(item) && item.loai !== "r" && item.loai !== "w" && <div className={styles.workBar}><button type="button" className={styles.check} disabled={!shown && !long && !enough} onClick={() => setShown(!shown)}>{essay ? shown ? "Cất lời giải" : "Xem lời giải" : shown ? "Cất gợi ý" : "Xem gợi ý"}</button>{!shown && !long && !enough && <span className={styles.small}>{essay ? "Viết bài làm trước, lời giải sẽ mở ra." : "Viết ý của em trước, gợi ý sẽ mở ra."}</span>}</div>}
  </>;
}
