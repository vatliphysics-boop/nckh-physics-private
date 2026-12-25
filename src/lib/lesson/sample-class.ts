import { LESSONS } from "@/data/lessons/all";
import { DECAY_CASES } from "./decays";
import { gradablesOf, requiredIds, type Gradable } from "./scoring";
import type { Submission } from "./submission";
import { qid } from "./types";

/** Lớp giả định để thầy cô xem thử bảng tổng hợp. Số do máy tạo, không phải kết quả của học sinh thật. */
export const SAMPLE_CLASS = "Lớp-mẫu";
export const SAMPLE_SIZE = 30;
const ABSENT = new Set([4, 17, 26]);
const QUESTIONS = ["Vì sao 10 hạt mà đếm được 7 hạt phân rã, không phải 5?", "Chu kì bán rã có đổi khi đun nóng không ạ?", "Hạt nhân con có còn phóng xạ nữa không?", "Electron của tia β lấy ở đâu ra?"];
const PROPOSALS = ["Chạy mô phỏng nhiều lượt, mỗi lượt đếm số hạt còn lại sau một chu kì.", "Chạy một lượt với 10 hạt xem có còn 5 không.", "So 10 hạt với 800 hạt, xem mẫu nào gần một nửa hơn.", "Em chưa biết."];

function random(seed: number) {
  let state = seed;
  return () => { state = (state * 1664525 + 1013904223) % 4294967296; return state / 4294967296; };
}
export function sampleClass(): Submission[] {
  const lesson = LESSONS.B23, stage = "truoc" as const, blocks = lesson.blocks.filter(block => block.stage === stage && !block.extra);
  const items = blocks.flatMap(gradablesOf), next = random(2027);
  const hard = new Map(items.map(item => [item.id, .08 + next() * .5]));
  const decay = new Map(DECAY_CASES.map(item => [qid("alphabeta", item.id), item]));
  const answers = (item: Gradable, right: boolean) => {
    const known = decay.get(item.id);
    const list = known ? [`${known.child.a}/${known.child.z}`, `${known.parent.a}/${known.child.z}`, `${known.child.a}/${known.parent.z}`, `${known.parent.a - 4}/${known.parent.z - 2}`] : ["0", "1", "2", "3"].filter(value => item.show(value) !== value);
    const fit = list.filter(value => item.check(value) === right);
    return fit[Math.floor(next() ** 2 * fit.length)];
  };
  return Array.from({ length: SAMPLE_SIZE }, (_, index) => index + 1).filter(number => !ABSENT.has(number)).map(number => {
    const ability = next(), stops = ability < .12 ? 2 : blocks.length, first: Record<string, string> = {}, last: Record<string, string> = {};
    for (const block of blocks.slice(0, stops)) {
      for (const id of requiredIds(block)) last[id] = first[id] = "1";
      for (const item of gradablesOf(block)) {
        const right = next() > hard.get(item.id)! * (1.35 - ability * .7), fixed = right || next() < .68;
        first[item.id] = answers(item, right);
        last[item.id] = fixed ? answers(item, true) : first[item.id];
      }
      if (block.type === "ask") { last["hoi.cauhoi"] = first["hoi.cauhoi"] = QUESTIONS[Math.floor(next() ** 1.6 * QUESTIONS.length)]; last["hoi.dexuat"] = first["hoi.dexuat"] = PROPOSALS[Math.floor(next() ** 1.4 * PROPOSALS.length)]; }
    }
    return { v: 1, id: `mau-${String(number).padStart(4, "0")}`, lesson: lesson.code, stage, klass: SAMPLE_CLASS, student: String(number).padStart(2, "0"), at: new Date(Date.UTC(2027, 2, 1, 12, number)).toISOString(), first, last };
  });
}
