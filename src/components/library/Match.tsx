"use client";

import { Fragment, useState, type ReactNode } from "react";
import { Rich } from "@/components/lesson/Rich";
import { letterOf, matchOf, readPlaces, writePlaces } from "@/lib/library/match";
import type { MatchItem } from "@/lib/library/items";
import styles from "./match.module.css";

/**
 * Ghép đôi, xếp thứ tự, chia nhóm, điền từ. Chạm một thẻ thì thẻ vào ô đang chờ; chạm ô đã có thẻ thì lấy ra.
 * Dùng chuột thì kéo thả cũng được. Bàn phím: các thẻ và các ô đều là nút.
 */
export function MatchBoard({ item, show, value, pick }: { item: MatchItem; show: boolean; value?: string; pick: (value: string) => void }) {
  const { slots, options, right, once, parts } = matchOf(item), places = readPlaces(value, slots.length), [chosen, setChosen] = useState<number | null>(null);
  const free = places.findIndex(x => x < 0), at = chosen !== null && places[chosen] < 0 ? chosen : free, same = (a: number, b: number) => options[a] === options[b];
  const put = (slot: number, card: number) => { if (slot < 0) return; pick(writePlaces(places.map((x, i) => i === slot ? card : once && x === card ? -1 : x))); setChosen(null); };
  const clear = (slot: number) => { pick(writePlaces(places.map((x, i) => i === slot ? -1 : x))); setChosen(slot); };
  /* Ô để trống mà mở đáp án thì đáp án hiện ngay trong ô; ô điền sai thì đáp án nằm bên dưới. */
  const state = (i: number) => !show ? undefined : places[i] < 0 || same(places[i], right[i]) ? "right" : "wrong", drop = (i: number) => ({ onDragOver: (event: React.DragEvent) => event.preventDefault(), onDrop: (event: React.DragEvent) => { event.preventDefault(); const card = Number(event.dataTransfer.getData("text/plain")); if (card >= 0 && card < options.length) put(i, card); } });
  const hole = (i: number, name: string, empty: ReactNode = "") => <span className={styles.hole} data-filled={places[i] >= 0 || undefined} data-now={!show && i === at || undefined} data-state={state(i)} {...drop(i)}>
    <button type="button" aria-label={places[i] < 0 ? `Ô ${name}, đang trống` : `Ô ${name}: ${options[places[i]]}. Bấm để lấy ra`} aria-pressed={i === at} onClick={() => places[i] < 0 ? setChosen(i) : clear(i)}>{places[i] >= 0 ? <Rich text={options[places[i]]} /> : show ? <Rich text={options[right[i]]} /> : empty}</button>
    {show && state(i) === "wrong" && <em><Rich text={options[right[i]]} /></em>}
  </span>;
  const bank = <ul className={styles.bank} data-wide={options.some(o => o.length > 34) || undefined}>{options.map((o, k) => { const used = places.includes(k); return <li key={o}><button type="button" disabled={show || once && used} draggable={!show} onDragStart={event => event.dataTransfer.setData("text/plain", String(k))} onClick={() => put(at, k)}>{item.kieu === "ghep" && <i>{letterOf(k)}</i>}<Rich text={o} /></button></li>; })}</ul>;
  return <div className={styles.board} data-mode={item.kieu}>
    <h3 className={styles.ask}><Rich text={item.lenh} /></h3>
    {item.kieu === "nhom" ? <ul className={styles.sort}>{slots.map((name, i) => <li key={name} data-state={state(i)}><p><Rich text={name} /></p><div role="group" aria-label={name}>{options.map((o, k) => <button key={o} type="button" aria-pressed={places[i] === k} data-state={show ? right[i] === k ? "right" : places[i] === k ? "wrong" : undefined : undefined} onClick={() => pick(writePlaces(places.map((x, j) => j === i ? k : x)))}><Rich text={o} /></button>)}</div></li>)}</ul>
      : item.kieu === "dien" ? <><div className={styles.text}>{parts!.map((part, i) => <Fragment key={i}>{part.split("\n").map((line, k) => <Fragment key={k}>{k > 0 && <br />}<Rich text={line} /></Fragment>)}{i < slots.length && hole(i, String(i + 1), <small>{i + 1}</small>)}</Fragment>)}</div>{!show && bank}</>
      : <div className={styles.pairs}><ol>{slots.map((name, i) => <li key={name}>{item.kieu === "xep" ? <b className={styles.order}>{i + 1}</b> : <p><Rich text={name} /></p>}{hole(i, item.kieu === "xep" ? `thứ ${i + 1}` : name)}</li>)}</ol>{!show && bank}</div>}
    {!show && item.kieu !== "nhom" && <p className={styles.hint}>{places.every(x => x < 0) ? "Chạm một thẻ để đặt vào ô đang sáng." : free < 0 ? "Muốn đổi thì chạm vào ô để lấy thẻ ra." : ""}</p>}
  </div>;
}
