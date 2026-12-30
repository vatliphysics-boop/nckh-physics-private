"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Item } from "@/lib/library/items";
import { fileOf, readIndex, type Entry, type RawEntry } from "@/lib/library/kinds";
import { entryOfOwn, itemOf } from "@/lib/library/own";
import type { Pick } from "@/lib/library/plan";
import raw from "@/data/kho/muc-luc.json";
import { tuGoc } from "@/lib/goc-web";

/** Kèm cả những bước khuôn chung của bài học, để ghép bài theo kiểu dạy. */
export const ALL_ENTRIES: Entry[] = readIndex(raw as unknown as RawEntry[], true);
export const ENTRIES = ALL_ENTRIES.filter(e => !e.step);
const BY_ID = new Map(ALL_ENTRIES.map(e => [e.id, e]));
export const entryOf = (id: string) => BY_ID.get(id);

/** Dòng mục lục của một món trong bài dạy, kể cả món thầy cô tự soạn. */
export const entryOfPick = (pick: Pick): Entry | undefined => pick.own ? entryOfOwn(pick.id, pick.own, pick.own.goc ? entryOf(pick.own.goc) : undefined) : entryOf(pick.id);

const files = new Map<string, Promise<Record<string, Item>>>();
/** Mỗi tệp chỉ tải một lần. Tải hỏng thì quên đi để lần sau thử lại. */
function file(url: string) {
  const known = files.get(url); if (known) return known;
  const wanted = fetch(tuGoc(url)).then(answer => { if (!answer.ok) throw new Error(String(answer.status)); return answer.json() as Promise<Record<string, Item>>; });
  files.set(url, wanted); wanted.catch(() => files.delete(url));
  return wanted;
}
export async function loadItems(ids: string[]): Promise<Record<string, Item>> {
  const wanted = ids.filter(id => !entryOf(id)?.href), all = Object.assign({}, ...await Promise.all([...new Set(wanted.map(fileOf))].map(file))) as Record<string, Item>;
  return Object.fromEntries(wanted.flatMap(id => all[id] ? [[id, all[id]]] : []));
}
/** Nội dung của các món theo mã. Món chỉ là đường dẫn (hoạt động trong bài, tài liệu in, trang ngoài) thì không có nội dung riêng. */
export function useItems(ids: string[]) {
  const key = ids.filter(id => !entryOf(id)?.href).join(".");
  const [state, setState] = useState<{ key: string; items: Record<string, Item>; failed: boolean }>({ key: "", items: {}, failed: false }), [again, setAgain] = useState(0);
  useEffect(() => {
    if (!key) return;
    let live = true;
    loadItems(key.split(".")).then(items => { if (live) setState({ key, items, failed: false }); }, () => { if (live) setState({ key, items: {}, failed: true }); });
    return () => { live = false; };
  }, [key, again]);
  return { items: state.items, ready: !key || state.key === key, failed: state.failed && state.key === key, retry: () => setAgain(n => n + 1) };
}

/** Nội dung các món của một bài dạy: món kho thì tải về, món sửa thì chồng phần đã đổi lên bản gốc, món tự soạn thì dùng luôn. */
export async function loadPicks(picks: Pick[]): Promise<Record<string, Item>> {
  const all = await loadItems([...new Set(picks.flatMap(p => p.own ? p.own.goc ?? [] : p.id))]);
  return Object.fromEntries(picks.flatMap(p => { const item = p.own ? itemOf(p.own, p.own.goc ? all[p.own.goc] : undefined) : all[p.id]; return item ? [[p.id, item]] : []; }));
}
export function usePicks(picks: Pick[]) {
  const text = JSON.stringify(picks.map(p => [p.id, p.own]).filter(([id, own]) => own || !entryOf(id as string)?.href));
  const [state, setState] = useState<{ key: string; items: Record<string, Item>; failed: boolean }>({ key: "", items: {}, failed: false }), [again, setAgain] = useState(0), key = text === "[]" ? "" : text;
  useEffect(() => {
    if (!key) return;
    let live = true; const wanted = (JSON.parse(key) as [string, Pick["own"]][]).map(([id, own]): Pick => ({ id, own: own ?? undefined, stage: "trong", minutes: 1 }));
    loadPicks(wanted).then(items => { if (live) setState({ key, items, failed: false }); }, () => { if (live) setState({ key, items: {}, failed: true }); });
    return () => { live = false; };
  }, [key, again]);
  return { items: state.items, ready: !key || state.key === key, failed: state.failed && state.key === key, retry: () => setAgain(n => n + 1) };
}
const watchHash = (notify: () => void) => { window.addEventListener("hashchange", notify); return () => window.removeEventListener("hashchange", notify); };
/** Phần sau dấu # của địa chỉ trang, nơi chứa món thầy cô tự soạn. */
export const useHash = () => useSyncExternalStore(watchHash, () => window.location.hash.slice(1), () => "");
