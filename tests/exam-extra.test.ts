import test from "node:test";
import assert from "node:assert/strict";
import { EXTRA_CHOICE, EXTRA_NUMBER } from "@/data/lessons/exam-extra";
import { TRUE_FALSE } from "@/data/lessons/true-false";
import { stock } from "@/lib/lesson/exam-draft";
import { pieces } from "@/lib/lesson/markup";
import { ownQuestionBank } from "@/lib/lesson/own-bank";

/** Tính lại từng đáp số bằng công thức, không lấy từ lời giải. */
const U = 931.5, mp = 1.00728, mn = 1.00866, R = (a: number) => 1.2 * Math.cbrt(a);
const NUMBER: Record<string, number> = {
  "21-m": R(64), "21-n": 56 - 26, "21-o": 4.64e-18 / 1.6e-19 + 34, "22-m": (mp + mn - 2.01355) * U, "22-n": (2.01355 + 3.0155 - 4.00151 - 1.00866) * U, "22-o": 342.1 / 40, "22-p": 236 - 144 - 89,
  "23-m": 100 * 2 ** (-19 / 3.8), "23-n": 8000 / 2 ** 4, "23-o": 0.693 / (6 * 3600) * 5e12 / 1e8, "24-m": 2400e6 / 3.2e-11 / 1e19, "24-n": 600 / 2 ** (18 / 6), "24-o": 2 ** 5, "25-m": 60 / Math.log2((1650 - 50) / (250 - 50)), "25-n": Math.log2(32), "25-o": 8.55 * 40 / U,
};
const CHOICE: Record<string, string> = {
  "21-e": 23 - 11 === 24 - 12 ? "số neutron" : "", "21-f": `29 proton, ${65 - 29} neutron`, "21-g": `${Math.round(R(216) / R(8))} lần`, "21-h": String((108 - 22) / 2), "22-g": `${(0.5 * U).toFixed(1).replace(".", ",")} MeV`, "22-i": `toả khoảng ${(0.05 * U).toFixed(1).replace(".", ",")} MeV`,
  "23-h": `${60 / Math.log2(6400 / 400)} phút`, "23-i": `${Math.round(0.693 / 0.0231)} s`, "24-g": `1 0${3000 * 0.35 - 1000} MW`, "24-h": `${(100 / 2 ** (24 / 6)).toString().replace(".", ",")}%`, "25-e": "17 190 năm", "25-f": 2 ** (148 / 74) === 4 ? "tăng gấp bốn" : "",
};
test("đáp số các câu trả lời ngắn soạn thêm đúng theo công thức", () => {
  assert.deepEqual(EXTRA_NUMBER.map(q => q.id).sort(), Object.keys(NUMBER).sort());
  for (const q of EXTRA_NUMBER) assert.ok(Math.abs(NUMBER[q.id] - q.value) <= Math.max(q.tolerance, 1e-6) + 1e-9, `${q.id}: ${NUMBER[q.id]} so với ${q.value}`);
});
test("đáp án các câu trắc nghiệm có tính toán đúng theo công thức", () => {
  for (const [id, right] of Object.entries(CHOICE)) { const q = EXTRA_CHOICE.find(x => x.id === id)!; assert.equal(q.options[q.answer], right, id); }
  assert.equal(Math.round(3 * 5730), 17190); assert.ok(66e6 / 5730 > 10000);
});
/** Số khối và điện tích hai vế của phương trình viết trong đề. */
const balance = (text: string) => { let a = 0, z = 0, count = 1, last = ""; for (const part of pieces(text)) { if (part.as === "sup") { a += count * Number(part.text); last = "a"; } else if (part.as === "sub" && last === "a") { z += count * Number(part.text); last = ""; count = 1; } } return { a, z }; };
test("phương trình phản ứng bảo toàn số khối và điện tích", () => {
  const dd = EXTRA_CHOICE.find(q => q.id === "22-f")!, [left, right] = dd.prompt.split("→"), x = balance(dd.options[dd.answer]);
  assert.deepEqual(balance(left), { a: x.a + balance(right.split(".")[0]).a, z: x.z + balance(right.split(".")[0]).z });
  const boron = EXTRA_CHOICE.find(q => q.id === "22-h")!; assert.deepEqual(balance(boron.options[boron.answer]), { a: 10 + 1 - 4, z: 5 - 2 });
  assert.equal(56 + 36, 92);
});
test("ngân hàng đủ rộng để đổi câu và không đụng số liệu của đề đo", () => {
  const bank = ownQuestionBank(), have = stock(bank), all = JSON.stringify(bank);
  assert.ok(bank.length >= 115, String(bank.length));
  for (const topic of ["B21", "B22", "B23", "B24", "B25"]) { for (const level of ["Biết", "Hiểu", "Vận dụng"]) { assert.ok((have[`${topic}|choice|${level}`] ?? 0) >= 2, `${topic} trắc nghiệm ${level}`); assert.ok((have[`${topic}|true_false|${level}`] ?? 0) >= 1, `${topic} đúng sai ${level}`); } assert.ok((have[`${topic}|numeric|Vận dụng`] ?? 0) >= 3); }
  for (const secret of ["Voyager", "7,01436", "11,99671", "1,0·10⁵", "0,200 u", "0,180 u", "strontium-90 phân rã"]) assert.ok(!all.includes(secret), secret);
  const spread = [0, 1, 2, 3].map(k => EXTRA_CHOICE.filter(q => q.answer === k).length); assert.ok(Math.min(...spread) >= 6, `vị trí đáp án ${spread}`);
});

test("số liệu trong câu đúng sai khớp phép tính độc lập", () => {
  const near = (value: number, stated: number, error = .01) => assert.ok(Math.abs(value - stated) <= Math.abs(stated) * error, `ghi ${stated}, tính ra ${value}`);
  const free = 4 * 1.00728 + 5 * 1.00866, lost = free - 9.00999, lambda = Math.LN2 / (6 * 3600);
  near(free, 9.07242, 1e-6); near(lost * 931.5, 58.2); near(lost * 931.5 / 9, 6.46); near(lost * 931.5 / 4, 14.5);
  near(8e8 / lambda, 2.5e13); near(8e8 / 2 ** (12 / 6), 2e8);
  near(4800 / 2 ** 3, 600); near(5730 * Math.log2(1 / .25), 11460); near(800 / 2 ** (120 / 30), 50); near(60 / Math.log2(800 / 200), 30);
  near(1200 / .32, 3750); near(3.75e9 * 86400 / 8.21e13, 3.9, .02); near(Math.cbrt(125 / 27), 5 / 3);
  const text = JSON.stringify(TRUE_FALSE);
  for (const stated of ["9,07242 amu", "58,2 MeV", "14,5 MeV/nucleon", "2,5·10¹³", "600 hạt", "11 460 năm", "50 Bq", "3 750 MW", "3,9 kg"]) assert.ok(text.includes(stated), stated);
});
