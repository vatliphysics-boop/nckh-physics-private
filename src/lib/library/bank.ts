import { TOPICS, type Entry, type KindId, type TopicId } from "./kinds";

/** Bộ câu hỏi: mọi câu hỏi của kho nằm chung một chỗ, chia mục theo bài, chủ đề và dạng câu. */
export const FORM_NAMES = { n: "Chọn đáp án", d: "Đúng sai", s: "Trả lời ngắn", j: "Ghép, xếp, điền", p: "Phương trình", l: "Tìm lỗi sai", f: "Tự luận", m: "Khởi động", r: "Ra về" } as const satisfies Partial<Record<KindId, string>>;
export type FormId = keyof typeof FORM_NAMES;
export const FORM_IDS = Object.keys(FORM_NAMES) as FormId[];
export const isForm = (kind: string): kind is FormId => Object.hasOwn(FORM_NAMES, kind);
export const isQuestion = (entry: { kind: KindId }) => isForm(entry.kind);

/** Chủ đề chính của từng bài, theo thứ tự mục trong sách. */
const HOME: Record<number, TopicId[]> = {
  21: ["tan-xa", "mo-hinh", "cau-tao", "kich-thuoc", "dong-vi"], 22: ["phan-ung", "luc-hat-nhan", "hut-khoi", "lien-ket", "phan-hach", "tong-hop"],
  23: ["tu-phat", "ba-tia", "chu-ki", "do-phong-xa", "c14", "an-toan"], 24: ["nha-may", "y-hoc", "sinh-hoc", "cong-nghiep"], 25: ["so-lieu", "van-dung", "on-chuong"],
};
export const LESSON_NAMES: Record<number, string> = { 21: "Cấu trúc hạt nhân", 22: "Phản ứng hạt nhân", 23: "Hiện tượng phóng xạ", 24: "Công nghiệp hạt nhân", 25: "Bài tập cả chương" };
export const BANK_LESSONS = Object.keys(LESSON_NAMES).map(Number);

export type Section = { key: TopicId | "khac"; name: string; topics: TopicId[] };
const FEW = 5;
/** Các mục của một bài. Chủ đề chính đứng trước. Chủ đề chỉ có vài câu thì gom vào “Câu khác”, để danh sách mục khỏi vụn. */
export function sectionsOf(entries: Entry[], lesson: number): Section[] {
  const count = new Map<TopicId, number>(); for (const e of entries) if (e.lesson === lesson && e.topic && isQuestion(e)) count.set(e.topic, (count.get(e.topic) ?? 0) + 1);
  const home = HOME[lesson] ?? [], order = [...home, ...(Object.keys(TOPICS) as TopicId[]).filter(t => !home.includes(t))].filter(t => count.has(t));
  const big = order.filter(t => count.get(t)! >= FEW), small = order.filter(t => count.get(t)! < FEW);
  return [...big.map((t): Section => ({ key: t, name: TOPICS[t].name, topics: [t] })), ...(small.length ? [{ key: "khac", name: "Câu khác", topics: small } as Section] : [])];
}

/** Lấy nhanh vài câu cho thầy cô: ưu tiên dạng máy chấm được, đổi chủ đề, dạng, mức độ khi còn chọn được. Trả về theo thứ tự từ dễ tới khó. */
export function draw(list: Entry[], count: number, random: () => number = Math.random): Entry[] {
  const quick = list.filter(e => "ndsj".includes(e.kind)), pool = [...(quick.length >= count ? quick : list)], used = new Map<string, number>(), out: Entry[] = [];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const marks = (e: Entry) => [`c${e.topic}`, `d${e.kind}`, `m${e.level}`], cost = (e: Entry) => marks(e).reduce((sum, m) => sum + (used.get(m) ?? 0), 0);
  while (out.length < count && pool.length) {
    let best = 0; for (let i = 1; i < pool.length; i++) if (cost(pool[i]) < cost(pool[best])) best = i;
    const [next] = pool.splice(best, 1); out.push(next); for (const m of marks(next)) used.set(m, (used.get(m) ?? 0) + 1);
  }
  const hard = (e: Entry) => ["", "B", "H", "V"].indexOf(e.level);
  return out.sort((a, b) => hard(a) - hard(b));
}
/** “3 chọn đáp án, 1 đúng sai”: kể một bộ gồm những dạng nào. */
export function formsIn(kinds: KindId[]) {
  return FORM_IDS.flatMap(id => { const n = kinds.filter(k => k === id).length; return n ? [`${n} ${FORM_NAMES[id].toLowerCase().replaceAll(",", "")}`] : []; }).join(", ");
}
