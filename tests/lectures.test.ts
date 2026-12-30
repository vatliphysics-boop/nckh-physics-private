import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import lectures from "@/data/lessons/lectures.json";
import { LESSON_LIST } from "@/data/lessons/all";
import { OLD_ROUTES } from "@/lib/old-routes";

/** Độ dài video đọc thẳng từ hộp mvhd của tệp mp4. */
function seconds(path: string) {
  const file = readFileSync(path), at = file.indexOf("mvhd") + 4, long = file[at] === 1;
  return long ? Number(file.readBigUInt64BE(at + 24)) / file.readUInt32BE(at + 20) : file.readUInt32BE(at + 16) / file.readUInt32BE(at + 12);
}
const stamp = (text: string) => text.trim().split(":").reduce((sum, part) => sum * 60 + Number(part), 0);

for (const lesson of LESSON_LIST) test(`bài giảng ${lesson.code}: tệp, các phần và phụ đề khớp nhau`, () => {
  const block = lesson.blocks.find(b => b.type === "clip")!, talk = lectures[lesson.code], length = seconds(`public${block.src}`);
  assert.ok(Math.abs(length - talk.seconds) < .5, `tệp dài ${length} giây, lectures.json ghi ${talk.seconds}`);
  assert.ok(talk.seconds > 120 && talk.seconds < 240, "bài giảng ngắn, hai tới bốn phút");
  assert.ok(Math.abs(seconds(`public${block.light}`) - length) < .3 && statSync(`public${block.light}`).size < statSync(`public${block.src}`).size * .6, "bản nhẹ dài bằng và nhẹ hơn hẳn");
  assert.deepEqual(block.parts, talk.parts); assert.ok(talk.parts.length >= 6 && new Set(talk.parts.map(p => p.name)).size === talk.parts.length);
  talk.parts.forEach((part, i) => assert.ok(part.at > (talk.parts[i - 1]?.at ?? 0) && part.at < talk.seconds - 5, part.name));
  assert.ok(talk.parts.some(p => /Đến lượt em/.test(p.name)) && talk.parts.at(-1)!.name === "Chốt lại", "có chỗ cho em tự làm và có phần chốt");
  const cues = readFileSync(`public${block.captions}`, "utf8").split(/\n\n/).filter(c => c.includes("-->")).map(c => { const [, time, ...text] = c.split("\n"), [from, to] = time.split("-->").map(stamp); return { from, to, text: text.join(" ") }; });
  assert.ok(cues.length > 25); cues.forEach((cue, i) => { assert.ok(cue.text.trim() && cue.to > cue.from && cue.to <= talk.seconds, cue.text); if (i) assert.ok(cue.from >= cues[i - 1].from, cue.text); });
  /* Bấm tới một phần thì không rơi vào giữa câu của phần trước. */
  for (const part of talk.parts) assert.ok(!cues.some(c => c.from < part.at - .1 && c.to > part.at + .1), part.name);
});

test("đoạn trích bài giảng: đủ tệp hình, tiếng, phụ đề, và phụ đề nằm gọn trong đoạn", () => {
  const clips = (JSON.parse(readFileSync("scripts/kho/nguon/doan-phim.json", "utf8")) as { tep: string; giay: number; loi?: true; ten: string }[]), talks = clips.filter(c => c.loi);
  assert.ok(talks.length > 30);
  for (const clip of clips) { const file = `public${clip.tep}`, length = seconds(file); assert.ok(Math.abs(length - clip.giay) <= .6, `${clip.ten}: tệp ${length} giây, ghi ${clip.giay}`); assert.ok(existsSync(file.replace(".mp4", ".webp")), clip.ten); }
  for (const clip of talks) { const cues = [...readFileSync(`public${clip.tep.replace(".mp4", ".vtt")}`, "utf8").matchAll(/([\d:.]+) --> ([\d:.]+)\n(.+)/g)]; assert.ok(cues.length >= 3, clip.ten); for (const [, from, to, text] of cues) assert.ok(stamp(from) < stamp(to) && stamp(to) <= clip.giay + 1 && text.trim(), clip.ten); }
  const kept = new Set(clips.map(c => c.tep.split("/").at(-1)!.replace(".mp4", ""))); for (const file of readdirSync("public/kho/doan")) assert.ok(kept.has(file.split(".")[0]), `tệp thừa: ${file}`);
});

test("năm video bài giảng cũ đã bỏ, link cũ mở ra bài giảng mới", () => {
  assert.ok(!existsSync("public/videos/nuclear-lessons"));
  for (const old of [".mp4", ".vi.vtt", ".jpg"]) assert.ok(OLD_ROUTES.some(r => r.source === `/videos/nuclear-lessons/:bai(b2[1-5])${old}` && r.destination.startsWith("/videos/bai-giang/:bai")), old);
});
