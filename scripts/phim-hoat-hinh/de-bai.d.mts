/** Một mảnh của đề: chữ, [chữ, màu], hoặc kí hiệu hạt nhân [A, Z, X]. */
export type ManhDe = string | [string, string] | { hn: string[] };
export const CHO: string;
export const TIM: string;
export function de(chu: string): ManhDe[];
export function chuDe(phan: ManhDe[]): string;
