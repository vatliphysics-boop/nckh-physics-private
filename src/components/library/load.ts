"use client";

import { useEffect, useState } from "react";
import type { Item } from "@/lib/library/items";
import { fileOf, readIndex, type Entry, type RawEntry } from "@/lib/library/kinds";
import raw from "@/data/kho/muc-luc.json";

export const ENTRIES: Entry[] = readIndex(raw as unknown as RawEntry[]);
const BY_ID = new Map(ENTRIES.map(e => [e.id, e]));
export const entryOf = (id: string) => BY_ID.get(id);

const files = new Map<string, Promise<Record<string, Item>>>();
/** Mỗi tệp chỉ tải một lần. Tải hỏng thì quên đi để lần sau thử lại. */
function file(url: string) {
  const known = files.get(url); if (known) return known;
  const wanted = fetch(url).then(answer => { if (!answer.ok) throw new Error(String(answer.status)); return answer.json() as Promise<Record<string, Item>>; });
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
