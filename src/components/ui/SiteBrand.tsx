import Link from "next/link";
import styles from "./SiteChrome.module.css";

export function SiteBrand({ href = "/" }: { href?: string }) {
  return <Link href={href} className={styles.brand} aria-label="Vật lí hạt nhân 12, về trang chủ">
    <span className={styles.mark} aria-hidden="true"><i /><i /><i /></span>
    <span className={styles.brandText}>Vật lí hạt nhân <b>12</b></span>
  </Link>;
}
