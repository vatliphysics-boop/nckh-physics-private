import type { BlockOf, Choice, LessonCode, Stage } from "@/lib/lesson/types";
import type { OutcomeId } from "@/lib/lesson/outcomes";
import films from "./films.json";
import lectures from "./lectures.json";
import lectures3d from "./lectures-3d.json";

type FilmTiming = { title?: string; seconds: number; parts?: { name: string; at: number }[]; checkpoints: Record<string, number>; resume?: Record<string, number> };

/** Phim hoạt hình của bài. Mốc dừng lấy từ tệp do bộ dựng phim ghi ra, nên câu hỏi luôn khớp hình. */
export function film(code: LessonCode, lead: string, teacher: string, yc: OutcomeId[], questions: Choice[]): BlockOf<"video"> {
  const timing = films[code] as FilmTiming;
  const minutes = Math.max(4, Math.round(timing.seconds / 60) + 1);
  return {
    id: "phim", stage: "truoc", act: "1.2", type: "video", kind: "hoat-hinh", yc,
    title: timing.title ? `Phim: ${timing.title}` : "Xem phim, dừng lại trả lời", minutes, lead,
    product: "Câu trả lời ở từng điểm dừng", teacher,
    src: `/videos/phim/${code.toLowerCase()}.mp4`,
    light: `/videos/phim/${code.toLowerCase()}-nhe.mp4`,
    poster: `/videos/phim/${code.toLowerCase()}.webp`,
    captions: `/videos/phim/${code.toLowerCase()}.vi.vtt`,
    seconds: timing.seconds, parts: timing.parts ?? [],
    checkpoints: questions.map(q => ({ ...q, at: timing.checkpoints[q.id] ?? 0, resume: timing.resume?.[q.id] ?? timing.checkpoints[q.id] ?? 0 })),
    credit: "Phim do nhóm đề tài dựng. Giọng đọc tổng hợp, nguồn ghi ở cuối phim.",
  };
}

/** Bài giảng của bài: cô giảng lại cả bài trên bảng. Mốc các phần do bộ dựng phim ghi ra. */
export function lecture(code: LessonCode, stage: Stage, yc: OutcomeId[], sgk: string, period?: number): BlockOf<"clip"> {
  const version = (id: "3d" | "bang", name: string, folder: string, { seconds, parts }: { seconds: number; parts: { name: string; at: number }[] }) => { const base = `/videos/${folder}/${code.toLowerCase()}`; return { id, name, src: `${base}.mp4`, light: `${base}-nhe.mp4`, poster: `${base}.webp`, captions: `${base}.vi.vtt`, seconds, parts }; };
  const versions = [version("3d", "Hoạt hình 3D", "bai-giang-3d", lectures3d[code]), version("bang", "Viết bảng", "bai-giang", lectures[code])], minutes = Math.max(2, Math.round(versions[0].seconds / 60));
  return {
    id: "baigiang", stage, period, type: "clip", kind: "bai-giang", yc, sgk,
    title: "Xem lại bài giảng", minutes: minutes + 1,
    lead: `Cả bài gói trong khoảng ${minutes} phút, có hai bản: hoạt hình 3D và viết bảng. Chọn một bản, vừa xem vừa bổ sung vào vở. Chỗ nào còn vướng thì bấm tên phần ấy để xem lại.`,
    product: "Vở ghi đã bổ sung ý còn thiếu",
    teacher: "Dùng khi học sinh vắng tiết hoặc cần ôn nhanh đầu giờ. Thầy cô có thể chỉ chiếu một phần: bấm tên phần dưới khung phim.",
    versions,
  };
}

/** check: câu hỏi yêu cầu học sinh đề xuất cách giải quyết, ứng với chỉ số hành vi T3 trong giáo án. */
export function askTeacher(yc: OutcomeId[], hint: string, check: string, checkHint: string): BlockOf<"ask"> {
  return {
    id: "hoi", stage: "truoc", act: "1.3", type: "ask", kind: "cau-hoi", yc,
    title: "Gửi câu hỏi và đề xuất cho tiết học", minutes: 3,
    lead: "Thầy cô đọc phần này trước giờ để chọn nội dung cần giải thích trên lớp.",
    product: "Một câu hỏi cụ thể, một đề xuất cách giải quyết",
    teacher: "Đọc ở bảng tổng hợp, chọn 2–3 câu hỏi lặp lại nhiều nhất để mở đầu tiết học.",
    prompts: [{ id: "cauhoi", label: "Điều em chưa rõ, và em đã thử hiểu nó bằng cách nào?", hint }, { id: "dexuat", label: check, hint: checkHint }],
  };
}

/** Bước mở đầu mọi bài: học sinh tự đặt mục tiêu, cuối bài đối chiếu lại. */
export const goalStep = (yc: OutcomeId[]): BlockOf<"goal"> => ({
  id: "muctieu", stage: "truoc", act: "1.1", type: "goal", kind: "cau-hoi", yc,
  title: "Đặt mục tiêu của em", minutes: 1,
  lead: "Chọn điều em muốn chắc nhất ở bài này. Cuối bài em sẽ đối chiếu lại xem đã đạt chưa.",
  product: "Câu mục tiêu tự học, có dấu hiệu để tự biết đã đạt",
  teacher: "Đọc ô “Em tự biết mình đạt khi nào?”. Em nào chỉ ghi “hiểu bài” thì hỏi lại: làm được việc gì thì em tin là mình hiểu?",
});
/** Sổ lỗi cuối bài. Web tự liệt kê câu từng sai; học sinh chọn một câu đáng nhớ và nói vì sao. */
export const mistakeLog = (yc: OutcomeId[]): BlockOf<"mistakes"> => ({
  id: "soloi", stage: "sau", act: "3.2", type: "mistakes", kind: "cau-hoi", yc,
  title: "Sổ lỗi của em", minutes: 2,
  lead: "Web đã ghi lại những câu em từng trả lời sai. Chọn một câu đáng nhớ nhất rồi viết một, hai dòng.",
  product: "Một lỗi đã sửa, kèm nguyên nhân và cách nhận ra lần sau",
  teacher: "Tìm câu nói được nguyên nhân, ví dụ “em lấy số đã phân rã thay cho số còn lại”. Chỉ ghi “em tính nhầm” thì hỏi: nhầm ở bước nào?",
});
/** Ba mức để học sinh tự đối chiếu với mục tiêu đã đặt. */
export const GOAL_RESULTS = ["Đạt rồi", "Đạt một phần", "Chưa đạt"] as const;

export const SELF_LEVELS = [
  "Em cần thầy cô chỉ từng bước",
  "Em làm được một phần khi có gợi ý",
  "Em tự làm được",
  "Em tự làm, tự kiểm tra và giải thích được",
] as const;
