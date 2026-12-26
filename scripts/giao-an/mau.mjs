/** Khung chỉ báo tự học và các khối dùng chung của phương án thực nghiệm, phụ lục giáo án. */
import { box, gap, lines, p, table } from "./khung.mjs";

/** Mười chỉ báo tự học của đề tài, dùng chung chữ với nhật kí tự học trên web. */
import { TH, THANH_PHAN } from "@/data/lessons/tu-hoc";
export { TH, THANH_PHAN };
/** Bảng tiêu chí bốn mức của các chỉ báo tự học. */
export const rubric = codes => table([2.7, 3.45, 3.45, 3.45, 3.45], [["Chỉ báo", "Mức 1", "Mức 2", "Mức 3", "Mức 4"], ...codes.map(c => [`**${c}.** ${TH[c][1]}`, ...TH[c].slice(2)])], { size: 11.5 });
/** Bài tập tình huống tiếp cận PISA: phần dẫn, câu hỏi, chỗ trả lời. */
export const pisa = ({ ten, dan, cau }) => [box(`BÀI TẬP TÌNH HUỐNG: ${ten.toUpperCase()}`, dan, { size: 12.5 }), gap(80), ...cau.flatMap((c, i) => [p(`**Câu ${i + 1} (${c.nl}).** ${c.hoi}`, { after: 20, size: 12.5, keep: true }), ...lines(c.dong ?? 2)])];
export const pisaKey = ({ cau }) => table([1.1, 3.4, 5.4, 3.7, 2.9], [["Câu", "Năng lực, mức độ", "Mã 2: đầy đủ", "Mã 1: chưa đầy đủ", "Mã 0: không đạt"], ...cau.map((c, i) => [String(i + 1), `${c.nl}. ${c.muc}`, c.du, c.thieu, c.khong ?? "Trả lời sai hoặc bỏ trống"])], { size: 11.5, center: [0] });
