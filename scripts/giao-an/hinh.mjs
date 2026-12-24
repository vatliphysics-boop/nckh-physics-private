/** Vẽ hình cho giáo án: dải ảnh phim, lưới đồ thị, đồ thị đáp án. PHIM_TOOLS=<thư mục công cụ phim> node --import ../test-resolver.mjs hinh.mjs */
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { H, Pen, W } from "../phim-hoat-hinh/hinh.mjs";
import { drawFrame } from "../phim-hoat-hinh/canh.mjs";
import measured from "@/data/sgk-b25-table-25-1.json";
import { samples, SAMPLE_TIMES } from "./tu-bai-hoc.mjs";
const tools = process.env.PHIM_TOOLS, here = path.dirname(fileURLToPath(import.meta.url)), { createCanvas, GlobalFonts } = createRequire(path.join(tools, "film/x.js"))("@napi-rs/canvas");
for (const [f, n] of [["BVP-400", "BVP"], ["BVP-600", "BVP"], ["BVP-700", "BVP"], ["Phudu-800", "Phudu"], ["Noto-600", "Noto"], ["NotoMath", "NotoMath"]]) GlobalFonts.registerFromPath(path.join(tools, "film/fonts", `${f}.ttf`), n);
const save = (canvas, name) => { writeFileSync(path.join(here, "hinh", name), canvas.toBuffer("image/png")); console.log(name, canvas.width, canvas.height); };
for (const [code, times] of [["B21", [23, 64.4, 86, 103]], ["B22", [25.5, 53.5, 94, 127]], ["B23", [28, 36.6, 172.6, 323]], ["B24", [43.5, 62, 111, 137]], ["B25", [17, 31.4, 65, 116]]]) {
  const { film } = await import(`../phim-hoat-hinh/phim/${code.toLowerCase()}.mjs`), tl = JSON.parse(readFileSync(path.join(tools, "out", code, "timeline.json"), "utf8")), z = .5, one = createCanvas(W * z, H * z), pen = new Pen(one.getContext("2d")), strip = createCanvas(W * z * 4 + 36, H * z), g = strip.getContext("2d"); pen.zoom = z; g.fillStyle = "#fff"; g.fillRect(0, 0, strip.width, strip.height);
  times.forEach((t, i) => { drawFrame(pen, film, tl, t); g.drawImage(one, i * (W * z + 12), 0); }); save(strip, `phim-${code.toLowerCase()}.png`);
}
const sheet = (w, h) => { const c = createCanvas(w, h), g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); return [c, new Pen(g)]; };
/** Đồ thị N(t) hoặc H(t): lưới trống cho phiếu, có đường cho đáp án. */
function graph(name, { maxX, stepX, maxY, stepY, xLabel, yLabel, points, T, start }) {
  const [c, p] = sheet(1500, 900), X = 130, Y = 800, w = 1300, h = 700, px = x => X + x / maxX * w, py = y => Y - y / maxY * h;
  for (let x = 0; x <= maxX; x += stepX / 5) p.path([[px(x), Y], [px(x), Y - h]], null, { line: x % stepX ? "#dfe5e2" : "#aab6b3", width: x % stepX ? 1.5 : 2.5 }); for (let y = 0; y <= maxY; y += stepY / 5) p.path([[X, py(y)], [X + w, py(y)]], null, { line: y % stepY ? "#dfe5e2" : "#aab6b3", width: y % stepY ? 1.5 : 2.5 });
  p.path([[X, Y - h - 20], [X, Y], [X + w + 20, Y]], null, { line: "#15211f", width: 5 }); for (let x = 0; x <= maxX; x += stepX) p.text(String(x), px(x), Y + 42, { size: 30 }); for (let y = stepY; y <= maxY; y += stepY) p.text(String(y), X - 14, py(y) + 10, { size: 30, align: "right" }); p.text(xLabel, X + w, Y + 88, { size: 32, align: "right" }); p.text(yLabel, X + 6, Y - h - 34, { size: 32, align: "left" });
  if (T) { p.curve(x => [px(x), py(start * 2 ** (-x / T))], 0, maxX, "#b8361d", 6, 160); p.path([[X, py(start / 2)], [px(T), py(start / 2)], [px(T), Y]], null, { line: "#15211f", width: 4, dash: [16, 12] }); p.text(`T ≈ ${T} s`, px(T) + 16, py(start / 2) - 18, { size: 34, align: "left", weight: 700 }); } for (const [x, y] of points ?? []) p.circle(px(x), py(y), 10, "#15211f"); save(c, name);
}
const one = samples()[0];
graph("luoi-n.png", { maxX: 240, stepX: 30, maxY: 800, stepY: 100, xLabel: "thời gian (s)", yLabel: "số hạt còn lại" });
graph("dap-an-n.png", { maxX: 240, stepX: 30, maxY: 800, stepY: 100, xLabel: "thời gian (s)", yLabel: "số hạt còn lại", points: SAMPLE_TIMES.map((t, i) => [t, one.counts[i]]), T: one.T, start: 800 });
graph("luoi-h.png", { maxX: 360, stepX: 60, maxY: 160, stepY: 20, xLabel: "thời gian (s)", yLabel: "H (Bq)" });
graph("dap-an-h.png", { maxX: 360, stepX: 60, maxY: 160, stepY: 20, xLabel: "thời gian (s)", yLabel: "H (Bq)", points: measured.map(m => [m.t, m.h]), T: 39, start: 151 });
/** Năng lượng liên kết riêng theo số khối, số liệu AME2020. Phiếu in dùng khi không có Hình 22.3 của sách. */
{
  const data = [["²H", 2, 1.11], ["⁶Li", 6, 5.33], ["⁴He", 4, 7.07], ["⁹Be", 9, 6.46], ["¹²C", 12, 7.68], ["¹⁶O", 16, 7.98], ["", 24, 8.26], ["", 28, 8.45], ["", 40, 8.55], ["⁵⁶Fe", 56, 8.79], ["", 84, 8.72], ["", 98, 8.64], ["", 120, 8.5], ["", 138, 8.39], ["", 152, 8.24], ["", 184, 8.01], ["", 197, 7.92], ["", 209, 7.85], ["", 232, 7.62], ["²³⁸U", 238, 7.57]];
  const [c, p] = sheet(1500, 860), X = 130, Y = 760, w = 1300, h = 660, px = a => X + a / 250 * w, py = e => Y - e / 10 * h;
  for (let a = 0; a <= 250; a += 10) p.path([[px(a), Y], [px(a), Y - h]], null, { line: a % 50 ? "#e8eceb" : "#c5cecb", width: 2 }); for (let e = 0; e <= 10; e++) p.path([[X, py(e)], [X + w, py(e)]], null, { line: e % 2 ? "#e8eceb" : "#c5cecb", width: 2 });
  p.path([[X, Y - h - 16], [X, Y], [X + w + 16, Y]], null, { line: "#15211f", width: 5 }); for (let a = 0; a <= 250; a += 50) p.text(String(a), px(a), Y + 42, { size: 30 }); for (let e = 2; e <= 10; e += 2) p.text(String(e), X - 14, py(e) + 10, { size: 30, align: "right" });
  p.text("số khối A", X + w, Y + 86, { size: 32, align: "right" }); p.text("năng lượng liên kết riêng (MeV/nucleon)", X + 6, Y - h - 34, { size: 32, align: "left" });
  p.path(data.filter(d => d[0] !== "⁴He").map(([, a, e]) => [px(a), py(e)]), null, { line: "#1f5fae", width: 5 }); const at = { "²H": [20, 12, "left"], "⁴He": [16, -92, "center"], "¹⁶O": [22, 42, "left"], "⁵⁶Fe": [0, -26, "center"], "²³⁸U": [0, -26, "center"] }; p.path([[px(4), py(7.07)], [px(4) + 10, py(7.07) - 82]], null, { line: "#15211f", width: 2.5 });
  for (const [name, a, e] of data) { p.circle(px(a), py(e), 9, "#15211f"); if (at[name]) p.text(name, px(a) + at[name][0], py(e) + at[name][1], { size: 32, align: at[name][2], weight: 700 }); } save(c, "lien-ket-rieng.png");
}
/** Sơ đồ nhà máy điện hạt nhân, lấy từ phim bài 24. */
{ const { film } = await import("../phim-hoat-hinh/phim/b24.mjs"), tl = JSON.parse(readFileSync(path.join(tools, "out", "B24", "timeline.json"), "utf8")), c = createCanvas(W, H), pen = new Pen(c.getContext("2d")); pen.zoom = 1; drawFrame(pen, film, tl, 43.5); save(c, "nha-may.png"); }
{ const [c, p] = sheet(420, 420); p.trefoil(210, 210, 3.2); save(c, "bien.png"); }
