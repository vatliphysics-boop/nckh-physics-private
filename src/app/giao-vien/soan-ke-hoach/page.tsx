import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/app/PublicShell";
import { TeachingPlanStudio } from "@/components/learning/TeachingPlanStudio";
import styles from "@/components/teacher/teacher.module.css";
export const metadata: Metadata = { title: "Soạn kế hoạch bài dạy" };
export default async function PlanPage({ searchParams }: { searchParams: Promise<{ template?: string; material?: string; form?: string }> }) {
  const params = await searchParams;
  return <PublicShell>
    <header className={styles.band}><div className={styles.bandInner}><p className={styles.crumb}><Link href="/giao-vien">Giáo viên</Link> / Soạn kế hoạch</p><h1>Soạn kế hoạch bài dạy</h1><p>Chọn một mẫu rồi sửa theo lớp của thầy cô. Bản nháp lưu trên máy này.</p></div></header>
    <div className={styles.wide}><TeachingPlanStudio template={params.template} materialId={params.material} form={params.form} /></div>
  </PublicShell>;
}
