/**
 * Ảnh động (GIF) của mười bốn thí nghiệm lịch sử, để thầy cô chèn vào PowerPoint, Word hay gửi Zalo.
 * PHIM_TOOLS=<thư mục công cụ dựng phim> node scripts/kho/anh-dong.mjs [mã,mã]
 */
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { But, H, M, W } from "../phim-hoat-hinh/khoi.mjs";
import { changCua, THI_NGHIEM, veThiNghiem } from "../phim-hoat-hinh/thi-nghiem.mjs";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, "../.."), tools = process.env.PHIM_TOOLS, ra = path.join(root, "public/kho/anh-dong"), { createCanvas, GlobalFonts } = createRequire(path.join(tools, "film/x.js"))("@napi-rs/canvas");
for (const [file, name] of [["BVP-400", "BVP"], ["BVP-600", "BVP"], ["BVP-700", "BVP"], ["Phudu-500", "Phudu"], ["Phudu-800", "Phudu"], ["Noto-600", "Noto"], ["NotoMath", "NotoMath"]]) GlobalFonts.registerFromPath(path.join(tools, "film/fonts", `${file}.ttf`), name);
const FPS = 12, RONG = 720, z = RONG / W, DAU = 76, CUOI = 156, CAO = Math.round((H + DAU + CUOI) * z / 2) * 2, nguoi = JSON.parse(readFileSync(path.join(here, "nguon/nha-khoa-hoc.json"), "utf8"));
mkdirSync(ra, { recursive: true });

/** Ngắt lời thành hai dòng vừa bề ngang. */
const ngat = (p, chu, co, max) => { const dong = [""]; for (const tu of chu.split(" ")) { const thu = `${dong.at(-1)} ${tu}`.trim(); if (p.dai(thu, co, 600) > max && dong.at(-1)) dong.push(tu); else dong[dong.length - 1] = thu; } return dong; };
async function lam(ma) {
  const canh = THI_NGHIEM[ma], ai = nguoi.find(x => x.ma === ma), canvas = createCanvas(RONG, CAO), g = canvas.getContext("2d"), p = new But(g), nenGoc = p.nen.bind(p), tep = path.join(ra, `${ma}.gif`);
  { const tinh = createCanvas(960, 540), v = new But(tinh.getContext("2d")); v.g.scale(.75, .75); veThiNghiem(v, ma, canh.tinh, 3 + canh.tinh, { nhat: false }); writeFileSync(path.join(ra, `${ma}.webp`), tinh.toBuffer("image/webp", 82)); } /* hình tĩnh cho bản in */
  p.nen = (c, _, seed) => nenGoc(c, 0, seed); /* nền đứng yên thì tệp nhẹ đi nhiều */
  const ff = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${RONG}x${CAO}`, "-r", String(FPS), "-i", "-", "-filter_complex", "[0:v]split[a][b];[a]palettegen=max_colors=96:stats_mode=full[c];[b][c]paletteuse=dither=none:diff_mode=rectangle", "-loop", "0", tep], { stdio: ["pipe", "inherit", "inherit"] }), xong = new Promise((ok, bad) => ff.on("close", c => c ? bad(new Error(`ffmpeg ${c}`)) : ok()));
  for (let i = 0; i < Math.round(canh.giay * FPS); i++) {
    const u = i / FPS; g.setTransform(z, 0, 0, z, 0, 0); p.rect(0, 0, W, H + DAU + CUOI, "#ffffff");
    g.save(); g.translate(0, DAU); g.beginPath(); g.rect(0, 0, W, H); g.clip(); veThiNghiem(p, ma, u, 3 + u, { nhat: false }); g.restore();
    p.rect(0, 0, W, DAU, M.ink); p.text(`${ai.ten}, ${ai.nam.replace("Khoảng", "khoảng")}`, 28, 52, { size: 38, weight: 700, color: "#ffffff", align: "left", max: 700 }); p.text(`${canh.loai}: ${canh.ten.toLowerCase().replace("α", "α").replace("uranium", "uranium")}`, W - 28, 52, { size: 32, weight: 600, color: "#ffd98a", align: "right", max: 520 });
    const loi = canh.chang[changCua(ma, u)][1]; let co = 38, dong = ngat(p, loi, co, W - 70); while (dong.length > 2 && co > 30) dong = ngat(p, loi, co -= 1, W - 70); dong.forEach((d, j) => p.text(d, W / 2, H + DAU + (dong.length > 2 ? 40 : dong.length > 1 ? 62 : 90) + j * co * 1.32, { size: co, weight: 600, color: M.ink }));
    if (!ff.stdin.write(Buffer.from(canvas.data()))) await new Promise(ok => ff.stdin.once("drain", ok));
  }
  ff.stdin.end(); await xong; console.log(ma, `${(statSync(tep).size / 1024).toFixed(0)} KB`);
}
for (const ma of process.argv[2]?.split(",") ?? Object.keys(THI_NGHIEM)) await lam(ma);
