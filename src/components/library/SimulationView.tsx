"use client";

import type { ComponentProps } from "react";
import dynamic from "next/dynamic";
import { hasSim, LessonSim } from "@/components/lesson/sims";
import { hasLibrarySim, LibrarySim } from "./sims";
import styles from "@/components/teacher/teacher.module.css";

/** Mô phỏng của web trước tháng 12/2026, chỉ còn mở từ link cũ. */
const Activity = dynamic(() => import("@/components/physics/FixedPhysicsActivityRenderer").then(m => m.FixedPhysicsActivityRenderer), { ssr: false, loading: () => <p className={styles.note}>Đang mở mô phỏng…</p> });

export function SimulationView({ name }: { name: string }) {
  if (hasLibrarySim(name)) return <LibrarySim name={name} />;
  return hasSim(name) ? <LessonSim name={name} /> : <Activity activityKey={name as ComponentProps<typeof Activity>["activityKey"]} />;
}
