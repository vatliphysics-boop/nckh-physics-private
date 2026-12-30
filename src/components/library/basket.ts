"use client";

import { useSyncExternalStore } from "react";
import { cleanOwn, freshId, type Own } from "@/lib/library/own";
import { addPicks, EMPTY_PLAN, kindOfPick, MAX_PICKS, settle, shift, shiftBlock, unstep, type Pick, type Plan } from "@/lib/library/plan";
import type { Stage } from "@/lib/lesson/types";

/** Bài dạy đang ghép và các bài đã cất, nằm trong máy của giáo viên. */
type Saved = { now: Plan; kept: Plan[]; /** Món thầy cô đã tự soạn, giữ lại để dùng cho bài khác. */ mine: Own[] };
const EMPTY: Saved = { now: EMPTY_PLAN, kept: [], mine: [] }, KEY = "bai-day.v1";
let cache: Saved | null = null;
const listeners = new Set<() => void>();
function read(): Saved {
  if (cache) return cache;
  try { const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}"); cache = { now: { ...EMPTY_PLAN, ...saved.now }, kept: Array.isArray(saved.kept) ? saved.kept : [], mine: (Array.isArray(saved.mine) ? saved.mine : []).map(cleanOwn).filter(Boolean) as Own[] }; } catch { cache = EMPTY; }
  return cache;
}
function write(next: Saved) { cache = next; try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* Hết chỗ lưu: vẫn dùng được trong phiên này. */ } listeners.forEach(f => f()); }
const subscribe = (f: () => void) => {
  const other = (event: StorageEvent) => { if (event.key === KEY) { cache = null; f(); } };
  listeners.add(f); window.addEventListener("storage", other);
  return () => { listeners.delete(f); window.removeEventListener("storage", other); };
};
export const useBasket = () => useSyncExternalStore(subscribe, read, () => EMPTY);

const edit = (change: (picks: Pick[]) => Pick[]) => { const saved = read(); write({ ...saved, now: { ...saved.now, picks: settle(change(saved.now.picks)) } }); };
const remember = (own: Own) => { const saved = read(), text = JSON.stringify(own), name = String(own.ten || own.cau); write({ ...saved, mine: [own, ...saved.mine.filter(x => JSON.stringify(x) !== text && !(x.loai === own.loai && String(x.ten || x.cau) === name))].slice(0, 150) }); };
export const basket = {
  /** Ghi lại mọi thứ đang có, trả về cách quay lại đúng lúc này. Dùng cho nút Lấy lại. */
  mark: () => { const saved = read(); return () => write(saved); },
  toggle: (id: string) => edit(picks => picks.some(p => p.id === id) ? picks.filter(p => p.id !== id) : addPicks(picks, [id])),
  /** Thêm nhiều món một lượt. */
  many: (ids: string[]) => edit(picks => addPicks(picks, ids)),
  /** Thêm một món tự soạn vào cuối giai đoạn đang chọn. */
  add: (own: Own, stage: Stage) => { edit(picks => { const id = freshId(picks.map(p => p.id)), pick: Pick = { id, stage, minutes: 1, own }; return id && picks.length < MAX_PICKS ? [...picks, { ...pick, minutes: kindOfPick(pick).minutes }] : picks; }); if (!own.goc) remember(own); },
  /** Thay nội dung một món. Sửa món của kho thì món gốc trong kho không đổi. */
  change: (id: string, own: Own) => { edit(picks => picks.map(p => p.id !== id ? p : p.own ? { ...p, own } : { ...p, id: freshId(picks.map(x => x.id)) || p.id, own })); if (!own.goc) remember(own); },
  forget: (index: number) => { const saved = read(); write({ ...saved, mine: saved.mine.filter((_, i) => i !== index) }); },
  model: (kieu: string | undefined) => { const saved = read(); write({ ...saved, now: { ...saved.now, kieu, picks: saved.now.kieu === kieu ? saved.now.picks : unstep(saved.now.picks) } }); },
  remove: (...ids: string[]) => edit(picks => picks.filter(p => !ids.includes(p.id))),
  move: (id: string, by: -1 | 1) => edit(picks => shift(picks, id, by)),
  /** Dời cả bộ câu hỏi chứa món này. */
  moveSet: (id: string, by: -1 | 1) => edit(picks => shiftBlock(picks, id, by)),
  stage: (ids: string[], stage: Stage) => edit(picks => [...picks.filter(p => !ids.includes(p.id)), ...picks.filter(p => ids.includes(p.id)).map(p => { const moved = { ...p, stage }; if (p.stage !== stage) delete moved.step; return moved; })]),
  minutes: (id: string, minutes: number) => edit(picks => picks.map(p => p.id === id ? { ...p, minutes } : p)),
  name: (name: string) => { const saved = read(); write({ ...saved, now: { ...saved.now, name } }); },
  open: (plan: Plan) => write({ ...read(), now: plan }),
  clear: () => write({ ...read(), now: EMPTY_PLAN }),
  /** Cất bài đang ghép. Trùng tên thì ghi đè bản cũ. */
  keep: () => { const saved = read(), name = saved.now.name.trim() || `Bài dạy ${saved.kept.length + 1}`, plan = { ...saved.now, name }; write({ ...saved, now: plan, kept: [plan, ...saved.kept.filter(p => p.name !== name)].slice(0, 40) }); },
  drop: (name: string) => { const saved = read(); write({ ...saved, kept: saved.kept.filter(p => p.name !== name) }); },
};
