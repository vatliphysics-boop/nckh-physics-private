import type { Pen } from "./hinh.mjs";
export const HOT: string, COOL: string, NUOC: string;
/** Vẽ trên khung 1280 × 720. Mỗi tham số là mức hoạt động từ 0 tới 1. */
export function plant(p: Pen, t: number, o?: { heat?: number; steam?: number; spin?: number; power?: number; rods?: number }): void;
export function neutrons(p: Pen, n: number, t: number, box: { x: number; y: number; w: number; h: number }, gone?: number): void;
