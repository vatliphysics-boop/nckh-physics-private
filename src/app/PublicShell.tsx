import type { ReactNode } from "react";
import { InAppNotice } from "@/components/ui/InAppNotice";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { SiteFooter } from "@/components/ui/SiteFooter";

/** Khung chung của web. Dựng sẵn trên máy chủ để trang nào chỉ tải đúng phần của trang đó. */
export function PublicShell({ children, hideFooter = false }: { children: ReactNode; hideFooter?: boolean }) {
  return <div className="public-shell">
    <a className="skip-link" href="#main-content">Đi đến nội dung chính</a>
    <SiteHeader />
    <InAppNotice />
    <main id="main-content" className="public-main">{children}</main>
    {!hideFooter && <SiteFooter />}
  </div>;
}
