/**
 * Chia học liệu của từng bài thành các bài dạy dựng sẵn: mười hai kiểu dạy (src/lib/library/models.ts), mỗi kiểu ba bản, mỗi bản một video khác nhau.
 *   node --experimental-strip-types --import ./scripts/test-resolver.mjs scripts/kho/bai-dung-san.mjs [21 22 23 24 25]
 * Luật chia, có phép thử canh ở tests/bai-dung-san.test.ts:
 *  - món nào của bài cũng nằm trong đúng một bản; chỉ ba video và phiếu ra về được dùng lại;
 *  - bài 25 là bài ôn, mượn thêm món của bốn bài trước cho đủ;
 *  - trên lớp đúng 45 phút; bản nào cũng chạm đủ các phần chính của bài.
 * Cách làm: xếp ngẫu nhiên rồi đổi chỗ từng món, giữ lại lần đổi làm bài dạy cân hơn. Số ngẫu nhiên cố định, nên chạy lại ra đúng kết quả cũ.
 */
import { execFile } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { KINDS, readIndex } from "@/lib/library/kinds";
import { MODEL_IDS, MODELS } from "@/lib/library/models";

const OUT = "src/data/kho/bai-dung-san.json", LESSONS = [21, 22, 23, 24, 25], VERSIONS = 3, PERIOD = 45;
/** Phần chính của từng bài, bản nào cũng phải chạm tới. */
const CORE = { 21: ["tan-xa", "mo-hinh", "cau-tao", "kich-thuoc", "dong-vi"], 22: ["phan-ung", "hut-khoi", "lien-ket", "phan-hach", "tong-hop"], 23: ["tu-phat", "ba-tia", "chu-ki", "do-phong-xa", "an-toan"], 24: ["nha-may", "y-hoc", "sinh-hoc", "cong-nghiep"], 25: ["van-dung", "so-lieu", "on-chuong"] };
/** Hoạt động trong bài học đóng vai gì khi đứng trong bài dựng sẵn. Q: sáu câu kiểm tra; N: quiz phân nhánh. */
const PART = { dudoan: "m", quiz: "Q", nhanh: "N", tanxa: "o", lienket: "o", alphabeta: "o", lo: "o", nhieulan: "o", bavong: "o", dunghat: "o", phanhach: "o", dothi: "b", vungbe: "b", sodo: "b", mohinh: "t", canhatnhan: "t", tinhhuong: "t", kichthuoc: "f", kihieu: "f", emc2: "f", bangben: "f", nangluong: "f", baitap: "f", nhamay: "f", vandung: "f", canbang: "j", the: "j", bando: "j", hoidong: "v", trochoi: "g", lichsu: "i", infographic: "i" };
const partOf = e => e.href?.split("#")[1] ?? "", roleOf = e => e.kind === "e" ? PART[partOf(e)] : e.kind, SUMS = /bao nhiêu|tính|MeV|amu|Bq|kg|gấp \d|\d\s*(năm|ngày|giờ|giây|phút|lần|hạt)/i;
/** Số phút co giãn được của từng vai, để cộng lại vừa một tiết. */
const FLEX = { b: [9, 18], t: [6, 13], x: [9, 18], v: [9, 16], o: [6, 14], g: [8, 15], f: [4, 9], m: [3, 6], i: [2, 5], l: [3, 6], n: [2, 3], d: [3, 4], s: [3, 4], j: [3, 5], p: [2, 3], h: [1, 2], y: [3, 5] };

/** q(vai, ít nhất, nhiều nhất, số phút, mức độ): một chỗ trong bước. words: chỉ nhận câu hỏi khái niệm. */
const q = (role, lo, hi, minutes, level = "", words = false) => ({ role, lo, hi, minutes, level, words }), V = "V";
const quick = (n, j, p, d) => [q("n", ...n), q("j", ...j), q("p", ...p), q("d", ...d)];
/** Câu kiểm tra trước giờ: chỉ mức Biết, Hiểu. Phương trình phản ứng ngắn nên mức nào cũng được. */
const early = ([a, b], j, p, d) => [q("n", a, b, 2, "BH"), q("j", ...j, 4, "BH"), q("p", ...p), q("d", ...d, 3, "BH")];
/** Mỗi kiểu: đúng thứ tự các bước trong models.ts. t: số phút mong muốn của bước. V là video của bản. */
const FRAME = {
  "co-ban": [
    { t: [12, 25], s: [V, q("c", 0, 1), q("k", 0, 4), q("h", 0, 3), q("Q", 0, 1), ...early([1, 4], [0, 2], [0, 2], [0, 1])] },
    { t: [4, 9], s: [q("m", 0, 1), q("i", 0, 2), q("y", 0, 1), q("j", 0, 1)] },
    { t: [27, 36], s: [...quick([2, 5], [0, 1], [0, 4], [0, 2]), q("b", 0, 1, 12), q("o", 0, 1), q("t", 0, 1), q("g", 0, 1), q("l", 0, 2), q("f", 0, 2)] },
    { t: [3, 5], s: ["r"] },
    { t: [8, 19], s: [q("s", 1, 4), ...quick([0, 2], [0, 2], [0, 3], [0, 2]), q("h", 0, 3), q("i", 0, 1), q("f", 0, 1), q("o", 0, 1), q("x", 0, 1, 12)] },
  ],
  "tu-theo-doi": [
    { t: [7, 10], s: ["muctieu", q("m", 1, 1)] },
    { t: [9, 20], s: [V, q("k", 0, 4), q("c", 0, 1), q("h", 0, 2), q("Q", 0, 1), ...early([1, 4], [0, 2], [0, 2], [0, 1])] },
    { t: [26, 34], s: [q("l", 1, 3), ...quick([1, 4], [0, 1], [0, 3], [0, 2]), q("b", 0, 1, 12), q("t", 0, 1), q("f", 0, 2), q("o", 0, 1)] },
    { t: [8, 19], s: [q("v", 0, 1, 12), q("d", 0, 2), q("i", 0, 2), q("g", 0, 1), "r"] },
    { t: [9, 19], s: ["phantu", q("s", 1, 3), q("N", 0, 1), ...quick([0, 2], [0, 1], [0, 2], [0, 1]), q("h", 0, 2)] },
  ],
  "dat-roi-di-tiep": [
    { t: [9, 20], s: [V, q("k", 1, 4), q("c", 0, 1), q("i", 0, 1), q("h", 0, 2), ...early([0, 2], [0, 1], [0, 1], [0, 1])] },
    { t: [8, 13], s: [q("n", 2, 4, 2, "B"), q("j", 0, 1, 3, "B"), q("p", 0, 2, 2, "BH"), q("d", 0, 1, 3, "B"), q("h", 0, 3)] },
    { t: [11, 16], s: [q("n", 1, 3, 2, "H"), q("j", 0, 1, 4, "H"), q("p", 0, 3), q("d", 0, 2, 3, "H"), q("l", 0, 1)] },
    { t: [13, 19], s: [q("s", 1, 3, 3, "HV"), q("t", 0, 1), q("f", 0, 2), q("n", 0, 2, 3, "V"), q("d", 0, 1, 4, "V"), q("p", 0, 2, 3, "V")] },
    { t: [3, 5], s: ["r"] },
    { t: [8, 19], s: [q("N", 0, 1), q("n", 0, 3, 2, "BH"), q("d", 0, 2, 3, "BH"), q("j", 0, 2), q("s", 0, 2), q("p", 0, 2), q("w", 0, 1), q("U", 0, 1)] },
  ],
  "theo-cap": [
    { t: [9, 24], s: [V, q("k", 0, 4), q("c", 0, 1), q("h", 0, 3), q("Q", 0, 1), q("o", 0, 1), ...early([0, 3], [0, 2], [0, 4], [0, 2])] },
    { t: [27, 31], s: [q("n", 4, 5, 6, "H", true)] },
    { t: [13, 18], s: [q("l", 1, 3), q("i", 0, 2), "r"] },
    { t: [8, 19], s: [q("d", 1, 3), q("s", 0, 3), q("p", 0, 4), q("j", 0, 2), q("f", 0, 1), q("t", 0, 1), q("o", 0, 1), q("x", 0, 1, 12)] },
  ],
  "thu-suc": [
    { t: [9, 16], s: [q("b", 0, 1, 15), q("x", 0, 1, 15), q("t", 0, 1, 12, "V")], one: true },
    { t: [5, 17], s: [V, q("k", 0, 4), q("c", 0, 1), q("h", 0, 2), q("n", 0, 2, 2, "BH"), q("j", 0, 1, 4, "BH")] },
    { t: [8, 15], s: [q("m", 0, 1), q("l", 1, 3)] },
    { t: [7, 12], s: [q("i", 1, 2, 4), ...quick([1, 4], [0, 1], [0, 3], [0, 1])] },
    { t: [18, 26], s: [q("t", 0, 1), q("f", 0, 2), q("s", 1, 3), q("b", 0, 1, 12), q("d", 0, 1), "r"] },
    { t: [8, 19], s: [q("s", 0, 3), ...quick([0, 2], [0, 2], [0, 3], [0, 2]), q("h", 0, 3)] },
  ],
  "tai-lop": [
    { t: [9, 13], s: [V, q("k", 0, 2)] },
    { t: [8, 14], s: [q("o", 0, 1, 10), q("x", 0, 1, 12)], one: true },
    { t: [9, 13], s: [...quick([1, 4], [0, 2], [0, 3], [0, 1]), q("l", 0, 1)] },
    { t: [11, 16], s: [q("g", 1, 1), "r"] },
    { t: [8, 19], s: [q("s", 1, 3), ...quick([0, 2], [0, 1], [0, 3], [0, 2]), q("f", 0, 1), q("t", 0, 1), q("u", 0, 1, 10), q("h", 0, 3), q("c", 0, 1), q("i", 0, 1)] },
  ],
  "du-an": [
    { t: [13, 25], s: [q("c", 0, 1), q("y", 0, 1), q("m", 0, 1), V, q("k", 0, 4), q("i", 0, 1), q("h", 0, 3), ...early([0, 3], [0, 1], [0, 3], [0, 1])] },
    { t: [19, 28], s: [q("t", 1, 2, 10), q("b", 0, 1, 12), q("p", 0, 2), q("h", 0, 2)] },
    { t: [16, 26], s: [q("v", 0, 1, 13), q("f", 0, 2), q("i", 0, 1), q("n", 0, 3), q("d", 0, 1), q("l", 0, 1), "r"] },
    { t: [0, 12], s: [q("w", 1, 1, 45), q("s", 0, 2), q("z", 0, 1)] },
  ],
  "tro-choi": [
    { t: [12, 25], s: [V, q("k", 0, 4), q("i", 0, 1), q("Q", 0, 1), ...early([1, 4], [0, 2], [0, 3], [0, 2])] },
    { t: [17, 27], s: [q("g", 1, 2, 11), q("h", 0, 6, 1)] },
    { t: [8, 16], s: [q("n", 2, 5), q("p", 0, 4), q("j", 0, 2, 3)] },
    { t: [5, 10], s: [q("l", 0, 1), q("i", 0, 1), "r"] },
    { t: [8, 19], s: [q("s", 1, 4), ...quick([0, 1], [0, 2], [0, 2], [0, 2]), q("h", 0, 3), q("o", 0, 1), q("x", 0, 1, 12)] },
  ],
  "kham-pha": [
    { t: [4, 9], s: [q("y", 0, 1), q("c", 0, 1), q("m", 0, 1)] },
    { t: [8, 13], s: [q("o", 0, 1), q("x", 0, 1, 12)], one: true },
    { t: [5, 16], s: [V, q("k", 0, 3), q("n", 0, 2, 2, "BH"), q("j", 0, 1, 4, "BH"), q("p", 0, 1)] },
    { t: [8, 15], s: [q("i", 1, 2, 4), q("n", 1, 4, 2, "", true), q("j", 0, 1), q("p", 0, 2)] },
    { t: [18, 27], s: [q("b", 0, 1, 12), q("t", 0, 1), q("x", 0, 1, 12), q("f", 0, 1), q("o", 0, 1), q("p", 0, 2), q("d", 0, 1)], one: ["b", "x", "o"] },
    { t: [7, 12], s: [q("l", 0, 2), "r"] },
    { t: [8, 19], s: [q("s", 0, 3), ...quick([0, 2], [0, 2], [0, 3], [0, 2]), q("z", 0, 1), q("i", 0, 1), q("h", 0, 3)] },
  ],
  "hoc-doi": [
    { t: [8, 20], s: [V, q("k", 0, 4), q("c", 0, 1), q("h", 0, 3), q("i", 0, 1), ...early([0, 2], [0, 2], [0, 2], [0, 1])] },
    { t: [12, 16], s: [q("n", 4, 5, 3, "BH")] },
    { t: [4, 9], s: [q("l", 0, 2), q("i", 0, 1), q("p", 0, 1)] },
    { t: [15, 23], s: [q("t", 0, 1), q("b", 0, 1, 12), q("f", 0, 1), q("v", 0, 1, 13), q("g", 0, 1), q("p", 0, 2)] },
    { t: [3, 5], s: ["r"] },
    { t: [8, 19], s: [q("d", 1, 3), q("s", 0, 3), q("j", 0, 2), q("p", 0, 3), q("n", 0, 2, 2, "V"), q("h", 0, 3), q("o", 0, 1), q("x", 0, 1, 12)] },
  ],
  "day-lai": [
    { t: [8, 20], s: [V, q("m", 0, 1), q("y", 0, 1), q("c", 0, 1), q("k", 0, 4), q("i", 0, 1), ...early([0, 2], [0, 2], [0, 2], [0, 1])] },
    { t: [9, 15], s: [q("o", 0, 1, 10), q("b", 0, 1, 12), q("x", 0, 1, 12), q("h", 0, 3)], one: ["o", "b", "x"] },
    { t: [13, 20], s: [q("f", 1, 3), q("i", 0, 2, 4), q("t", 0, 1)] },
    { t: [7, 13], s: [...quick([1, 4], [0, 2], [0, 3], [0, 1])] },
    { t: [3, 9], s: [q("l", 0, 1), "r"] },
    { t: [0, 12], s: [q("w", 1, 1, 45), q("s", 0, 3), q("d", 0, 1), q("h", 0, 2), q("U", 0, 1)] },
  ],
  "tranh-luan": [
    { t: [10, 23], s: [V, q("c", 0, 1), q("y", 0, 1), q("k", 0, 3), q("h", 0, 3), ...early([0, 2], [0, 2], [0, 2], [0, 1])] },
    { t: [6, 13], s: [q("m", 0, 1), q("n", 1, 4), q("i", 0, 1), q("b", 0, 1, 10), q("p", 0, 2), q("d", 0, 1)] },
    { t: [22, 31], s: [q("v", 1, 3, 11)] },
    { t: [4, 9], s: [q("l", 0, 1), "r"] },
    { t: [8, 19], s: [q("v", 0, 1, 8), q("f", 0, 2), q("t", 0, 1), q("s", 0, 2), q("d", 0, 1), q("p", 0, 2), q("w", 0, 1, 45), q("U", 0, 1)] },
  ],
};
/** Phần trước giờ dài nhất. Kiểu thử sức có 15 phút làm ở cuối tiết trước; kiểu khám phá phải tự thử rồi mới xem. */
const HOME = { "thu-suc": 34, "kham-pha": 30 }, HOME_MAX = 27, AFTER_MAX = 20;

/** Nhiệm vụ nhóm có sản phẩm để dạy hay kể cho người khác, dành cho kiểu Học sinh dạy lại. */
const TEACH = new Set("w101 w105 w106 w202 w206 w207 w304 w309 w311 w402 w406 w408 w502 w503 w505 w506".split(" "));

const lessons = process.argv.slice(2).filter(x => /^\d+$/.test(x)).map(Number);
if (process.argv.includes("--mot")) console.log(JSON.stringify(build(lessons[0])));
else {
  const old = (() => { try { return JSON.parse(readFileSync(OUT, "utf8")); } catch { return {}; } })(), todo = lessons.length ? lessons : LESSONS;
  const made = await Promise.all(todo.map(b => new Promise((ok, bad) => execFile(process.execPath, [...process.execArgv, process.argv[1], String(b), "--mot"], { maxBuffer: 1 << 26 }, (error, text, warn) => { if (warn) process.stderr.write(warn); if (error) bad(error); else ok([b, JSON.parse(text)]); }))));
  const all = { ...old, ...Object.fromEntries(made.map(([b, x]) => [b, x.plans])) };
  writeFileSync(OUT, `${JSON.stringify(Object.fromEntries(LESSONS.map(b => [b, all[b]])), null, 1)}\n`);
  for (const [b, x] of made) console.log(`Bài ${b}: ${x.items} món chia vào ${MODEL_IDS.length * VERSIONS} bản, mượn ${x.borrowed} món, điểm lệch ${x.cost.toFixed(1)}${x.notes.length ? `\n  ${x.notes.slice(0, 12).join("\n  ")}` : ""}`);
}

function build(lesson) {
  const random = (seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(lesson * 7919), pickOne = list => list[Math.floor(random() * list.length)];
  const index = readIndex(JSON.parse(readFileSync("src/data/kho/muc-luc.json", "utf8")), true), mine = index.filter(e => e.lesson === lesson && !e.step), step = name => index.find(e => e.lesson === lesson && e.step && partOf(e) === name);
  const videos = [mine.find(e => partOf(e) === "phim"), ...mine.filter(e => e.kind === "a").sort((x, y) => (y.title.includes("3D") ? 1 : 0) - (x.title.includes("3D") ? 1 : 0))], slips = mine.filter(e => e.kind === "r");
  /* Đề luyện tập của cả chương đi với bài ôn. Chương trình môn học là tài liệu của thầy cô, không đưa vào bài dạy. */
  const extra = lesson === 25 ? index.filter(e => e.kind === "u" && e.lesson === 0 && /Đề luyện tập/.test(e.title)) : [];
  const own = [...mine.filter(e => !videos.includes(e) && e.kind !== "r"), ...extra];
  /* Bài ôn: mượn món mức Hiểu, Vận dụng của bốn bài trước, trộn đều các bài. */
  const lend = lesson !== 25 ? [] : "obtvwxgcifjlnpdshky".split("").flatMap(kind => [21, 22, 23, 24].flatMap(b => { const list = index.filter(e => e.lesson === b && e.kind === kind && !e.step && (e.level !== "B" || "khgcy".includes(kind))); for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list.slice(0, "ndsfjl".includes(kind) ? 14 : 5); }));
  const items = [...own, ...lend].map((e, i) => ({ i, e, free: i >= own.length, role: e.kind === "u" ? (e.lesson === 0 ? "U" : "u") : roleOf(e), level: e.level, topic: e.topic, sums: SUMS.test(e.title), minutes: e.kind === "e" ? ({ Q: 6, N: 8, m: 5, i: 5, f: 8, j: 6, v: 14, g: 12 }[roleOf(e)] ?? 10) : e.kind === "u" && e.lesson === 0 ? 45 : KINDS[e.kind].minutes }));
  for (const x of items) if (!x.role) throw new Error(`${x.e.id} ${x.e.title}: chưa có vai`);
  /* Hai món gần trùng lời thì không đứng chung một bản. */
  const words = items.map(x => new Set(x.e.title.toLowerCase().normalize("NFC").split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 2))), twin = items.map(() => []);
  for (let a = 0; a < items.length; a++) for (let b = a + 1; b < items.length; b++) { const A = words[a], B = words[b]; if (A.size < 3 || B.size < 3) continue; let same = 0; for (const w of A) if (B.has(w)) same++; if (same / (A.size + B.size - same) >= .45) { twin[a].push(b); twin[b].push(a); } }

  const plans = MODEL_IDS.flatMap(kieu => Array.from({ length: VERSIONS }, (_, version) => ({ kieu, version, video: videos[version], steps: FRAME[kieu].map((f, k) => ({ ...f, stage: MODELS[kieu].steps[k].stage, slots: [] })) })));
  const slots = [];
  for (const [p, plan] of plans.entries()) { if (MODELS[plan.kieu].steps.length !== FRAME[plan.kieu].length) throw new Error(`${plan.kieu}: số bước lệch với models.ts`); for (const [k, s] of plan.steps.entries()) for (const slot of s.s) if (typeof slot === "object") { slots.push({ ...slot, id: slots.length, p, k, has: [] }); s.slots.push(slots.at(-1)); } }
  const fits = items.map(x => slots.filter(s => s.role === x.role && (!s.words || !x.sums) && (!s.level || !x.level || s.level.includes(x.level)) && (x.role !== "w" || plans[s.p].kieu !== "day-lai" || TEACH.has(x.e.id))));
  for (const x of items) if (!x.free && !fits[x.i].length) throw new Error(`${x.e.id} không có chỗ nào nhận`);
  const time = (x, s) => s.minutes && x.e.kind !== "e" ? s.minutes : x.minutes, core = CORE[lesson], out = (value, [lo, hi]) => value < lo ? lo - value : value > hi ? value - hi : 0;
  const fixed = (plan, name) => name === V ? plan.version === 0 ? 12 : plan.kieu === "tai-lop" ? 10 : 5 : name === "r" ? 4 : name === "muctieu" ? 3 : 5;

  function cost(plan) {
    let bad = 0, home = 0, room = 0, after = 0, hard = 0, easy = 0, loans = 0, asked = 0; const topics = new Map(), all = [], from = new Set();
    for (const s of plan.steps) {
      let minutes = 0, big = 0; for (const name of s.s) if (typeof name === "string") minutes += fixed(plan, name);
      for (const slot of s.slots) {
        const n = slot.has.length; if (n < slot.lo) bad += 14 * (slot.lo - n); if (n > slot.hi) bad += 14 * (n - slot.hi);
        if (n === 1 && "hk".includes(slot.role)) bad += 1.2; if (s.stage === "truoc") asked += slot.role === "Q" ? 6 * n : "njpd".includes(slot.role) ? n : 0;
        const seen = new Map();
        for (const i of slot.has) { const x = items[i]; minutes += slot.minutes === 45 || x.role === "U" || x.role === "w" ? 0 : time(x, slot); all.push(i); if (x.topic) { topics.set(x.topic, (topics.get(x.topic) ?? 0) + 1); seen.set(x.topic, (seen.get(x.topic) ?? 0) + 1); } if (x.level === "V") hard++; if (x.level === "B") easy++; if (x.free) { loans++; from.add(x.e.lesson); } }
        for (const n of seen.values()) if (n > 1) bad += .6 * (n - 1);
        if (n && (s.one === true || (s.one && s.one.includes(slot.role)))) big += n;
      }
      if (s.one && big !== 1) bad += 10 * Math.abs(big - 1);
      bad += 1.6 * out(minutes, s.t); if (s.stage === "truoc") home += minutes; else if (s.stage === "trong") room += minutes; else after += minutes;
    }
    bad += 3 * out(room, [40, 49]) + 3 * out(home, [0, HOME[plan.kieu] ?? HOME_MAX]) + 2 * out(after, [0, AFTER_MAX]);
    /* Phim hoạt hình 2D có câu hỏi sẵn ở chỗ dừng. Hai video kia thì không, nên phải có câu kiểm tra kèm theo. */
    if (plan.kieu !== "tai-lop") bad += 9 * Math.max(0, (plan.version ? 3 : 1) - asked);
    for (const t of core) if (!topics.has(t)) bad += 6; if (hard < 2) bad += 2 * (2 - hard); if (easy < 1) bad += 1;
    if (lesson === 25) bad += .15 * loans + 2.5 * Math.max(0, 3 - from.size);
    for (let a = 0; a < all.length; a++) for (const b of twin[all[a]]) if (b > all[a] && all.includes(b)) bad += 3;
    return bad;
  }
  const at = new Int32Array(items.length).fill(-1), put = (i, s) => { slots[s].has.push(i); at[i] = s; }, take = i => { const has = slots[at[i]].has; has.splice(has.indexOf(i), 1); at[i] = -1; };
  /* Lần đầu: món ít chỗ nhận được xếp trước, vào chỗ còn vắng nhất. */
  for (const x of [...items].filter(x => !x.free).sort((a, b) => fits[a.i].length - fits[b.i].length)) { const best = [...fits[x.i]].sort((a, b) => (a.has.length - a.lo) / a.hi - (b.has.length - b.lo) / b.hi || random() - .5)[0]; put(x.i, best.id); }
  const value = plans.map(cost); let total = value.reduce((a, b) => a + b, 0), best = total, keep = Int32Array.from(at);
  const TURNS = 4_000_000, HOT = 5, COLD = .08;
  for (let turn = 0; turn < TURNS; turn++) {
    const heat = HOT * (COLD / HOT) ** (turn / TURNS), i = Math.floor(random() * items.length), from = at[i], options = fits[i]; if (!options.length) continue;
    const to = items[i].free && from >= 0 && random() < .3 ? -1 : pickOne(options).id; if (to === from) continue;
    let j = -1; if (to >= 0 && slots[to].has.length && random() < .55) { j = pickOne(slots[to].has); if (from < 0 ? !items[j].free : !fits[j].some(s => s.id === from)) j = -1; }
    if (from >= 0) take(i); if (j >= 0) { take(j); if (from >= 0) put(j, from); } if (to >= 0) put(i, to);
    const touched = [...new Set([from, to].filter(s => s >= 0).map(s => slots[s].p))], next = touched.map(p => cost(plans[p])), delta = touched.reduce((sum, p, k) => sum + next[k] - value[p], 0);
    if (delta <= 0 || random() < Math.exp(-delta / heat)) { touched.forEach((p, k) => { value[p] = next[k]; }); total += delta; if (total < best - 1e-9) { best = total; keep = Int32Array.from(at); } }
    else { if (to >= 0) take(i); if (j >= 0) { if (from >= 0) take(j); put(j, to); } if (from >= 0) put(i, from); }
  }
  for (let i = 0; i < items.length; i++) if (at[i] >= 0) take(i);
  keep.forEach((s, i) => { if (s >= 0) put(i, s); });

  /* Phiếu ra về dùng lại, nhưng ba bản của một kiểu thì ba phiếu khác nhau, và hợp với phần chính của bản. */
  const usedSlips = new Map(slips.map(e => [e.id, 0])), notes = [], result = {};
  for (const [p, plan] of plans.entries()) {
    const topics = new Set(plan.steps.flatMap(s => s.slots.flatMap(x => x.has.map(i => items[i].topic)))), same = plans.slice(p - plan.version, p).map(x => x.slip);
    plan.slip = [...slips].filter(e => !same.includes(e)).sort((a, b) => usedSlips.get(a.id) - usedSlips.get(b.id) || (topics.has(b.topic) ? 1 : 0) - (topics.has(a.topic) ? 1 : 0) || a.id.localeCompare(b.id))[0]; usedSlips.set(plan.slip.id, usedSlips.get(plan.slip.id) + 1);
    const lines = plan.steps.map((s, k) => {
      const list = s.s.flatMap(name => name === V ? [{ id: plan.video.id, kind: "V", minutes: fixed(plan, V), hold: true, usual: KINDS[plan.video.kind].minutes }] : name === "r" ? [{ id: plan.slip.id, kind: "r", minutes: 4, hold: true, usual: 4 }] : typeof name === "string" ? [{ id: step(name).id, kind: name === "muctieu" ? "0" : "z", minutes: fixed(plan, name), hold: true, usual: KINDS.e.minutes }] : []);
      for (const slot of s.slots) for (const i of slot.has) { const x = items[i]; list.push({ id: x.e.id, kind: x.role, minutes: time(x, slot), level: x.level, topic: x.topic, slot, usual: KINDS[x.e.kind].minutes }); }
      return { stage: s.stage, k, list };
    });
    /* Co giãn các món dài cho vừa đúng một tiết. */
    const room = lines.filter(l => l.stage === "trong").flatMap(l => l.list), sum = () => room.reduce((n, x) => n + x.minutes, 0);
    const range = x => x.hold ? [x.minutes, x.minutes] : x.slot.role === "n" && x.slot.minutes > 2 ? [x.slot.minutes - 1, x.slot.minutes + 1] : FLEX[x.kind] ?? [x.minutes, x.minutes];
    for (let guard = 0; guard < 400 && sum() !== PERIOD; guard++) { const up = sum() < PERIOD, able = room.filter(x => up ? x.minutes < range(x)[1] : x.minutes > range(x)[0]); if (!able.length) break; const slack = x => up ? (range(x)[1] - x.minutes) / range(x)[1] : (x.minutes - range(x)[0]) / x.minutes; able.sort((a, b) => slack(b) - slack(a) || b.minutes - a.minutes || a.id.localeCompare(b.id)); able[0].minutes += up ? 1 : -1; }
    if (sum() !== PERIOD) notes.push(`${plan.kieu} bản ${plan.version + 1}: ${sum()} phút trên lớp`);
    for (const l of lines) if (!l.list.length) notes.push(`${plan.kieu} bản ${plan.version + 1}: bước ${l.k + 1} trống`);
    for (const t of core) if (!topics.has(t)) notes.push(`${plan.kieu} bản ${plan.version + 1}: chưa chạm ${t}`);
    for (const s of plan.steps) for (const slot of s.slots) if (slot.has.length < slot.lo || slot.has.length > slot.hi) notes.push(`${plan.kieu} bản ${plan.version + 1}, bước ${slot.k + 1}: ${slot.role} có ${slot.has.length}, cần ${slot.lo}–${slot.hi}`);
    /* Thứ tự trong một bước. Trước giờ: khơi gợi, video, thẻ đọc, rồi câu kiểm tra. Trên lớp: khơi gợi, câu nhanh, việc chính, câu cần viết, phiếu ra về. Sau giờ: câu luyện trước, đọc thêm và việc dài để cuối. */
    const ORDER = { truoc: "0cymVkhiobxtQnjpdlsf", trong: "ymiVkhnjpdgboxtvlsfr", sau: "njpdsfltvNikhcoxbgzuUw" }, HARD = { B: 0, H: 1, V: 2 };
    /* Trong trò chơi, thẻ hạt nhân là bài để chơi nên đứng sau trò. */
    const place = x => { const k = core.indexOf(x.topic); return k < 0 ? core.length : k; }, rank = (x, stage) => x.kind === "h" && x.slot.minutes === 1 ? ORDER.trong.indexOf("g") + .5 : ORDER[stage].indexOf(x.kind === "0" || x.kind === "V" ? x.kind : "njp".includes(x.kind) ? "n" : x.kind);
    for (const l of lines) l.list.sort((a, b) => rank(a, l.stage) - rank(b, l.stage) || (HARD[a.level] ?? 1) - (HARD[b.level] ?? 1) || place(a) - place(b) || a.id.localeCompare(b.id));
    (result[plan.kieu] ??= []).push(lines.map(l => l.list.map(x => x.minutes === x.usual ? x.id : `${x.id}_${x.minutes}`).join(".")).join("|"));
  }
  if (process.env.SOI) for (const [p, plan] of plans.entries()) if (value[p] > 1.5) process.stderr.write(`bài ${lesson} ${plan.kieu} ${plan.version + 1}: lệch ${cost(plan).toFixed(1)}\n`);
  return { plans: result, items: own.length + videos.length + slips.length, borrowed: items.filter(x => x.free && at[x.i] >= 0).length, cost: best, notes };
}
