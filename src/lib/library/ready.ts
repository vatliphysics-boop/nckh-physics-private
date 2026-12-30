import raw from "@/data/kho/bai-dung-san.json";
import type { Stage } from "@/lib/lesson/types";
import { MODEL_IDS, MODELS, type ModelId, type ModelStep } from "./models";
import { newPick, type Pick, type Plan } from "./plan";

/**
 * Bài dạy dựng sẵn: học liệu của mỗi bài chia hết cho mười hai kiểu dạy, mỗi kiểu ba bản, mỗi bản một video khác nhau.
 * Mỗi chuỗi là một bản: dấu | ngăn các bước của kiểu dạy, dấu chấm ngăn các món, dấu gạch dưới là số phút khác mặc định. Xem scripts/kho/bai-dung-san.mjs.
 */
const DATA = raw as unknown as Record<string, Record<ModelId, string[]>>;
export const READY_LESSONS = [21, 22, 23, 24, 25] as const;
export type ReadyLesson = (typeof READY_LESSONS)[number];
/** Ba bản của mỗi kiểu khác nhau trước hết ở video xem trước. */
export const VERSIONS = ["Phim hoạt hình 2D", "Hoạt hình 3D", "Viết bảng"] as const;

export function readyPlan(lesson: ReadyLesson, kieu: ModelId, version: number): Plan {
  const steps = MODELS[kieu].steps as ModelStep[], count: Partial<Record<Stage, number>> = {};
  const picks = DATA[lesson][kieu][version].split("|").flatMap((text, i): Pick[] => {
    const { stage } = steps[i], step = count[stage] ?? 0; count[stage] = step + 1;
    return text.split(".").filter(Boolean).map(one => { const [id, minutes] = one.split("_"); return { ...newPick(id), stage, step, ...(minutes && { minutes: Number(minutes) }) }; });
  });
  return { name: `Bài ${lesson}: ${MODELS[kieu].name.toLowerCase()}, bản ${version + 1}`, picks, kieu };
}

export type Place = { lesson: ReadyLesson; kieu: ModelId; version: number };
let places: Map<string, Place[]> | null = null;
/** Những bản dựng sẵn có món này. */
export function placesOf(id: string): Place[] {
  if (!places) { places = new Map(); for (const lesson of READY_LESSONS) for (const kieu of MODEL_IDS) DATA[lesson][kieu].forEach((text, version) => { for (const one of text.split(/[|.]/)) { const key = one.split("_")[0]; if (key) places!.set(key, [...(places!.get(key) ?? []), { lesson, kieu, version }]); } }); }
  return places.get(id) ?? [];
}
export const readyHref = ({ lesson, kieu, version }: Place) => `/giao-vien/bai-dung-san?bai=${lesson}&kieu=${kieu}&ban=${version + 1}`;
