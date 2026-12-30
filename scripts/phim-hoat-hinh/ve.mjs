/** Vẽ khung hình. node ve.mjs <mã> <timeline.json> tap <giây,giây,…> <ra.png>  hoặc  node ve.mjs <mã> <timeline.json> doan <từ> <đến> <ra.mp4> */
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { But, H, W } from "./khoi.mjs";
import { FPS, drawFrame } from "./canh.mjs";

const tools = process.env.PHIM_TOOLS, { createCanvas, GlobalFonts } = createRequire(path.join(tools, "film/x.js"))("@napi-rs/canvas");
for (const [file, name] of [["BVP-400", "BVP"], ["BVP-600", "BVP"], ["BVP-700", "BVP"], ["Phudu-500", "Phudu"], ["Phudu-800", "Phudu"], ["Noto-600", "Noto"], ["NotoMath", "NotoMath"]]) GlobalFonts.registerFromPath(path.join(tools, "film/fonts", `${file}.ttf`), name);

/** Khung vẽ 1280 × 720, xuất ở 1920 × 1080. */
const ZOOM = 1.5, [code, timeline, mode, ...rest] = process.argv.slice(2);
const { film } = await import(`./phim/${code.toLowerCase()}.mjs`), tl = JSON.parse(readFileSync(timeline, "utf8"));
const make = zoom => { const canvas = createCanvas(W * zoom, H * zoom), p = new But(canvas.getContext("2d")); p.zoom = zoom; return [canvas, p]; };

if (mode === "tap") {
  const times = rest[0].split(",").map(Number), columns = Number(process.env.COLS ?? 4), zoom = Number(process.env.ZOOM ?? .5), rows = Math.ceil(times.length / columns), sheet = createCanvas(W * zoom * columns, H * zoom * rows), s = sheet.getContext("2d"), [canvas, p] = make(zoom);
  times.forEach((t, i) => { drawFrame(p, film, tl, t); s.drawImage(canvas, (i % columns) * W * zoom, Math.floor(i / columns) * H * zoom); s.fillStyle = "#000"; s.fillRect((i % columns) * W * zoom, Math.floor(i / columns) * H * zoom, 62, 18); s.fillStyle = "#fff"; s.font = "14px BVP"; s.fillText(t.toFixed(1), (i % columns) * W * zoom + 6, Math.floor(i / columns) * H * zoom + 14); });
  writeFileSync(rest[1], sheet.toBuffer("image/png"));
} else {
  const [from, to] = rest.map(Number), [canvas, p] = make(ZOOM);
  const ff = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W * ZOOM}x${H * ZOOM}`, "-r", String(FPS), "-i", "-", "-an", "-c:v", "libx264", "-threads", "1", "-preset", "medium", "-tune", "animation", "-crf", "28", "-profile:v", "high", "-level", "4.1", "-refs", "4", "-pix_fmt", "yuv420p", "-g", String(FPS * 5), "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-vf", "scale=out_color_matrix=bt709", rest[2]], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, bad) => ff.on("close", c => c ? bad(new Error(`ffmpeg ${c}`)) : ok()));
  for (let i = from; i < to; i++) { drawFrame(p, film, tl, i / FPS); if (!ff.stdin.write(Buffer.from(canvas.data()))) await new Promise(ok => ff.stdin.once("drain", ok)); }
  ff.stdin.end(); await done;
}
