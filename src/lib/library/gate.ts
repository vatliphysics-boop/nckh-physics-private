import { canCheck } from "./check";
import type { Item } from "./items";
import type { Entry } from "./kinds";
import { viewOf } from "./own";

/** Việc học sinh phải làm ở một món thì nút Tiếp mới hiện: mở trang, xem hết đoạn hình, bấm Kiểm tra, viết vài dòng. null là món chỉ để đọc. */
export type Need = "mo" | "xem" | "xem-link" | "kiem-tra" | "viet" | null;
/** Các dạng có ô “Ý của em”. Thẻ hạt nhân, thẻ khái niệm chỉ đọc; trò chơi và nhiệm vụ nhóm làm chung ngoài màn hình. */
const WRITTEN = "tlmvcxrobyf";
export const ENOUGH = 10;
export function needOf(entry: { href?: Entry["href"] } | undefined, item: Item | undefined): Need {
  if (entry?.href) return "mo";
  if (!item) return null;
  if (item.loai === "a") return "xem";
  /* Lời dặn thì chỉ đọc. Video thầy cô dán vào: web không đo được đã xem tới đâu, nên em tự báo xem xong. */
  if (item.loai === "q") return !item.link ? null : viewOf(item.link).as === "video" ? "xem-link" : viewOf(item.link).as === "trang" ? "mo" : null;
  if (canCheck(item)) return "kiem-tra";
  if (item.loai === "i") return item.hoi ? "viet" : null;
  return WRITTEN.includes(item.loai) ? "viet" : null;
}
export type Done = { answers: Record<string, string>; first: Record<string, string>; seen: Record<string, boolean>; /** Món bị kẹt, em xin để lại làm sau. */ left?: Record<string, boolean> };
export function isDone(id: string, need: Need, work: Done) {
  if (!need || work.left?.[id]) return true;
  if (need === "kiem-tra") return work.first[id] !== undefined;
  if (need === "viet") return (work.answers[id] ?? "").trim().length >= ENOUGH;
  return !!work.seen[id];
}
export const NEED_TEXT: Record<Exclude<Need, null>, string> = { mo: "Bấm “Mở ra làm” rồi quay lại đây", xem: "Xem hết đoạn hình để đi tiếp", "xem-link": "Xem xong thì bấm “Em xem xong rồi”", "kiem-tra": "Trả lời rồi bấm Kiểm tra để đi tiếp", viet: "Viết vài dòng ý của em để đi tiếp" };
/** Đoạn hình được tính là đã xem khi phần đã phát thật phủ từ chín phần mười trở lên; kéo thẳng tới cuối thì chưa. */
export function playedThrough(spans: { length: number; start(i: number): number; end(i: number): number }, duration: number) {
  let sum = 0; for (let i = 0; i < spans.length; i++) sum += spans.end(i) - spans.start(i);
  return duration > 0 && sum >= duration * .9;
}
