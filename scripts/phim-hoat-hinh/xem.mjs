/** Bảng hình để soát: node xem.mjs B23 <từ cảnh> <đến cảnh> <ra.png>. Mỗi câu thoại lấy một hình, thêm hình ngay sau mỗi tiếng động lớn. */
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
const [code, a, b, target] = process.argv.slice(2), timeline = path.join(process.env.PHIM_TOOLS, "out", code, "timeline.json"), tl = JSON.parse(readFileSync(timeline, "utf8"));
const times = tl.scenes.slice(+a, +b + 1).flatMap(s => [...s.lines.map(l => l.start + (l.end - l.start) * .82), ...Object.entries(s.cues).filter(([k]) => !(process.env.SKIP ?? "").includes(k)).map(([, at]) => at + .42)]).sort((x, y) => x - y).filter((t, i, all) => !i || t - all[i - 1] > .5);
execFileSync("node", [path.join(path.dirname(fileURLToPath(import.meta.url)), "ve.mjs"), code, timeline, "tap", times.map(t => t.toFixed(2)).join(","), target], { stdio: "inherit" });
console.log(times.length, "hình");
