import type { CanonicalActivityKey } from "@/lib/curriculum";
import type { OutcomeId } from "./outcomes";

export const LESSON_CODES = ["B21", "B22", "B23", "B24", "B25"] as const;
export type LessonCode = (typeof LESSON_CODES)[number];
export type Stage = "truoc" | "trong" | "sau";

export const STAGES: { id: Stage; name: string; place: string }[] = [
  { id: "truoc", name: "Trước giờ", place: "Tự học ở nhà" },
  { id: "trong", name: "Trên lớp", place: "Làm việc nhóm" },
  { id: "sau", name: "Sau giờ", place: "Củng cố, tự đánh giá" },
];

/** Chín loại học liệu trong hd.docx của giảng viên hướng dẫn. */
export const MATERIAL_KINDS = {
  "hoat-hinh": "Video hoạt hình",
  "mo-phong": "Mô phỏng tương tác",
  infographic: "Infographic và lịch sử",
  "cau-hoi": "Phiếu và câu hỏi phản hồi ngay",
  "bai-giang": "Video bài giảng",
  "du-lieu": "Xử lí số liệu",
  "tu-duy": "Bản đồ tư duy nhóm",
  "dong-vai": "Tình huống, đóng vai",
  "tro-choi": "Trò chơi ôn tập",
} as const;
export type MaterialKind = keyof typeof MATERIAL_KINDS;

export type Choice = {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  explain: string;
  /** Tên lỗi hiện trong bảng tổng hợp của giáo viên khi trả lời sai. */
  slip: string;
};
/** at: giây phim dừng để hỏi. resume: giây phim chạy tiếp sau khi trả lời, bỏ qua khoảng im dành cho lúc chiếu thẳng tệp mp4. */
export type Checkpoint = Choice & { at: number; resume: number };
export type Prediction = { id: string; prompt: string; options: string[]; after: string; reason?: boolean };
export type Exercise = {
  id: string;
  title: string;
  context: string;
  ask: string;
  answer: number;
  tolerance: number;
  unit: string;
  hints: string[];
  solution: string;
  slip: string;
  source?: string;
};
export type SortCard = { id: string; text: string; bin: string; why: string };
export type SortBin = { id: string; label: string; ray?: "alpha" | "beta" | "gamma" };
export type CaseStudy = Choice & { scene: string; principles: { id: string; label: string; right: boolean }[] };
export type BranchNode = {
  id: string;
  skill: string;
  first: Choice;
  repair: { title: string; text: string; goto: string; gotoLabel: string };
  second: Choice;
};
export type ReflectPrompt = { id: string; label: string; hint: string };

type Base = {
  id: string;
  stage: Stage;
  /** Số hoạt động trong giáo án của bài, ví dụ "2.4". */
  act?: string;
  /** Tiết thứ mấy trên lớp. */
  period?: number;
  title: string;
  minutes: number;
  lead: string;
  product: string;
  teacher: string;
  kind: MaterialKind;
  /** Mã yêu cầu cần đạt mà hoạt động phục vụ, xem src/lib/lesson/outcomes.ts. */
  yc: OutcomeId[];
  /** Vị trí trong sách giáo khoa Vật lí 12. */
  sgk?: string;
  /** Phần mở rộng, không bắt buộc theo yêu cầu cần đạt. */
  extra?: boolean;
};
export type Block = Base & (
  | { type: "video"; src: string; /** Bản nhẹ cho màn hình nhỏ. */ light: string; poster: string; captions: string; seconds: number; /** Các cảnh của phim và giây bắt đầu, để tới thẳng cảnh cần xem. */ parts: { name: string; at: number }[]; checkpoints: Checkpoint[]; credit: string }
  | { type: "predict"; items: Prediction[] }
  | { type: "quiz"; items: Choice[] }
  | { type: "exercises"; items: Exercise[] }
  | { type: "sort"; bins: SortBin[]; cards: SortCard[] }
  | { type: "cases"; items: CaseStudy[] }
  | { type: "branch"; nodes: BranchNode[] }
  | { type: "reflect"; prompts: ReflectPrompt[]; self: { id: string; label: string }[]; /** Câu dự đoán ban đầu hiện lại để học sinh so sánh. */ recall?: string[] }
  | { type: "ask"; prompts: ReflectPrompt[] }
  /** Chọn một mục tiêu của bài và nêu dấu hiệu để tự biết đã đạt. */
  | { type: "goal" }
  /** Sổ lỗi: web liệt kê câu từng sai, học sinh chọn một câu và nói vì sao. */
  | { type: "mistakes" }
  | { type: "lab"; lab: "alpha-beta" | "one-many" | "decay-table" | "measured-table" }
  | { type: "clip"; /** Cùng một bài, nhiều cách giảng: hoạt hình 3D, viết bảng. Các phần ghi tên và giây bắt đầu. */ versions: { id: "3d" | "bang"; name: string; src: string; light: string; poster: string; captions: string; seconds: number; parts: { name: string; at: number }[] }[] }
  | { type: "activity"; activity: CanonicalActivityKey; prompts: ReflectPrompt[] }
  | { type: "group"; tool: "mindmap" | "roleplay" | "game" }
  | { type: "infographic"; view: "rays" | "sheet" | "history"; /** Câu vận dụng vào đời sống, học sinh trả lời sau khi xem hình. */ ask: string }
);
export type BlockOf<T extends Block["type"]> = Extract<Block, { type: T }>;

export type Lesson = {
  code: LessonCode;
  title: string;
  hook: string;
  question: string;
  pages: string;
  periods: number;
  goals: string[];
  minutes: Record<Stage, string>;
  worksheet?: string;
  blocks: Block[];
};

export function qid(block: string, item: string) {
  return `${block}.${item}`;
}
export function isLessonCode(value: string): value is LessonCode {
  return (LESSON_CODES as readonly string[]).includes(value);
}
