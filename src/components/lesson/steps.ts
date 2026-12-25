"use client";

import { useSyncExternalStore } from "react";

/** Bước đang mở nằm ở phần # của địa chỉ, nên gửi link tới đúng bước được và nút Quay lại của máy dùng được. */
const MOVED = "vlhn12:buoc";
function subscribe(notify: () => void) {
  const events = ["hashchange", "popstate", MOVED];
  events.forEach(name => window.addEventListener(name, notify));
  return () => events.forEach(name => window.removeEventListener(name, notify));
}
export const useHash = () => useSyncExternalStore(subscribe, () => decodeURIComponent(window.location.hash.slice(1)), () => "");
export function goTo(id: string, { replace = false } = {}) {
  if (replace) window.history.replaceState(null, "", `#${id}`); else window.history.pushState(null, "", `#${id}`);
  window.dispatchEvent(new Event(MOVED));
}
