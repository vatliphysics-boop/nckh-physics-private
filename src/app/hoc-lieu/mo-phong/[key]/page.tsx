import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicShell } from "@/app/PublicShell";
import { SimulationView } from "@/components/library/SimulationView";
import { getCanonicalPhysicsActivity } from "@/lib/curriculum";
import styles from "@/components/teacher/teacher.module.css";
type Props = { params: Promise<{ key: string }> };
const NUCLEUS = "hat-nhan-3d";
const find = (key: string) => key === NUCLEUS ? { key, title: "Mô hình 3D hạt nhân", about: "Xoay, cắt lớp và đếm nucleon. Hình đã phóng to, không theo tỉ lệ." } : (() => { const a = getCanonicalPhysicsActivity(key); return a && { key: a.key, title: a.title, about: a.shortDescription }; })();
export async function generateMetadata({ params }: Props): Promise<Metadata> { return { title: find((await params).key)?.title ?? "Mô phỏng" }; }
export default async function SimulationPage({ params }: Props) {
  const item = find((await params).key);
  if (!item) notFound();
  return <PublicShell>
    <header className={styles.band}><div className={styles.bandInner}><p className={styles.crumb}><Link href="/hoc-lieu?loai=mo-phong">Kho học liệu</Link> / Mô phỏng</p><h1>{item.title}</h1><p>{item.about}</p></div></header>
    <div className={styles.wrap}><section className={styles.section}><SimulationView name={item.key} /></section></div>
  </PublicShell>;
}
