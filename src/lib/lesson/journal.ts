import { GOAL_RESULTS, SELF_LEVELS } from "@/data/lessons/shared";
import { TH_OF_LESSON, type ThCode } from "@/data/lessons/tu-hoc";
import { lessonGradables } from "./scoring";
import { blockDone, countedBlocks, helperKey, type Submission } from "./submission";
import { qid, STAGES, type Block, type BlockOf, type Lesson, type Stage } from "./types";
import { writtenIn } from "./class-view";

/** Mọi thứ một học sinh đã làm trong một bài, gom từ máy của em hoặc từ các lần nộp. */
export type Trace = { first: Record<string, string>; last: Record<string, string>; tries: Record<string, number>; /** Khoá là mã hoạt động. */ days: Record<string, string> };
export type Mistake = { id: string; slip: string; prompt: string; where: string; before: string; after: string; fixed: boolean; tries: number; explain: string };
export type Journal = {
  goal: { text: string; sign: string; result: string } | null;
  done: { id: string; title: string; stage: Stage; day: string }[];
  total: number;
  graded: number; rightFirst: number; rightLast: number;
  mistakes: Mistake[];
  /** Lỗi em tự chọn để ghi vào sổ. */
  chosen: { mistake: Mistake | null; why: string } | null;
  predictions: { id: string; prompt: string; answer: string; reason: string }[];
  /** Câu hỏi và đề xuất gửi trước giờ học. */
  questions: { label: string; text: string }[];
  writings: { id: string; label: string; text: string; act: string; type: Block["type"] }[];
  help: { asked: number; hints: { title: string; count: number }[] };
  self: { label: string; level: number }[];
};

/** Các lần nộp của một em ở ba chặng, ghép lại thành một. Mã câu không trùng nhau giữa các chặng. */
export function traceOf(parts: Pick<Submission, "first" | "last" | "tries" | "days">[]): Trace {
  const trace: Trace = { first: {}, last: {}, tries: {}, days: {} };
  for (const part of parts) {
    Object.assign(trace.first, part.first); Object.assign(trace.last, part.last);
    Object.assign(trace.tries, part.tries); Object.assign(trace.days, part.days);
  }
  return trace;
}

export function mistakesOf(lesson: Lesson, { first, last, tries }: Pick<Trace, "first" | "last" | "tries">): Mistake[] {
  return lessonGradables(lesson).flatMap(item => {
    const now = last[item.id];
    if (now === undefined) return [];
    const before = first[item.id] ?? now;
    if (item.check(before)) return [];
    return [{ id: item.id, slip: item.slip, prompt: item.prompt, where: item.blockTitle, before: item.show(before), after: item.show(now), fixed: item.check(now), tries: tries[item.id] ?? 1, explain: item.explain }];
  });
}

/** Mục tiêu em đã chọn, bằng chữ. */
export function goalText(lesson: Lesson, all: Record<string, string>) {
  const picked = all["muctieu.dieu"];
  if (picked === undefined) return "";
  return picked === "khac" ? (all["muctieu.khac"] ?? "").trim() : lesson.goals[Number(picked)] ?? "";
}

export function journalOf(lesson: Lesson, trace: Trace): Journal {
  const { first, last, days } = trace;
  const blocks = lesson.blocks.filter(block => !block.extra), of = <T extends Block["type"]>(type: T) => blocks.filter((block): block is BlockOf<T> => block.type === type);
  const graded = lessonGradables(lesson).filter(item => last[item.id] !== undefined);
  const mistakes = mistakesOf(lesson, trace), counted = STAGES.flatMap(s => countedBlocks(lesson, s.id));
  const text = goalText(lesson, last), why = last["soloi.visao"]?.trim() ?? "";
  return {
    goal: text ? { text, sign: last["muctieu.dat"]?.trim() ?? "", result: GOAL_RESULTS[Number(last["phantu.dat"] ?? NaN)] ?? "" } : null,
    done: counted.filter(block => blockDone(block, last)).map(block => ({ id: block.id, title: block.title, stage: block.stage, day: days[block.id] ?? "" })),
    total: counted.length,
    graded: graded.length,
    rightFirst: graded.filter(item => item.check(first[item.id] ?? last[item.id])).length,
    rightLast: graded.filter(item => item.check(last[item.id])).length,
    mistakes,
    chosen: why || last["soloi.cau"] ? { mistake: mistakes.find(m => m.id === last["soloi.cau"]) ?? null, why } : null,
    predictions: of("predict").flatMap(block => block.items.flatMap(item => {
      const id = qid(block.id, item.id), value = first[id] ?? last[id];
      return value === undefined ? [] : [{ id, prompt: item.prompt, answer: item.options[Number(value)] ?? value, reason: (first[`${id}.lido`] ?? last[`${id}.lido`] ?? "").trim() }];
    })),
    questions: of("ask").flatMap(block => block.prompts.flatMap(p => { const t = last[qid(block.id, p.id)]?.trim(); return t ? [{ label: p.label, text: t }] : []; })),
    writings: blocks.filter(block => !["ask", "goal", "mistakes"].includes(block.type)).flatMap(block => writtenIn(block).flatMap(({ id, label }) => { const t = last[id]?.trim(); return t ? [{ id, label, text: t, act: block.act ?? "", type: block.type }] : []; })),
    help: {
      asked: STAGES.reduce((n, s) => n + (Number(last[helperKey(s.id)]) || 0), 0),
      hints: of("exercises").flatMap(block => block.items.flatMap(item => { const n = Number(last[`${qid(block.id, item.id)}.goiy`]) || 0; return n ? [{ title: item.title, count: n }] : []; })),
    },
    self: of("reflect").flatMap(block => block.self.flatMap(item => { const n = Number(last[qid(block.id, item.id)]); return n >= 1 && n <= SELF_LEVELS.length ? [{ label: item.label, level: n }] : []; })),
  };
}

/** Một câu kể lại em đã nhờ trợ giúp thế nào. */
export function helpText({ help }: Pick<Journal, "help">) {
  return [help.asked ? `Hỏi trợ lí ${help.asked} lần.` : "Không hỏi trợ lí.", ...(help.hints.length ? [`Mở gợi ý ở bài: ${help.hints.map(h => `${h.title} (${h.count})`).join(", ")}.`] : [])].join(" ");
}

/** Chỗ đọc minh chứng cho từng chỉ báo tự học mà bài nhắm tới. Web chỉ bày minh chứng, mức do người chấm quyết định. */
export type Evidence = { code: ThCode; from: string; quotes: string[] };
export function evidenceOf(lesson: Lesson, trace: Trace): Evidence[] {
  const j = journalOf(lesson, trace), fixed = j.mistakes.filter(m => m.fixed).length, open = j.mistakes.length - fixed;
  const written = (pattern: RegExp) => j.writings.filter(w => pattern.test(w.id)).map(w => w.text);
  const plan = written(/\.(tieptheo|kehoach)$/), asked = j.questions[0]?.text;
  const redo = j.mistakes.length ? [`Sai lần đầu ${j.mistakes.length} câu, đã sửa đúng ${fixed}${open ? `, còn sai ${open}` : ""}.`] : j.graded ? ["Không có câu nào sai ở lần đầu."] : [];
  const sums = lesson.blocks.filter(b => b.type === "exercises").flatMap(b => b.type === "exercises" ? b.items : []).length;
  const done = lessonGradables(lesson).filter(item => lesson.blocks.find(b => b.id === item.block)?.type === "exercises" && trace.last[item.id] !== undefined);
  const table: Record<ThCode, Omit<Evidence, "code">> = {
    TH1: { from: "Đặt mục tiêu", quotes: j.goal ? [j.goal.text, ...(j.goal.sign ? [`Tự biết đạt khi: ${j.goal.sign}`] : [])] : [] },
    TH2: { from: "Câu hỏi gửi trước giờ, phản tư", quotes: [...(asked ? [asked] : []), ...plan] },
    TH3: { from: "Kế hoạch trong phản tư", quotes: plan },
    TH4: { from: "Căn cứ và nguồn trong bài viết", quotes: written(/\.quandiem$/) },
    TH5: { from: "Phần ghi chép ở mô phỏng và infographic", quotes: j.writings.filter(w => ["activity", "lab", "infographic"].includes(w.type)).map(w => w.text) },
    TH6: { from: "Bài tập có số liệu", quotes: done.length ? [`Làm ${done.length}/${sums} bài, đúng khi nộp ${done.filter(i => i.check(trace.last[i.id])).length}.`, ...done.map(i => `${i.prompt.split(":")[0]}: ${i.show(trace.last[i.id])}`)] : [] },
    TH7: { from: "Câu sai và số lần làm lại", quotes: [...redo, ...j.mistakes.filter(m => m.tries > 2).map(m => `Chọn ${m.tries} lần: ${m.slip}`)] },
    TH8: { from: "Bằng chứng trong phản tư", quotes: written(/\.(bangchung|gioihan|quandiem|sailech)$/) },
    TH9: { from: "Sổ lỗi và phản tư", quotes: [...redo, ...(j.chosen?.why ? [`${j.chosen.mistake ? `${j.chosen.mistake.slip}. ` : ""}${j.chosen.why}`] : []), ...plan] },
    TH10: { from: "Câu hỏi gửi trước giờ, số lần nhờ trợ giúp", quotes: [...(asked ? [asked] : []), ...(j.graded ? [helpText(j)] : [])] },
  };
  return TH_OF_LESSON[lesson.code].map(code => ({ code, ...table[code] }));
}
