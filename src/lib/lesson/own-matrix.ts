import type { ExamMatrixSpec, MatrixRow, QuestionKind } from "@/lib/unified-question-bank";
import { OUTCOMES, type OutcomeId } from "./outcomes";

/** Ma trận mặc định cho ngân hàng nhóm tự soạn. Số câu theo cấu trúc đề tốt nghiệp từ năm 2025 (18 trắc nghiệm, 4 đúng sai, 6 trả lời ngắn),
 * điểm chia 40% biết, 30% hiểu, 30% vận dụng theo mẫu ở phụ lục Công văn 7991. */
const UNITS: Record<string, string> = { B21: "Cấu trúc hạt nhân", B22: "Phản ứng hạt nhân và năng lượng liên kết", B23: "Hiện tượng phóng xạ", B24: "Công nghiệp hạt nhân", B25: "Bài tập về vật lí hạt nhân" };
const row = (topic: string, kind: QuestionKind, level: "Biết" | "Hiểu" | "Vận dụng", count: number, ...yc: OutcomeId[]): MatrixRow => ({
  topic, kind, level, count, points: kind === "true_false" ? 1 : 0.25, chapter: "Vật lí hạt nhân", contentUnit: UNITS[topic],
  requirement: yc.map(id => OUTCOMES[id]).join(" "), competency: level === "Vận dụng" ? "Vận dụng kiến thức, kĩ năng đã học" : "Nhận thức vật lí",
});
export const OWN_MATRIX: ExamMatrixSpec = { title: "Đề kiểm tra chương Vật lí hạt nhân", minutes: 50, rows: [
  row("B21", "choice", "Biết", 2, "YC1", "YC2", "YC3"), row("B22", "choice", "Biết", 2, "YC4", "YC5", "YC7"), row("B23", "choice", "Biết", 1, "YC9"), row("B24", "choice", "Biết", 3, "YC7", "YC8"),
  row("B21", "choice", "Hiểu", 2, "YC1", "YC2"), row("B22", "choice", "Hiểu", 2, "YC4", "YC7"), row("B23", "choice", "Hiểu", 2, "YC9", "YC10", "YC12"), row("B24", "choice", "Hiểu", 1, "YC8", "YC13"), row("B25", "choice", "Hiểu", 1, "YC11", "YC12"),
  row("B23", "choice", "Vận dụng", 1, "YC11", "YC12"), row("B25", "choice", "Vận dụng", 1, "YC7", "YC11"),
  row("B21", "true_false", "Biết", 1, "YC2"), row("B22", "true_false", "Hiểu", 1, "YC5", "YC7"), row("B23", "true_false", "Vận dụng", 1, "YC10", "YC11"), row("B24", "true_false", "Biết", 1, "YC7", "YC8"),
  row("B21", "numeric", "Vận dụng", 1, "YC1", "YC2"), row("B22", "numeric", "Vận dụng", 2, "YC5", "YC6", "YC7"), row("B23", "numeric", "Vận dụng", 2, "YC10", "YC11", "YC12"), row("B25", "numeric", "Vận dụng", 1, "YC11"),
] };

const KINDS: Record<QuestionKind, string> = { choice: "Trắc nghiệm", true_false: "Đúng sai", numeric: "Trả lời ngắn", written: "Tự luận" };
/** Ma trận dạng CSV để thầy cô sửa trong Excel rồi tải lên lại. */
export const matrixCsv = (matrix: ExamMatrixSpec) => [["Bài/chủ đề", "Loại câu", "Mức độ", "Số câu", "Điểm mỗi câu", "Chương", "Nội dung/đơn vị kiến thức", "Yêu cầu cần đạt", "Năng lực"],
  ...matrix.rows.map(r => [r.topic, KINDS[r.kind], r.level, String(r.count), String(r.points), r.chapter ?? "", r.contentUnit ?? "", r.requirement ?? "", r.competency ?? ""])]
  .map(cells => cells.map(cell => /[",\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell).join(",")).join("\n") + "\n";
