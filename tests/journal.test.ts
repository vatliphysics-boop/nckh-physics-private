import assert from "node:assert/strict";
import test from "node:test";
import { LESSON_LIST, LESSONS } from "@/data/lessons/all";
import { TH, TH_OF_LESSON } from "@/data/lessons/tu-hoc";
import { evidenceOf, journalOf, mistakesOf, traceOf } from "@/lib/lesson/journal";
import { markKey, marksCsv, parseMarks } from "@/lib/lesson/marks";
import { requiredIds } from "@/lib/lesson/scoring";
import { SAMPLE_CLASS, sampleClass } from "@/lib/lesson/sample-class";
import { decodeSubmissions, encodeSubmission, stageAnswers, stageTrace, type Submission } from "@/lib/lesson/submission";

const lesson = LESSONS.B23;
/* Câu q5 (đáp án 1): sai hai lần rồi đúng. Câu q6 (đáp án 2): sai và để nguyên. q2 đúng ngay. */
const work = {
  first: { "muctieu.dieu": "1", "muctieu.dat": "Em giải lại được bài iodine-131.", "quiz.q5": "3", "quiz.q6": "0", "quiz.q2": "0", "hoi.cauhoi": "Vì sao 10 hạt hay lệch? Em đã thử chia đôi.", "phantu.dat": "1" },
  last: { "muctieu.dieu": "1", "muctieu.dat": "Em giải lại được bài iodine-131.", "quiz.q5": "1", "quiz.q6": "0", "quiz.q2": "0", "hoi.cauhoi": "Vì sao 10 hạt hay lệch? Em đã thử chia đôi.", "phantu.dat": "1", "soloi.cau": "quiz.q5", "soloi.visao": "Em chia đều 100 cho 3.", "baitap.iot.goiy": "2", "baitap.iot": "3,69", "trogiup.truoc": "3" },
  tries: { "quiz.q5": 3, "quiz.q6": 1, "quiz.q2": 1 }, days: {},
};

test("mỗi bài mở đầu bằng đặt mục tiêu và có sổ lỗi ngay trước phần phản tư", () => {
  for (const l of LESSON_LIST) {
    const before = l.blocks.filter(b => b.stage === "truoc" && !b.extra), after = l.blocks.filter(b => b.stage === "sau" && !b.extra).map(b => b.type);
    assert.equal(before[0].type, "goal", `${l.code}: bước đầu tiên`);
    assert.equal(after.indexOf("mistakes") + 1, after.indexOf("reflect"), `${l.code}: sổ lỗi đứng ngay trước phản tư`);
    assert.ok(l.goals.length >= 3);
    for (const b of l.blocks) if (b.type === "goal" || b.type === "mistakes") assert.equal(requiredIds(b).length, 2);
  }
});

test("nhật kí ghi đúng câu từng sai, bản sửa và số lần chọn lại", () => {
  const list = mistakesOf(lesson, work);
  assert.deepEqual(list.map(m => [m.id, m.fixed, m.tries]), [["quiz.q5", true, 3], ["quiz.q6", false, 1]]);
  assert.equal(list[0].before, "50%"); assert.equal(list[0].after, "12,5%");
  const j = journalOf(lesson, { ...work, days: { quiz: "2027-03-01" } });
  assert.equal(j.goal?.text, lesson.goals[1]); assert.equal(j.goal?.result, "Đạt một phần");
  assert.deepEqual([j.graded, j.rightFirst, j.rightLast], [4, 2, 3]);
  assert.equal(j.chosen?.mistake?.id, "quiz.q5"); assert.match(j.chosen!.why, /chia đều/);
  assert.equal(j.help.asked, 3); assert.deepEqual(j.help.hints, [{ title: "Iodine-131 chữa bệnh tuyến giáp", count: 2 }]);
});

test("mục tiêu tự ghi được lấy đúng chữ của em, chưa đặt thì để trống", () => {
  const own = { "muctieu.dieu": "khac", "muctieu.khac": "Tự vẽ được đồ thị phân rã", "muctieu.dat": "Vẽ xong trong 10 phút" };
  assert.equal(journalOf(lesson, { first: own, last: own, tries: {}, days: {} }).goal?.text, "Tự vẽ được đồ thị phân rã");
  assert.equal(journalOf(lesson, { first: {}, last: {}, tries: {}, days: {} }).goal, null);
});

test("minh chứng chỉ bày đúng chỉ báo của giáo án, không tự cho điểm", () => {
  for (const l of LESSON_LIST) {
    const list = evidenceOf(l, { first: {}, last: {}, tries: {}, days: {} });
    assert.deepEqual(list.map(e => e.code), TH_OF_LESSON[l.code]);
    assert.ok(list.every(e => e.quotes.length === 0), `${l.code}: chưa làm gì thì không có minh chứng`);
  }
  const mine = Object.fromEntries(evidenceOf(lesson, work).map(e => [e.code, e.quotes.join(" ")]));
  assert.match(mine.TH1, /iodine-131/); assert.match(mine.TH6, /Làm 1\/4 bài, đúng khi nộp 1/); assert.match(mine.TH7, /Sai lần đầu 2 câu, đã sửa đúng 1, còn sai 1/);
  assert.match(mine.TH9, /Em chia đều/); assert.match(mine.TH10, /Hỏi trợ lí 3 lần/);
});

test("số lần chọn lại và ngày học đi theo bài nộp; bài nộp cũ vẫn đọc được", async () => {
  const all = { ...work, days: Object.fromEntries([...Object.keys(work.last), "quiz.q1", "quiz.q3", "quiz.q4"].map((id, i) => [id, i < 4 ? "2027-03-01" : "2027-03-02"])), last: { ...work.last, "quiz.q1": "2", "quiz.q3": "3", "quiz.q4": "1" } };
  const trace = stageTrace(lesson, "truoc", all);
  assert.deepEqual(trace.tries, { "quiz.q5": 3 }); assert.equal(trace.days?.quiz, "2027-03-02"); assert.equal(trace.days?.muctieu, "2027-03-01"); assert.equal(trace.days?.hoi, undefined);
  const base: Submission = { v: 1, id: "abc-123456", lesson: "B23", stage: "truoc", klass: "12A1", student: "07", at: "2027-03-02T12:00:00.000Z", first: stageAnswers(lesson, "truoc", all.first), last: stageAnswers(lesson, "truoc", all.last) };
  const [fresh] = (await decodeSubmissions(await encodeSubmission({ ...base, ...trace }))).submissions, [old] = (await decodeSubmissions(await encodeSubmission(base))).submissions;
  assert.deepEqual(fresh.tries, trace.tries); assert.deepEqual(fresh.days, trace.days);
  assert.equal(old.tries, undefined); assert.equal(traceOf([old]).last["quiz.q5"], "1");
  /* Mục thêm sau bị hỏng thì bỏ mục đó, không mất cả bài. */
  const [odd] = (await decodeSubmissions(await encodeSubmission({ ...base, tries: { "quiz.q5": -2 }, days: { quiz: "hôm qua" } }))).submissions;
  assert.equal(odd.tries, undefined); assert.equal(odd.days, undefined); assert.equal(odd.last["quiz.q5"], "1");
});

test("lớp mẫu có đủ mục tiêu, sổ lỗi; lỗi em chọn là lỗi em từng mắc", () => {
  const all = sampleClass(), after = all.filter(s => s.stage === "sau");
  assert.ok(after.length > 10);
  for (const s of after) {
    const mine = traceOf(all.filter(x => x.student === s.student)), j = journalOf(lesson, mine);
    assert.ok(j.goal?.text && j.goal.sign && j.goal.result, `mã ${s.student}: mục tiêu`);
    assert.ok(mine.last["soloi.cau"] === "khong" || j.chosen?.mistake, `mã ${s.student}: lỗi đã chọn phải nằm trong danh sách`);
  }
});

test("điểm tự học xuất đúng cột, bỏ dữ liệu sai dạng", () => {
  const raw = { [markKey("12A1", "07", "B23")]: { TH1: "3", TH6: "NA", TH99: "2", TH7: "5" }, hong: { TH1: "1" }, [markKey("12A1", "02", "B23")]: { TH9: "4" } };
  const marks = parseMarks(raw);
  assert.deepEqual(marks, { "12A1|07|B23": { TH1: "3", TH6: "NA" }, "12A1|02|B23": { TH9: "4" } });
  const lines = marksCsv(marks, "GV1").replace("\uFEFF", "").trim().split("\r\n");
  assert.equal(lines[0], `nguoi_cham,lop,ma_hs,bai,${Object.keys(TH).join(",")}`);
  assert.equal(lines[1], "GV1,12A1,02,B23,,,,,,,,,4,"); assert.equal(lines[2], "GV1,12A1,07,B23,3,,,,,NA,,,,");
  assert.ok(!SAMPLE_CLASS.includes("|"));
});
