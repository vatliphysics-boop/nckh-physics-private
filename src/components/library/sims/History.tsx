"use client";

import { useEffect, useRef, useState } from "react";
import people from "@/data/kho/nha-khoa-hoc.json";
import type { ScientistItem } from "@/lib/library/items";
import { Rich } from "@/components/lesson/Rich";
import { Portrait, ScientistCard } from "../Scientist";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import own from "../scientist.module.css";

const ALL = people as unknown as ScientistItem[], LESSONS = [21, 22, 23, 24], TAKE = 5;
/* Năm người cho một lượt xếp, lấy rải đều trên dòng thời gian để không sát năm nhau quá. */
const deal = (round: number) => { const step = ALL.length / TAKE, list = Array.from({ length: TAKE }, (_, i) => ALL[Math.floor(i * step + (round * 1.7 + i * .6) % step)]); return [...list.keys()].sort((a, b) => ((a * 7 + round * 3) % 5) - ((b * 7 + round * 3) % 5)).map(i => list[i]); };
const rank = (who: ScientistItem) => ALL.findIndex(x => x.ma === who.ma);
/** Dòng thời gian mười bốn nhà khoa học của chương, bấm vào ai thì xem người đó. Có phần tự xếp lại cho đúng thứ tự. */
export function History() {
  const [code, setCode] = useState("becquerel"), [only, setOnly] = useState(0), [open, setOpen] = useState(false), [play, setPlay] = useState(false), [round, setRound] = useState(0), [order, setOrder] = useState<string[]>([]), strip = useRef<HTMLDivElement>(null);
  const list = only ? ALL.filter(x => x.bai === only) : ALL, who = list.find(x => x.ma === code) ?? list[0], at = list.indexOf(who), cards = deal(round), truth = [...cards].sort((a, b) => rank(a) - rank(b)), done = order.length === TAKE, right = done && truth.every((x, i) => x.ma === order[i]);
  const show = (next: string) => { setCode(next); setOpen(false); };
  useEffect(() => { const box = strip.current, now = box?.querySelector<HTMLElement>("[aria-pressed=true]"); if (box && now) box.scrollLeft = now.offsetLeft - box.offsetLeft - box.clientWidth / 2 + now.clientWidth / 2; }, [code, only, play]);
  return <div className={styles.sim}>
    <div className={styles.tabs}><button type="button" aria-pressed={!play && !only} onClick={() => { setPlay(false); setOnly(0); }}>Cả chương</button>{LESSONS.map(n => <button key={n} type="button" aria-pressed={!play && only === n} onClick={() => { setPlay(false); setOnly(n); setOpen(false); }}>Bài {n}</button>)}<button type="button" aria-pressed={play} onClick={() => { setPlay(true); setOrder([]); }}>Thử xếp theo thời gian</button></div>
    {!play ? <>
      <div className={own.strip} ref={strip} role="group" aria-label="Các nhà khoa học theo thời gian">{list.map(x => <button key={x.ma} type="button" aria-pressed={x === who} aria-label={`${x.nam}, ${x.ten}`} onClick={() => show(x.ma)}><span><Portrait name={x.anh[0]} lazy /></span>{x.nam.replace("Khoảng ", "")}</button>)}</div>
      <div className={own.body}>
        <ScientistCard who={who} name>
          <p><strong><Rich text={who.hoi} /></strong></p>
          {open && <p className={lesson.feedback} role="status"><Rich text={who.goiY} /></p>}
          <div className={lesson.actions}><button type="button" className={lesson.quiet} disabled={!at} onClick={() => show(list[at - 1].ma)}>Người trước</button><button type="button" className={lesson.primary} disabled={at === list.length - 1} onClick={() => show(list[at + 1].ma)}>Người sau</button><button type="button" className={lesson.quiet} onClick={() => setOpen(!open)}>{open ? "Cất gợi ý" : "Xem gợi ý"}</button></div>
        </ScientistCard>
      </div>
    </> : <div className={own.body}>
      <p><strong>Bấm lần lượt từ việc xảy ra sớm nhất tới muộn nhất.</strong> Bấm lại để bỏ chọn.</p>
      <ul className={own.order}>{cards.map(x => { const place = order.indexOf(x.ma); return <li key={x.ma}><button type="button" data-place={place >= 0 || undefined} data-state={done ? truth[place]?.ma === x.ma ? "right" : "wrong" : undefined} disabled={done} onClick={() => setOrder(place >= 0 ? order.filter(y => y !== x.ma) : [...order, x.ma])}><i>{place >= 0 ? place + 1 : "?"}</i><span><b>{x.ten}</b>{done ? `${x.nam}. ` : ""}<Rich text={x.viec} /></span></button></li>; })}</ul>
      <div role="status">{done && <p className={lesson.feedback} data-state={right ? "right" : "wrong"}><strong>{right ? "Đúng cả năm." : "Chưa đúng hết."}</strong> Thứ tự đúng: {truth.map(x => `${x.ten} (${x.nam})`).join(", ")}.</p>}</div>
      <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={!done} onClick={() => { setRound(round + 1); setOrder([]); }}>Lượt khác</button><button type="button" className={lesson.quiet} disabled={!order.length || done} onClick={() => setOrder([])}>Xoá lựa chọn</button></div>
    </div>}
  </div>;
}
