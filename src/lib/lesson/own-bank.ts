import { LESSON_LIST } from "@/data/lessons/all";
import { TRUE_FALSE } from "@/data/lessons/true-false";
import type { UnifiedQuestion } from "@/lib/unified-question-bank";

/** Ngân hàng câu hỏi do nhóm tự soạn trong năm bài. Không chứa câu chép từ sách bài tập,
 * nên dùng được mà không cần đăng nhập. Mức độ là gợi ý, giáo viên sửa được trước khi ra đề. */
const tex = (text: string) => text.replace(/\^\(([^()]*)\)/g, (_, power: string) => `$^{${power.replace(/–/g, "-").replace(/λ/g, "\\lambda ")}}$`);
export function ownQuestionBank(): UnifiedQuestion[] {
  let sequence = 0;
  const base = (id: string, topic: string, level: string) => ({
    id: `nhom-${id}`, topic, chapter: "Vật lí hạt nhân", level, points: 1, status: "ready" as const,
    source: { book: "Nhóm đề tài tự soạn", bookId: "nhom", sequence: ++sequence, label: `Bài ${topic.slice(1)}`, pages: [] as number[], printedPages: [] as number[] },
    notes: ["Câu do nhóm soạn. Giáo viên duyệt nội dung và mức độ trước khi dùng để kiểm tra."],
  });
  const questions: unknown[] = LESSON_LIST.flatMap(lesson => lesson.blocks.flatMap((block): unknown[] => {
    if (block.type === "quiz") return block.items.filter(q => q.options.length === 4).map(q => ({ ...base(`${lesson.code}-${q.id}`, lesson.code, "Hiểu"), kind: "choice", prompt: tex(q.prompt), options: q.options.map(tex), answer: q.answer, explanation: tex(q.explain) }));
    if (block.type === "exercises") return block.items.map(q => ({ ...base(`${lesson.code}-${block.id}-${q.id}`, lesson.code, "Vận dụng"), kind: "numeric", prompt: tex(`${q.context} ${q.ask}`), answerText: `${String(q.answer).replace(".", ",")} ${q.unit}`.trim(), explanation: tex(q.solution) }));
    return [];
  }));
  for (const q of TRUE_FALSE) questions.push({ ...base(q.id, q.topic, q.level), kind: "true_false", prompt: q.prompt, statements: q.statements.map(([text, answer, explanation]) => ({ text, answer, explanation })) });
  return questions as UnifiedQuestion[];
}
