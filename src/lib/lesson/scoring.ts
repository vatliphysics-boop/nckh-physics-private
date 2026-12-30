import type { Block, Lesson, Stage } from "./types";
import { qid } from "./types";
import { DECAY_CASES, LAB_PROMPTS } from "./decays";

export type Gradable = {
  id: string;
  stage: Stage;
  block: string;
  blockTitle: string;
  prompt: string;
  slip: string;
  /** Lời giải thích ngắn, dùng trong nhật kí tự học. */
  explain: string;
  check: (value: string) => boolean;
  show: (value: string) => string;
};

export function parseNumber(value: string): number | null {
  const compact = value.trim().replace(/[\s\u00a0]/g, "");
  if (!compact) return null;
  // Trong bài học, dấu phẩy là dấu thập phân; dấu chấm chỉ chấp nhận khi đứng một mình.
  if (!/^[+-]?\d+(?:[.,]\d+)?$/.test(compact)) return null;
  const parsed = Number(compact.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

export function withinTolerance(value: string, answer: number, tolerance: number) {
  const parsed = parseNumber(value);
  return parsed !== null && Math.abs(parsed - answer) <= tolerance + 1e-9;
}

export function gradablesOf(block: Block): Gradable[] {
  const base = { stage: block.stage, block: block.id, blockTitle: block.title };
  const choice = (item: { id: string; prompt: string; options: string[]; answer: number; slip: string; explain: string }): Gradable => ({
    ...base,
    id: qid(block.id, item.id),
    prompt: item.prompt,
    slip: item.slip,
    explain: item.explain,
    check: value => value === String(item.answer),
    show: value => item.options[Number(value)] ?? value,
  });
  switch (block.type) {
    case "video": return block.checkpoints.map(choice);
    case "quiz": return block.items.map(choice);
    case "cases": return block.items.map(choice);
    case "branch": return block.nodes.flatMap(node => [choice(node.first), choice(node.second)]);
    case "exercises": return block.items.map(item => ({
      ...base,
      id: qid(block.id, item.id),
      prompt: `${item.title}: ${item.ask}`,
      slip: item.slip,
      explain: item.solution,
      check: value => withinTolerance(value, item.answer, item.tolerance),
      show: value => `${value} ${item.unit}`,
    }));
    case "sort": return block.cards.map(card => ({
      ...base,
      id: qid(block.id, card.id),
      prompt: card.text,
      slip: `Xếp nhầm: ${card.text}`,
      explain: card.why,
      check: value => value === card.bin,
      show: value => block.bins.find(bin => bin.id === value)?.label ?? value,
    }));
    case "lab": return block.lab !== "alpha-beta" ? [] : DECAY_CASES.map(item => ({
      ...base,
      id: qid(block.id, item.id),
      prompt: `${item.label}: đoán A và Z của hạt nhân con từ ${item.parent.name}`,
      slip: "Viết sai A hoặc Z của hạt nhân con",
      explain: `Hạt nhân con có A = ${item.child.a}, Z = ${item.child.z}: tổng số khối và tổng điện tích hai vế phải bằng nhau.`,
      check: value => value === `${item.child.a}/${item.child.z}`,
      show: value => value.includes("/") ? `A = ${value.split("/")[0]}, Z = ${value.split("/")[1]}` : value,
    }));
    default: return [];
  }
}

export function lessonGradables(lesson: Lesson) {
  return lesson.blocks.flatMap(gradablesOf);
}

/** Ô ghi rằng em đã xem hết phim ("xem") hoặc đọc hết bản chữ khi máy không phát được phim ("chu"). */
export const WATCHED = "het";
/** Những ô phải có nội dung để tính là đã làm xong một hoạt động. */
export function requiredIds(block: Block): string[] {
  switch (block.type) {
    case "video": return [...block.checkpoints.map(item => qid(block.id, item.id)), qid(block.id, WATCHED)];
    case "predict": return block.items.map(item => qid(block.id, item.id));
    case "reflect": return [qid(block.id, "dat"), ...block.prompts.map(p => qid(block.id, p.id)), ...block.self.map(s => qid(block.id, s.id))];
    case "goal": return [qid(block.id, "dieu"), qid(block.id, "dat")];
    case "mistakes": return [qid(block.id, "cau"), qid(block.id, "visao")];
    case "ask":
    case "activity": return block.prompts.map(p => qid(block.id, p.id));
    case "branch": return block.nodes.map(node => qid(block.id, node.first.id));
    case "lab": return [qid(block.id, "xong"), ...LAB_PROMPTS[block.lab].map(p => qid(block.id, p.id))];
    case "group": return [qid(block.id, "xong")];
    case "infographic": return [qid(block.id, "ghichu")];
    case "clip": return [];
    default: return gradablesOf(block).map(item => item.id);
  }
}
