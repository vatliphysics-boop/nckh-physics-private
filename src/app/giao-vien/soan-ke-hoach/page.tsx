import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PublicShell } from "@/app/PublicShell";
import { PlanComposer } from "@/components/teacher/PlanComposer";
import { PlanComposerRoute } from "@/components/teacher/PlanComposerRoute";
import styles from "@/components/teacher/teacher.module.css";
export const metadata: Metadata = { title: "Soạn kế hoạch bài dạy" };
export default function PlanPage() {
  return <PublicShell>
    <header className={styles.band} data-slim><div className={styles.bandInner}><p className={styles.crumb}><Link href="/giao-vien">Giáo viên</Link> / Soạn kế hoạch</p><h1>Soạn kế hoạch bài dạy</h1><p>Bỏ bớt hoạt động, chỉnh số phút theo lớp rồi tải bản Word rút gọn để mang lên lớp. Cần bản đầy đủ bốn bước, phiếu và rubric thì tải <Link className={styles.inline} href="/giao-vien#tl">giáo án của từng bài</Link>.</p></div></header>
    <div className={styles.wrap}><Suspense fallback={<PlanComposer />}><PlanComposerRoute /></Suspense></div>
  </PublicShell>;
}
