/** Vẽ khung hình bài giảng 3D bằng Chromium chạy ngầm. PHIM_TOOLS=… node ve.mjs H21 tap 1,5,9 ra.jpg  hoặc  node ve.mjs H21 doan <khung đầu> <khung cuối> ra.mp4 */
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FPS3 } from "./chung.mjs";
const goc = path.join(path.dirname(fileURLToPath(import.meta.url)), "../.."), tools = process.env.PHIM_TOOLS, [code, kieu, ...con] = process.argv.slice(2), LOAI = { ".mjs": "text/javascript", ".js": "text/javascript", ".html": "text/html" };
const { chromium } = createRequire(path.join(execFileSync("npm", ["root", "-g"]).toString().trim(), "x.js"))("playwright");
const sv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]), f = u.startsWith("/three/") ? path.join(goc, "node_modules", u) : u.startsWith("/phong/") ? path.join(tools, "film/fonts", u.slice(7)) : path.join(goc, u); try { r.writeHead(200, { "content-type": LOAI[path.extname(f)] ?? "application/octet-stream" }).end(readFileSync(f)); } catch { r.writeHead(404).end(); } });
await new Promise(ok => sv.listen(0, "127.0.0.1", ok));
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), t = await b.newPage(); t.on("pageerror", e => { console.error("LỖI", e.message, e.stack?.split("\n").slice(1, 4).join(" | ")); process.exit(1); }); t.on("console", m => { if (m.type() === "error" || /THREE\.\w+: (?!.*PCFSoft)/.test(m.text())) console.error(m.text().slice(0, 400)); });
const zoom = kieu === "tap" ? Number(process.env.ZOOM ?? .5) : 1.5; await t.goto(`http://127.0.0.1:${sv.address().port}/scripts/phim-3d/may.html?code=${code}&zoom=${zoom}`); await t.waitForFunction("window.xong", null, { timeout: 20000 });
await t.evaluate(x => window.nap(x), JSON.parse(readFileSync(process.env.TRUC ?? path.join(tools, "out", code, "timeline.json"), "utf8")));
const lay = async (T, n) => Buffer.from(await t.evaluate(([T, n]) => window.khung(T, n), [T, n]), "base64");
if (kieu === "tap") {
  const gio = con[0].split(",").map(Number), cot = Number(process.env.COLS ?? 3), tam = mkdtempSync(path.join(os.tmpdir(), "h-")); for (const [i, T] of gio.entries()) writeFileSync(path.join(tam, `${String(i).padStart(3, "0")}.jpg`), await lay(T, .92));
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-framerate", "1", "-i", path.join(tam, "%03d.jpg"), "-vf", `tile=${Math.min(cot, gio.length)}x${Math.ceil(gio.length / cot)}`, "-frames:v", "1", "-q:v", "3", con[1]]);
} else {
  const [a, z] = con.map(Number), ff = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS3), "-i", "-", "-an", "-c:v", "libx264", "-threads", "2", "-preset", "slow", "-crf", "26", "-profile:v", "high", "-level", "4.1", "-refs", "4", "-pix_fmt", "yuv420p", "-g", String(FPS3 * 5), "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709", con[2]], { stdio: ["pipe", "inherit", "inherit"] }), het = new Promise((ok, bad) => ff.on("close", c => c ? bad(new Error(`ffmpeg ${c}`)) : ok())), t0 = Date.now();
  for (let i = a; i < z; i++) { if (!ff.stdin.write(await lay(i / FPS3, .95))) await new Promise(ok => ff.stdin.once("drain", ok)); if ((i - a) % 240 === 239) console.log(`${code} khung ${i + 1 - a}/${z - a}, ${((Date.now() - t0) / (i + 1 - a)).toFixed(0)} ms/khung`); }
  ff.stdin.end(); await het;
}
await b.close(); sv.close();
