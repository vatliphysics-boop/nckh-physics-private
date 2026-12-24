import type { Pen } from "./hinh.mjs";
export function glow(p: Pen, x: number, y: number, r: number, color: string, alpha?: number): void;
export function arrow(p: Pen, x1: number, y1: number, x2: number, y2: number, color?: string, width?: number, k?: number): void;
export function cross(p: Pen, x: number, y: number, r: number, k?: number, color?: string): void;
export function tick(p: Pen, x: number, y: number, r: number, k?: number, color?: string): void;
export function tag(p: Pen, text: string, x: number, y: number, k?: number, o?: { color?: string; size?: number; back?: string; ink?: string; w?: number }): void;
