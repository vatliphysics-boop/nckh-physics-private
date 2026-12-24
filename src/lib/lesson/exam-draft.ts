import { LESSONS } from "@/data/lessons/all";
import type { ExamMatrixSpec, MatrixRow, UnifiedQuestion } from "@/lib/unified-question-bank";
import { OUTCOMES, type OutcomeId } from "./outcomes";
import { OWN_MATRIX } from "./own-matrix";
import { LESSON_CODES, type LessonCode } from "./types";

/** Bảng ma trận trên trang Tạo đề: mỗi ô là số câu của một bài, một dạng câu, một mức độ. */
export const EXAM_KINDS = [{ id: "choice", name: "Trắc nghiệm" }, { id: "true_false", name: "Đúng sai" }, { id: "numeric", name: "Trả lời ngắn" }] as const;
export const EXAM_LEVELS = ["Biết", "Hiểu", "Vận dụng"] as const;
export type ExamKind = (typeof EXAM_KINDS)[number]["id"];
export type ExamLevel = (typeof EXAM_LEVELS)[number];
export type Counts = Record<string, number>;
export type Points = Record<ExamKind, number>;
export const cell = (topic: string, kind: string, level: string) => `${topic}|${kind}|${level}`;
const from = (rows: MatrixRow[]): Counts => Object.fromEntries(rows.map(r => [cell(r.topic, r.kind, r.level), r.count]));
const each = (kind: ExamKind, plan: Partial<Record<LessonCode, Partial<Record<ExamLevel, number>>>>): Counts => Object.fromEntries(Object.entries(plan).flatMap(([topic, levels]) => Object.entries(levels).map(([level, count]) => [cell(topic, kind, level), count])));

export const EXAM_PRESETS: { id: string; name: string; about: string; title: string; minutes: number; counts: Counts; points: Points }[] = [
  { id: "chuong", name: "Kiểm tra chương", about: "50 phút, 28 câu, đủ ba phần như đề tốt nghiệp", title: OWN_MATRIX.title, minutes: 50, counts: from(OWN_MATRIX.rows), points: { choice: .25, true_false: 1, numeric: .25 } },
  { id: "nhanh", name: "Kiểm tra nhanh", about: "15 phút, 10 câu trắc nghiệm", title: "Kiểm tra 15 phút, Vật lí hạt nhân", minutes: 15, points: { choice: 1, true_false: 1, numeric: 1 },
    counts: each("choice", { B21: { Biết: 1, Hiểu: 1 }, B22: { Biết: 1, Hiểu: 1 }, B23: { Biết: 1, "Vận dụng": 1 }, B24: { Biết: 1, Hiểu: 1 }, B25: { Hiểu: 1, "Vận dụng": 1 } }) },
  { id: "trong", name: "Tự đặt từ đầu", about: "Bảng trống, thầy cô điền số câu", title: "Đề kiểm tra Vật lí hạt nhân", minutes: 45, counts: {}, points: { choice: .25, true_false: 1, numeric: .5 } },
];

/** Yêu cầu cần đạt ghi trong bản đặc tả: lấy đúng dòng của ma trận mẫu, dòng khác thì lấy mọi yêu cầu của bài. */
function requirement(topic: LessonCode, kind: string, level: string) {
  const known = OWN_MATRIX.rows.find(r => r.topic === topic && r.kind === kind && r.level === level);
  if (known?.requirement) return known.requirement;
  const ids = [...new Set(LESSONS[topic].blocks.flatMap(b => b.yc))].sort((a, b) => Number(a.slice(2)) - Number(b.slice(2)));
  return ids.map((id: OutcomeId) => OUTCOMES[id]).join(" ");
}
export function buildMatrix(title: string, minutes: number, counts: Counts, points: Points): ExamMatrixSpec {
  const rows = EXAM_KINDS.flatMap(kind => EXAM_LEVELS.flatMap(level => LESSON_CODES.flatMap((topic): MatrixRow[] => {
    const count = counts[cell(topic, kind.id, level)] ?? 0;
    return count > 0 ? [{ topic, kind: kind.id, level, count, points: points[kind.id], chapter: "Vật lí hạt nhân", contentUnit: LESSONS[topic].title, requirement: requirement(topic, kind.id, level), competency: level === "Vận dụng" ? "Vận dụng kiến thức, kĩ năng đã học" : "Nhận thức vật lí" }] : [];
  })));
  return { title: title.trim() || "Đề kiểm tra", minutes, rows };
}
/** Số câu ngân hàng đang có cho từng ô. */
export const stock = (bank: UnifiedQuestion[]): Counts => bank.reduce<Counts>((all, q) => { const id = cell(q.topic, q.kind, q.level); return { ...all, [id]: (all[id] ?? 0) + 1 }; }, {});
/** Đổi một câu lấy câu khác cùng bài, cùng dạng, cùng mức độ. Hết câu thì trả về null. */
export function swapQuestion(bank: UnifiedQuestion[], exam: UnifiedQuestion[], index: number): UnifiedQuestion[] | null {
  const old = exam[index], same = bank.filter(q => q.topic === old.topic && q.kind === old.kind && q.level === old.level), start = same.findIndex(q => q.id === old.id);
  const next = [...same.slice(start + 1), ...same.slice(0, start)].find(q => !exam.some(x => x.id === q.id));
  return next ? exam.map((q, i) => i === index ? { ...next, points: old.points, ...("matrixRow" in old ? { matrixRow: old.matrixRow } : {}) } : q) : null;
}
