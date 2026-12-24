import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { LESSONS } from "@/data/lessons/all";
import { decodeSubmissions, encodeSubmission, readableRow, summarize, latestSubmissions, type Submission } from "@/lib/lesson/submission";
import { lessonGradables } from "@/lib/lesson/scoring";

/** Bảng tính giả, đủ những hàm đoạn mã dùng tới. Chưa thay được việc thử trên Google Sheet thật. */
function fakeSheets() {
  const rows: unknown[][] = [];
  let locked = false;
  const sheet = {
    getLastRow: () => rows.length, getMaxRows: () => 1000, setFrozenRows() {},
    appendRow: (row: unknown[]) => { assert.ok(locked || rows.length === 0, "chỉ ghi khi đã giữ khoá"); rows.push(row); },
    getRange: (row: number, column: number, height: number, width: number) => ({ setNumberFormat() {}, getValues: () => rows.slice(row - 1, row - 1 + height).map(r => r.slice(column - 1, column - 1 + width)) }),
  };
  let exists = false;
  const context = vm.createContext({
    LockService: { getScriptLock: () => ({ waitLock: () => { locked = true; }, releaseLock: () => { locked = false; } }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => exists ? sheet : null, insertSheet: () => { exists = true; return sheet; } }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (text: string) => ({ setMimeType: () => ({ text }) }) },
  });
  vm.runInContext(readFileSync("public/giao-vien/nop-bai.gs", "utf8"), context);
  const post = (body: unknown) => JSON.parse((context.doPost as (e: unknown) => { text: string })({ postData: { contents: typeof body === "string" ? body : JSON.stringify(body) } }).text);
  return { rows, post };
}
const items = lessonGradables(LESSONS.B23).filter(g => g.stage === "truoc");
async function body(student: string, over: Partial<Submission> = {}) {
  const answers = Object.fromEntries(items.map((g, i) => [g.id, String((i + Number(student.replace(/\D/g, "") || 1)) % 3)]));
  const s: Submission = { v: 1, id: `bai-${student}-${over.at ?? 1}`.replace(/[^a-z0-9-]/gi, "-"), lesson: "B23", stage: "truoc", klass: "12A1", student, at: "2027-03-01T01:00:00.000Z", first: answers, last: { ...answers, "hoi.cauhoi": "Vì sao 10 hạt hay lệch?" }, ...over };
  return { ...s, first: undefined, last: undefined, code: await encodeSubmission(s), view: readableRow(LESSONS.B23, s) };
}

test("45 học sinh nộp: đủ 45 dòng, gửi trùng không ghi thêm, cột mã đọc lại được", async () => {
  const { rows, post } = fakeSheets();
  const all = await Promise.all(Array.from({ length: 45 }, (_, i) => body(String(i + 1).padStart(2, "0"))));
  for (const b of all) assert.deepEqual(post(b), { ok: true });
  assert.equal(post(all[44]).repeated, true);
  assert.equal(rows.length, 46);
  assert.equal(rows[1][2], "01", "giữ số 0 ở đầu mã học sinh");
  assert.equal(rows[1][8], "Vì sao 10 hạt hay lệch?");
  const { submissions, damaged } = await decodeSubmissions(rows.slice(1).map(r => r[10]).join("\n"));
  assert.deepEqual([submissions.length, damaged], [45, 0]);
  assert.equal(summarize(LESSONS.B23, "truoc", latestSubmissions(submissions)).students.length, 45);
});

test("từ chối dữ liệu lạ và không để công thức chạy trong bảng tính", async () => {
  const { rows, post } = fakeSheets();
  const good = await body("07");
  assert.equal(post("{hỏng").ok, false);
  assert.equal(post({ ...good, student: "=1+1" }).ok, false);
  assert.equal(post({ ...good, lesson: "B99" }).ok, false);
  assert.equal(post({ ...good, code: "abc" }).ok, false);
  assert.equal(post({ ...good, view: { ...good.view, question: "=IMPORTXML(\"x\")" } }).ok, true);
  assert.equal(rows[1][8], "'=IMPORTXML(\"x\")");
});
