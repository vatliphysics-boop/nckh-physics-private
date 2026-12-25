"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { LessonCode } from "@/lib/lesson/types";

export type Work = { first: Record<string, string>; last: Record<string, string> };
export type Identity = { klass: string; student: string; deployment: string };

const EMPTY_WORK: Work = { first: {}, last: {} };
const EMPTY_IDENTITY: Identity = { klass: "", student: "", deployment: "" };
const IDENTITY_KEY = "vlhn12.v1.toi";
const memory = new Map<string, unknown>();
const listeners = new Set<() => void>();
const workKey = (code: LessonCode) => `vlhn12.v1.${code}`;

function strings(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter((e): e is [string, string] => typeof e[1] === "string"));
}
function load<T>(key: string, parse: (raw: unknown) => T): T {
  if (memory.has(key)) return memory.get(key) as T;
  let raw: unknown = null;
  try { raw = JSON.parse(localStorage.getItem(key) ?? "null"); } catch { /* Bản lưu hỏng hoặc trình duyệt chặn lưu: bắt đầu lại từ trống. */ }
  const value = parse(raw);
  memory.set(key, value);
  return value;
}
function save(key: string, value: unknown) {
  memory.set(key, value);
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Vẫn giữ trong bộ nhớ của lần mở này. */ }
  listeners.forEach(notify => notify());
}
const readWork = (code: LessonCode) => load(workKey(code), raw => {
  const w = raw as Partial<Work> | null;
  return { first: strings(w?.first), last: strings(w?.last) };
});
const readIdentity = () => load(IDENTITY_KEY, raw => ({ ...EMPTY_IDENTITY, ...strings(raw) }) as Identity);

/** Bài đã lưu của một bài học, đọc ngay lúc cần (không theo dõi thay đổi). */
export const savedWork = (code: LessonCode) => readWork(code);

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key && !event.key.startsWith("vlhn12.")) return;
    memory.clear();
    notify();
  };
  listeners.add(notify);
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(notify); window.removeEventListener("storage", onStorage); };
}

export type WorkApi = Work & {
  /** Ghi câu trả lời đã chốt. Lần chốt đầu được giữ riêng để so với bản sửa. */
  commit: (values: Record<string, string>) => void;
  /** Ghi phần đang gõ dở. */
  type: (id: string, value: string) => void;
  /** Gõ xong một đoạn: lưu làm bản đầu nếu chưa có. */
  settle: (id: string) => void;
  clear: (prefixes: string[]) => void;
};

export function useWork(code: LessonCode): WorkApi {
  const work = useSyncExternalStore(subscribe, () => readWork(code), () => EMPTY_WORK);
  const actions = useMemo(() => ({
    commit(values: Record<string, string>) {
      const now = readWork(code);
      const first = { ...now.first };
      for (const [id, value] of Object.entries(values)) if (first[id] === undefined) first[id] = value;
      save(workKey(code), { first, last: { ...now.last, ...values } });
    },
    type(id: string, value: string) {
      const now = readWork(code);
      save(workKey(code), { first: now.first, last: { ...now.last, [id]: value } });
    },
    settle(id: string) {
      const now = readWork(code);
      if (now.first[id] !== undefined || !now.last[id]?.trim()) return;
      save(workKey(code), { first: { ...now.first, [id]: now.last[id] }, last: now.last });
    },
    clear(prefixes: string[]) {
      const now = readWork(code);
      const keep = (all: Record<string, string>) => Object.fromEntries(Object.entries(all).filter(([id]) => !prefixes.some(p => id.startsWith(`${p}.`))));
      save(workKey(code), { first: keep(now.first), last: keep(now.last) });
    },
  }), [code]);
  return { ...work, ...actions };
}

const EMPTY_DRAFT: Record<string, string> = {};
/** Phần đang làm dở, chưa chốt. Giữ trong máy để tải lại trang không mất; không tính là đã làm và không đưa vào bài nộp. */
export function useDraft(code: LessonCode, block: string): [Record<string, string>, (next: Record<string, string>) => void] {
  const key = `${workKey(code)}.nhap.${block}`;
  return [useSyncExternalStore(subscribe, () => load(key, strings), () => EMPTY_DRAFT), next => save(key, next)];
}

export function useIdentity(): [Identity, (next: Partial<Identity>) => void] {
  const identity = useSyncExternalStore(subscribe, readIdentity, () => EMPTY_IDENTITY);
  return [identity, setIdentity];
}
export function setIdentity(next: Partial<Identity>) {
  save(IDENTITY_KEY, { ...readIdentity(), ...next });
}
/** Em khác dùng cùng máy: bỏ mọi bài làm và mã số của em trước. Giữ lớp, nơi nhận bài và các bài đang chờ gửi. */
export function resetDevice() {
  try { for (const key of Object.keys(localStorage)) if (/^vlhn12\.v1\.B\d\d/.test(key)) localStorage.removeItem(key); } catch { /* Trình duyệt chặn lưu thì chỉ còn phần trong bộ nhớ. */ }
  for (const key of [...memory.keys()]) if (key !== IDENTITY_KEY) memory.delete(key);
  setIdentity({ student: "" });
}

const noop = () => () => {};
/** Đúng khi trang đã chạy trên trình duyệt; dùng để không hiện sai trạng thái đã lưu lúc dựng trang. */
export function useReady() {
  return useSyncExternalStore(noop, () => true, () => false);
}
