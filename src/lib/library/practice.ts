import { gradeItem } from "./check";
import type { Item } from "./items";
import type { Entry, KindId, Level, TopicId } from "./kinds";

/** Phòng luyện đề: mỗi lần rút một đề mới từ kho, đúng ba phần và thang điểm của đề tốt nghiệp. */
export type Part = "n" | "d" | "s";
export const PART_NAMES: Record<Part, string> = { n: "Phần I. Chọn một phương án", d: "Phần II. Đúng sai", s: "Phần III. Trả lời ngắn" };
export type Paper = { id: string; name: string; about: string; minutes: number; counts: Record<Part, number>; points: Record<Part, number> };
export const PAPERS: Paper[] = [
  { id: "nhanh", name: "15 phút", about: "10 câu chọn một phương án", minutes: 15, counts: { n: 10, d: 0, s: 0 }, points: { n: 1, d: 0, s: 0 } },
  { id: "giua", name: "45 phút", about: "12 câu chọn một phương án, 4 câu đúng sai, 6 câu trả lời ngắn", minutes: 45, counts: { n: 12, d: 4, s: 6 }, points: { n: .25, d: 1, s: .5 } },
  { id: "tot-nghiep", name: "50 phút", about: "Như đề tốt nghiệp: 18 câu chọn một phương án, 4 câu đúng sai, 6 câu trả lời ngắn", minutes: 50, counts: { n: 18, d: 4, s: 6 }, points: { n: .25, d: 1, s: .25 } },
];
/** Tỉ lệ mức độ của từng phần: biết, hiểu, vận dụng. */
const LEVEL_MIX: Record<Part, [Level, number][]> = { n: [["B", 4], ["H", 4], ["V", 2]], d: [["B", 1], ["H", 1], ["V", 2]], s: [["H", 1], ["V", 2]] };

function random(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Rút đề: chia đều cho các bài đã chọn, theo tỉ lệ mức độ, ưu tiên chủ đề chưa có và câu em chưa gặp. */
export function drawPaper(entries: Entry[], paper: Paper, lessons: number[], seed: number, met: ReadonlySet<string> = new Set()): string[] {
  const next = random(seed), chosen: Entry[] = [];
  for (const kind of ["n", "d", "s"] as Part[]) {
    const pool = entries.filter(e => e.kind === kind && lessons.includes(e.lesson)).map(e => ({ e, k: next() })).sort((a, b) => a.k - b.k).map(x => x.e);
    const mix = LEVEL_MIX[kind].flatMap(([level, n]) => Array<Level>(n).fill(level)), order = lessons.map(l => ({ l, k: next() })).sort((a, b) => a.k - b.k).map(x => x.l), shift = Math.floor(next() * mix.length);
    for (let i = 0; i < paper.counts[kind]; i++) {
      const lesson = order[i % order.length], level = mix[(i + shift) % mix.length], left = pool.filter(e => !chosen.includes(e)); if (!left.length) break;
      const cost = (e: Entry) => (e.lesson === lesson ? 0 : 8) + (met.has(e.id) ? 4 : 0) + (e.level === level ? 0 : 2) + chosen.filter(c => c.topic === e.topic && c.lesson === e.lesson).length;
      chosen.push(left.reduce((best, e) => cost(e) < cost(best) ? e : best));
    }
  }
  /* Trong mỗi phần, câu dễ đứng trước như đề thật. */
  const rank = { B: 0, H: 1, V: 2, "": 3 };
  return (["n", "d", "s"] as KindId[]).flatMap(kind => chosen.filter(e => e.kind === kind).sort((a, b) => rank[a.level] - rank[b.level]).map(e => e.id));
}

export type Mark = { id: string; part: Part; share: number; blank: boolean; points: number; full: number; lesson: number; topic: TopicId };
export function markPaper(ids: string[], items: Record<string, Item>, answers: Record<string, string>, points: Record<Part, number>): Mark[] {
  return ids.flatMap(id => { const item = items[id]; if (!item) return []; const part = id[0] as Part, share = gradeItem(item, answers[id]) ?? 0, full = points[part]; return [{ id, part, share, blank: !answers[id] || /^-*$/.test(answers[id]), points: share * full, full, lesson: item.bai, topic: item.chuDe as TopicId }]; });
}
/** Điểm thang 10, làm tròn hai chữ số như phiếu điểm. */
export const scoreOf = (marks: Mark[]) => { const full = marks.reduce((s, m) => s + m.full, 0); return full ? Math.round(marks.reduce((s, m) => s + m.points, 0) / full * 1000) / 100 : 0; };
/** Phần cần ôn: chủ đề mất nhiều điểm nhất đứng đầu. */
export function weakTopics(marks: Mark[]) {
  const groups = new Map<TopicId, { topic: TopicId; lesson: number; wrong: number; total: number; lost: number }>();
  for (const m of marks) { const g = groups.get(m.topic) ?? { topic: m.topic, lesson: m.lesson, wrong: 0, total: 0, lost: 0 }; g.total++; if (m.share < 1) g.wrong++; g.lost += m.full - m.points; groups.set(m.topic, g); }
  return [...groups.values()].filter(g => g.wrong).sort((a, b) => b.lost - a.lost);
}
export function lessonRates(marks: Mark[]) {
  return [...new Set(marks.map(m => m.lesson))].sort().map(lesson => { const own = marks.filter(m => m.lesson === lesson); return { lesson, got: own.reduce((s, m) => s + m.points, 0), full: own.reduce((s, m) => s + m.full, 0) }; });
}
/** Bộ luyện tiếp: làm lại câu sai, thêm câu mới cùng chủ đề. */
export function followUp(entries: Entry[], marks: Mark[], seed: number, met: ReadonlySet<string>): string[] {
  const next = random(seed), wrong = marks.filter(m => m.share < 1), fresh: string[] = [];
  for (const { topic, lesson } of weakTopics(marks).slice(0, 4)) {
    const pool = entries.filter(e => "nds".includes(e.kind) && e.topic === topic && !marks.some(m => m.id === e.id)).map(e => ({ e, k: next() + (met.has(e.id) ? 1 : 0) + (e.lesson === lesson ? 0 : 2) })).sort((a, b) => a.k - b.k);
    fresh.push(...pool.slice(0, 2).map(x => x.e.id));
  }
  const all = [...wrong.map(m => m.id).slice(0, 8), ...fresh]; return (["n", "d", "s"]).flatMap(k => all.filter(id => id[0] === k));
}
