/** Bốn đề luyện tập đặt trong kho học liệu. Câu lấy từ ngân hàng nhóm tự soạn, chọn tay từng câu để đủ bài, đủ mức độ và hai mã đề cùng loại không trùng nhau.
 * Cấu trúc ba phần như đề thi tốt nghiệp từ năm 2025. Sửa câu ở ngân hàng rồi chạy lại xuat.mjs. */
import { ownQuestionBank } from "@/lib/lesson/own-bank";

const CHUONG = "Vật lí hạt nhân", chon = text => text.trim().split(/\s+/).map(id => `nhom-${id}`);
export const DE = [
  { id: "midterm-a", ma: "A", ten: "bài 21 đến bài 23", phut: 45, diem: { choice: .25, true_false: 1, numeric: .5 },
    cau: { choice: chon("them-21-a B21-q6 B21-q4 them-21-g B22-q1 them-22-a them-22-f B22-q4 them-23-b B23-q2 B23-q3 B23-q5"), true_false: chon("ds-21a ds-22b ds-22a ds-23a"), numeric: chon("B21-kihieu-iot them-21-m them-22-m them-22-p B23-baitap-oxy them-23-o") } },
  { id: "midterm-b", ma: "B", ten: "bài 21 đến bài 23", phut: 45, diem: { choice: .25, true_false: 1, numeric: .5 },
    cau: { choice: chon("them-21-b B21-q5 them-21-d them-21-h them-22-b B22-q3 them-22-e them-22-h them-23-a them-23-f B23-q4 them-23-h"), true_false: chon("ds-21c ds-22c ds-23c ds-23b"), numeric: chon("them-21-n B21-kihieu-f18 them-22-o them-22-n B23-baitap-phong them-23-m") } },
  { id: "final-a", ma: "A", ten: "cả chương, bài 21 đến bài 25", phut: 50, diem: { choice: .25, true_false: 1, numeric: .25 },
    cau: { choice: chon("B21-q2 them-21-c B21-q3 them-21-e B22-q6 them-22-c B22-q5 them-22-g B23-q1 them-23-c them-23-g B23-q5 them-24-a B24-q2 B24-q4 them-24-g B25-q5 them-25-f"), true_false: chon("ds-21b ds-22c ds-24a ds-25b"), numeric: chon("them-21-o B22-canhatnhan-elkr B22-nangluong-mo B23-baitap-flo them-24-n them-25-m") } },
  { id: "final-b", ma: "B", ten: "cả chương, bài 21 đến bài 25", phut: 50, diem: { choice: .25, true_false: 1, numeric: .25 },
    cau: { choice: chon("B21-q1 them-21-d them-21-f B21-q5 B22-q3 B22-q2 them-22-d them-22-i them-23-d them-23-e B23-q2 them-23-i them-24-b B24-q3 B24-q5 them-24-h them-25-a B25-q4"), true_false: chon("ds-22b ds-23b ds-24c ds-25c"), numeric: chon("B21-kihieu-iot B22-bangben-o them-25-o B23-baitap-iot them-24-m B25-baitap-coban") } },
].map(de => ({ ...de, title: `Đề luyện tập ${de.phut} phút, ${CHUONG}, ${de.ten}, mã ${de.ma}` }));
const bank = new Map(ownQuestionBank().map(q => [q.id, q]));
/** Câu hỏi đầy đủ của một đề, theo ba phần. */
export const cauCua = de => Object.fromEntries(Object.entries(de.cau).map(([kind, ids]) => [kind, ids.map(id => { const q = bank.get(id); if (!q || q.kind !== kind) throw new Error(`Đề ${de.id}: không có câu ${id} thuộc phần ${kind}`); return q; })]));
export const tongDiem = de => Object.entries(de.cau).reduce((sum, [kind, ids]) => sum + ids.length * de.diem[kind], 0);
