import type { But } from "./khoi.mjs";
/** Thí nghiệm đặc trưng của từng nhà khoa học, xem thi-nghiem.mjs. */
export type CanhThiNghiem = { loai: "Thí nghiệm" | "Suy luận" | "Lí thuyết"; ten: string; giay: number; tinh: number; chang: [giay: number, loi: string][]; ve: (p: But, u: number, t: number) => void };
export const THI_NGHIEM: Record<string, CanhThiNghiem>;
export function veThiNghiem(p: But, ma: string, u: number, t: number, o?: { nhat?: boolean }): void;
export function changCua(ma: string, u: number): number;
