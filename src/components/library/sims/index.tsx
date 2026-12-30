"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import styles from "@/components/lesson/sims/sims.module.css";

const loading = () => <p className={styles.loading}>Đang mở mô phỏng…</p>;
/** Mô phỏng riêng của kho, khoá trùng với cột đầu trong scripts/kho/nguon/mo-phong.txt. */
const SIMS: Record<string, ComponentType> = {
  "hat-nhan-3d": dynamic(() => import("./Spin").then(m => m.Spin), { ssr: false, loading }),
  "nuclear_fission": dynamic(() => import("./Split").then(m => m.Split), { ssr: false, loading }),
  "nha-may-hai-vong": dynamic(() => import("./Plant").then(m => m.Plant), { ssr: false, loading }),
  "dong-thoi-gian": dynamic(() => import("./History").then(m => m.History), { ssr: false, loading }),
  "mo-hinh-nguyen-tu": dynamic(() => import("./Models").then(m => m.Models), { ssr: false, loading }),
  "so-ban-kinh": dynamic(() => import("./Sizes").then(m => m.Sizes), { ssr: false, loading }),
  "may-dem-geiger": dynamic(() => import("./Geiger").then(m => m.Geiger), { ssr: false, loading }),
  "xuyen-qua": dynamic(() => import("./Penetrate").then(m => m.Penetrate), { ssr: false, loading }),
  "buong-suong": dynamic(() => import("./Cloud").then(m => m.Cloud), { ssr: false, loading }),
  "may-pet": dynamic(() => import("./Pet").then(m => m.Pet), { ssr: false, loading }),
  "soi-moi-han": dynamic(() => import("./Weld").then(m => m.Weld), { ssr: false, loading }),
  "phong-to-nguyen-tu": dynamic(() => import("./Zoom").then(m => m.Zoom), { ssr: false, loading }),
  "tong-hop-hat-nhan": dynamic(() => import("./Fusion").then(m => m.Fusion), { ssr: false, loading }),
  "gieo-dong-xu": dynamic(() => import("./Toss").then(m => m.Toss), { ssr: false, loading }),
  "lech-tia": dynamic(() => import("./Deflect").then(m => m.Deflect), { ssr: false, loading }),
  "chuoi-uranium": dynamic(() => import("./Chain").then(m => m.Chain), { ssr: false, loading }),
  "tuoi-co-vat": dynamic(() => import("./Carbon").then(m => m.Carbon), { ssr: false, loading }),
  "giu-an-toan": dynamic(() => import("./Shield").then(m => m.Shield), { ssr: false, loading }),
  "hop-kin": dynamic(() => import("./Box").then(m => m.Box), { ssr: false, loading }),
  "khoi-pho": dynamic(() => import("./Spectrum").then(m => m.Spectrum), { ssr: false, loading }),
  "bang-hat-nhan": dynamic(() => import("./Nuclides").then(m => m.Nuclides), { ssr: false, loading }),
  "ong-thuoc": dynamic(() => import("./Syringe").then(m => m.Syringe), { ssr: false, loading }),
  "nha-may-3d": dynamic(() => import("./Space").then(m => m.Plant3D), { ssr: false, loading }),
  "loi-lo-3d": dynamic(() => import("./Space").then(m => m.Core3D), { ssr: false, loading }),
  "nghin-hat-3d": dynamic(() => import("./Space").then(m => m.Cube3D), { ssr: false, loading }),
  "nui-lien-ket-3d": dynamic(() => import("./Space").then(m => m.Ridge3D), { ssr: false, loading }),
  "binh-phuong-3d": dynamic(() => import("./Space").then(m => m.Spread3D), { ssr: false, loading }),
  "la-vang-3d": dynamic(() => import("./Space").then(m => m.Foil3D), { ssr: false, loading }),
  "tan-xa-3d": dynamic(() => import("./Space").then(m => m.Aim3D), { ssr: false, loading }),
  "chieu-xa-3d": dynamic(() => import("./Space").then(m => m.Belt3D), { ssr: false, loading }),
};
export const hasLibrarySim = (key: string) => key in SIMS;
export function LibrarySim({ name }: { name: string }) { const Sim = SIMS[name]; return Sim ? <Sim /> : null; }
