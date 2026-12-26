/** Vẽ hình cho bộ thẻ hạt nhân bằng bộ hình của phim, nền trong suốt, 360 × 360.
 * Chạy: PHIM_TOOLS=<thư mục công cụ phim> node scripts/kho/ve-hat-nhan.mjs   → public/kho/hat-nhan/*.webp */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { But, cum } from "../phim-hoat-hinh/khoi.mjs";

const tools = process.env.PHIM_TOOLS; if (!tools) throw new Error("đặt PHIM_TOOLS trước");
const { createCanvas } = createRequire(path.join(tools, "film/x.js"))("@napi-rs/canvas");
const goc = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), ra = path.join(goc, "public/kho/hat-nhan"), S = 360;
mkdirSync(ra, { recursive: true });
const ds = [...new Map(JSON.parse(readFileSync(path.join(goc, "scripts/kho/nguon/hat-nhan.json"), "utf8")).map(h => [`${h.kh}-${h.a}`, h])).values()];
let tong = 0;
for (const h of ds) {
  const to = createCanvas(S * 2, S * 2), p = new But(to.getContext("2d")); p.zoom = 2;
  p.g.scale(2, 2);
  p.nhan(S / 2, S / 2, h.a, h.z, Math.min(164, 44 * cum(h.a).R), { quay: h.a * .7, nghieng: .4, dau: h.a <= 20 });
  const nho = createCanvas(S, S), g = nho.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(to, 0, 0, S, S);
  const tep = nho.toBuffer("image/webp", 82); tong += tep.length; writeFileSync(path.join(ra, `${h.kh}-${h.a}.webp`), tep);
}
console.log(ds.length, "hình,", Math.round(tong / 1024), "KB");
if (process.argv[2]) { const cot = 11, o = 130, b = createCanvas(cot * o, Math.ceil(ds.length / cot) * o), g = b.getContext("2d"); g.fillStyle = "#17214a"; g.fillRect(0, 0, b.width, b.height); const { loadImage } = createRequire(path.join(tools, "film/x.js"))("@napi-rs/canvas"); for (const [i, h] of ds.entries()) g.drawImage(await loadImage(path.join(ra, `${h.kh}-${h.a}.webp`)), (i % cot) * o, Math.floor(i / cot) * o, o, o); writeFileSync(process.argv[2], b.toBuffer("image/png")); }
