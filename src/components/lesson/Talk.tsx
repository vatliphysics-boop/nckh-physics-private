"use client";

import { useRef, useState } from "react";
import { playedThrough } from "@/lib/library/gate";
import styles from "./talk.module.css";

export type Part = { name: string; at: number };
export const clock = (seconds: number) => `${Math.floor(Math.round(seconds) / 60)}:${String(Math.round(seconds) % 60).padStart(2, "0")}`;

/** Nút tới từng phần của một video. lock: các phần từ số này trở đi chưa mở. */
export function PartList({ parts, now, label, lock = parts.length, goTo }: { parts: Part[]; now: number; label: string; lock?: number; goTo: (part: Part) => void }) {
  return <ol className={styles.parts} aria-label={label}>{parts.map((p, i) => <li key={p.at}><button type="button" disabled={i >= lock} aria-current={i === now ? "true" : undefined} onClick={() => goTo(p)}><small>{clock(p.at)}</small> {p.name}</button></li>)}</ol>;
}
export const partAt = (parts: Part[], time: number) => parts.reduce((last, p, i) => p.at <= time + .05 ? i : last, -1);

/** Video có lời, kèm nút tới từng phần. onSeen chạy khi đã xem hết thật, kéo thẳng tới cuối thì không tính. */
export function Talk({ name, src, light, poster, captions, parts, onSeen }: { name: string; src: string; light: string; poster: string; captions: string; parts: Part[]; onSeen?: () => void }) {
  const video = useRef<HTMLVideoElement>(null), [part, setPart] = useState(-1);
  const goTo = ({ at }: Part) => { if (!video.current) return; video.current.currentTime = at; video.current.play().catch(() => {}); };
  return <div className={styles.talk}>
    <video ref={video} controls playsInline preload="none" poster={poster} aria-label={name} onTimeUpdate={event => setPart(partAt(parts, event.currentTarget.currentTime))}
      onEnded={onSeen && (event => { const film = event.currentTarget; if (playedThrough(film.played, film.duration)) onSeen(); })}>
      <source src={src} media="(min-width: 701px)" type="video/mp4" />
      <source src={light} type="video/mp4" />
      <track kind="captions" srcLang="vi" label="Tiếng Việt" src={captions} />
    </video>
    <PartList parts={parts} now={part} label="Các phần của video" goTo={goTo} />
  </div>;
}
