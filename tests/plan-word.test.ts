import test from "node:test";
import assert from "node:assert/strict";
import { Packer } from "docx";
import JSZip from "jszip";
import { LESSON_LIST, LESSONS } from "@/data/lessons/all";
import { pieces } from "@/lib/lesson/markup";
import { answersOf, defaultItems, planDocument } from "@/lib/lesson/plan-word";

test("chỉ số trên và chỉ số dưới tách đúng", () => {
  assert.deepEqual(pieces("E_lk = Δm·c², x₀e^(–λt)"), [{ text: "E" }, { text: "lk", as: "sub" }, { text: " = Δm·c" }, { text: "2", as: "sup" }, { text: ", x" }, { text: "0", as: "sub" }, { text: "e" }, { text: "−λt", as: "sup" }]);
  assert.deepEqual(pieces("tb_hoc"), [{ text: "tb_hoc" }]);
});

test("bàn soạn tạo được bản Word cho cả năm bài, đúng hoạt động đã chọn", async () => {
  for (const lesson of LESSON_LIST) {
    const items = defaultItems(lesson).slice(0, 4);
    const file = await Packer.toBuffer(await planDocument(lesson, items, { school: "Trường thử", teacher: "", klass: "12A1", date: "", note: "phòng không có wifi", paper: true, answers: true }));
    const xml = await (await JSZip.loadAsync(file)).file("word/document.xml")!.async("string"), text = xml.replace(/<[^>]+>/g, "").replace(/&quot;/g, '"');
    assert.ok(text.includes("Trường thử") && text.includes("phòng không có wifi"));
    for (const item of items) assert.ok(text.includes(item.title.replace(/&/g, "&amp;")), `${lesson.code}: ${item.title}`);
    assert.ok(!text.includes(defaultItems(lesson).at(-1)!.title), "hoạt động đã bỏ không được xuất hiện");
  }
  assert.deepEqual(answersOf(LESSONS.B23.blocks.find(b => b.id === "quiz")!), ["1C, 2A, 3D, 4B, 5B, 6C."]);
});
