import type { Submission } from "./submission";
import { qid, type Block, type Lesson, type Stage } from "./types";
import { LAB_PROMPTS } from "./decays";

const same = (text: string) => text.trim().replace(/\s+/g, " ").toLocaleLowerCase("vi");
const ofStage = (lesson: Lesson, stage: Stage, latest: Submission[]) => latest.filter(s => s.lesson === lesson.code && s.stage === stage);

export type Poll = { id: string; prompt: string; after: string; total: number; options: { text: string; who: string[]; reasons: { text: string; student: string }[] }[] };
/** Lớp dự đoán thế nào. Đếm theo lần chốt đầu tiên, vì phiếu dự đoán không sửa lại được. */
export function predictions(lesson: Lesson, stage: Stage, latest: Submission[]): Poll[] {
  const mine = ofStage(lesson, stage, latest);
  return lesson.blocks.flatMap(block => block.type !== "predict" || block.stage !== stage ? [] : block.items.map(item => {
    const id = qid(block.id, item.id), options = item.options.map(text => ({ text, who: [] as string[], reasons: [] as { text: string; student: string }[] }));
    for (const s of mine) {
      const option = options[Number(s.first[id] ?? s.last[id] ?? NaN)], reason = (s.first[`${id}.lido`] ?? s.last[`${id}.lido`] ?? "").trim();
      if (!option) continue;
      option.who.push(s.student);
      if (reason) option.reasons.push({ text: reason, student: s.student });
    }
    return { id, prompt: item.prompt, after: item.after, total: options.reduce((n, o) => n + o.who.length, 0), options };
  })).filter(poll => poll.total > 0);
}

export const GOAL_SIGN = "Em tự biết mình đạt mục tiêu khi nào?";
export const MISTAKE_WHY = "Vì sao lúc đầu em sai, và lần sau em nhận ra bằng cách nào?";
/** Các ô học sinh tự viết trong một hoạt động. */
export function writtenIn(block: Block): { id: string; label: string }[] {
  switch (block.type) {
    case "ask": case "reflect": case "activity": return block.prompts.map(p => ({ id: qid(block.id, p.id), label: p.label }));
    case "lab": return LAB_PROMPTS[block.lab].map(p => ({ id: qid(block.id, p.id), label: p.label }));
    case "infographic": return [{ id: qid(block.id, "ghichu"), label: block.ask }];
    case "goal": return [{ id: qid(block.id, "dat"), label: GOAL_SIGN }];
    case "mistakes": return [{ id: qid(block.id, "visao"), label: MISTAKE_WHY }];
    default: return [];
  }
}
export type Writing = { id: string; label: string; act?: string; count: number; answers: { text: string; who: string[] }[] };
/** Bài viết của học sinh theo từng câu hỏi. Câu viết giống nhau gom làm một, câu nhiều em viết nhất đứng đầu. */
export function writings(lesson: Lesson, stage: Stage, latest: Submission[]): Writing[] {
  const mine = ofStage(lesson, stage, latest);
  return lesson.blocks.filter(block => block.stage === stage).flatMap(block => writtenIn(block).map(({ id, label }) => {
    const groups = new Map<string, { text: string; who: string[] }>();
    for (const s of mine) {
      const text = s.last[id]?.trim();
      if (!text) continue;
      const group = groups.get(same(text)) ?? { text, who: [] };
      group.who.push(s.student);
      groups.set(same(text), group);
    }
    const answers = [...groups.values()].sort((a, b) => b.who.length - a.who.length || a.who[0].localeCompare(b.who[0], "vi", { numeric: true }));
    return { id, label, act: block.act, count: answers.reduce((n, a) => n + a.who.length, 0), answers };
  })).filter(writing => writing.count > 0);
}

/** Tên lớp thầy cô gõ kiểu nào cũng về một dạng: “lớp 12 a1” thành “12A1”. Nếu không, bảng tổng hợp tách thành hai lớp. */
export const tidyClass = (text: string) => text.replace(/\s+/g, "").replace(/^l[ớơo]p/iu, "").toLocaleUpperCase("vi");
