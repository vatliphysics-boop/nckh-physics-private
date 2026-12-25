import { NUDGES } from "@/data/lessons/nudges";
import type { Lesson } from "./types";

export type Hint = { slip: string; ask: string; explain: string; see: { label: string; href: string } | null };
type Entry = { slip: string; words: Set<string>; keys: Set<string>; explain: string; see: Hint["see"] };

const STOP = new Set("la va cua thi ma co khong mot hai ba cac nhung duoc em cho voi de khi nao gi sao vi nhu the nay ay do trong ngoai tren duoi ra vao tu den toi cung da dang se roi con lai hay hoac bao nhieu bang hon nen phai rat qua lam bi tai ve moi neu a o u b c d thay hoi thu hieu biet dung sai cau bai".split(" "));
/** Từ khoá học sinh hay dùng mà lời đề không có. */
const EXTRA: Record<string, string> = {
  "Quên đổi amu sang MeV": "MeV, amu, 931,5, đổi đơn vị, đổi sang MeV, đề hỏi MeV",
  "Chia cho Z thay vì A": "chia cho Z, chia cho số proton, chia năng lượng, chia sai",
  "So độ bền bằng tổng năng lượng liên kết": "bền hơn, bền vững, so sánh hai hạt nhân",
  "Dùng sai công thức độ hụt khối": "công thức độ hụt khối, delta m, Δm âm",
  "Quên đổi chu kì ra giây khi tính λ": "đổi ra giây, đổi ngày ra giây, becquerel, lam đa, lambda",
  "Trừ đều một nửa số hạt ban đầu sau mỗi chu kì": "trừ tiếp, bằng 0, hết sạch, hai chu kì là hết",
  "Nhầm bị chiếu xạ với nhiễm chất phóng xạ": "có bị lây không, nhiễm xạ, ăn được không",
  "Nhầm khả năng đâm xuyên của α, β, γ": "alpha, beta, gamma, tia nào mạnh nhất, xuyên qua",
  "Viết sai A hoặc Z của hạt nhân con": "hạt nhân con, alpha, beta, trừ 4, trừ 2, tăng 1, phương trình phân rã",
  "Cân bằng sai số khối hoặc điện tích": "cân bằng phương trình, bảo toàn, tìm X",
  "Chưa dùng đồ thị để giải thích vì sao toả năng lượng": "vì sao toả năng lượng, đỉnh đồ thị, sắt 56, liên kết riêng tăng",
  "Chưa rõ điều kiện để phản ứng dây chuyền ổn định": "hệ số nhân, đúng một neutron, tắt dần, tăng dần, bùng lên, duy trì",
};
const fold = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
/** Từ đơn và cặp từ liền nhau, bỏ dấu để học sinh gõ không dấu vẫn tìm được. */
export function terms(text: string) {
  const all = fold(text).replace(/[^a-z0-9αβγλδ]+/g, " ").split(" ").filter(Boolean);
  return new Set([...all.filter(w => !STOP.has(w)), ...all.slice(1).map((w, i) => `${all[i]} ${w}`).filter(pair => pair.split(" ").some(w => !STOP.has(w)))]);
}
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

function entries(lesson: Lesson): Entry[] {
  const found = new Map<string, { texts: string[]; explain: string; see: Hint["see"] }>();
  for (const block of lesson.blocks) {
    const film = block.type === "video" ? block.checkpoints : null;
    const walk = (value: unknown) => {
      if (Array.isArray(value)) { value.forEach(walk); return; }
      if (!value || typeof value !== "object") return;
      const item = value as Record<string, unknown>;
      if (typeof item.slip === "string" && NUDGES[item.slip]) {
        const old = found.get(item.slip), index = film ? film.findIndex(c => c.id === item.id) : -1;
        const see = index >= 0 ? { label: `Xem lại phim từ ${clock(index ? film![index - 1].resume : 0)}`, href: `/bai-hoc/${lesson.code}?giai-doan=truoc#phim` } : { label: `Xem lại “${block.title}”`, href: `/bai-hoc/${lesson.code}?giai-doan=${block.stage}#${block.id}` };
        const texts = ["prompt", "context", "ask", "title", "explain", "solution"].map(key => item[key]).filter((x): x is string => typeof x === "string").concat(Array.isArray(item.options) ? item.options.filter((x): x is string => typeof x === "string") : []);
        found.set(item.slip, { texts: [...(old?.texts ?? []), ...texts], explain: old?.explain ?? String(item.explain ?? item.solution ?? ""), see: old?.see ?? see });
      }
      Object.values(item).forEach(walk);
    };
    walk(block);
  }
  return [...found].map(([slip, v]) => ({ slip, words: terms([slip, NUDGES[slip], ...v.texts].join(" . ")), keys: terms(EXTRA[slip] ?? ""), explain: v.explain, see: v.see }));
}

/** Tìm lỗi sai gần nhất với điều học sinh kể. Chạy ngay trên máy học sinh, không gửi câu hỏi đi đâu. */
export function findHint(lesson: Lesson, question: string): Hint | null {
  const list = entries(lesson), asked = terms(question);
  const weight = (word: string) => { const seen = list.filter(e => e.words.has(word) || e.keys.has(word)).length; return seen ? Math.log(1 + list.length / seen) * (word.includes(" ") ? 1.4 : 1) : 0; };
  const ranked = list.map(entry => { const hit = [...asked].filter(w => entry.words.has(w) || entry.keys.has(w)); return { entry, hit, single: hit.filter(w => !w.includes(" ")).length, score: hit.reduce((sum, w) => sum + weight(w) * (entry.keys.has(w) ? 2 : 1), 0) / Math.sqrt(12 + entry.words.size / 14) }; }).sort((a, b) => b.score - a.score);
  // Trùng đúng một từ thì chưa đủ để đoán học sinh đang vướng ở đâu.
  if (!ranked.length || ranked[0].single < 2 || ranked[0].score < 1.5) return null;
  const { slip, explain, see } = ranked[0].entry;
  return { slip, ask: NUDGES[slip], explain, see };
}
