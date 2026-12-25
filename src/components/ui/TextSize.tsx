"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import styles from "./SiteChrome.module.css";

/** Khoá này cũng được đọc bằng đoạn mã đặt trước thân trang (layout.tsx) để chữ không nhảy cỡ lúc mở trang. */
const KEY = "vlhn12.v1.chu", listeners = new Set<() => void>();
const large = () => { try { return localStorage.getItem(KEY) === "to"; } catch { return document.documentElement.dataset.chu === "to"; } };
const apply = (on: boolean) => { if (on) document.documentElement.dataset.chu = "to"; else delete document.documentElement.dataset.chu; };
const subscribe = (notify: () => void) => {
  const other = (event: StorageEvent) => { if (event.key === KEY) { apply(large()); notify(); } };
  listeners.add(notify); window.addEventListener("storage", other);
  return () => { listeners.delete(notify); window.removeEventListener("storage", other); };
};

/** Nút phóng chữ cả trang cho thầy cô mắt kém, nhớ lại ở lần mở sau. */
export function TextSize() {
  const on = useSyncExternalStore(subscribe, large, () => false);
  useLayoutEffect(() => { apply(large()); }, []);
  return <button type="button" className={styles.size} aria-pressed={on} onClick={() => {
    try { localStorage.setItem(KEY, on ? "thuong" : "to"); } catch { /* Trình duyệt chặn lưu: chỉ đổi trong lần mở này. */ }
    apply(!on); listeners.forEach(notify => notify());
  }}><span aria-hidden="true">{on ? "A−" : "A+"}</span>{on ? "Chữ thường" : "Chữ to"}</button>;
}
