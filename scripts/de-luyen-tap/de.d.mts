import type { QuestionKind, UnifiedQuestion } from "@/lib/unified-question-bank";
type Part = Extract<QuestionKind, "choice" | "true_false" | "numeric">;
export type PracticeExam = { id: string; ma: string; ten: string; phut: number; title: string; diem: Record<Part, number>; cau: Record<Part, string[]> };
export const DE: PracticeExam[];
export function cauCua(de: PracticeExam): Record<Part, UnifiedQuestion[]>;
export function tongDiem(de: PracticeExam): number;
