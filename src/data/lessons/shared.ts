import type { BlockOf, Choice, LessonCode, Stage } from "@/lib/lesson/types";
import type { OutcomeId } from "@/lib/lesson/outcomes";
import { NUCLEAR_VIDEO_METADATA } from "@/lib/nuclear-lab-lessons";
import films from "./films.json";

type FilmTiming = { title?: string; seconds: number; checkpoints: Record<string, number>; resume?: Record<string, number> };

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
    poster: `/videos/phim/${code.toLowerCase()}.jpg`,
    captions: `/videos/phim/${code.toLowerCase()}.vi.vtt`,
    seconds: timing.seconds,
    checkpoints: questions.map(q => ({ ...q, at: timing.checkpoints[q.id] ?? 0, resume: timing.resume?.[q.id] ?? timing.checkpoints[q.id] ?? 0 })),
    credit: "Phim do nhóm đề tài dựng. Giọng đọc tổng hợp, nguồn ghi ở cuối phim.",
  };
}

export function lecture(code: LessonCode, stage: Stage, yc: OutcomeId[], sgk: string, period?: number): BlockOf<"clip"> {
  const base = `/videos/nuclear-lessons/${code.toLowerCase()}`;
  const seconds = Math.round(NUCLEAR_VIDEO_METADATA[code].durationSeconds);
  return {
    id: "baigiang", stage, period, type: "clip", kind: "bai-giang", yc, sgk,
    title: "Xem lại bài giảng tóm tắt", minutes: 3,
    lead: "Bản tóm tắt ngắn để ôn lại ý chính. Vừa xem vừa đối chiếu với vở ghi.",
    product: "Vở ghi đã bổ sung ý còn thiếu",
    teacher: "Dùng khi học sinh vắng tiết hoặc cần ôn nhanh đầu giờ.",
    src: `${base}.mp4`, poster: `${base}.jpg`, captions: `${base}.vi.vtt`, seconds,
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

export const SELF_LEVELS = [
  "Em cần thầy cô chỉ từng bước",
  "Em làm được một phần khi có gợi ý",
  "Em tự làm được",
  "Em tự làm, tự kiểm tra và giải thích được",
] as const;
