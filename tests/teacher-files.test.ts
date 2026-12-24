import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import JSZip from "jszip";
import { LESSONS } from "@/data/lessons/all";
import { LESSON_PLANS, TEACHER_FILES } from "@/components/teacher/plans";
import { SAMPLE_HALF_LIVES, samplePoints } from "@/lib/lesson/decays";
import type { Block } from "@/lib/lesson/types";

/** Bỏ khác biệt về cách ghi chỉ số để so chữ trên web với chữ trong Word. */
const flat = (text: string) => text.normalize("NFKC").replace(/\^\(([^)]*)\)|_\(([^)]*)\)/g, "$1$2").replace(/_(?=[A-Za-z])/g, "").replace(/−/g, "–").replace(/\s+/g, "");
const wordText = async (file: string) => {
  const zip = await JSZip.loadAsync(readFileSync(`public${file}`));
  const xml = await zip.file("word/document.xml")!.async("string");
  return flat(xml.replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&apos;/g, "'").replace(/&amp;/g, "&"));
};
const taughtIn = (plan: number, code: string, block: Block) => block.stage === "trong" && (code !== "B22" || (plan === 1 ? block.period !== 3 : block.period === 3));

test("mọi tệp trang Giáo viên mời tải đều có thật", () => {
  for (const { file } of TEACHER_FILES) assert.ok(existsSync(`public${file}`), file);
});

test("giáo án khớp với web: đủ hoạt động trên lớp, câu hỏi và đáp án", async () => {
  for (const plan of LESSON_PLANS) {
    const text = await wordText(plan.file);
    for (const code of plan.lessons) for (const block of LESSONS[code].blocks) {
      if (!taughtIn(plan.number, code, block)) continue;
      assert.ok(text.includes(flat(block.title.replace(/\?$/, ""))), `Giáo án ${plan.number} thiếu hoạt động “${block.title}”`);
      if (block.type === "exercises") for (const item of block.items) {
        assert.ok(text.includes(flat(item.solution)), `Giáo án ${plan.number}: lời giải “${item.title}” đã cũ, chạy lại scripts/giao-an/xuat.mjs`);
      }
      if (block.type === "sort") for (const card of block.cards) assert.ok(text.includes(flat(card.text)), `Giáo án ${plan.number} thiếu thẻ “${card.text}”`);
      if (block.type === "cases") for (const item of block.items) assert.ok(text.includes(flat(item.options[item.answer])), `Giáo án ${plan.number}: ${item.id}`);
    }
  }
});

test("bảng số liệu in trong giáo án 2 trùng với web", async () => {
  const text = await wordText(LESSON_PLANS[1].file);
  for (const [group, halfLife] of Object.entries(SAMPLE_HALF_LIVES)) assert.ok(text.includes(`${group}${samplePoints(Number(group)).map(p => p.y).join("")}${halfLife}`), `Nhóm ${group}`);
});

test("bản phương án trên web không lộ đề đo và đáp án", async () => {
  const text = await wordText("/giao-vien/phuong-an-thuc-nghiem-su-pham.docx");
  assert.ok(text.includes(flat("không kèm đề TH, VL và đáp án")));
  for (const secret of ["Voyager", "strontium-90", "7,01436", "11,99671", "693 Bq"]) assert.ok(!text.includes(flat(secret)), secret);
});
