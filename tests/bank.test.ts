import assert from "node:assert/strict";
import { test } from "node:test";
import raw from "@/data/kho/muc-luc.json";
import { BANK_LESSONS, draw, FORM_IDS, formsIn, isQuestion, LESSON_NAMES, sectionsOf } from "@/lib/library/bank";
import { readIndex, SHELVES, type RawEntry } from "@/lib/library/kinds";
import { addPicks, blocksOf, decodePlan, encodePlan, MAX_PICKS, newPick, RECIPES, compose, shift, shiftBlock, type Pick } from "@/lib/library/plan";

const entries = readIndex(raw as unknown as RawEntry[]), questions = entries.filter(isQuestion), ids = (picks: Pick[]) => picks.map(p => p.id).join(" ");
const seeded = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

test("mọi câu hỏi của kho nằm trong đúng một mục của bộ câu hỏi, không câu nào lạc sang ngăn khác", () => {
  assert.ok(questions.length > 1500); assert.ok(questions.every(e => e.shelf === "cau-hoi" && e.shelf in SHELVES && BANK_LESSONS.includes(e.lesson)));
  let sum = 0;
  for (const lesson of BANK_LESSONS) {
    const sections = sectionsOf(entries, lesson), topics = sections.flatMap(s => s.topics); assert.ok(LESSON_NAMES[lesson]);
    assert.equal(new Set(topics).size, topics.length); assert.ok(sections.length >= 5 && sections.length <= 9, `bài ${lesson}: ${sections.length} mục`);
    for (const s of sections) { const n = questions.filter(e => e.lesson === lesson && e.topic && s.topics.includes(e.topic)).length; sum += n; assert.ok(s.key === "khac" || n >= 5, `${lesson} ${s.name}: ${n}`); assert.ok(s.name.length < 34, s.name); }
  }
  assert.equal(sum, questions.length); assert.ok(FORM_IDS.every(id => questions.some(e => e.kind === id)));
});
test("lấy nhanh năm câu: không trùng, đổi dạng và mức độ, xếp từ dễ tới khó", () => {
  for (const [n, list] of sectionsOf(entries, 23).map((s, i) => [i, questions.filter(e => e.lesson === 23 && s.topics.includes(e.topic as never))] as const)) {
    const got = draw(list, 5, seeded(n + 3)); assert.equal(got.length, Math.min(5, list.length)); assert.equal(new Set(got.map(e => e.id)).size, got.length);
    if (list.length > 40) { assert.ok(new Set(got.map(e => e.kind)).size >= 3); assert.ok(new Set(got.map(e => e.level)).size >= 2); }
    const order = got.map(e => "BHV".indexOf(e.level)); assert.deepEqual(order, [...order].sort((a, b) => a - b));
  }
  assert.deepEqual(draw([], 5), []); assert.equal(formsIn(["n", "s", "n", "j"]), "2 chọn đáp án, 1 trả lời ngắn, 1 ghép xếp điền");
});
test("trong bài dạy, câu hỏi liền nhau thành một bộ; thêm câu thì vào chung bộ, món khác không chen vào giữa", () => {
  let picks = addPicks([], ["n301", "b301", "s301", "d301"]); assert.equal(ids(picks), "n301 s301 d301 b301"); assert.ok(picks.every(p => p.stage === "trong"));
  assert.deepEqual(blocksOf(picks).map(b => [b.set, b.picks.length]), [[true, 3], [false, 1]]);
  assert.equal(ids(shift(picks, "b301", -1)), "b301 n301 s301 d301"); assert.equal(ids(shift(picks, "s301", -1)), "s301 n301 d301 b301"); assert.equal(shift(picks, "n301", -1), picks); assert.equal(shift(picks, "d301", 1), picks);
  assert.equal(ids(shiftBlock(picks, "s301", 1)), "b301 n301 s301 d301"); assert.equal(shiftBlock(picks, "b301", 1), picks);
  /* Khởi động và ra về có chỗ riêng trong tiết, không gộp vào bộ. */
  assert.deepEqual(blocksOf(["m301", "n301", "n302", "r301"].map(newPick)).map(b => b.picks.length), [1, 2, 1]);
  /* Bộ ở phần sau giờ giữ câu trả lời ngắn; câu chọn đáp án vào bộ trên lớp. */
  picks = [newPick("n301"), newPick("s301")]; assert.equal(addPicks(picks, ["s302"]).find(p => p.id === "s302")!.stage, "sau"); assert.equal(ids(addPicks(picks, ["n302"])), "n301 n302 s301");
  assert.equal(addPicks([], questions.slice(0, 90).map(e => e.id)).length, MAX_PICKS); assert.equal(ids(addPicks(picks, ["n301"])), "n301 s301");
  const plan = { name: "Thử", picks: addPicks([], ["n301", "s301", "j301"]) }; assert.deepEqual(decodePlan(new URLSearchParams(encodePlan(plan))), plan);
  for (const recipe of RECIPES) assert.ok(blocksOf(compose(entries, recipe).picks.filter(p => p.stage === "trong")).some(b => b.set && b.picks.length >= 3), recipe.name);
});
