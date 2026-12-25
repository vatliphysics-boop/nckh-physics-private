"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SiteBrand } from "./SiteBrand";
import { SITE_LINKS } from "./site-navigation";
import { TextSize } from "./TextSize";
import styles from "./SiteChrome.module.css";

export function SiteHeader() {
  const pathname = usePathname();
  return <header className={styles.header}><div className={styles.bar}>
    <SiteBrand />
    <nav className={styles.navigation} aria-label="Menu chính">
      {SITE_LINKS.map(item => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return <Link key={item.href} href={item.href} className={styles.navLink} aria-current={active ? "page" : undefined}>{item.label}</Link>;
      })}
    </nav>
    <TextSize />
  </div></header>;
}

/** Đường dẫn quay lại cho các trang công cụ của giáo viên. */
export function PublicWorkspaceContext({ title }: { title?: string }) {
  return <nav className="breadcrumbs" aria-label="Đường dẫn trang">
    <Link href="/giao-vien">Giáo viên</Link><span aria-hidden="true">/</span>
    <strong aria-current="page">{title ?? "Công cụ"}</strong>
  </nav>;
}
