import test from "node:test";
import assert from "node:assert/strict";
import { buildMatrix, cell, EXAM_PRESETS, stock, swapQuestion } from "@/lib/lesson/exam-draft";
import { ownQuestionBank } from "@/lib/lesson/own-bank";
import { OWN_MATRIX } from "@/lib/lesson/own-matrix";
import { assembleMatrixExam, matrixAssessmentSummary } from "@/lib/unified-question-bank";

const bank = ownQuestionBank();
test("hai cỡ đề có sẵn chọn được đủ câu, đủ 10 điểm, bản đặc tả không thiếu ô", () => {
  for (const preset of EXAM_PRESETS.filter(p => p.id !== "trong")) {
    const matrix = buildMatrix(preset.title, preset.minutes, preset.counts, preset.points), summary = matrixAssessmentSummary(matrix);
    assert.equal(summary.total, 10, preset.id); assert.deepEqual(summary.incomplete, [], preset.id);
    for (const seed of ["1", "2", "3"]) assert.equal(assembleMatrixExam(bank, matrix, seed).length, matrix.rows.reduce((n, r) => n + r.count, 0));
  }
});
test("bảng của đề chương trùng ma trận mẫu", () => {
  const preset = EXAM_PRESETS[0], sort = (rows: typeof OWN_MATRIX.rows) => [...rows].sort((a, b) => cell(a.topic, a.kind, a.level).localeCompare(cell(b.topic, b.kind, b.level)));
  assert.deepEqual(sort(buildMatrix(preset.title, preset.minutes, preset.counts, preset.points).rows), sort(OWN_MATRIX.rows));
});
test("không ô nào trong cỡ đề có sẵn đòi nhiều hơn số câu đang có", () => {
  const have = stock(bank);
  for (const preset of EXAM_PRESETS) for (const [id, count] of Object.entries(preset.counts)) assert.ok((have[id] ?? 0) >= count, `${preset.id} ${id}`);
});
test("đổi câu giữ nguyên bài, dạng, mức độ, điểm và không trùng câu đang có", () => {
  const exam = assembleMatrixExam(bank, OWN_MATRIX, "DE-01"); let changed = 0;
  exam.forEach((old, i) => {
    const next = swapQuestion(bank, exam, i); if (!next) return; changed++;
    assert.notEqual(next[i].id, old.id); assert.deepEqual([next[i].topic, next[i].kind, next[i].level, next[i].points], [old.topic, old.kind, old.level, old.points]);
    assert.equal(new Set(next.map(q => q.id)).size, exam.length);
  });
  assert.ok(changed > 15);
});
