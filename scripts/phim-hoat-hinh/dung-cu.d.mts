import type { But, Nen, Point } from "./khoi.mjs";
/** Buồng tán xạ vẽ trên khung 1280 × 720, xem dung-cu.mjs. */
export const TX: { x: number; y: number; a: number; b: number; h: number; nguon: Point };
export function diemMan(theta: number, cao?: number): Point;
export function duongBay(theta: number, u: number, lech?: number): Point;
export function buongTanXa(p: But, c: Nen, t: number, k: { hop: number; la: number; man: number; chuong: number }, o?: { chum?: number; dem?: [theta: number, tuoi: number, cao: number][]; giua?: (p: But) => void }): void;
export const LOI: { x: number; y: number; w: number; h: number; nl: number[]; dk: number[] };
export function loiLo(p: But, t: number, o?: { sau?: number; nong?: number }): void;
export function neutronTrongLoi(p: But, t: number, n: number): Point[];
export function nhaMay(p: But, t: number, o?: { den?: number; vong?: number; hoi?: number; chay?: number }): void;
export function dongHoCongSuat(p: But, x: number, y: number, k: number, bao?: number, chu?: number): void;
export function laVang(p: But, x: number, y: number, s: number, k?: number): void;
export function plasma(p: But, t: number, c: Nen): void;
export function haiBan(p: But, t: number, u: number, k?: number): { a: Point; b: Point; g: Point };
export function hinhNguoi(p: But, x: number, y: number, s: number, mau?: string): void;
export function hoKhaoCo(p: But, t: number): void;
export function khucGo(p: But, x: number, y: number, s: number, o?: { k?: number; chay?: number }): void;
export function mayDem(p: But, x: number, y: number, s: number, kim: number, keu?: number): void;
export function dongHoTron(p: But, x: number, y: number, r: number, k: number, chu?: string): void;
