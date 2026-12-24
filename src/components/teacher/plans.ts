import type { LessonCode } from "@/lib/lesson/types";

/** Ba kế hoạch bài dạy theo cấu trúc mục 2.4–2.6 trong mẫu đề tài của giảng viên hướng dẫn. */
export const LESSON_PLANS: { number: number; title: string; periods: number; lessons: LessonCode[]; file: string }[] = [
  { number: 1, title: "Cấu trúc hạt nhân, độ hụt khối và năng lượng liên kết", periods: 4, lessons: ["B21", "B22"], file: "/giao-vien/giao-an-1-cau-truc-hat-nhan-nang-luong-lien-ket.docx" },
  { number: 2, title: "Hiện tượng phóng xạ, định luật phóng xạ, chu kì bán rã", periods: 2, lessons: ["B23"], file: "/giao-vien/giao-an-2-hien-tuong-phong-xa.docx" },
  { number: 3, title: "Phản ứng hạt nhân, năng lượng, ứng dụng và an toàn bức xạ", periods: 4, lessons: ["B22", "B24", "B25"], file: "/giao-vien/giao-an-3-phan-ung-ung-dung-an-toan.docx" },
];

export const TEACHER_FILES = [
  ...LESSON_PLANS.map(plan => ({ title: `Giáo án ${plan.number}. ${plan.title}`, about: `${plan.periods} tiết, bài ${plan.lessons.map(code => code.slice(1)).join(", ")}. Kèm phiếu học tập, đáp án, rubric và phương án khi có sự cố.`, file: plan.file })),
  { title: "Phương án thực nghiệm sư phạm toàn chương", about: "Thiết kế, lịch, bộ công cụ đánh giá năng lực tự học, cách xử lí số liệu và các tình huống xấu nhất.", file: "/giao-vien/phuong-an-thuc-nghiem-su-pham.docx" },
  { title: "Hướng dẫn dùng AI tạo sinh để tạo học liệu số", about: "Quy trình sáu bước, câu lệnh mẫu cho chín loại học liệu, bảng kiểm trước khi giao cho học sinh.", file: "/giao-vien/huong-dan-dung-ai-tao-hoc-lieu.docx" },
];
