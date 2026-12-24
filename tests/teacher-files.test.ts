import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import JSZip from "jszip";
import { LESSONS } from "@/data/lessons/all";
import { LESSON_PLANS, PROJECT_FILES } from "@/components/teacher/plans";
import { SAMPLE_HALF_LIVES, samplePoints } from "@/lib/lesson/decays";
import { LESSON_CODES } from "@/lib/lesson/types";

/** Bỏ khác biệt về cách ghi chỉ số để so chữ trên web với chữ trong Word. */
const flat = (text: string) => text.normalize("NFKC").replace(/\^\(([^)]*)\)|_\(([^)]*)\)/g, "$1$2").replace(/_(?=[A-Za-z])/g, "").replace(/−/g, "–").replace(/\s+/g, "");
const xmlText = async (file: string) => {
  const zip = await JSZip.loadAsync(readFileSync(`public${file}`));
  const xml = await zip.file("word/document.xml")!.async("string");
  return xml.replace(/<\/w:p>/g, "\n").replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&apos;/g, "'").replace(/&amp;/g, "&");
};
const wordText = async (file: string) => flat(await xmlText(file));

test("mỗi bài có đúng một giáo án và một phụ lục, mọi tệp mời tải đều có thật", () => {
  assert.deepEqual(LESSON_PLANS.map(p => p.lesson), [...LESSON_CODES]);
  const offered = [...LESSON_PLANS.flatMap(p => [p.file, p.appendix]), ...PROJECT_FILES.map(f => f.file)];
  for (const file of offered) assert.ok(existsSync(`public${file}`), file);
  const left = readdirSync("public/giao-vien").filter(name => name.endsWith(".docx") && !offered.includes(`/giao-vien/${name}`));
  assert.deepEqual(left, [], "còn tệp Word cũ không được dẫn tới");
});

test("số hoạt động, số phút trên web trùng với giáo án; mỗi tiết đủ 45 phút", async () => {
  for (const plan of LESSON_PLANS) {
    const lesson = LESSONS[plan.lesson], text = await xmlText(plan.file);
    assert.equal(plan.periods, lesson.periods, plan.lesson);
    const minutes = new Map([...text.matchAll(/^Hoạt động (\d\.\d)(?: và (\d\.\d))?\. .*\((\d+) phút\)$/gm)].flatMap(m => [m[1], m[2]].filter(Boolean).map(act => [act, Number(m[3])] as const)));
    const inClass = [...minutes].filter(([act]) => act.startsWith("2.")).reduce((sum, [, n]) => sum + n, 0);
    assert.equal(inClass, 45 * plan.periods, `${plan.lesson}: tổng số phút trên lớp`);
    for (const block of lesson.blocks) {
      if (block.extra) continue;
      assert.ok(block.act && minutes.has(block.act), `${plan.lesson}: “${block.title}” chưa có hoạt động trong giáo án`);
      if (block.stage === "trong") assert.equal(block.minutes, minutes.get(block.act), `${plan.lesson}, hoạt động ${block.act}: số phút`);
    }
  }
});

test("mỗi phiếu học tập có rubric chấm đủ từng câu", async () => {
  for (const plan of LESSON_PLANS) {
    const text = await xmlText(plan.file), rubrics = text.slice(text.indexOf("\n2. Rubric"));
    const sheets = [...text.matchAll(/^PHIẾU HỌC TẬP SỐ (\d)\./gm)].map(m => ({ so: m[1], at: m.index }));
    assert.ok(sheets.length >= 1 && /Rubric \d\. Năng lực tự học/.test(rubrics) && /Rubric 1\. Nhiệm vụ trước giờ học/.test(rubrics) && /Rubric \d\. Phiếu phản tư/.test(rubrics), plan.lesson);
    sheets.forEach(({ so, at }, i) => {
      const end = Math.min(text.indexOf("Bước 1. Chuyển giao", at), sheets[i + 1]?.at ?? Infinity), asked = [...text.slice(at, end).matchAll(/^Câu (\d) \(/gm)].map(m => m[1]);
      const from = rubrics.indexOf(`Phiếu học tập số ${so} `); assert.ok(from > 0, `${plan.lesson}: thiếu rubric cho phiếu số ${so}`);
      const next = rubrics.slice(from).search(/\nRubric \d/), part = rubrics.slice(from, next < 0 ? undefined : from + next);
      const scored = /dùng chung cho/.test(part) ? asked : [...part.matchAll(/^Câu ([\d, ]+)/gm)].flatMap(m => m[1].match(/\d/g) ?? []);
      assert.deepEqual([...new Set(scored)].sort(), asked, `${plan.lesson}, phiếu số ${so}: câu có trong rubric`);
    });
  }
});

test("phụ lục khớp với web: hoạt động, câu hỏi, thẻ và đáp án", async () => {
  for (const plan of LESSON_PLANS) {
    const text = await wordText(plan.appendix);
    for (const block of LESSONS[plan.lesson].blocks) {
      if (block.extra) continue;
      assert.ok(text.includes(flat(block.title)), `Phụ lục ${plan.lesson} thiếu “${block.title}”`);
      if (block.type === "exercises") for (const item of block.items) assert.ok(text.includes(flat(item.solution)), `Phụ lục ${plan.lesson}: lời giải “${item.title}” đã cũ, chạy lại scripts/giao-an/xuat.mjs`);
      if (block.type === "sort") for (const card of block.cards) assert.ok(text.includes(flat(card.text)), `Phụ lục ${plan.lesson} thiếu thẻ “${card.text}”`);
      if (block.type === "cases") for (const item of block.items) assert.ok(text.includes(flat(item.options[item.answer])), `Phụ lục ${plan.lesson}: ${item.id}`);
      if (block.type === "video") for (const stop of block.checkpoints) assert.ok(text.includes(flat(stop.prompt)), `Phụ lục ${plan.lesson}: điểm dừng ${stop.id}`);
    }
  }
});

test("bảng số liệu in trong phụ lục bài 23 trùng với web", async () => {
  const text = await wordText(LESSON_PLANS.find(p => p.lesson === "B23")!.appendix);
  for (const [group, halfLife] of Object.entries(SAMPLE_HALF_LIVES)) assert.ok(text.includes(`${group}${samplePoints(Number(group)).map(p => p.y).join("")}${halfLife}`), `Nhóm ${group}`);
});

test("bản phương án trên web không lộ đề đo và đáp án", async () => {
  const text = await wordText("/giao-vien/phuong-an-thuc-nghiem-su-pham.docx");
  assert.ok(text.includes(flat("không kèm đề TH, VL và đáp án")));
  for (const secret of ["Voyager", "strontium-90", "7,01436", "11,99671", "693 Bq"]) assert.ok(!text.includes(flat(secret)), secret);
});
