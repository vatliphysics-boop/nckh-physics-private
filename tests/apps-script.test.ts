import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { LESSONS } from "@/data/lessons/all";
import { decodeSubmissions, encodeSubmission, readableRow, summarize, latestSubmissions, type Submission } from "@/lib/lesson/submission";
import { lessonGradables } from "@/lib/lesson/scoring";
import { collect, newKey, readFailure, readLink, scriptWithKey, takeLink } from "@/lib/lesson/sheet";

/** Bảng tính giả, đủ những hàm đoạn mã dùng tới. Chưa thay được việc thử trên Google Sheet thật. */
function fakeSheets(key = "") {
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
    Utilities: { sleep() {} },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (text: string) => ({ setMimeType: () => ({ text }) }) },
  });
  vm.runInContext(key ? scriptWithKey(readFileSync("public/giao-vien/nop-bai.gs", "utf8"), key) : readFileSync("public/giao-vien/nop-bai.gs", "utf8"), context);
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

test("bảng tổng hợp đọc được cột mã khi có khoá, học sinh thì không", async () => {
  const key = newKey(), { rows, post } = fakeSheets(key), all = await Promise.all(["01", "02", "03"].map(n => body(n)));
  for (const b of all) post(b);
  assert.match(key, /^[A-Za-z0-9]{24}$/); assert.notEqual(newKey(), key);
  for (const wrong of [undefined, "", "sai", key.slice(0, 23)]) assert.deepEqual([post({ read: true, key: wrong }).ok, post({ read: true, key: wrong }).codes], [false, undefined]);
  assert.deepEqual(post({ read: true, key, from: 2 }), { ok: true, codes: all.map(b => b.code), next: 5, more: false });
  assert.deepEqual(post({ read: true, key, from: 5 }), { ok: true, codes: [], next: 5 });
  post(await body("04")); assert.equal(post({ read: true, key, from: 5 }).codes.length, 1);
  assert.equal(rows.length, 5, "đọc thì không ghi thêm dòng nào");
  /* Đoạn mã thầy cô tự tải về chưa có khoá: không đọc được qua web. */
  const plain = fakeSheets(); plain.post(await body("01")); assert.equal(plain.post({ read: true, key: "" }).ok, false);
});
test("web lấy hết các dòng rồi lần sau chỉ hỏi phần mới", async () => {
  const key = newKey(), { post } = fakeSheets(key), asked: number[] = [], ask = async (request: { from: number }) => { asked.push(request.from); return post(request); };
  for (let i = 1; i <= 4; i++) post(await body(String(i).padStart(2, "0")));
  const first = await collect(ask, key); assert.deepEqual([first.codes.length, first.next], [4, 6]);
  assert.deepEqual((await collect(ask, key, first.next)).codes, []); post(await body("05")); assert.equal((await collect(ask, key, first.next)).codes.length, 1);
  assert.deepEqual(asked, [2, 6, 6]);
  await assert.rejects(collect(ask, newKey()), (error: Error) => /[Kk]hoá/.test(readFailure(error)));
  /* Bảng tính dán từ trước khi có chức năng này sẽ trả lời kiểu cũ. */
  await assert.rejects(collect(async () => ({ ok: false, error: "Lớp hoặc mã học sinh chưa hợp lệ." }), key), (error: Error) => /bản cũ/.test(readFailure(error)));
});
test("link mang khoá sang máy khác nằm sau dấu thăng, không gửi lên máy chủ", () => {
  const key = newKey(), link = readLink("https://web.vn", { deployment: "AKfycb_abc-123456789012345678901234567890", key }), at = new URL(link);
  assert.equal(at.search, ""); assert.ok(!at.pathname.includes(key));
  assert.deepEqual(takeLink(at.hash), { deployment: "AKfycb_abc-123456789012345678901234567890", key }); assert.equal(takeLink("#khoa=x&bang=y"), null);
});
