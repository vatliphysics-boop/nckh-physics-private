/** Thu lời cho bài giảng 3D. PHIM_TOOLS=<thư mục công cụ> node thu-giong.mjs H21 [H22…] */
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { speechOf } from "../phim-hoat-hinh/canh.mjs";
import { GIONG, phim } from "./chung.mjs";
const cho = path.dirname(fileURLToPath(import.meta.url)), tools = process.env.PHIM_TOOLS;
for (const code of process.argv.slice(2)) {
  const ra = path.join(tools, "out", code); mkdirSync(ra, { recursive: true });
  writeFileSync(path.join(ra, "lines.json"), JSON.stringify(speechOf(await phim(code)).map(l => ({ ...l, who: GIONG[l.who] ?? l.who }))));
  execFileSync(path.join(tools, "voxcpm/env/bin/python"), [path.join(cho, "../phim-hoat-hinh/giong.py"), tools, path.join(ra, "lines.json"), path.join(tools, "out/giong-vox")], { stdio: "inherit" });
  copyFileSync(path.join(tools, "out/giong-vox/voices.json"), path.join(ra, "voices.json")); console.log(code, "xong lời");
}
