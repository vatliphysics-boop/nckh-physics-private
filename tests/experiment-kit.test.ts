import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { TH, TH_OF_LESSON } from "@/data/lessons/tu-hoc";

/** Tệp soạn tài liệu viết bằng JavaScript, nên khai kiểu ở đây. */
const KIT = "../scripts/giao-an/bo-cong-cu.mjs";
const { MA_TRAN, THE_HIEN } = await import(KIT) as { MA_TRAN: Record<string, string[]>; THE_HIEN: Record<string, Record<string, [string, string]>> };

test("bảng kiểm từng bài ghi đúng các biểu hiện mà giáo án nhắm tới, ở hoạt động có thật", () => {
  for (const [bai, codes] of Object.entries(TH_OF_LESSON)) {
    const shown = THE_HIEN[bai], plan = readFileSync(`scripts/giao-an/bai-${bai.slice(1)}.mjs`, "utf8");
    assert.deepEqual(Object.keys(shown).sort(), [...codes].sort(), bai);
    for (const [code, [text, where]] of Object.entries(shown)) {
      assert.ok(text.length > 20, `${bai} ${code}: thiếu mô tả`);
      for (const act of where.split(", ")) assert.ok(plan.includes(`so: "${act}"`), `${bai} ${code}: giáo án không có hoạt động ${act}`);
    }
  }
});
test("mỗi biểu hiện tự học đều có phiếu hỏi, phiếu sản phẩm và bài kiểm tra; mười lăm câu phiếu hỏi dùng hết, không trùng", () => {
  assert.deepEqual(Object.keys(MA_TRAN).sort(), Object.keys(TH).sort());
  const asked = Object.values(MA_TRAN).flatMap(([items]) => items.split(", ").map(Number)).sort((a, b) => a - b);
  assert.deepEqual(asked, Array.from({ length: 15 }, (_, i) => i + 1));
});
test("bộ công cụ có đề đo và đáp án nên không nằm trong thư mục công khai", () => {
  assert.ok(existsSync("docs/thuc-nghiem/bo-cong-cu-thuc-nghiem-su-pham.docx"));
  assert.ok(!readdirSync("public", { recursive: true }).some(name => String(name).includes("bo-cong-cu")));
});
