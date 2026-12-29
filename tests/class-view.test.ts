import test from "node:test";
import assert from "node:assert/strict";
import { LESSON_LIST, LESSONS } from "@/data/lessons/all";
import { predictions, tidyClass, writings } from "@/lib/lesson/class-view";
import { sampleClass } from "@/lib/lesson/sample-class";
import { latestSubmissions, type Submission } from "@/lib/lesson/submission";

const paper = (student: string, stage: "truoc" | "sau", first: Record<string, string>, last = first): Submission => ({ v: 1, id: `${stage}-${student}`, lesson: "B23", stage, klass: "12A1", student, at: "2027-03-01T12:00:00.000Z", first, last });

test("dự đoán của lớp đếm theo lần chốt đầu tiên, kèm lí do và mã số", () => {
  const polls = predictions(LESSONS.B23, "truoc", [
    paper("01", "truoc", { "dudoan.muoi": "0", "dudoan.muoi.lido": "còn một nửa" }, { "dudoan.muoi": "1", "dudoan.muoi.lido": "đã sửa" }),
    paper("02", "truoc", { "dudoan.muoi": "2", "dudoan.muoi.lido": "ngẫu nhiên" }), paper("03", "truoc", { "dudoan.muoi": "0" }), paper("04", "sau", { "dudoan.muoi": "0" }),
  ]);
  assert.equal(polls.length, 1);
  assert.equal(polls[0].total, 3);
  assert.deepEqual(polls[0].options.map(o => o.who), [["01", "03"], [], ["02"], []]);
  assert.deepEqual(polls[0].options[0].reasons, [{ text: "còn một nửa", student: "01" }]);
});

test("bài viết giống nhau gom một dòng, ô trống không tính", () => {
  const [first] = writings(LESSONS.B23, "sau", [paper("05", "sau", { "phantu.bangchung": "Em đổi ý." }), paper("06", "sau", { "phantu.bangchung": " em  đổi ý. " }), paper("07", "sau", { "phantu.bangchung": "Mẫu 800 hạt lệch ít." }), paper("08", "sau", { "phantu.bangchung": "  " })]);
  assert.equal(first.id, "phantu.bangchung");
  assert.equal(first.count, 3);
  assert.deepEqual(first.answers.map(a => a.who), [["05", "06"], ["07"]]);
});

test("mọi ô tự viết của học sinh đều hiện được trên bảng tổng hợp", () => {
  for (const lesson of LESSON_LIST) for (const stage of ["truoc", "trong", "sau"] as const) {
    const prompts = lesson.blocks.filter(b => b.stage === stage).flatMap(b => b.type === "reflect" || b.type === "ask" || b.type === "activity" ? b.prompts.map(p => `${b.id}.${p.id}`) : b.type === "infographic" ? [`${b.id}.ghichu`] : []);
    const all = Object.fromEntries(prompts.map(id => [id, "một câu"]));
    const shown = writings(lesson, stage, [{ ...paper("01", "sau", all), lesson: lesson.code, stage }]).map(w => w.id);
    for (const id of prompts) assert.ok(shown.includes(id), `${lesson.code} ${id}`);
  }
});

test("lớp mẫu có dự đoán trái ngược nhau và bài viết sau giờ để xem thử", () => {
  const latest = latestSubmissions(sampleClass()), polls = predictions(LESSONS.B23, "truoc", latest);
  assert.equal(polls.length, 3);
  for (const poll of polls) assert.ok(poll.options.filter(o => o.who.length >= 3).length >= 2, poll.prompt);
  assert.deepEqual(writings(LESSONS.B23, "sau", latest).map(w => w.id), ["infographic.ghichu", "soloi.visao", "phantu.bangchung", "phantu.gioihan", "phantu.tieptheo"]);
});

test("tên lớp gõ kiểu nào cũng về một dạng", () => {
  for (const typed of ["12A1", "12a1", "12 a1", "lớp 12A1", "Lớp 12a1 "]) assert.equal(tidyClass(typed), "12A1");
  assert.equal(tidyClass("lop12a1"), "12A1");
  assert.equal(tidyClass("12-Lý"), "12-LÝ");
});
