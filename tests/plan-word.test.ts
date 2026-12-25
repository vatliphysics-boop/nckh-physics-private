import test from "node:test";
import assert from "node:assert/strict";
import { Packer } from "docx";
import JSZip from "jszip";
import { LESSON_LIST, LESSONS } from "@/data/lessons/all";
import { pieces } from "@/lib/lesson/markup";
import { CHOT } from "@/data/lessons/chot";
import { answersOf, defaultItems, keyPoints, planDocument } from "@/lib/lesson/plan-word";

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

test("bản Word tự soạn có phần chốt kiến thức của đúng các hoạt động giữ lại", async () => {
  for (const lesson of LESSON_LIST) {
    const all = defaultItems(lesson), inClass = all.filter(i => i.place.startsWith("t") && i.place !== "truoc"), kept = inClass.slice(0, 2);
    assert.equal(keyPoints(lesson, all).flatMap(n => n.lines).length, Object.values(CHOT[lesson.code]).flat().length, `${lesson.code}: đủ mọi ý chốt, không lặp`);
    const file = await Packer.toBuffer(await planDocument(lesson, kept, { school: "", teacher: "", klass: "", date: "", note: "", paper: false, answers: true }));
    const xml = await (await JSZip.loadAsync(file)).file("word/document.xml")!.async("string"), text = xml.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<");
    for (const line of keyPoints(lesson, kept).flatMap(n => n.lines)) assert.ok(text.includes(pieces(line).map(x => x.text).join("")), `${lesson.code}: ${line}`);
    const answers = kept.some(i => i.answers.length), heads = ["IV. Chốt kiến thức, học sinh ghi vở", ...(answers ? ["V. Đáp án"] : []), `${answers ? "VI" : "V"}. Điều chỉnh sau bài dạy`].map(h => text.indexOf(h));
    assert.ok(heads.every((at, i) => at > 0 && at > (heads[i - 1] ?? 0)), `${lesson.code}: số thứ tự các mục`);
  }
});
