import { CHOT } from "@/data/lessons/chot";
import { NUDGES } from "@/data/lessons/nudges";
import { TOPICS } from "@/data/lessons/topics";
import type { Lesson } from "./types";

type See = { label: string; href: string } | null;
/** Lỗi hiểu sai hay gặp: hỏi lại trước, giải thích sau. */
export type Hint = { slip: string; ask: string; explain: string; see: See };
/** Một ý trong phần chốt kiến thức. */
export type Topic = { name: string; text: string; ask: string; more?: string; see: See };
export type Found = ({ kind: "slip" } & Hint) | ({ kind: "topic" } & Topic);
/** best chỉ có khi câu hỏi khớp rõ với một ý. near: các ý gần nhất, để học sinh tự chọn; tìm theo từ khoá không thể luôn hiểu đúng. */
export type Help = { best: Found | null; near: Found[] };
export const nameOf = (found: Found) => found.kind === "topic" ? found.name : `Lỗi hay gặp: ${found.slip[0].toLowerCase()}${found.slip.slice(1)}`;
type Entry = { found: Found; words: Set<string>; keys: Set<string>; phrases: string[] };

const STOP = new Set("la va cua thi ma co khong mot cac nhung duoc em cho voi de khi nao gi sao vi nhu the nay ay do trong ngoai ra vao tu den toi cung da dang se roi hay hoac bao nhieu nen phai rat qua lam bi tai ve moi neu ai minh ban thay co a o u oi vay vao len xuong hoi hieu biet biet dau cai chi con nua thoi luon nhe voi ha nha gium giup xin bai cau dap an nghia kieu dung lay bang con ay kia dang khac tap kho giup mai mot".split(" "));
/** Từ khoá học sinh hay dùng mà lời đề không có. */
const EXTRA: Record<string, string> = {
  "Quên đổi amu sang MeV": "đổi sang MeV, đề hỏi MeV, đổi đơn vị sang MeV",
  "Chia cho Z thay vì A": "chia cho Z, chia cho số proton, chia năng lượng, chia sai",
  "So độ bền bằng tổng năng lượng liên kết": "so tổng năng lượng, lớn hơn nên bền hơn",
  "Dùng sai công thức độ hụt khối": "Δm âm, ra số âm",
  "Quên đổi chu kì ra giây khi tính λ": "đổi ra giây, đổi ngày ra giây, đổi ra giây không, nhân 24, nhân 3600, nhân 86400",
  "Trừ đều một nửa số hạt ban đầu sau mỗi chu kì": "trừ tiếp, bằng 0, hết sạch, hết rồi, hai chu kì là hết",
  "Nhầm bị chiếu xạ với nhiễm chất phóng xạ": "bị nhiễm phóng xạ không, có bị lây không, trái cây chiếu xạ",
  "Nhầm khả năng đâm xuyên của α, β, γ": "tia nào mạnh nhất, tia nào xuyên qua, chặn tia nào",
  "Nhầm lực làm lệch hạt α": "lực nào đẩy hạt alpha, lực nào làm lệch, lực làm lệch hạt alpha",
  "Viết sai A hoặc Z của hạt nhân con": "hạt nhân con có số proton, số proton tăng hay giảm, phương trình phân rã",
  "Viết ngược A và Z trong kí hiệu hạt nhân": "số nào viết trên, số nào viết dưới, viết ngược",
  "Bấm sai căn bậc ba của số khối": "bấm căn bậc ba, bấm máy căn, mũ 1/3 bấm sao",
  "Nhân với hiệu suất thay vì chia": "nhân hay chia hiệu suất, chia hay nhân với 0,36, nhân với 0,36",
  "Chưa dùng đồ thị để giải thích vì sao toả năng lượng": "sắt có toả năng lượng không",
  "Chưa rõ điều kiện để phản ứng dây chuyền ổn định": "hệ số nhân, k bằng 1, k 1, đúng một neutron, tắt dần, tăng dần, bùng lên, duy trì",
};
/** Cách gõ khác nhau của cùng một từ, so sau khi đã bỏ dấu. */
const SAME: [RegExp, string][] = [
  [/\b(an ?pha|anfa)\b/g, "alpha"], [/\bbe ta\b/g, "beta"], [/\b(gam ?ma|gama)\b/g, "gamma"], [/\blam ?da\b/g, "lambda"], [/\bden ?ta\b/g, "delta"],
  [/\b(notron|no tron|nowtron)\b/g, "neutron"], [/\be ?lec ?tron\b/g, "electron"], [/\b(cac ?bon)\b/g, "carbon"], [/\bi ?ot\b/g, "iodine"], [/\bhe ?li\b/g, "helium"], [/\buran(i)?\b/g, "uranium"], [/\bhi ?d?ro\b/g, "hydrogen"], [/\bdo ?te ?ri\b/g, "deuterium"], [/\bco ?ban\b/g, "cobalt"],
  [/\bc ?-? ?(12|14)\b/g, "carbon $1"], [/\bn ?-? ?14\b/g, "nitrogen 14"], [/\bu ?-? ?(235|238)\b/g, "uranium $1"], [/\bco ?-? ?60\b/g, "cobalt 60"], [/\bi ?-? ?131\b/g, "iodine 131"], [/\bf ?-? ?18\b/g, "fluorine 18"],
  [/\bky\b/g, "ki"], [/\bly\b/g, "li"], [/\bban huy\b/g, "ban ra"], [/\bnhiet hach\b/g, "tong hop hat nhan"], [/\b(tuabin|tuoc bin|turbine?)\b/g, "tua bin"], [/\b(ki ?lo ?gam)\b/g, "kg"], [/\b(curie|cu ri)\b/g, "curi"], [/\bbq\b/g, "becquerel"],
  [/\bnllkr\b/g, "nang luong lien ket rieng"], [/\bnllk\b/g, "nang luong lien ket"], [/\bdhk\b/g, "do hut khoi"], [/\bcktr\b/g, "chu ki ban ra"], [/\bpu\b/g, "phan ung"], [/\bhn\b/g, "hat nhan"],
  [/\b(ko|kh|hok|hong|hem)\b/g, "khong"], [/\bj\b/g, "gi"], [/\b(dc|dk)\b/g, "duoc"], [/\bntn\b/g, "the nao"],
];
const GREEK: Record<string, string> = { α: " alpha ", β: " beta ", γ: " gamma ", λ: " lambda ", δ: " delta ", ν: " neutrino " };
const fold = (text: string) => SAME.reduce((s, [from, to]) => s.replace(from, to), text.normalize("NFKC").toLowerCase().replace(/[αβγλδν]/g, c => GREEK[c]).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim());
/** Từ đơn và cặp từ liền nhau, bỏ dấu để học sinh gõ không dấu vẫn tìm được. */
export function terms(text: string) {
  const all = fold(text).split(" ").filter(Boolean);
  return new Set([...all.filter(w => !STOP.has(w)), ...all.slice(1).map((w, i) => `${all[i]} ${w}`).filter(pair => pair.split(" ").some(w => !STOP.has(w)))]);
}
const phrasesOf = (keys: string) => keys.split(/,(?!\d)/).map(fold).filter(k => k.includes(" ") || k.length > 3 || /^(amu|mev|r|t)$/.test(k));
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
const seeOf = (lesson: Lesson, act: string): See => { const block = lesson.blocks.find(b => b.act === act && b.stage === "trong"); return block ? { label: `Mở lại “${block.title}”`, href: `/bai-hoc/${lesson.code}?giai-doan=trong#${block.id}` } : null; };

/** Các ý của cả bài, xếp theo thứ tự dạy. */
export const topicsOf = (lesson: Lesson): Topic[] => TOPICS[lesson.code].map(({ act, line, name, ask, more }) => ({ name, text: CHOT[lesson.code][act][line], ask, more, see: seeOf(lesson, act) }));

function entries(lesson: Lesson): Entry[] {
  const found = new Map<string, { texts: string[]; explain: string; see: See }>();
  for (const block of lesson.blocks) {
    const film = block.type === "video" ? block.checkpoints : null;
    const walk = (value: unknown) => {
      if (Array.isArray(value)) { value.forEach(walk); return; }
      if (!value || typeof value !== "object") return;
      const item = value as Record<string, unknown>;
      if (typeof item.slip === "string" && NUDGES[item.slip]) {
        const old = found.get(item.slip), index = film ? film.findIndex(c => c.id === item.id) : -1;
        const see = index >= 0 ? { label: `Xem lại phim từ ${clock(index ? film![index - 1].resume : 0)}`, href: `/bai-hoc/${lesson.code}?giai-doan=truoc#phim` } : { label: `Xem lại “${block.title}”`, href: `/bai-hoc/${lesson.code}?giai-doan=${block.stage}#${block.id}` };
        const texts = ["prompt", "context", "ask", "title"].map(key => item[key]).filter((x): x is string => typeof x === "string");
        found.set(item.slip, { texts: [...(old?.texts ?? []), ...texts], explain: old?.explain ?? String(item.explain ?? item.solution ?? ""), see: old?.see ?? see });
      }
      Object.values(item).forEach(walk);
    };
    walk(block);
  }
  const slips = [...found].map(([slip, v]): Entry => ({ found: { kind: "slip", slip, ask: NUDGES[slip], explain: v.explain, see: v.see }, words: terms([slip, ...v.texts].join(" . ")), keys: terms(EXTRA[slip] ?? slip), phrases: phrasesOf(EXTRA[slip] ?? "") }));
  const topics = topicsOf(lesson).map((topic, i): Entry => ({ found: { kind: "topic", ...topic }, words: terms(`${topic.name} . ${topic.text}`), keys: terms(`${topic.name} , ${TOPICS[lesson.code][i].keys}`), phrases: phrasesOf(`${topic.name}, ${TOPICS[lesson.code][i].keys}`) }));
  return [...slips, ...topics];
}

/** Tìm ý gần nhất với điều học sinh hỏi. Chạy ngay trên máy học sinh, không gửi câu hỏi đi đâu.
 * tried là điều em đã thử: có ích để đoán lỗi, nhưng nhẹ hơn câu hỏi. */
export function findHelp(lesson: Lesson, question: string, tried = ""): Help {
  const list = entries(lesson), asked = terms(question), before = terms(tried), said = ` ${fold(question)} `, told = ` ${fold(tried)} `;
  const weight = (word: string) => { const seen = list.filter(e => e.words.has(word) || e.keys.has(word)).length; return seen ? Math.log(1 + list.length / seen) * (word.includes(" ") ? 1.5 : 1) : 0; };
  const known = new Map([...asked, ...before].map(w => [w, weight(w)]));
  const average = list.reduce((sum, e) => sum + e.words.size, 0) / list.length;
  const ranked = list.map(entry => {
    const point = (w: string) => entry.keys.has(w) ? 2 * known.get(w)! : entry.words.has(w) ? known.get(w)! / (.6 + .4 * entry.words.size / average) : 0;
    const main = [...asked].reduce((sum, w) => sum + point(w), 0), side = [...before].filter(w => !asked.has(w)).reduce((sum, w) => sum + point(w), 0);
    const phrase = entry.phrases.reduce((sum, k) => sum + (said.includes(` ${k} `) ? 2.5 + 1.5 * k.split(" ").length : told.includes(` ${k} `) ? 1 : 0), 0);
    /* Trùng chữ trong lời đề là bằng chứng yếu. Chỉ dám trả lời thẳng khi trùng từ khoá. */
    const hits = [...asked].filter(w => entry.keys.has(w)).length;
    return { entry, hits, phrase, score: main + .3 * side + phrase };
  }).sort((a, b) => b.score - a.score);
  const [first, second] = ranked, lead = second?.score ? first.score / second.score : 9;
  const sure = first.score >= 6 && (first.phrase > 0 ? lead >= 1.2 : first.hits >= 3 && lead >= 1.5);
  const near = ranked.slice(sure ? 1 : 0).filter(r => r.score >= 3 && r.score >= .28 * first.score && (r.hits > 0 || r.phrase > 0)).slice(0, 4).map(r => r.entry.found);
  return { best: sure ? first.entry.found : null, near };
}
