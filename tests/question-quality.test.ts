import test from "node:test";
import assert from "node:assert/strict";
import { LESSON_LIST } from "@/data/lessons/all";
import { EXTRA_CHOICE } from "@/data/lessons/exam-extra";
import { GAME_COLUMNS } from "@/data/lessons/game";
import { NUDGES } from "@/data/lessons/nudges";
import { TRUE_FALSE } from "@/data/lessons/true-false";
import { ownQuestionBank } from "@/lib/lesson/own-bank";

/** Chọn mò theo thói quen "cứ B", "cứ câu dài nhất", "ý a luôn đúng" thì không được lợi. Số liệu lớp thu về nhờ vậy mới đáng tin. */
type Q = { where: string; id: string; prompt: string; options: string[]; answer: number; slip?: string };
const lessonQuestions: Q[] = LESSON_LIST.flatMap(lesson => lesson.blocks.flatMap(block => (block.type === "quiz" || block.type === "cases" ? block.items : block.type === "video" ? block.checkpoints
  : block.type === "branch" ? block.nodes.flatMap(node => [node.first, node.second]) : []).map(q => ({ ...q, where: `${lesson.code}.${block.id}` }))));
const game: Q[] = GAME_COLUMNS.flatMap(column => column.cells.map(q => ({ ...q, where: "trò chơi" })));
const extra: Q[] = EXTRA_CHOICE.map(q => ({ ...q, options: [...q.options], where: "đề" }));
const share = (list: Q[], index: number) => list.filter(q => q.answer === index).length / list.length;

test("đáp án đúng rải đều các vị trí, không dồn vào một chữ cái", () => {
  const groups: [string, Q[]][] = [["cả năm bài", lessonQuestions], ["trò chơi", game], ["ngân hàng thêm", extra], ...LESSON_LIST.map((l): [string, Q[]] => [l.code, lessonQuestions.filter(q => q.where.startsWith(l.code))])];
  for (const [name, list] of groups) for (const index of [0, 1, 2]) assert.ok(share(list, index) <= .5, `${name}: ${Math.round(share(list, index) * 100)}% đáp án nằm ở ${"ABCD"[index]}`);
  for (const lesson of LESSON_LIST) {
    const quiz = lessonQuestions.filter(q => q.where === `${lesson.code}.quiz`);
    assert.ok(new Set(quiz.map(q => q.answer)).size >= 3, `${lesson.code}: quiz chỉ dùng ${new Set(quiz.map(q => q.answer)).size} vị trí`);
  }
});

test("đáp án đúng không lộ vì dài hơn hẳn các lựa chọn khác", () => {
  const all = [...lessonQuestions, ...game, ...extra];
  const longest = (q: Q) => { const size = q.options.map(o => o.length), top = Math.max(...size); return size[q.answer] === top && size.filter(x => x === top).length === 1; };
  for (const q of all) {
    const [first, second] = q.options.map(o => o.length).sort((a, b) => b - a);
    assert.ok(!(longest(q) && first >= 12 && first > 1.35 * second), `${q.where}.${q.id}: “${q.options[q.answer]}” dài vượt hẳn`);
  }
  const byChance = all.reduce((sum, q) => sum + 1 / q.options.length, 0);
  assert.ok(all.filter(longest).length <= byChance * 1.25, `đáp án đúng là câu dài nhất ở ${all.filter(longest).length} câu, ngẫu nhiên khoảng ${byChance.toFixed(0)}`);
});

test("câu đúng sai: ý a không luôn đúng, số ý đúng thay đổi", () => {
  const pattern = (q: (typeof TRUE_FALSE)[number]) => q.statements.map(s => s[1] ? "Đ" : "S").join("");
  const first = TRUE_FALSE.filter(q => q.statements[0][1]).length;
  assert.ok(first >= 4 && first <= TRUE_FALSE.length - 4, `ý a đúng ở ${first}/${TRUE_FALSE.length} câu`);
  assert.ok(new Set(TRUE_FALSE.map(q => q.statements.filter(s => s[1]).length)).size >= 3);
  assert.ok(new Set(TRUE_FALSE.map(pattern)).size >= 7);
  for (const p of new Set(TRUE_FALSE.map(pattern))) assert.ok(TRUE_FALSE.filter(q => pattern(q) === p).length <= 4, `mẫu ${p} lặp nhiều quá`);
  for (const q of TRUE_FALSE) assert.ok(q.statements.some(s => s[1]) && q.statements.some(s => !s[1]), q.id);
});

test("trả lời ngắn: đáp số vừa bốn ô của phiếu trả lời, số lẻ thì đề phải nói cách làm tròn", () => {
  for (const q of ownQuestionBank().filter(q => q.kind === "numeric")) {
    const value = q.answerText!.split(" ")[0];
    assert.ok(value.length <= 4, `${q.id}: đáp số ${value} dài ${value.length} ô`);
    if (/lệch ±/.test(q.explanation ?? "") && !/B21-kichthuoc-(vienbi|nhom)|baitap-(oxy|phong)/.test(q.id)) assert.match(q.prompt, /[Ll]àm tròn|[Ll]ấy (một|hai|ba) chữ số thập phân/, q.id);
  }
});

test("mỗi câu trong bài học đều có câu gợi nghĩ riêng, và câu ấy không nói thẳng đáp án", () => {
  for (const q of lessonQuestions) {
    const nudge = NUDGES[q.slip ?? ""];
    assert.ok(nudge, `${q.where}.${q.id}: lỗi “${q.slip}” chưa có câu gợi nghĩ`);
    assert.ok(q.options[q.answer].length < 6 || !nudge.includes(q.options[q.answer]), `${q.where}.${q.id}: câu gợi nghĩ chép nguyên đáp án`);
  }
});

test("theo đúng cách gọi của SGK Kết nối tri thức", () => {
  const text = JSON.stringify([LESSON_LIST, GAME_COLUMNS, EXTRA_CHOICE, TRUE_FALSE, ownQuestionBank()]);
  assert.doesNotMatch(text, /\d u(?!\w)|\bu·c²|bánh nho/, "SGK tr. 93 ghi amu, tr. 91 ghi bánh ngọt có mận khô");
  assert.match(text, /1 amu·c² = 931,5 MeV/);
});
