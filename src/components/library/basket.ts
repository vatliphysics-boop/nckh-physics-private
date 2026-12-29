"use client";

import { useSyncExternalStore } from "react";
import { EMPTY_PLAN, MAX_PICKS, newPick, shift, type Pick, type Plan } from "@/lib/library/plan";
import type { Stage } from "@/lib/lesson/types";

/** Bài dạy đang ghép và các bài đã cất, nằm trong máy của giáo viên. */
type Saved = { now: Plan; kept: Plan[] };
const EMPTY: Saved = { now: EMPTY_PLAN, kept: [] }, KEY = "bai-day.v1";
let cache: Saved | null = null;
const listeners = new Set<() => void>();
function read(): Saved {
  if (cache) return cache;
  try { const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}"); cache = { now: { ...EMPTY_PLAN, ...saved.now }, kept: Array.isArray(saved.kept) ? saved.kept : [] }; } catch { cache = EMPTY; }
  return cache;
}
function write(next: Saved) { cache = next; try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* Hết chỗ lưu: vẫn dùng được trong phiên này. */ } listeners.forEach(f => f()); }
const subscribe = (f: () => void) => {
  const other = (event: StorageEvent) => { if (event.key === KEY) { cache = null; f(); } };
  listeners.add(f); window.addEventListener("storage", other);
  return () => { listeners.delete(f); window.removeEventListener("storage", other); };
};
export const useBasket = () => useSyncExternalStore(subscribe, read, () => EMPTY);

const edit = (change: (picks: Pick[]) => Pick[]) => { const saved = read(); write({ ...saved, now: { ...saved.now, picks: change(saved.now.picks) } }); };
export const basket = {
  /** Ghi lại mọi thứ đang có, trả về cách quay lại đúng lúc này. Dùng cho nút Lấy lại. */
  mark: () => { const saved = read(); return () => write(saved); },
  toggle: (id: string) => edit(picks => picks.some(p => p.id === id) ? picks.filter(p => p.id !== id) : picks.length < MAX_PICKS ? [...picks, newPick(id)] : picks),
  remove: (id: string) => edit(picks => picks.filter(p => p.id !== id)),
  move: (id: string, by: -1 | 1) => edit(picks => shift(picks, id, by)),
  stage: (id: string, stage: Stage) => edit(picks => { const item = picks.find(p => p.id === id); return item ? [...picks.filter(p => p.id !== id), { ...item, stage }] : picks; }),
  minutes: (id: string, minutes: number) => edit(picks => picks.map(p => p.id === id ? { ...p, minutes } : p)),
  name: (name: string) => { const saved = read(); write({ ...saved, now: { ...saved.now, name } }); },
  open: (plan: Plan) => write({ ...read(), now: plan }),
  clear: () => write({ ...read(), now: EMPTY_PLAN }),
  /** Cất bài đang ghép. Trùng tên thì ghi đè bản cũ. */
  keep: () => { const saved = read(), name = saved.now.name.trim() || `Bài dạy ${saved.kept.length + 1}`, plan = { ...saved.now, name }; write({ now: plan, kept: [plan, ...saved.kept.filter(p => p.name !== name)].slice(0, 40) }); },
  drop: (name: string) => { const saved = read(); write({ ...saved, kept: saved.kept.filter(p => p.name !== name) }); },
};
