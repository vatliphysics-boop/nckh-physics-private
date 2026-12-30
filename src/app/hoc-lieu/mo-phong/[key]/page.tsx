import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicShell } from "@/app/PublicShell";
import { SimulationView } from "@/components/library/SimulationView";
import library from "@/data/kho/mo-phong.json";
import { CANONICAL_PHASE2_ACTIVITY_KEYS, getCanonicalPhysicsActivity } from "@/lib/curriculum";
import styles from "@/components/teacher/teacher.module.css";
type Props = { params: Promise<{ key: string }> };
const LIBRARY = library as Record<string, { title: string; about: string }>;
const find = (key: string) => Object.hasOwn(LIBRARY, key) ? { key, ...LIBRARY[key] } : (() => { const a = getCanonicalPhysicsActivity(key); return a && { key: a.key as string, title: a.title, about: a.shortDescription }; })();
export const dynamicParams = false;
export const generateStaticParams = () => [...new Set([...Object.keys(LIBRARY), ...CANONICAL_PHASE2_ACTIVITY_KEYS])].map(key => ({ key }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { return { title: find((await params).key)?.title ?? "Mô phỏng" }; }
export default async function SimulationPage({ params }: Props) {
  const item = find((await params).key);
  if (!item) notFound();
  return <PublicShell>
    <header className={styles.band} data-slim><div className={styles.bandInner}><p className={styles.crumb}><Link href="/hoc-lieu?loai=mo-phong">Kho học liệu</Link> / Mô phỏng</p><h1>{item.title}</h1><p>{item.about}</p></div></header>
    <div className={styles.wrap}><section className={styles.section}><SimulationView name={item.key} /></section></div>
  </PublicShell>;
}
