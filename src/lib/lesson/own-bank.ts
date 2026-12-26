import { LESSON_LIST } from "@/data/lessons/all";
import { EXTRA_CHOICE, EXTRA_NUMBER } from "@/data/lessons/exam-extra";
import { TRUE_FALSE } from "@/data/lessons/true-false";
import library from "@/data/kho/cau-hoi.json";
import type { ChoiceItem, NumberItem, TrueFalseItem } from "@/lib/library/items";
import { LEVELS as LEVEL_NAMES } from "@/lib/library/kinds";
import type { UnifiedQuestion } from "@/lib/unified-question-bank";

/** Ngân hàng câu hỏi do nhóm tự soạn trong năm bài. Không chứa câu chép từ sách bài tập,
 * nên dùng được mà không cần đăng nhập. Mức độ là gợi ý, giáo viên sửa được trước khi ra đề. */
/** Mức độ của từng câu. Câu trắc nghiệm không ghi ở đây là Hiểu, câu trả lời ngắn không ghi ở đây là Vận dụng. */
const LEVELS: Record<string, "Biết" | "Hiểu" | "Vận dụng"> = {
  "B21-q2": "Biết", "B21-q5": "Biết", "B21-q6": "Biết", "B22-q1": "Biết", "B22-q3": "Biết", "B22-q6": "Biết", "B23-q1": "Biết", "B24-q1": "Biết", "B24-q2": "Biết", "B24-q3": "Biết",
  "B22-q4": "Vận dụng", "B23-q5": "Vận dụng", "B23-q6": "Vận dụng", "B25-q3": "Vận dụng", "B25-q4": "Vận dụng",
  "B21-kihieu-iot": "Hiểu", "B22-bangben-fe": "Hiểu", "B22-bangben-u": "Hiểu",
};
/** Trong bài học, câu sau dùng kết quả câu trước và đáp số nhập vào ô. Vào đề thi thì mỗi câu phải đủ dữ kiện và ghi rõ cách làm tròn, nên viết lại đề bài ở đây. */
const FULL: Record<string, string> = {
  "B21-kichthuoc-urani": "Bán kính hạt nhân tính gần đúng bằng R = 1,2·10⁻¹⁵ · A^(1/3) (m). Uranium-238 có A = 238. Bán kính hạt nhân uranium-238 là bao nhiêu femtômét (1 fm = 10⁻¹⁵ m)? Lấy hai chữ số thập phân.",
  "B22-canhatnhan-elkr": "Hạt nhân ⁴₂He có khối lượng 4,00151 amu. Cho m_p = 1,00728 amu; m_n = 1,00866 amu; 1 amu·c² = 931,5 MeV. Năng lượng liên kết riêng của hạt nhân này là bao nhiêu MeV/nucleon? Lấy hai chữ số thập phân.",
  "B22-bangben-fe": "Năng lượng liên kết của ⁵⁶Fe là 492,3 MeV. Năng lượng liên kết riêng là bao nhiêu MeV/nucleon? Lấy hai chữ số thập phân.",
  "B22-bangben-u": "Năng lượng liên kết của ²³⁸U là 1801,7 MeV. Năng lượng liên kết riêng là bao nhiêu MeV/nucleon? Lấy hai chữ số thập phân.",
  "B22-bangben-o": "Hạt nhân ¹⁶₈O có khối lượng 15,99053 amu. Cho m_p = 1,00728 amu; m_n = 1,00866 amu; 1 amu·c² = 931,5 MeV. Năng lượng liên kết riêng của hạt nhân này là bao nhiêu MeV/nucleon? Lấy hai chữ số thập phân.",
  "B22-nangluong-than": "Mỗi hạt nhân ²³⁵U phân hạch toả 200 MeV. N_A = 6,022·10²³ mol⁻¹, 1 MeV = 1,602·10⁻¹³ J. Đốt 1 kg than toả 30 MJ. Phân hạch hết 1 kg ²³⁵U toả năng lượng bằng đốt bao nhiêu tấn than? Làm tròn đến hàng trăm.",
  "B23-baitap-flo": "Dược chất Flortaucipir chứa ¹⁸F có chu kì bán rã khoảng 110 phút, dùng khi chụp PET não. Sau bao nhiêu phút lượng ¹⁸F còn 10% so với lúc đầu? Làm tròn đến phút.",
  "B23-baitap-iot": "Một liều ¹³¹I có độ phóng xạ 3,7·10⁹ Bq. Chu kì bán rã là 8,0 ngày. Số hạt nhân ¹³¹I trong liều đó là k·10¹⁵. Tìm k, làm tròn hai chữ số thập phân.",
  "B24-nhamay-nhiet": "Nhà máy điện hạt nhân có công suất điện 1400 MW, hiệu suất 36%. Lò phải sinh công suất nhiệt bao nhiêu MW? Làm tròn đến MW.",
  "B24-nhamay-khoiluong": "Nhà máy điện hạt nhân có công suất điện 1400 MW, hiệu suất 36%, chạy suốt 365 ngày. Phân hạch hết 1 kg ²³⁵U toả 8,21·10¹³ J. Mỗi năm nhà máy phân hạch hết bao nhiêu kilôgam ²³⁵U? Làm tròn đến hàng chục.",
  "B25-vandung-chieuxa": "Tháng 1/2022, chiếu xạ một xe thuốc đông y bằng nguồn ⁶⁰Co mất 150 phút. Chu kì bán rã của ⁶⁰Co là 5,3 năm. Tháng 6/2024 (sau 29 tháng), vẫn nguồn ấy, chiếu lượng thuốc như vậy mất bao nhiêu phút? Làm tròn đến phút.",
};
const FULL_ANSWERS: Record<string, string> = {
  "B21-kichthuoc-urani": "R = 1,2 × 6,20 ≈ 7,44 fm.",
  "B22-canhatnhan-elkr": "Δm = 4,03188 – 4,00151 = 0,03037 amu. E_lk = 0,03037 × 931,5 ≈ 28,3 MeV. Chia cho 4 nucleon được 7,07 MeV/nucleon.",
  "B24-nhamay-khoiluong": "Công suất nhiệt 1400 : 0,36 ≈ 3 889 MW. Năng lượng một năm 3,889·10⁹ × 365 × 86 400 ≈ 1,226·10¹⁷ J. m = 1,226·10¹⁷ : 8,21·10¹³ ≈ 1 494 kg.",
};
/** Đáp số ghi trong đề. Phiếu trả lời của đề tốt nghiệp chỉ có bốn ô cho phần trả lời ngắn, kể cả dấu phẩy. */
const EXAM_VALUE: Record<string, string> = { "B21-kihieu-c14": "14,0 amu", "B22-nangluong-than": "2700 tấn", "B23-baitap-flo": "365 phút", "B24-nhamay-khoiluong": "1490 kg" };
/** Bỏ khỏi ngân hàng: hai bước đầu của bài helium (đã gộp vào câu tính năng lượng liên kết riêng) và câu bài 25 trùng ý câu 2 bài 21. */
const SKIP = new Set(["B22-canhatnhan-dm", "B22-canhatnhan-elk", "B25-q1"]);

let sequence = 0;
const base = (id: string, topic: string, level: string) => ({
  id: `nhom-${id}`, topic, chapter: "Vật lí hạt nhân", level, points: 1, status: "ready" as const,
  source: { book: "Nhóm đề tài tự soạn", bookId: "nhom", sequence: ++sequence, label: `Bài ${topic.slice(1)}`, pages: [] as number[], printedPages: [] as number[] },
  notes: ["Câu do nhóm soạn. Giáo viên duyệt nội dung và mức độ trước khi dùng để kiểm tra."],
});
const vi = (n: number) => String(n).replace(".", ",");
const slack = (tolerance: number) => tolerance ? ` Chấp nhận lệch ±${vi(tolerance)} do làm tròn.` : "";

/** Câu hỏi đang nằm trong các hoạt động của năm bài học. */
export function lessonQuestions(): UnifiedQuestion[] {
  return LESSON_LIST.flatMap(lesson => lesson.blocks.flatMap((block): unknown[] => {
    if (block.type === "quiz") return block.items.map(q => ({ q, key: `${lesson.code}-${q.id}` })).filter(({ q, key }) => q.options.length === 4 && !SKIP.has(key)).map(({ q, key }) => (
      { ...base(key, lesson.code, LEVELS[key] ?? "Hiểu"), kind: "choice", prompt: q.prompt, options: q.options, answer: q.answer, explanation: q.explain }));
    if (block.type === "exercises") return block.items.map(q => ({ q, key: `${lesson.code}-${block.id}-${q.id}` })).filter(({ key }) => !SKIP.has(key)).map(({ q, key }) => (
      { ...base(key, lesson.code, LEVELS[key] ?? "Vận dụng"), kind: "numeric", prompt: FULL[key] ?? `${q.context} ${q.ask}`, answerText: EXAM_VALUE[key] ?? `${vi(q.answer)} ${q.unit}`.trim(), explanation: `${FULL_ANSWERS[key] ?? q.solution}${slack(q.tolerance)}` }));
    return [];
  })) as UnifiedQuestion[];
}
/** Câu soạn riêng cho trang Tạo đề. */
export function sharedQuestions(): UnifiedQuestion[] {
  return [
    ...EXTRA_CHOICE.map(q => ({ ...base(`them-${q.id}`, q.topic, q.level), kind: "choice", prompt: q.prompt, options: q.options, answer: q.answer, explanation: q.explain })),
    ...EXTRA_NUMBER.map(q => ({ ...base(`them-${q.id}`, q.topic, q.level), kind: "numeric", prompt: q.prompt, answerText: `${vi(q.value)} ${q.unit}`.trim(), explanation: `${q.explain}${slack(q.tolerance)}` })),
    ...TRUE_FALSE.map(q => ({ ...base(q.id, q.topic, q.level), kind: "true_false", prompt: q.prompt, statements: q.statements.map(([text, answer, explanation]) => ({ text, answer, explanation })) })),
  ] as UnifiedQuestion[];
}
/** Câu trong kho học liệu, xem scripts/kho. */
export function libraryQuestions(): UnifiedQuestion[] {
  return (library as unknown as ((ChoiceItem | TrueFalseItem | NumberItem) & { id: string })[]).map(q => {
    const common = base(`kho-${q.id}`, `B${q.bai}`, LEVEL_NAMES[q.muc]);
    if (q.loai === "n") return { ...common, kind: "choice", prompt: q.cau, options: q.chon, answer: q.dapAn, explanation: q.giai };
    if (q.loai === "d") return { ...common, kind: "true_false", prompt: q.cau, statements: q.y.map(y => ({ text: y.cau, answer: y.dung, explanation: y.giai })) };
    return { ...common, kind: "numeric", prompt: q.cau, answerText: `${q.dapSo} ${q.donVi}`.trim(), explanation: `${q.giai}${slack(q.lech)}` };
  }) as UnifiedQuestion[];
}
export function ownQuestionBank(): UnifiedQuestion[] {
  sequence = 0;
  return [...lessonQuestions(), ...sharedQuestions(), ...libraryQuestions()];
}
