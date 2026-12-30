import type { LessonCode } from "@/lib/lesson/types";
import type { Shelf } from "@/lib/library/kinds";
import { LESSON_LIST } from "./all";
import { blockArt, type ArtName } from "./art";

/** Hoạt động trong bài, tài liệu in và trang ngoài. Bộ dựng kho (scripts/kho/dung.mjs) đọc danh sách này rồi ghi vào mục lục chung. */
export type LibraryItem = { title: string; about: string; lesson: LessonCode | "chung"; kind: Shelf; href: string; /** Tên hình minh hoạ. */ art: ArtName; external?: boolean; /** buoc: bước khuôn chung của mọi bài (đặt mục tiêu, gửi câu hỏi, sổ lỗi, phản tư), chỉ dùng khi ghép bài theo kiểu dạy, kho không bày ra và không đếm. bo: bài giảng, đã có mục video riêng. Cả hai vẫn giữ số thứ tự. */ skip?: "buoc" | "bo" };
const STEP_ONLY = ["goal", "ask", "mistakes", "reflect"], SAME_NAME = ["Phiếu dự đoán", "Sáu câu kiểm tra nhanh", "Quiz phân nhánh"];
/** Hình đại diện của từng loại học liệu. */
export const KIND_ART: Record<Shelf, ArtName> = { "hoat-hinh": "bia-23", "mo-phong": "lo-phan-ung", infographic: "infographic-tia", "cau-hoi": "quiz-nhanh", "bai-giang": "bai-giang", "du-lieu": "duong-phan-ra", "tu-duy": "so-do-tu-duy", "dong-vai": "hoi-dong", "tro-choi": "dau-truong", in: "phieu-in", ngoai: "nguon-ngoai" };

const EXTERNAL: LibraryItem[] = [
  { art: "phan-ra", title: "PhET: Alpha Decay", about: "Mô phỏng phân rã alpha của Đại học Colorado. Một hạt nhân hoặc nhiều hạt nhân cùng lúc.", lesson: "B23", kind: "ngoai", href: "https://phet.colorado.edu/en/simulations/alpha-decay", external: true },
  { art: "phan-ra", title: "PhET: Beta Decay", about: "Mô phỏng phân rã beta, so sánh với phân rã alpha.", lesson: "B23", kind: "ngoai", href: "https://phet.colorado.edu/en/simulations/beta-decay", external: true },
  { art: "phan-hach", title: "PhET: Nuclear Fission", about: "Một phân hạch, phản ứng dây chuyền và lò phản ứng.", lesson: "B22", kind: "ngoai", href: "https://phet.colorado.edu/en/simulations/nuclear-fission", external: true },
  { art: "alpha-lech", title: "PhET: Rutherford Scattering", about: "So sánh tán xạ hạt alpha ở hai mô hình nguyên tử.", lesson: "B21", kind: "ngoai", href: "https://phet.colorado.edu/en/simulations/rutherford-scattering", external: true },
  { art: "dung-hat-nhan", title: "PhET: Build a Nucleus", about: "Kéo thả proton, neutron để dựng hạt nhân.", lesson: "B21", kind: "ngoai", href: "https://phet.colorado.edu/en/simulations/build-a-nucleus", external: true },
  { art: "duong-phan-ra", title: "OpenStax: Half-life and Activity", about: "Giáo trình mở, tiếng Anh. Dành cho em muốn đọc thêm.", lesson: "B23", kind: "ngoai", href: "https://openstax.org/books/college-physics-2e/pages/31-5-half-life-and-activity", external: true },
  { art: "trai-cay", title: "IAEA: chiếu xạ thực phẩm", about: "Trang của Cơ quan Năng lượng nguyên tử quốc tế, tiếng Anh. Dùng làm căn cứ khi tranh luận.", lesson: "B24", kind: "ngoai", href: "https://www.iaea.org/topics/food-irradiation", external: true },
];
const PRINT: LibraryItem[] = [
  ...LESSON_LIST.filter(l => l.worksheet).map((l): LibraryItem => ({ art: "phieu-in", title: `Phiếu học tập giấy, bài ${l.code.slice(1)}`, about: "PDF gồm phiếu tự học, phiếu trên lớp, phiếu sau giờ và thẻ để cắt. Dùng khi mất mạng hoặc thiếu máy.", lesson: l.code, kind: "in", href: l.worksheet!, external: true })),
  ...(["midterm-a", "midterm-b", "final-a", "final-b"] as const).map((id): LibraryItem => ({ art: "tao-de", title: `Đề luyện tập ${id.startsWith("mid") ? "45 phút, bài 21–23" : "50 phút, cả chương"}, mã ${id.endsWith("a") ? "A" : "B"}`, about: "Ba phần như đề tốt nghiệp: nhiều lựa chọn, đúng sai, trả lời ngắn. In ra được, đáp án có lời giải mở riêng.", lesson: "chung", kind: "in", href: `/learning/exams/${id}.html`, external: true })),
  { art: "giao-an", title: "Chương trình môn Vật lí 2018", about: "Văn bản kèm Thông tư 32/2018/TT-BGDĐT. Chương này ở trang 27–28.", lesson: "chung", kind: "in", href: "/learning/physics-curriculum-2018.pdf", external: true },
];
export const LIBRARY: LibraryItem[] = [
  ...LESSON_LIST.flatMap(l => l.blocks.map((b): LibraryItem => ({ art: blockArt(l.code, b.id), title: SAME_NAME.includes(b.title) ? `${b.title}, bài ${l.code.slice(1)}` : b.title, ...(b.type === "clip" ? { skip: "bo" as const } : STEP_ONLY.includes(b.type) ? { skip: "buoc" as const } : {}), about: b.lead, lesson: l.code, kind: b.kind, href: `/bai-hoc/${l.code}?giai-doan=${b.stage}#${b.id}` }))),
  { art: "nhom", title: "Mô hình 3D hạt nhân", about: "Xoay, cắt lớp và đếm nucleon của carbon-12, helium-4, uranium-235.", lesson: "B21", kind: "mo-phong", href: "/hoc-lieu/mo-phong/hat-nhan-3d" },
  { art: "phan-hach", title: "Một phân hạch, xem từng bước", about: "Neutron tới, hạt nhân uranium-236 kích thích, hai mảnh văng ra. Có phép cộng số khối và điện tích ở mỗi bước.", lesson: "B22", kind: "mo-phong", href: "/hoc-lieu/mo-phong/nuclear_fission" },
  ...PRINT, ...EXTERNAL,
];
