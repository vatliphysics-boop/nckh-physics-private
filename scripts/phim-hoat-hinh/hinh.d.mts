/** Kiểu của bộ hình, để mô phỏng trên web dùng chung với phim. */
export const W: number;
export const H: number;
export const C: Record<"plate" | "plate2" | "paper" | "silver" | "ink" | "white" | "muted" | "grey" | "alpha" | "alphaDark" | "beta" | "betaDark" | "gamma" | "gammaDark" | "neutron" | "green" | "skin", string>;
export function clamp(x: number, a?: number, b?: number): number;
export function mix(a: number, b: number, k: number): number;
export function smooth(k: number): number;
export function out(k: number): number;
export function pop(k: number): number;
export function rng(seed: number): () => number;
export type Tint = { base: string; proton: string; neutron: string; face: string };
export type Point = [x: number, y: number];
type Edge = { line?: string; width?: number };
type Face = { talk?: number; look?: number; lookY?: number; mood?: "vui" | "sung" | "ngu" | "gian" | "lo" | "ranh"; ink?: string; seed?: number };
export class Pen {
  constructor(g: CanvasRenderingContext2D);
  g: CanvasRenderingContext2D;
  at(x: number, y: number, draw: (pen: Pen) => void, o?: { scale?: number; sx?: number; sy?: number; turn?: number; alpha?: number }): void;
  rect(x: number, y: number, w: number, h: number, color: string | null, o?: Edge & { r?: number }): void;
  circle(x: number, y: number, r: number, color: string | null, o?: Edge): void;
  ellipse(x: number, y: number, a: number, b: number, color: string | null, o?: Edge): void;
  path(points: Point[], color: string | null, o?: Edge & { close?: boolean; dash?: number[] }): void;
  text(text: string | number, x: number, y: number, o?: { size?: number; color?: string; align?: "center" | "left" | "right"; weight?: number; font?: string; alpha?: number; max?: number }): number;
  face(r: number, t: number, o?: Face): void;
  hero(kind: "bi" | "no" | "p" | "an" | "be" | "ga" | "kin", x: number, y: number, r: number, t: number, o?: Face & { still?: boolean; jump?: number; shadow?: boolean; limbs?: boolean; limb?: string; arms?: number; walk?: boolean; tint?: Tint; color?: string; sign?: "+" | "-"; flip?: boolean; sx?: number; sy?: number; turn?: number; alpha?: number; scale?: number }): void;
  human(x: number, y: number, s: number, t: number, o?: Face & { coat?: string; hair?: string; arms?: number; beard?: boolean; glasses?: boolean; hat?: string; helmet?: string; alpha?: number }): void;
  nucleus(x: number, y: number, a: number, z: number, r: number, o?: { seed?: number; jitter?: number; t?: number }): void;
  wave(x1: number, y1: number, x2: number, y2: number, color: string, o?: { amp?: number; width?: number; phase?: number; length?: number }): void;
  board(x: number, y: number, w: number, h: number, k?: number): void;
  bulb(x: number, y: number, s: number, on: number): void;
}
