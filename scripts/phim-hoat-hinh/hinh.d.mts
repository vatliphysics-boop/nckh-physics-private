/** Kiểu của lớp vẽ cơ bản, xem khoi.d.mts. */
export const W: number;
export const H: number;
export function clamp(x: number, a?: number, b?: number): number;
export function mix(a: number, b: number, k: number): number;
export function smooth(k: number): number;
export function out(k: number): number;
export function pop(k: number): number;
export function rng(seed: number): () => number;
export type Point = [x: number, y: number];
type Edge = { line?: string; width?: number };
export class Pen {
  constructor(g: CanvasRenderingContext2D);
  g: CanvasRenderingContext2D;
  at(x: number, y: number, draw: (pen: Pen) => void, o?: { scale?: number; sx?: number; sy?: number; turn?: number; alpha?: number }): void;
  rect(x: number, y: number, w: number, h: number, color: string | null, o?: Edge & { r?: number }): void;
  circle(x: number, y: number, r: number, color: string | null, o?: Edge): void;
  ellipse(x: number, y: number, a: number, b: number, color: string | null, o?: Edge): void;
  path(points: Point[], color: string | null, o?: Edge & { close?: boolean; dash?: number[] }): void;
  text(text: string | number, x: number, y: number, o?: { size?: number; color?: string; align?: "center" | "left" | "right"; weight?: number; font?: string; alpha?: number; max?: number }): number;
  wave(x1: number, y1: number, x2: number, y2: number, color: string, o?: { amp?: number; width?: number; phase?: number; length?: number }): void;
}
