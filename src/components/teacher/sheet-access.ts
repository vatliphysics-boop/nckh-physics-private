"use client";

import { useSyncExternalStore } from "react";
import { isKey, newKey, takeLink, type SheetAccess } from "@/lib/lesson/sheet";

/** Bảng tính và khoá đọc của thầy cô, chỉ nằm trên máy này. Học sinh không có khoá, link lớp cũng không chứa khoá. */
const KEY = "doc-bang-tinh.v1", EMPTY: SheetAccess = { deployment: "", key: "" };
let cache: SheetAccess | null = null;
const listeners = new Set<() => void>();
function read(): SheetAccess {
  if (cache) return cache;
  try { const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}"); cache = { deployment: String(saved.deployment ?? ""), key: isKey(String(saved.key ?? "")) ? saved.key : "" }; } catch { cache = EMPTY; }
  /* Mở bằng link từ máy khác: cất khoá rồi xoá khỏi thanh địa chỉ. */
  const sent = typeof window === "undefined" ? null : takeLink(window.location.hash);
  if (sent) { cache = sent; try { localStorage.setItem(KEY, JSON.stringify(sent)); } catch { /* vẫn dùng được trong phiên này */ } window.history.replaceState(null, "", window.location.pathname + window.location.search); }
  return cache;
}
export function saveAccess(part: Partial<SheetAccess>) { cache = { ...read(), ...part }; try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* Hết chỗ lưu: vẫn dùng được trong phiên này. */ } listeners.forEach(f => f()); }
/** Khoá của máy này; chưa có thì tạo một lần rồi dùng mãi. */
export function ensureKey() { const { key } = read(); if (key) return key; const made = newKey(); saveAccess({ key: made }); return made; }
export const forgetAccess = () => saveAccess(EMPTY);
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const useAccess = () => useSyncExternalStore(subscribe, read, () => EMPTY);
