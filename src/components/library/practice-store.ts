"use client";

import { useSyncExternalStore } from "react";
import type { Part } from "@/lib/library/practice";

/** Đề đang làm và các lần luyện, chỉ nằm trong máy của học sinh. end: mốc hết giờ (mili giây), 0 là không tính giờ. */
export type Sitting = { paper: string; name: string; ids: string[]; points: Record<Part, number>; answers: Record<string, string>; begun: number; end: number; done: number };
export type Past = { at: number; name: string; score: number; wrong: number; total: number };
type Saved = { now: Sitting | null; past: Past[]; met: string[] };
const EMPTY: Saved = { now: null, past: [], met: [] }, KEY = "luyen-de.v1";
let cache: Saved | null = null;
const listeners = new Set<() => void>();
export function readPractice(): Saved { if (!cache) { try { cache = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { cache = EMPTY; } } return cache!; }
export function writePractice(part: Partial<Saved>) { cache = { ...readPractice(), ...part }; try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* Hết chỗ lưu: vẫn làm tiếp được. */ } listeners.forEach(f => f()); }
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const usePractice = () => useSyncExternalStore(subscribe, readPractice, () => EMPTY);
