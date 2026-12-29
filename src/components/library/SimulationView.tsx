"use client";

import { useState, type ComponentProps } from "react";
import dynamic from "next/dynamic";
import { hasSim, LessonSim } from "@/components/lesson/sims";
import { hasLibrarySim, LibrarySim } from "./sims";
import styles from "@/components/teacher/teacher.module.css";

const loading = () => <p className={styles.note}>Đang mở mô phỏng…</p>;
const Activity = dynamic(() => import("@/components/physics/FixedPhysicsActivityRenderer").then(m => m.FixedPhysicsActivityRenderer), { ssr: false, loading });
const Nucleus = dynamic(() => import("@/components/learning/NucleusExplorer").then(m => m.NucleusExplorer), { ssr: false, loading });
const ISOTOPES = [["C12", "Carbon-12"], ["C14", "Carbon-14"], ["He4", "Helium-4"], ["U235", "Uranium-235"], ["U238", "Uranium-238"]] as const;

export function SimulationView({ name }: { name: string }) {
  const [isotope, setIsotope] = useState<(typeof ISOTOPES)[number][0]>("C12");
  if (hasSim(name)) return <LessonSim name={name} />;
  if (hasLibrarySim(name)) return <LibrarySim name={name} />;
  if (name !== "hat-nhan-3d") return <Activity activityKey={name as ComponentProps<typeof Activity>["activityKey"]} />;
  return <div>
    <div className={styles.pick} role="group" aria-label="Chọn hạt nhân">{ISOTOPES.map(([id, label]) => <button key={id} type="button" aria-pressed={id === isotope} onClick={() => setIsotope(id)}>{label}</button>)}</div>
    <Nucleus key={isotope} isotopeId={isotope} />
  </div>;
}
