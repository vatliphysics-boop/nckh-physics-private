import type { But, KieuNv, MauHat } from "./khoi.mjs";
export const HAT: Record<"bi" | "con" | "sat" | "u" | "m1" | "m2" | "c14", { A: number; Z: number } & MauHat>;
export function nv(p: But, ten: keyof typeof HAT, x: number, y: number, r: number, o?: KieuNv & { t?: number }): void;
export function nguonPX(p: But, x: number, y: number, s?: number): void;
export function ongTiem(p: But, x: number, y: number, s: number, muc: number, mau?: string): void;
