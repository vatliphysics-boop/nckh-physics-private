import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import films from "@/data/lessons/films.json";
import { LESSON_LIST } from "@/data/lessons/all";

/** Độ dài phim đọc thẳng từ hộp mvhd của tệp mp4. */
function seconds(path: string) {
  const file = readFileSync(path), at = file.indexOf("mvhd") + 4, long = file[at] === 1;
  return long ? Number(file.readBigUInt64BE(at + 24)) / file.readUInt32BE(at + 20) : file.readUInt32BE(at + 16) / file.readUInt32BE(at + 12);
}
const stamp = (text: string) => text.trim().split(":").reduce((sum, part) => sum * 60 + Number(part), 0);

for (const lesson of LESSON_LIST) test(`phim bài ${lesson.code}: tệp, mốc dừng và phụ đề khớp nhau`, () => {
  const block = lesson.blocks.find(b => b.type === "video")!;
  const timing = films[lesson.code], length = seconds(`public${block.src}`);
  assert.ok(Math.abs(length - timing.seconds) < .5, `tệp dài ${length} giây, films.json ghi ${timing.seconds}`);
  assert.ok(Math.abs(seconds(`public${block.light}`) - length) < .3, "bản nhẹ dài bằng bản đầy đủ");
  assert.ok(statSync(`public${block.light}`).size < statSync(`public${block.src}`).size * .6, "bản nhẹ phải nhẹ hơn hẳn");
  assert.deepEqual(Object.keys(timing.checkpoints), block.checkpoints.map(c => c.id), "đủ và đúng thứ tự câu hỏi nhúng");
  let last = 0;
  for (const point of block.checkpoints) { assert.ok(point.at > last && point.resume > point.at && point.resume < timing.seconds, point.id); last = point.resume; }
  const cues = readFileSync(`public${block.captions}`, "utf8").split(/\n\n/).filter(c => c.includes("-->")).map(c => { const [, time, ...text] = c.split("\n"); const [from, to] = time.split("-->").map(stamp); return { from, to, text: text.join(" ") }; });
  assert.ok(cues.length > 25);
  cues.forEach((cue, i) => { assert.ok(cue.text.trim() && cue.to > cue.from && cue.to <= timing.seconds, cue.text); if (i) assert.ok(cue.from >= cues[i - 1].from, cue.text); });
  assert.ok(block.parts.length >= 8 && new Set(block.parts.map(p => p.name)).size === block.parts.length); block.parts.forEach((part, i) => assert.ok(part.at > (block.parts[i - 1]?.at ?? 0) && part.at < timing.seconds - 5 && !cues.some(c => c.from < part.at - .1 && c.to > part.at + .1), `cảnh “${part.name}” rơi vào giữa câu`));
  for (const point of block.checkpoints) assert.ok(!cues.some(c => c.from < point.at - .2 && c.to > point.at + .2), `không cắt ngang lời ở ${point.id}`);
});

test("phim bài 23 dài 7–9 phút như Bảng 3 yêu cầu", () => assert.ok(films.B23.seconds >= 420 && films.B23.seconds <= 540));
