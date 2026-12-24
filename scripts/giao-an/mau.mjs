/** Khung chỉ báo tự học và các khối dùng chung của phương án thực nghiệm, phụ lục giáo án. */
import { box, gap, lines, p, table } from "./khung.mjs";

/** Mười chỉ báo tự học của đề tài, xếp vào bốn thành phần trong bài báo Nguyen, Le, Nguyen Thi Nhi và Dang (2020). */
export const THANH_PHAN = { 1: "Xác định mục tiêu và nhiệm vụ học tập", 2: "Lập kế hoạch và thực hiện kế hoạch học", 3: "Vận dụng kiến thức vào học tập và thực tiễn", 4: "Tự đánh giá và điều chỉnh việc học" };
export const TH = {
  TH1: [1, "Xác định mục tiêu", "Không nêu mục tiêu phù hợp", "Nêu chung chung khi được gợi", "Nêu việc cần làm và sản phẩm rõ ràng", "Thêm tiêu chí để tự biết đã đạt hay chưa"],
  TH2: [1, "Nhận diện khó khăn", "Không chỉ ra điều chưa biết", "Chỉ ra mơ hồ hoặc cần hỏi dẫn", "Nêu đúng điểm mình thiếu hiểu biết", "Xếp thứ tự khó khăn và nêu cách tìm hiểu"],
  TH3: [2, "Lập kế hoạch", "Không có trình tự làm được", "Có các bước nhưng thiếu thời gian hoặc nguồn", "Có trình tự, thời gian, sản phẩm", "Có phương án dự phòng và chỉnh theo tiến độ"],
  TH4: [2, "Chọn nguồn học liệu", "Chọn theo tiện tay, không có căn cứ", "Biết nguồn nhưng chưa đánh giá", "Chọn nguồn phù hợp và nêu căn cứ", "Đối chiếu độ tin cậy và giới hạn của nguồn"],
  TH5: [2, "Ghi chép, tổ chức thông tin", "Chép rời rạc, không liên quan", "Có ý đúng nhưng thiếu liên hệ", "Ghi chọn lọc, có liên hệ giữa các ý", "Sắp xếp lại để dùng được khi giải quyết vấn đề"],
  TH6: [3, "Xử lí thông tin", "Không làm được", "Làm được một phần khi được gợi ý", "Xử lí đúng, ghi đơn vị và điều kiện", "Tự ước lượng để kiểm tra và giải thích kết quả"],
  TH7: [4, "Tự theo dõi cách hiểu", "Không kiểm tra mình hiểu tới đâu", "Nhận ra khó khăn sau khi được nhắc", "Tự dừng lại kiểm tra và chỉ ra chỗ vướng", "Dùng tiêu chí để quyết định bước tiếp theo"],
  TH8: [4, "Kiểm chứng", "Chấp nhận kết quả không kiểm tra", "Kiểm tra hình thức hoặc cần nhắc", "Dùng nguồn hoặc quy tắc để kiểm tra", "Đối chiếu nhiều căn cứ và nêu giới hạn"],
  TH9: [4, "Điều chỉnh", "Không sửa, hoặc sửa không có căn cứ", "Sửa đáp án nhưng không nêu lí do", "Sửa đúng bước sai và giải thích nguyên nhân", "Đổi cách làm và kiểm tra lại hiệu quả"],
  TH10: [2, "Tìm hỗ trợ", "Xin đáp án, nhờ làm thay hoặc bỏ cuộc", "Hỏi chung, chưa kể đã thử gì", "Hỏi cụ thể, kèm cách đã thử", "Chọn mức trợ giúp vừa đủ rồi tự làm tiếp"],
};
/** Bảng tiêu chí bốn mức của các chỉ báo tự học. */
export const rubric = codes => table([2.7, 3.45, 3.45, 3.45, 3.45], [["Chỉ báo", "Mức 1", "Mức 2", "Mức 3", "Mức 4"], ...codes.map(c => [`**${c}.** ${TH[c][1]}`, ...TH[c].slice(2)])], { size: 11.5 });
/** Bài tập tình huống tiếp cận PISA: phần dẫn, câu hỏi, chỗ trả lời. */
export const pisa = ({ ten, dan, cau }) => [box(`BÀI TẬP TÌNH HUỐNG: ${ten.toUpperCase()}`, dan, { size: 12.5 }), gap(80), ...cau.flatMap((c, i) => [p(`**Câu ${i + 1} (${c.nl}).** ${c.hoi}`, { after: 20, size: 12.5, keep: true }), ...lines(c.dong ?? 2)])];
export const pisaKey = ({ cau }) => table([1.1, 3.4, 5.4, 3.7, 2.9], [["Câu", "Năng lực, mức độ", "Mã 2: đầy đủ", "Mã 1: chưa đầy đủ", "Mã 0: không đạt"], ...cau.map((c, i) => [String(i + 1), `${c.nl}. ${c.muc}`, c.du, c.thieu, c.khong ?? "Trả lời sai hoặc bỏ trống"])], { size: 11.5, center: [0] });
