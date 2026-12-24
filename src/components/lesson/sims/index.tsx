"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import styles from "./sims.module.css";

const loading = () => <p className={styles.loading}>Đang mở mô phỏng…</p>;
/** Mô phỏng vẽ bằng nhân vật của phim, theo khoá hoạt động ghi trong dữ liệu bài học. */
const SIMS: Record<string, ComponentType> = {
  rutherford_alpha_scattering: dynamic(() => import("./Scatter").then(m => m.Scatter), { ssr: false, loading }),
  nuclear_structure_builder: dynamic(() => import("./Builder").then(m => m.Builder), { ssr: false, loading }),
  binding_energy_lab: dynamic(() => import("./Curve").then(m => m.Curve), { ssr: false, loading }),
  nuclear_reaction_balancer: dynamic(() => import("./Balance").then(m => m.Balance), { ssr: false, loading }),
  nuclear_power_energy_flow: dynamic(() => import("./Reactor").then(m => m.Reactor), { ssr: false, loading }),
};
export const hasSim = (key: string) => key in SIMS;
export function LessonSim({ name }: { name: string }) { const Sim = SIMS[name]; return Sim ? <Sim /> : null; }
