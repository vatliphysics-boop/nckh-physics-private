import type { ThCode } from "@/data/lessons/tu-hoc";
import { TH } from "@/data/lessons/tu-hoc";
import { csv } from "./submission";
import type { LessonCode } from "./types";

/** Mức người chấm chọn cho từng chỉ báo: "1" đến "4", hoặc "NA" khi không đủ minh chứng. */
export type Level = "1" | "2" | "3" | "4" | "NA";
export type Marks = Partial<Record<ThCode, Level>>;
export const LEVELS: Level[] = ["1", "2", "3", "4", "NA"];
export const markKey = (klass: string, student: string, lesson: LessonCode) => [klass, student, lesson].join("|");

/** Đọc lại điểm đã lưu, bỏ mục sai dạng. */
export function parseMarks(raw: unknown): Record<string, Marks> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return Object.fromEntries(Object.entries(raw).flatMap(([key, value]) => {
    if (!value || typeof value !== "object" || key.split("|").length !== 3) return [];
    const marks = Object.fromEntries(Object.entries(value).filter(([code, level]) => code in TH && (LEVELS as string[]).includes(level as string))) as Marks;
    return Object.keys(marks).length ? [[key, marks]] : [];
  }));
}
/** Bảng cho SPSS: mỗi dòng một học sinh ở một bài, mười cột chỉ báo. Ô trống là bài không nhắm chỉ báo đó hoặc chưa chấm; NA là không đủ minh chứng. */
export function marksCsv(all: Record<string, Marks>, rater: string) {
  const codes = Object.keys(TH) as ThCode[];
  const rows = Object.entries(all).map(([key, marks]) => ({ who: key.split("|"), marks })).sort((a, b) => a.who[0].localeCompare(b.who[0], "vi", { numeric: true }) || a.who[2].localeCompare(b.who[2]) || a.who[1].localeCompare(b.who[1], "vi", { numeric: true }));
  return csv([["nguoi_cham", "lop", "ma_hs", "bai", ...codes], ...rows.map(({ who: [klass, student, lesson], marks }) => [rater, klass, student, lesson, ...codes.map(code => marks[code] ?? "")])]);
}
