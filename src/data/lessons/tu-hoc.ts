import type { LessonCode } from "@/lib/lesson/types";

/** Bốn thành phần của năng lực tự học, theo bài báo Nguyen, Le, Nguyen Thi Nhi và Dang (2020). */
export const THANH_PHAN: Record<number, string> = {
  1: "Xác định mục tiêu và nhiệm vụ học tập",
  2: "Lập kế hoạch và thực hiện kế hoạch học",
  3: "Vận dụng kiến thức vào học tập và thực tiễn",
  4: "Tự đánh giá và điều chỉnh việc học",
};
export type ThCode = `TH${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10}`;
/** Mười chỉ báo tự học của đề tài: thành phần, tên, rồi mô tả bốn mức. Giáo án, phụ lục và nhật kí trên web cùng lấy chữ ở đây. */
export const TH: Record<ThCode, [number, string, string, string, string, string]> = {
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
/** Chỉ báo tự học mà giáo án từng bài nhắm tới, trùng mục I.2 của giáo án. */
export const TH_OF_LESSON: Record<LessonCode, ThCode[]> = {
  B21: ["TH2", "TH5", "TH8", "TH10"],
  B22: ["TH6", "TH8", "TH9", "TH10"],
  B23: ["TH1", "TH6", "TH7", "TH9", "TH10"],
  B24: ["TH4", "TH8", "TH10"],
  B25: ["TH1", "TH3", "TH9", "TH10"],
};
