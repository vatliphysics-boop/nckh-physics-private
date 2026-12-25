"use client";

import { useState, useSyncExternalStore } from "react";
import styles from "./SiteChrome.module.css";

const KEY = "vlhn12.v1.nhac-trinh-duyet", still = () => () => {};
/** Link gửi qua Zalo, Messenger mở ngay trong ứng dụng; ở đó tải tệp và xem phim hay trục trặc. */
function needed() {
  try { return /Zalo|FBAN|FBAV|Messenger/i.test(navigator.userAgent) && localStorage.getItem(KEY) !== "1"; } catch { return false; }
}
export function InAppNotice() {
  const show = useSyncExternalStore(still, needed, () => false), [closed, setClosed] = useState(false);
  if (!show || closed) return null;
  return <div className={styles.inApp} role="note">
    <p>Trang đang mở bên trong ứng dụng nhắn tin. Bấm dấu ba chấm ở góc trên, chọn mở bằng trình duyệt, để phim chạy tốt và tải được tệp.</p>
    <button type="button" onClick={() => { setClosed(true); try { localStorage.setItem(KEY, "1"); } catch { /* Chỉ ẩn trong lần mở này. */ } }}>Đã hiểu</button>
  </div>;
}
