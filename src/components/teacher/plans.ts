import type { LessonCode } from "@/lib/lesson/types";

/** Mỗi bài một giáo án, kèm phụ lục có phiếu in, thẻ, đáp án và cách xử lí tình huống phát sinh. */
export const LESSON_PLANS: { lesson: LessonCode; title: string; periods: number; file: string; appendix: string }[] = [
  { lesson: "B21", title: "Cấu trúc hạt nhân", periods: 2, file: "/giao-vien/giao-an-bai-21-cau-truc-hat-nhan.docx", appendix: "/giao-vien/phu-luc-bai-21-cau-truc-hat-nhan.docx" },
  { lesson: "B22", title: "Phản ứng hạt nhân và năng lượng liên kết", periods: 3, file: "/giao-vien/giao-an-bai-22-phan-ung-hat-nhan-va-nang-luong-lien-ket.docx", appendix: "/giao-vien/phu-luc-bai-22-phan-ung-hat-nhan-va-nang-luong-lien-ket.docx" },
  { lesson: "B23", title: "Hiện tượng phóng xạ", periods: 2, file: "/giao-vien/giao-an-bai-23-hien-tuong-phong-xa.docx", appendix: "/giao-vien/phu-luc-bai-23-hien-tuong-phong-xa.docx" },
  { lesson: "B24", title: "Công nghiệp hạt nhân", periods: 2, file: "/giao-vien/giao-an-bai-24-cong-nghiep-hat-nhan.docx", appendix: "/giao-vien/phu-luc-bai-24-cong-nghiep-hat-nhan.docx" },
  { lesson: "B25", title: "Bài tập về vật lí hạt nhân", periods: 1, file: "/giao-vien/giao-an-bai-25-bai-tap-ve-vat-li-hat-nhan.docx", appendix: "/giao-vien/phu-luc-bai-25-bai-tap-ve-vat-li-hat-nhan.docx" },
];
/** Bản PDF của một tệp Word, để đọc ngay trên máy. Dựng bằng scripts/giao-an/xuat.mjs pdf. */
export const readable = (file: string) => file.replace("/giao-vien/", "/giao-vien/doc-ngay/").replace(/\.docx$/, ".pdf");
/** Cuốn hướng dẫn sử dụng web, dựng bằng scripts/huong-dan. */
export const GUIDE = "/giao-vien/huong-dan-su-dung-web.pdf";
/** Một trang: muốn làm gì, bấm ở đâu, thấy gì là đúng. Dựng cùng cuốn hướng dẫn. */
export const QUICK_GUIDE = "/giao-vien/bang-tra-nhanh.pdf";
/** Phim hướng dẫn một phút, có lời nói và con trỏ chỉ từng nút. Dựng bằng scripts/huong-dan/phim. */
export const GUIDE_FILM = "/giao-vien/huong-dan-nhanh";
export const PROJECT_FILES: { title: string; about: string; file: string }[] = [
  { title: "Phương án thực nghiệm sư phạm toàn chương", about: "Thiết kế, lịch, tiêu chí đánh giá năng lực tự học, cách xử lí số liệu và các tình huống xấu nhất. Chỉ thực hiện khi giáo án đã được duyệt và nhà trường đồng ý.", file: "/giao-vien/phuong-an-thuc-nghiem-su-pham.docx" },
  { title: "Hướng dẫn dùng AI tạo sinh để tạo học liệu số", about: "Quy trình sáu bước, câu lệnh mẫu cho chín loại học liệu, bảng kiểm trước khi giao cho học sinh.", file: "/giao-vien/huong-dan-dung-ai-tao-hoc-lieu.docx" },
];
