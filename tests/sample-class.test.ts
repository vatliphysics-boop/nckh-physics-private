import test from "node:test";
import assert from "node:assert/strict";
import { LESSONS } from "@/data/lessons/all";
import { SAMPLE_CLASS, SAMPLE_SIZE, sampleClass } from "@/lib/lesson/sample-class";
import { latestSubmissions, summarize, validateSubmission } from "@/lib/lesson/submission";

test("lớp mẫu đọc được như bài nộp thật, có tên riêng để không lẫn với lớp thật", () => {
  const all = sampleClass();
  for (const item of all) assert.deepEqual(validateSubmission(item), item);
  assert.deepEqual(new Set(all.map(item => item.klass)), new Set([SAMPLE_CLASS]));
  const before = all.filter(item => item.stage === "truoc");
  assert.ok(before.length < SAMPLE_SIZE && before.length > SAMPLE_SIZE - 6 && all.some(item => item.stage === "sau"));
  assert.equal(new Set(all.map(item => item.id)).size, all.length);
  assert.deepEqual(all, sampleClass());
});

test("lớp mẫu có đủ thứ cần xem: câu sai nhiều, em làm dở, câu hỏi lặp lại", () => {
  const latest = latestSubmissions(sampleClass()), { stats, students } = summarize(LESSONS.B23, "truoc", latest);
  assert.ok(stats.every(item => item.answered > 0));
  assert.ok(stats.some(item => item.wrongFirst / item.answered > .4) && stats.some(item => item.wrongFirst / item.answered < .25));
  assert.ok(stats.every(item => item.wrongLast <= item.wrongFirst));
  assert.ok(students.some(row => row.done * 2 < row.total) && students.some(row => row.done === row.total));
  const asked = latest.map(item => item.last["hoi.cauhoi"]).filter(Boolean);
  assert.ok(new Set(asked).size > 1 && new Set(asked).size < asked.length);
});
