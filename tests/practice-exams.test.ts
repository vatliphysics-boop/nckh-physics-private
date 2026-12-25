import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cauCua, DE, tongDiem } from "../scripts/de-luyen-tap/de.mjs";
import { trangDapAn, trangDe } from "../scripts/de-luyen-tap/trang.mjs";

test("bốn đề luyện tập đủ ba phần, đúng mười điểm, đủ mức độ và không dồn đáp án", () => {
  for (const de of DE) {
    const parts = cauCua(de), all = Object.values(parts).flat();
    assert.equal(tongDiem(de), 10, de.id);
    assert.equal(new Set(all.map(q => q.id)).size, all.length, `${de.id}: trùng câu`);
    for (const topic of de.id.startsWith("mid") ? ["B21", "B22", "B23"] : ["B21", "B22", "B23", "B24", "B25"]) assert.ok(all.filter(q => q.topic === topic).length >= 3, `${de.id} ${topic}`);
    for (const level of ["Biết", "Hiểu", "Vận dụng"]) assert.ok(all.filter(q => q.level === level).length / all.length >= .2, `${de.id} ${level}`);
    for (const index of [0, 1, 2, 3]) assert.ok(parts.choice.filter(q => q.answer === index).length <= Math.ceil(parts.choice.length * .4), `${de.id}: ${"ABCD"[index]} quá nhiều`);
    assert.ok(parts.true_false.some(q => !q.statements![0].answer) && parts.true_false.some(q => q.statements![0].answer), `${de.id}: ý a lúc nào cũng như nhau`);
  }
});

test("hai mã đề cùng loại không chung câu nào", () => {
  for (const kind of ["midterm", "final"]) { const [a, b] = DE.filter(de => de.id.startsWith(kind)).map(de => Object.values(de.cau).flat()); assert.deepEqual(a.filter(id => b.includes(id)), [], kind); }
});

test("tệp đang cho tải khớp với ngân hàng câu hỏi", () => {
  for (const de of DE) for (const [name, page] of [[de.id, trangDe(de)], [`${de.id}-answers`, trangDapAn(de)]] as const) assert.equal(readFileSync(`public/learning/exams/${name}.html`, "utf8"), page, `${name}: chạy lại scripts/de-luyen-tap/xuat.mjs`);
});
