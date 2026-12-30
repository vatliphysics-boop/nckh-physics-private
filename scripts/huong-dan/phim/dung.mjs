/** Dựng phim hướng dẫn một phút từ hình chụp thật và lời đọc.
 *  PHIM_TOOLS=<thư mục công cụ> node scripts/huong-dan/phim/dung.mjs <thư mục có hình của chup.mjs> [tam]
 *  tam: chỉ ra một tờ xem trước (tam.png), chưa cần lời đọc. Không có tam: thu lời, vẽ, ra public/giao-vien/huong-dan-nhanh.mp4 cùng phụ đề và hình bìa. */
import { execFileSync, spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { But, clamp, H, mix, mo, NEN, out, pop, W } from "../../phim-hoat-hinh/khoi.mjs";
import { CUOI, DAU, LOI, NGHI } from "./loi.mjs";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), tools = process.env.PHIM_TOOLS, [work, mode, from, to] = process.argv.slice(2), at = name => path.join(work, name), FPS = 30, Z = 1.5;
if (!tools || !work) throw new Error("Cần PHIM_TOOLS và thư mục hình.");
const { createCanvas, GlobalFonts, loadImage } = createRequire(path.join(tools, "film/x.js"))("@napi-rs/canvas");
for (const [file, name] of [["BVP-400", "BVP"], ["BVP-600", "BVP"], ["BVP-700", "BVP"], ["Phudu-500", "Phudu"], ["Phudu-800", "Phudu"], ["Noto-600", "Noto"], ["NotoMath", "NotoMath"]]) GlobalFonts.registerFromPath(path.join(tools, "film/fonts", `${file}.ttf`), name);

/* Bảng tra nhanh trong phim lấy thẳng từ tệp PDF đang có trên web. */
if (mode !== "doan") execFileSync("pdftoppm", ["-r", "110", "-png", "-singlefile", path.join(root, "public/giao-vien/bang-tra-nhanh.pdf"), at("tra")]);
if (mode !== "tam" && mode !== "doan") {
  writeFileSync(at("lines.json"), JSON.stringify(LOI.map((l, i) => ({ id: `hd-${i}`, who: "hd", cx: i === 0 || l.ket ? "moi" : "chi", text: l.chu, say: l.doc ?? l.chu }))));
  execFileSync(path.join(tools, "voxcpm/env/bin/python"), [path.join(root, "scripts/phim-hoat-hinh/giong.py"), tools, at("lines.json"), path.join(tools, "out/giong-vox")], { stdio: "inherit" });
  writeFileSync(at("voices.json"), readFileSync(path.join(tools, "out/giong-vox/voices.json")));
}
/* Chưa thu lời thì ước chừng 3,4 tiếng mỗi giây để xem trước. */
const voices = existsSync(at("voices.json")) ? JSON.parse(readFileSync(at("voices.json"), "utf8")) : {}, dai = LOI.map((l, i) => voices[`hd-${i}`]?.seconds ?? l.chu.split(/\s+/).length / 3.4);
let t0 = DAU; const cau = LOI.map((l, i) => { const c = { ...l, t: t0, dai: dai[i] }; t0 += dai[i] + NGHI; return c; }), TONG = t0 - NGHI + CUOI;
const nut = JSON.parse(readFileSync(at("nut.json"), "utf8")), giua = k => { const [x, y, w, h] = nut[k]; return [x + w / 2, y + h / 2]; };
/* Trải động tác ra thành ba dải: hình, máy quay, con trỏ. */
const hinh = [{ t: 0, v: "nha" }], quay = [{ t: 0, v: [640, 360, 1] }], tro = [{ t: 0, v: [760, 560] }], bam = [], vien = [];
for (const c of cau) for (const [p, d] of c.lam) {
  const t = c.t + p * c.dai;
  if (d.anh) hinh.push({ t: t + (d.bam ? .12 : 0), v: d.anh });
  if (d.gan !== undefined) quay.push({ t, v: d.gan ? [...giua(d.gan), d.z ?? 1.18] : [640, 360, 1] });
  if (d.toi) tro.push({ t, v: giua(d.toi) });
  if (d.bam) bam.push(t);
  if (d.khoanh !== undefined) { if (vien.at(-1) && !vien.at(-1).het) vien.at(-1).het = t; if (d.khoanh) vien.push({ t: t + .45, box: nut[d.khoanh], anh: d.khoanh.split(".")[0] }); }
}
const lay = (dai_, t, giay) => { let i = 0; while (i + 1 < dai_.length && dai_[i + 1].t <= t) i++; if (!i) return dai_[0].v; const k = 1 - (1 - clamp((t - dai_[i].t) / giay)) ** 3, a = lay(dai_.slice(0, i), dai_[i].t, giay); return dai_[i].v.map((v, j) => mix(a[j], v, k)); };
const ANH = {}; for (const ten of new Set([...hinh.map(h => h.v)])) ANH[ten] = await loadImage(at(`${ten}.png`));
/** Khung màn hình đặt trên nền tím nhạt, phụ đề to ở dưới, bốn việc ở mép trái. */
const KX = 122, KY = 20, KW = 1036, KH = KW * 9 / 16, S = KW / 1280;
function ve(p, t) {
  const g = p.g, c = cau.findLast(x => x.t - .25 <= t) ?? cau[0]; p.g.clearRect(0, 0, W, H);
  if (c.ket) { ket(p, t - c.t); return; }
  p.nen(NEN.tim, t * .5, 5);
  let i = 0; while (i + 1 < hinh.length && hinh[i + 1].t <= t) i++;
  const ten = hinh[i].v, truoc = hinh[i - 1]?.v, mo_ = clamp((t - hinh[i].t) / .28);
  if (c.dt || ten.startsWith("dt")) {
    const h = KH, w = h / 2, x = W / 2 - w / 2, y = KY, tay = (a, k) => { g.save(); g.globalAlpha = k; g.beginPath(); g.roundRect(x, y, w, h, 26); g.clip(); g.drawImage(ANH[a], x, y, w, h); g.restore(); };
    p.bong(W / 2, y + h + 4, w * .8, .3); p.rect(x - 11, y - 9, w + 22, h + 18, "#1a2148", { r: 36 }); if (truoc?.startsWith("dt") && mo_ < 1) tay(truoc, 1); tay(ten, truoc?.startsWith("dt") ? mo_ : 1);
    p.nv("nn", 300, 330, 92, t, { A: 60, Z: 26, vui: "cuoi", gio: .3 }); p.nv("n", 985, 350, 74, t, { vui: "vui", gio: [.1, .9], nhin: -1 });
  } else {
    const [cx, cy, z] = lay(quay, t, .8), vw = 1280 / z, vh = 720 / z, sx = clamp(cx - vw / 2, 0, 1280 - vw), sy = clamp(cy - vh / 2, 0, 720 - vh), X = x => KX + (x - sx) * z * S, Y = y => KY + (y - sy) * z * S;
    p.rect(KX - 3, KY + 5, KW + 6, KH + 4, "rgba(40,25,90,.28)", { r: 20 });
    g.save(); g.beginPath(); g.roundRect(KX, KY, KW, KH, 16); g.clip();
    const dat = (a, k) => { const im = ANH[a]; g.globalAlpha = k; if (a === "tra") { g.fillStyle = "#dfe4f6"; g.fillRect(KX, KY, KW, KH); const w = 560, h = w * im.height / im.width, len = clamp((t - hinh[i].t - .8) / 3) * (h - KH + 24); p.rect(W / 2 - w / 2 - 4, KY + 12 - len, w + 8, h, "rgba(40,25,90,.18)", { r: 4 }); g.drawImage(im, W / 2 - w / 2, KY + 12 - len, w, h); } else g.drawImage(im, sx * im.width / 1280, sy * im.height / 720, vw * im.width / 1280, vh * im.height / 720, KX, KY, KW, KH); g.globalAlpha = 1; };
    if (truoc && !truoc.startsWith("dt") && mo_ < 1) dat(truoc, 1); dat(ten, truoc && !truoc.startsWith("dt") ? mo_ : 1);
    for (const v of vien) if (t >= v.t && (!v.het || t < v.het + .15) && ten.startsWith(v.anh.replace(/\d$/, "")) | (v.anh === ten)) { const k = clamp((t - v.t) / .3), [x, y, w, h] = v.box, d = 7 + 2 * Math.sin(t * 5); g.save(); g.globalAlpha = k; g.beginPath(); g.roundRect(X(x) - d, Y(y) - d, w * z * S + 2 * d, h * z * S + 2 * d, 13); g.strokeStyle = "#ef3b55"; g.lineWidth = 5; g.stroke(); g.restore(); }
    g.restore(); g.save(); g.beginPath(); g.roundRect(KX, KY, KW, KH, 16); g.strokeStyle = "#1a2148"; g.lineWidth = 4; g.stroke(); g.restore();
    if (ten !== "tra") { const [mx, my] = lay(tro, t, .75), click = bam.findLast(b => b <= t), q = click === undefined ? 1 : clamp((t - click) / .5), x = X(mx), y = Y(my); if (q < 1) { g.beginPath(); g.arc(x, y, 12 + 46 * out(q), 0, 7); g.strokeStyle = mo("#ef3b55", 1 - q); g.lineWidth = 7 * (1 - q) + 1; g.stroke(); } muiTen(g, x, y, 1.18 - .22 * (1 - q)); }
  }
  /* Bốn việc ở mép trái: việc đang làm to và vàng. */
  for (let n = 1; n <= 4; n++) { const nay = c.viec === n, k = nay ? pop(clamp((t - cau.find(x => x.viec === n).t + .1) / .4)) : 0, y = 130 + (n - 1) * 116, r = 24 + 11 * k, xong = (c.viec ?? (t > 30 ? 5 : 0)) > n; p.circle(60, y, r, nay ? "#ffc533" : xong ? "#2fb87a" : "#ffffff", { line: "#1a2148", width: 4 }); if (xong) p.net(h => { h.moveTo(49, y + 1); h.lineTo(57, y + 9); h.lineTo(72, y - 9); }, "#ffffff", 6); else p.text(n, 60, y + r * .36, { size: r * 1.05, color: "#1a2148", weight: 700 }); if (nay) p.text("Việc", 60, y - r - 10, { size: 20, color: "#1a2148", weight: 700 }); }
  phuDe(p, c.chu, clamp((t - c.t + .15) / .25));
}
function phuDe(p, chu, k) {
  const g = p.g, co = 30; g.save(); g.globalAlpha = k; const tu = chu.split(" "), dong = [""]; for (const w of tu) { const thu = dong.at(-1) ? `${dong.at(-1)} ${w}` : w; if (p.dai(thu, co, 600) > 1080) dong.push(w); else dong[dong.length - 1] = thu; }
  if (dong.length === 2) { let hay = [dong, 1e9]; for (let i = 3; i < tu.length - 1; i++) { const a = tu.slice(0, i).join(" "), b = tu.slice(i).join(" "), la = p.dai(a, co, 600), lb = p.dai(b, co, 600), xau = Math.abs(la - lb) - (/[.:]$/.test(a) ? 600 : /,$/.test(a) ? 260 : 0); if (la < 1080 && lb < 1080 && xau < hay[1]) hay = [[a, b], xau]; } dong.splice(0, 2, ...hay[0]); }
  const h = dong.length > 1 ? 92 : 58, y = 712 - h - (dong.length > 1 ? 0 : 14); p.rect(96, y, 1088, h, "#1a2148", { r: 18 }); dong.forEach((d, i) => p.text(d, 640, y + (dong.length > 1 ? 38 : 40) + i * 39, { size: co, color: "#ffffff", weight: 600 })); g.restore();
}
function muiTen(g, x, y, k) { g.save(); g.translate(x, y); g.scale(k * 1.5, k * 1.5); g.beginPath(); for (const [a, b] of [[0, 0], [0, 23], [5.6, 18.2], [9.4, 27], [14, 25], [10.2, 16.4], [17.6, 15.8]]) g.lineTo(a, b); g.closePath(); g.lineJoin = "round"; g.strokeStyle = "#ffffff"; g.lineWidth = 6; g.stroke(); g.fillStyle = "#1a2148"; g.fill(); g.restore(); }
function ket(p, s) { p.nen(NEN.vang, s, 3); p.nguoi("mari", 420, 500, 2.1, s, { vui: "cuoi" }); p.nv("nn", 830, 430, 104, s, { A: 60, Z: 26, vui: "cuoi", gio: 1 }); p.nv("n", 1040, 470, 66, s, { vui: "cuoi", gio: [.2, 1], seed: 2 }); p.chu("Chúc thầy cô", 640, 128, clamp(s / .4), { size: 78 }); p.chu("dạy thật vui!", 640, 214, clamp((s - .25) / .4), { size: 78 }); p.text("Giọng đọc do máy tạo bằng mô hình mở VoxCPM2.", 930, 690, { size: 19, color: "#4a2c0a", weight: 600 }); }

const tao = zoom => { const canvas = createCanvas(W * zoom, H * zoom), p = new But(canvas.getContext("2d")); p.g.scale(zoom, zoom); p.zoom = zoom; return [canvas, p]; };
if (mode === "tam") {
  const moc = cau.flatMap(c => [c.t + c.dai * .3, c.t + c.dai * .93]), cot = 5, z = .4, hang = Math.ceil(moc.length / cot), to_ = createCanvas(W * z * cot, H * z * hang), g = to_.getContext("2d"), [canvas, p] = tao(1);
  moc.forEach((t, i) => { ve(p, t); g.drawImage(canvas, (i % cot) * W * z, Math.floor(i / cot) * H * z, W * z, H * z); }); writeFileSync(at("tam.png"), to_.toBuffer("image/png")); console.log(`${TONG.toFixed(1)} giây, ${cau.length} câu`);
} else if (mode === "doan") {
  const [canvas, p] = tao(Z), ff = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W * Z}x${H * Z}`, "-r", String(FPS), "-i", "-", "-an", "-c:v", "libx264", "-threads", "1", "-preset", "medium", "-tune", "animation", "-crf", "20", "-pix_fmt", "yuv420p", at(`d${from}.mp4`)], { stdio: ["pipe", "inherit", "inherit"] }), xong = new Promise((ok, bad) => ff.on("close", c => c ? bad(new Error(`ffmpeg ${c}`)) : ok()));
  for (let i = +from; i < +to; i++) { ve(p, i / FPS); if (!ff.stdin.write(Buffer.from(canvas.data()))) await new Promise(ok => ff.stdin.once("drain", ok)); }
  ff.stdin.end(); await xong;
} else {
  const n = Math.round(TONG * FPS), k = 4, cat = Array.from({ length: k + 1 }, (_, i) => Math.round(n * i / k)), dich = path.join(root, "public/giao-vien/huong-dan-nhanh");
  writeFileSync(at("tieng.json"), JSON.stringify({ tong: TONG, loi: cau.map((c, i) => [voices[`hd-${i}`].file, c.t]), bam }));
  await Promise.all([...Array.from({ length: k }, (_, i) => new Promise((ok, bad) => spawn("node", [fileURLToPath(import.meta.url), work, "doan", cat[i], cat[i + 1]].map(String), { stdio: "inherit", env: process.env }).on("close", c => c ? bad(new Error(`khúc ${i}`)) : ok()))), new Promise((ok, bad) => spawn(path.join(tools, "giong/venv/bin/python"), [path.join(here, "tieng.py"), at("tieng.json"), at("tieng.wav")], { stdio: "inherit" }).on("close", c => c ? bad(new Error("tiếng")) : ok()))]);
  writeFileSync(at("noi.txt"), cat.slice(0, k).map(c => `file '${at(`d${c}.mp4`)}'`).join("\n"));
  const ff = args => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
  ff(["-f", "concat", "-safe", "0", "-i", at("noi.txt"), "-i", at("tieng.wav"), "-vf", "scale=1280:720:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-crf", "24", "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-16:TP=-2:LRA=9", "-ar", "48000", "-c:a", "aac", "-b:a", "112k", "-movflags", "+faststart", "-shortest", `${dich}.mp4`]);
  ff(["-ss", String(cau[1].t + cau[1].dai * .8), "-i", `${dich}.mp4`, "-frames:v", "1", "-c:v", "libwebp", "-quality", "78", `${dich}.webp`]);
  const gio = s => `00:${String(Math.floor(s / 60)).padStart(2, "0")}:${(s % 60).toFixed(3).padStart(6, "0")}`; writeFileSync(`${dich}.vi.vtt`, `WEBVTT\n\n${cau.map(c => `${gio(c.t)} --> ${gio(c.t + c.dai + .3)}\n${c.chu}`).join("\n\n")}\n`);
  console.log(`Phim hướng dẫn ${Math.round(TONG)} giây`);
}
