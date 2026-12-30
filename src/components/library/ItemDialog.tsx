"use client";

import { useEffect, useRef, useState } from "react";
import { Rich } from "@/components/lesson/Rich";
import { artSrc, type ArtName } from "@/data/lessons/art";
import { chartSvg, csvOf } from "@/lib/library/chart";
import type { Item } from "@/lib/library/items";
import { KINDS, LEVELS, TOPICS, type Entry } from "@/lib/library/kinds";
import { MODEL_IDS, MODELS, WAYS } from "@/lib/library/models";
import { canChange } from "@/lib/library/own";
import { plainText } from "@/lib/library/text";
import { basket } from "./basket";
import { savePng, saveText } from "./download";
import { hasAnswer, ItemBody, nuclideArt } from "./ItemView";
import { useItems } from "./load";
import { OwnEditor } from "./OwnEditor";
import styles from "./library.module.css";

/** Xem kĩ một món trước khi chọn: nội dung, đáp án, trang sách, cách dùng, tải về hay chép vào bài soạn. */
export function ItemDialog({ entry, picked, onClose, onBack, onNext }: { entry: Entry; picked: boolean; onClose: () => void; onBack?: () => void; onNext?: () => void }) {
  const box = useRef<HTMLDialogElement>(null), { items, ready, failed, retry } = useItems([entry.id]), item: Item | undefined = items[entry.id];
  const [open, setOpen] = useState(false), [value, setValue] = useState<string>(), [note, setNote] = useState(""), [fix, setFix] = useState(false);
  useEffect(() => { const dialog = box.current; if (dialog && !dialog.open) { dialog.showModal(); dialog.querySelector<HTMLElement>("[data-start]")?.focus(); } }, []);
  useEffect(() => {
    const keys = (event: KeyboardEvent) => { if ((event.target as HTMLElement).closest("input, textarea, select, canvas, [role=slider]")) return; if (event.key === "ArrowRight") onNext?.(); if (event.key === "ArrowLeft") onBack?.(); };
    window.addEventListener("keydown", keys); return () => window.removeEventListener("keydown", keys);
  }, [onBack, onNext]);
  const copy = async (answers: boolean) => { if (!item) return; try { await navigator.clipboard.writeText(plainText(item, answers)); setNote(answers ? "Đã chép, có đáp án. Dán vào Word hay tin nhắn." : "Đã chép phần đề. Dán vào Word hay tin nhắn."); } catch { setNote("Máy không cho chép tự động. Thầy cô bôi đen rồi chép."); } };
  const done = (work: Promise<void>, good: string) => work.then(() => setNote(good), () => setNote("Chưa tải được. Thầy cô thử lại."));
  const ways = WAYS[entry.kind] ?? {}, kind = KINDS[entry.kind], file = `${entry.id}-${entry.title}`;
  return <dialog ref={box} className={styles.dialog} aria-labelledby="ten-mon" onClose={onClose} onClick={event => { if (event.target === box.current) box.current?.close(); }}>
    <div className={styles.sheet} data-start tabIndex={-1}>
      <header><div><p>{[`${kind.name}, ${entry.lesson ? `bài ${entry.lesson}` : "cả chương"}`, entry.topic && TOPICS[entry.topic].name, entry.level && `Mức ${LEVELS[entry.level]}`].filter(Boolean).join(". ")}</p><h2 id="ten-mon" className={"ndsp".includes(entry.kind) ? "sr-only" : undefined}><Rich text={entry.title} /></h2></div>
        <button type="button" className={styles.close} onClick={() => box.current?.close()}>Đóng</button></header>
      <div className={styles.body}>
        {item ? <ItemBody item={item} art={entry.art} mode="xem" open={open} value={value} onValue={setValue} /> : failed ? <p role="alert">Chưa tải được món này. Kiểm tra mạng rồi <button type="button" onClick={retry}>thử lại</button>.</p> : !ready && <p role="status">Đang mở…</p>}
        {item && <section className={styles.usage}><p><b>Cách dùng.</b> {kind.use}{item.trang > 0 && ` Sách giáo khoa trang ${item.trang}.`}</p>
          {Object.keys(ways).length > 0 && <ul>{MODEL_IDS.filter(id => ways[id]).map(id => <li key={id}><a href={`/giao-vien/kieu-day#${id}`} target="_blank" rel="noreferrer">{MODELS[id].name}</a>: {ways[id]}</li>)}</ul>}</section>}
      </div>
      <footer>
        {item && hasAnswer(item) && <button type="button" className={styles.reveal} aria-pressed={open} onClick={() => setOpen(!open)}>{open ? "Cất đáp án" : "Hiện đáp án"}</button>}
        <button type="button" className={styles.choose} aria-pressed={picked} onClick={() => basket.toggle(entry.id)}>{picked ? "Bỏ khỏi bài dạy" : "Chọn vào bài dạy"}</button>
        {item && canChange(entry.kind) && <button type="button" onClick={() => setFix(true)}>Sửa theo ý mình</button>}
        <details><summary>Dùng ngay</summary><div>
          <a href={`/bai-day?mon=${entry.id}&xem=chieu`} target="_blank" rel="noreferrer">Chiếu lên lớp</a>
          {item && <><button type="button" onClick={() => copy(false)}>Chép phần đề</button>{hasAnswer(item) && <button type="button" onClick={() => copy(true)}>Chép cả đáp án</button>}</>}
          {item?.loai === "i" && <button type="button" onClick={() => done(savePng(artSrc(item.hinh as ArtName), item.hinh), "Đã tải hình về máy.")}>Tải hình</button>}
          {item?.loai === "h" && <button type="button" onClick={() => done(savePng(nuclideArt(item), item.ten), "Đã tải hình về máy.")}>Tải hình</button>}
          {item?.loai === "b" && <button type="button" onClick={() => saveText(csvOf(item), `${file}.csv`, "text/csv;charset=utf-8")}>Tải bảng cho Excel</button>}
          {item?.loai === "b" && item.ve && <button type="button" onClick={() => done(savePng(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(chartSvg({ cot: item.cot, hang: item.hang, ve: item.ve! }, { name: item.ten }))}`, file, 1520), "Đã tải đồ thị về máy.")}>Tải đồ thị</button>}
          {item?.loai === "a" && <a href={item.tep} download>Tải đoạn phim</a>}
        </div></details>
        <span className={styles.turn}><button type="button" disabled={!onBack} onClick={onBack}>Món trước</button><button type="button" disabled={!onNext} onClick={onNext}>Món sau</button></span>
        <p role="status" className={styles.noteLine}>{note}</p>
      </footer>
    </div>
    {fix && item && <OwnEditor from={{ entry, item }} onSave={own => { if (picked) basket.change(entry.id, own); else basket.add(own, kind.stage); setNote("Đã cho bản sửa vào bài dạy đang ghép. Bản gốc trong kho không đổi."); }} onClose={() => setFix(false)} />}
  </dialog>;
}
