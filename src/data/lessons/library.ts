import { NUCLEAR_PHYSICS_ACTIVITY_CATALOG } from "@/lib/curriculum";
import { MATERIAL_KINDS, type LessonCode, type MaterialKind } from "@/lib/lesson/types";
import { LESSON_LIST } from "./all";

export type LibraryKind = MaterialKind | "in" | "ngoai";
export const LIBRARY_KINDS: Record<LibraryKind, string> = { ...MATERIAL_KINDS, in: "Tài liệu in", ngoai: "Nguồn tham khảo ngoài" };
export type LibraryItem = { title: string; about: string; lesson: LessonCode | "chung"; kind: LibraryKind; href: string; external?: boolean };

const used = new Set(LESSON_LIST.flatMap(l => l.blocks.flatMap(b => b.type === "activity" ? [b.activity as string] : [])));
const EXTERNAL: LibraryItem[] = [
  { title: "PhET: Alpha Decay", about: "Mô phỏng phân rã alpha của Đại học Colorado. Một hạt nhân hoặc nhiều hạt nhân cùng lúc.", lesson: "B23", kind: "ngoai", href: "https://phet.colorado.edu/en/simulations/alpha-decay", external: true },
  { title: "PhET: Beta Decay", about: "Mô phỏng phân rã beta, so sánh với phân rã alpha.", lesson: "B23", kind: "ngoai", href: "https://phet.colorado.edu/en/simulations/beta-decay", external: true },
  { title: "PhET: Nuclear Fission", about: "Một phân hạch, phản ứng dây chuyền và lò phản ứng.", lesson: "B22", kind: "ngoai", href: "https://phet.colorado.edu/en/simulations/nuclear-fission", external: true },
  { title: "PhET: Rutherford Scattering", about: "So sánh tán xạ hạt alpha ở hai mô hình nguyên tử.", lesson: "B21", kind: "ngoai", href: "https://phet.colorado.edu/en/simulations/rutherford-scattering", external: true },
  { title: "PhET: Build a Nucleus", about: "Kéo thả proton, neutron để dựng hạt nhân.", lesson: "B21", kind: "ngoai", href: "https://phet.colorado.edu/en/simulations/build-a-nucleus", external: true },
  { title: "OpenStax: Half-life and Activity", about: "Giáo trình mở, tiếng Anh. Dành cho em muốn đọc thêm.", lesson: "B23", kind: "ngoai", href: "https://openstax.org/books/college-physics-2e/pages/31-5-half-life-and-activity", external: true },
  { title: "IAEA: chiếu xạ thực phẩm", about: "Trang của Cơ quan Năng lượng nguyên tử quốc tế, tiếng Anh. Dùng làm căn cứ khi tranh luận.", lesson: "B24", kind: "ngoai", href: "https://www.iaea.org/topics/food-irradiation", external: true },
];
const PRINT: LibraryItem[] = [
  ...LESSON_LIST.filter(l => l.worksheet).map((l): LibraryItem => ({ title: `Phiếu học tập giấy, bài ${l.code.slice(1)}`, about: "PDF gồm phiếu tự học, phiếu trên lớp, phiếu sau giờ và thẻ để cắt. Dùng khi mất mạng hoặc thiếu máy.", lesson: l.code, kind: "in", href: l.worksheet!, external: true })),
  ...(["midterm-a", "midterm-b", "final-a", "final-b"] as const).map((id): LibraryItem => ({ title: `Đề luyện tập ${id.startsWith("mid") ? "45 phút, bài 21–23" : "60 phút, bài 21–25"}, mã ${id.endsWith("a") ? "A" : "B"}`, about: "Đề tham khảo để tự luyện, in ra được. Đáp án mở riêng.", lesson: "chung", kind: "in", href: `/learning/exams/${id}.html`, external: true })),
  { title: "Chương trình môn Vật lí 2018", about: "Văn bản kèm Thông tư 32/2018/TT-BGDĐT. Chương này ở trang 27–28.", lesson: "chung", kind: "in", href: "/learning/physics-curriculum-2018.pdf", external: true },
];
const OTHER_LABS: LibraryItem[] = (Object.entries(NUCLEAR_PHYSICS_ACTIVITY_CATALOG) as [LessonCode, readonly { key: string; title: string; shortDescription: string }[]][])
  .flatMap(([lesson, list]) => list.filter(a => !used.has(a.key) && a.key !== "reactor_control_concept").map((a): LibraryItem => ({ title: a.title, about: a.shortDescription, lesson, kind: "mo-phong", href: `/hoc-lieu/mo-phong/${a.key}` })));

export const LIBRARY: LibraryItem[] = [
  ...LESSON_LIST.flatMap(l => l.blocks.map((b): LibraryItem => ({ title: b.title, about: b.lead, lesson: l.code, kind: b.kind, href: `/bai-hoc/${l.code}?giai-doan=${b.stage}#${b.id}` }))),
  { title: "Mô hình 3D hạt nhân", about: "Xoay, cắt lớp và đếm nucleon của carbon-12, helium-4, uranium-235.", lesson: "B21", kind: "mo-phong", href: "/hoc-lieu/mo-phong/hat-nhan-3d" },
  ...OTHER_LABS, ...PRINT, ...EXTERNAL,
];
