"use client";

import { useSyncExternalStore } from "react";
import { parseMarks, type Level, type Marks } from "@/lib/lesson/marks";
import type { ThCode } from "@/data/lessons/tu-hoc";

/** Điểm tự học thầy cô chấm, giữ trên máy của thầy cô. Không gửi đi đâu; tải CSV để đưa vào SPSS. */
const KEY = "vlhn12.v1.cham-tu-hoc", EMPTY: Record<string, Marks> = {};
let cache: Record<string, Marks> | null = null;
const listeners = new Set<() => void>();
function read() {
  if (cache) return cache;
  try { cache = parseMarks(JSON.parse(localStorage.getItem(KEY) ?? "null")); } catch { cache = {}; }
  return cache;
}
function subscribe(notify: () => void) {
  const other = (event: StorageEvent) => { if (event.key === null || event.key === KEY) { cache = null; notify(); } };
  listeners.add(notify); window.addEventListener("storage", other);
  return () => { listeners.delete(notify); window.removeEventListener("storage", other); };
}
export const useMarks = () => useSyncExternalStore(subscribe, read, () => EMPTY);
/** Bấm lại mức đang chọn thì bỏ chọn. */
export function setMark(key: string, code: ThCode, level: Level) {
  const all = read(), now: Marks = { ...all[key] };
  if (now[code] === level) delete now[code]; else now[code] = level;
  cache = { ...all, [key]: now };
  if (!Object.keys(now).length) delete cache[key];
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* Trình duyệt chặn lưu: điểm còn trong lần mở này. */ }
  listeners.forEach(notify => notify());
}
