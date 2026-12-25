import type { ReactNode } from "react";
import "../portal.css";
import "../design-system.css";

/** Cổng tài khoản cũ (cần Supabase) giữ nguyên kiểu dáng riêng, để các trang công khai không phải tải kèm. */
export default function PortalLayout({ children }: { children: ReactNode }) {
  return children;
}
