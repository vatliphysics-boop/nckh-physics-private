import assert from "node:assert/strict";
import { test } from "node:test";
import { LESSONS } from "@/data/lessons/all";
import { predictions } from "@/lib/lesson/class-view";
import { digest } from "@/lib/lesson/digest";
import { sampleClass } from "@/lib/lesson/sample-class";
import { latestSubmissions, summarize } from "@/lib/lesson/submission";

test("đọc nhanh: nhắc đúng em, chọn câu chia đôi lớp, chỗ sửa rồi vẫn sai, câu nhiều em hỏi", async () => {
  const latest = latestSubmissions(await sampleClass()), lesson = LESSONS.B23, { stats, students } = summarize(lesson, "truoc", latest);
  const lines = digest({ students, missing: [4, 17, 26], polls: predictions(lesson, "truoc", latest), stats, asked: [["Vì sao 10 hạt mà đếm được 7 hạt phân rã?", ["01", "02"]]] }), by = Object.fromEntries(lines.map(l => [l.to, l.text]));
  assert.deepEqual(lines.map(l => l.to), ["ds", "doan", "loi", "hoi"]);
  assert.match(by.ds, /chưa nộp: 4, 17, 26/); for (const s of students.filter(x => x.film === "")) assert.ok(by.ds.includes(s.student), s.student);
  const worst = Math.max(...stats.filter(s => s.answered).map(s => s.wrongLast / s.answered)), named = stats.find(s => by.loi.startsWith(s.slip) && s.wrongLast / s.answered === worst); assert.ok(named, by.loi);
  assert.match(by.doan, /Lớp chia hai ý: \d+ em chọn/); assert.match(by.hoi, /2 em hỏi/);
});
test("đọc nhanh: lớp làm trọn vẹn thì không bịa việc; lớp đông thì rút gọn mã số", () => {
  assert.deepEqual(digest({ students: [{ student: "01", done: 6, total: 6, film: "xem" }], missing: [], polls: [], stats: [], asked: [] }), []);
  const [line] = digest({ students: [], missing: Array.from({ length: 20 }, (_, i) => i + 1), polls: [], stats: [], asked: [] }); assert.match(line.text, /12 và 8 em nữa/);
});
test("phần không có phim thì không nhắc em xem phim", async () => {
  const [one] = latestSubmissions(await sampleClass());
  for (const lesson of Object.values(LESSONS)) for (const stage of ["trong", "sau"] as const) {
    const { students, stats } = summarize(lesson, stage, [{ ...one, lesson: lesson.code, stage, first: {}, last: {} }]);
    assert.equal(students.length, 1); assert.equal(students[0].film, null);
    const [line] = digest({ students, missing: null, polls: [], stats, asked: [] }); assert.match(line.text, /còn bước chưa xong/); assert.doesNotMatch(line.text, /phim/);
  }
});
