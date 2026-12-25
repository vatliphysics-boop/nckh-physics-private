import test from "node:test";
import assert from "node:assert/strict";
import { LESSONS } from "@/data/lessons/all";
import { classLink, decodeSubmissions, deploymentId, encodeSubmission, latestSubmissions, spssCsv, summarize, validateSubmission, csv, type Submission } from "@/lib/lesson/submission";

const make = (over: Partial<Submission> = {}): Submission => ({
  v: 1, id: "abc12345", lesson: "B23", stage: "truoc", klass: "12A1", student: "07", at: "2027-03-01T01:00:00.000Z",
  first: { "quiz.q1": "0", "quiz.q2": "0" }, last: { "quiz.q1": "2", "quiz.q2": "0", "hoi.cauhoi": "Vì sao 10 hạt hay lệch?" }, ...over,
});

test("mã kết quả đi một vòng vẫn nguyên vẹn, đọc được giữa tin nhắn", async () => {
  const code = await encodeSubmission(make());
  const other = await encodeSubmission(make({ id: "zzz99999", student: "Bình-08" }));
  const { submissions, damaged } = await decodeSubmissions(`Thưa cô em nộp bài ạ\n${code}\nCảm ơn cô, "${other}",12A1`);
  assert.equal(damaged, 0);
  assert.deepEqual(submissions[0], make());
  assert.equal(submissions[1].student, "Bình-08");
});

test("mã bị cắt hoặc sửa thì báo hỏng, không nhận nhầm", async () => {
  const code = await encodeSubmission(make());
  assert.deepEqual(await decodeSubmissions(code.slice(0, 40)), { submissions: [], damaged: 1 });
  const middle = Math.floor(code.length / 2);
  const flipped = code.slice(0, middle) + (code[middle] === "A" ? "B" : "A") + code.slice(middle + 1);
  assert.equal((await decodeSubmissions(flipped)).submissions.length, 0);
  assert.equal((await decodeSubmissions(flipped)).damaged, 1);
});

test("từ chối dữ liệu sai cấu trúc", () => {
  assert.equal(validateSubmission({ ...make(), lesson: "B99" }), null);
  assert.equal(validateSubmission({ ...make(), student: "<b>x</b>" }), null);
  assert.equal(validateSubmission({ ...make(), last: { "a b": "x" } }), null);
  assert.equal(validateSubmission({ ...make(), at: "hôm nay" }), null);
});

test("chỉ nhận địa chỉ Apps Script, không nhận nơi khác", () => {
  const id = "AKfycbx1234567890abcdefghijklmnop";
  assert.equal(deploymentId(id), id);
  assert.equal(deploymentId(`https://script.google.com/macros/s/${id}/exec`), id);
  for (const bad of ["https://evil.example/macros/s/" + id + "/exec", `http://script.google.com/macros/s/${id}/exec`, `https://script.google.com/macros/s/${id}/dev`, "abc", "javascript:alert(1)"]) assert.equal(deploymentId(bad), null, bad);
  assert.equal(classLink("https://web.test", "B23", "truoc", "12A1", id), `https://web.test/bai-hoc/B23?giai-doan=truoc&lop=12A1&nop=${id}`);
});

test("nộp lại nhiều lần: giữ bản đầu, tính theo bản cuối, không đếm trùng", () => {
  const second = make({ id: "def67890", at: "2027-03-01T02:00:00.000Z", first: { "quiz.q1": "2", "quiz.q3": "3" }, last: { "quiz.q1": "2", "quiz.q3": "3" } });
  const latest = latestSubmissions([second, make(), make()]);
  assert.equal(latest.length, 1);
  assert.equal(latest[0].attempts, 2);
  assert.equal(latest[0].first["quiz.q1"], "0", "câu trả lời đầu tiên không bị ghi đè");
  const { stats, students } = summarize(LESSONS.B23, "truoc", latest);
  const q1 = stats.find(s => s.id === "quiz.q1")!;
  assert.deepEqual([q1.answered, q1.wrongFirst, q1.wrongLast], [1, 1, 0]);
  assert.equal(q1.topWrong[0].text, "Ngắn lại, vì hạt nhân chuyển động nhanh hơn");
  assert.equal(students[0].rightLast, 2);
});

test("CSV cho SPSS có một dòng mỗi học sinh và không chạy được công thức lạ", () => {
  const latest = latestSubmissions([make(), make({ id: "hs0000002", student: "08" })]);
  const lines = spssCsv(LESSONS.B23, "truoc", latest).trim().split("\r\n");
  assert.equal(lines.length, 3);
  assert.equal(new Set(lines.map(l => l.split(",").length)).size, 1);
  assert.match(csv([["=HYPERLINK(\"x\")", "-5", "a,b"]]), /"'=HYPERLINK\(""x""\)",-5,"a,b"/);
});

test("số lần hỏi trợ lí đi theo bài nộp của đúng chặng và có cột riêng cho SPSS", async () => {
  const { helperKey, spssCsv, stageAnswers, readableRow } = await import("@/lib/lesson/submission");
  const { LESSONS } = await import("@/data/lessons/all");
  const all = { [helperKey("truoc")]: "3", [helperKey("trong")]: "9", "hoi.cauhoi": "Vì sao lệch?" };
  const last = stageAnswers(LESSONS.B23, "truoc", all);
  assert.deepEqual(last, { "trogiup.truoc": "3", "hoi.cauhoi": "Vì sao lệch?" });
  const one = { v: 1 as const, id: "mot-lan-nop", lesson: "B23" as const, stage: "truoc" as const, klass: "12A1", student: "07", at: "2027-03-01T01:00:00.000Z", first: last, last, attempts: 1 };
  const [head, row] = spssCsv(LESSONS.B23, "truoc", [one]).replace(/^\uFEFF/, "").split(/\r?\n/);
  const at = head.split(",").findIndex(name => name.replace(/"/g, "") === "so_lan_hoi_tro_li");
  assert.ok(at > 0);
  assert.equal(row.split(",")[at].replace(/"/g, ""), "3");
  assert.match(readableRow(LESSONS.B23, one).writing, /hỏi trợ lí 3 lần/);
});
