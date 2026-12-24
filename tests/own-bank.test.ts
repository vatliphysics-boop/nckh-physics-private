import test from "node:test";
import assert from "node:assert/strict";
import { ownQuestionBank } from "@/lib/lesson/own-bank";
import { assembleMatrixExam, validateUnifiedQuestion } from "@/lib/unified-question-bank";

test("ngân hàng nhóm tự soạn hợp lệ, không lẫn câu chép từ sách, đủ ba dạng của đề", () => {
  const bank = ownQuestionBank();
  for (const q of bank) { validateUnifiedQuestion(q); assert.equal(q.source.book, "Nhóm đề tài tự soạn"); }
  assert.equal(new Set(bank.map(q => q.id)).size, bank.length);
  for (const topic of ["B21", "B22", "B23", "B24", "B25"]) for (const kind of ["choice", "true_false", "numeric"]) assert.ok(bank.filter(q => q.topic === topic && q.kind === kind).length >= 1, `${topic} ${kind}`);
  const exam = assembleMatrixExam(bank, { title: "Thử", minutes: 45, rows: [
    { topic: "Tất cả", kind: "choice", level: "Tất cả", count: 18, points: 0.25 }, { topic: "Tất cả", kind: "true_false", level: "Tất cả", count: 4, points: 1 }, { topic: "Tất cả", kind: "numeric", level: "Tất cả", count: 6, points: 0.25 }] }, "a");
  assert.equal(exam.length, 28);
});
