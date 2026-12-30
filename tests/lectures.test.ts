import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import lectures from "@/data/lessons/lectures.json";
import lectures3d from "@/data/lessons/lectures-3d.json";
import { LESSON_LIST } from "@/data/lessons/all";
import type { TalkItem } from "@/lib/library/items";
import { OLD_ROUTES } from "@/lib/old-routes";

/** Độ dài video đọc thẳng từ hộp mvhd của tệp mp4. */
function seconds(path: string) {
  const file = readFileSync(path), at = file.indexOf("mvhd") + 4, long = file[at] === 1;
  return long ? Number(file.readBigUInt64BE(at + 24)) / file.readUInt32BE(at + 20) : file.readUInt32BE(at + 16) / file.readUInt32BE(at + 12);
}
const stamp = (text: string) => text.trim().split(":").reduce((sum, part) => sum * 60 + Number(part), 0);

for (const lesson of LESSON_LIST) for (const id of ["3d", "bang"] as const) test(`bài giảng ${lesson.code}, bản ${id}: tệp, các phần và phụ đề khớp nhau`, () => {
  const block = lesson.blocks.find(b => b.type === "clip")!, version = block.versions.find(v => v.id === id)!, talk = (id === "3d" ? lectures3d : lectures)[lesson.code], length = seconds(`public${version.src}`);
  assert.ok(Math.abs(length - talk.seconds) < .5, `tệp dài ${length} giây, tệp số liệu ghi ${talk.seconds}`);
  assert.ok(talk.seconds > 90 && talk.seconds < 240, "bài giảng ngắn, dưới bốn phút");
  assert.ok(Math.abs(seconds(`public${version.light}`) - length) < .3 && statSync(`public${version.light}`).size < statSync(`public${version.src}`).size * .6, "bản nhẹ dài bằng và nhẹ hơn hẳn"); assert.ok(existsSync(`public${version.poster}`));
  assert.deepEqual(version.parts, talk.parts); assert.ok(talk.parts.length >= 6 && new Set(talk.parts.map(p => p.name)).size === talk.parts.length);
  talk.parts.forEach((part, i) => assert.ok(part.at > (talk.parts[i - 1]?.at ?? 0) && part.at < talk.seconds - 5, part.name));
  assert.ok(talk.parts.some(p => /Đến lượt em/.test(p.name)) && talk.parts.at(-1)!.name === "Chốt lại", "có chỗ cho em tự làm và có phần chốt");
  const cues = readFileSync(`public${version.captions}`, "utf8").split(/\n\n/).filter(c => c.includes("-->")).map(c => { const [, time, ...text] = c.split("\n"), [from, to] = time.split("-->").map(stamp); return { from, to, text: text.join(" ") }; });
  assert.ok(cues.length > 25); cues.forEach((cue, i) => { assert.ok(cue.text.trim() && cue.to > cue.from && cue.to <= talk.seconds, cue.text); if (i) assert.ok(cue.from >= cues[i - 1].from, cue.text); });
  /* Bấm tới một phần thì không rơi vào giữa câu của phần trước. */
  for (const part of talk.parts) assert.ok(!cues.some(c => c.from < part.at - .1 && c.to > part.at + .1), part.name);
});

test("hai bản bài giảng của một bài có kịch bản khác nhau", () => {
  for (const { code } of LESSON_LIST) {
    const lines = ["bai-giang-3d", "bai-giang"].map(kho => new Set(readFileSync(`public/videos/${kho}/${code.toLowerCase()}.vi.vtt`, "utf8").split("\n").filter(l => l.length > 25 && !l.includes("-->")).map(l => l.toLowerCase())));
    const same = [...lines[0]].filter(l => lines[1].has(l) && !/dừng video|đến lượt em|tới lượt em/.test(l)); assert.ok(same.length <= 2, `${code}: ${same.join(" | ")}`);
  }
});
test("kho chỉ có video trọn bài, không có đoạn cắt ra từ video khác", () => {
  assert.ok(!existsSync("public/kho/doan")); const items = [21, 22, 23, 24, 25].flatMap(b => Object.values(JSON.parse(readFileSync(`public/kho/a${b - 20}.json`, "utf8")) as Record<string, TalkItem>));
  assert.equal(items.length, 10);
  for (const item of items) { assert.ok(Math.abs(seconds(`public${item.tep}`) - item.giay) <= 1, item.ten); for (const file of [item.nhe, item.bia, item.phuDe]) assert.ok(existsSync(`public${file}`), file); assert.ok(item.phan.length >= 6 && item.hoi.length > 20 && item.goiY.length > 20); }
});

test("năm video bài giảng cũ đã bỏ, link cũ mở ra bài giảng mới", () => {
  assert.ok(!existsSync("public/videos/nuclear-lessons"));
  for (const old of [".mp4", ".vi.vtt", ".jpg"]) assert.ok(OLD_ROUTES.some(r => r.source === `/videos/nuclear-lessons/:bai(b2[1-5])${old}` && r.destination.startsWith("/videos/bai-giang/:bai")), old);
});
