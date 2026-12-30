/** Trục thời gian của bài giảng 3D. PHIM_TOOLS=… node truc.mjs H21 [tam]. Thêm chữ tam: chưa có giọng thì ước lượng độ dài từng câu để xem hình trước. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compile, speechOf } from "../phim-hoat-hinh/canh.mjs";
import { phim } from "./chung.mjs";
export async function truc(code, tam) {
  const film = await phim(code), ra = path.join(process.env.PHIM_TOOLS, "out", code), f = path.join(ra, "voices.json"); mkdirSync(ra, { recursive: true });
  const voices = !tam || existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : Object.fromEntries(speechOf(film).map(l => { const seconds = .5 + (l.say ?? l.text).split(" ").length * .235; return [l.id, { seconds, file: "", env: Array.from({ length: Math.ceil(seconds * 30) }, (_, i) => .5 + .5 * Math.sin(i * .9)) }]; }));
  const tl = compile(film, voices); writeFileSync(path.join(ra, "timeline.json"), JSON.stringify(tl)); return { film, tl, ra };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const { tl } = await truc(process.argv[2], process.argv[3]); console.log(process.argv[2], `${Math.floor(tl.seconds / 60)}'${Math.round(tl.seconds % 60)}"`, tl.scenes.map((s, i) => `${i}: ${s.start.toFixed(1)}–${s.end.toFixed(1)}`).join("  ")); }
