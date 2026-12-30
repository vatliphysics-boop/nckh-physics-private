/** Dựng trọn một bài giảng 3D. PHIM_TOOLS=<thư mục công cụ> node scripts/phim-3d/dung.mjs H21 [tieng]. Thêm chữ tieng: chỉ trộn lại tiếng, giữ hình đã vẽ. Lời phải thu trước bằng thu-giong.mjs. */
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { captions } from "../phim-hoat-hinh/canh.mjs";
import { FPS3 } from "./chung.mjs";
import { truc } from "./truc.mjs";
const cho = path.dirname(fileURLToPath(import.meta.url)), goc = path.join(cho, "../.."), tools = process.env.PHIM_TOOLS, [code, buoc] = process.argv.slice(2), { film, tl, ra } = await truc(code), at = f => path.join(ra, f), dich = path.join(goc, "public/videos/bai-giang-3d"), ten = code.replace("H", "b");
const chay = (cmd, args) => new Promise((ok, bad) => spawn(cmd, args, { stdio: "inherit", env: process.env }).on("close", c => c ? bad(new Error(`${path.basename(cmd)} ${args[0]} dừng với mã ${c}`)) : ok())), ff = args => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
/* Hai phần vẽ cùng lúc, mỗi phần một trình duyệt. Phần nào xong rồi thì giữ, dừng giữa chừng chạy lại đỡ mất công. */
const N = Math.round(tl.seconds * FPS3), KHUC = 6, moc = Array.from({ length: KHUC + 1 }, (_, i) => Math.round(N * i / KHUC / (FPS3 * 5)) * FPS3 * 5); moc[KHUC] = N; mkdirSync(dich, { recursive: true });
if (buoc !== "tieng") { const viec = Array.from({ length: KHUC }, (_, i) => i).filter(i => !(process.env.TIEP && existsSync(at(`h${i}.xong`)))); await Promise.all([0, 1].map(async () => { for (let i; (i = viec.shift()) !== undefined;) { await chay("node", [path.join(cho, "ve.mjs"), code, "doan", String(moc[i]), String(moc[i + 1]), at(`h${i}.mp4`)]); writeFileSync(at(`h${i}.xong`), ""); console.log(code, `khúc ${i + 1}/${KHUC} xong`); } })); }
execFileSync(path.join(tools, "voxcpm/env/bin/python"), [path.join(cho, "../phim-hoat-hinh/am-thanh.py"), at("timeline.json"), at("tieng.wav")], { stdio: "inherit" });
writeFileSync(at("noi.txt"), Array.from({ length: KHUC }, (_, i) => `file '${at(`h${i}.mp4`)}'`).join("\n"));
ff(["-f", "concat", "-safe", "0", "-i", at("noi.txt"), "-i", at("tieng.wav"), "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-2:LRA=9,lowpass=f=15000,alimiter=limit=0.56:level=false", "-ar", "48000", "-c:a", "aac", "-aac_coder", "fast", "-b:a", "112k", "-shortest", "-movflags", "+faststart", "-metadata", `title=${film.title}`, path.join(dich, `${ten}.mp4`)]);
ff(["-i", path.join(dich, `${ten}.mp4`), "-vf", "scale=960:540:flags=lanczos", "-c:v", "libx264", "-preset", "medium", "-crf", "28", "-pix_fmt", "yuv420p", "-c:a", "aac", "-aac_coder", "fast", "-b:a", "80k", "-movflags", "+faststart", path.join(dich, `${ten}-nhe.mp4`)]);
ff(["-ss", "2.6", "-i", path.join(dich, `${ten}.mp4`), "-frames:v", "1", "-vf", "scale=1280:-2:flags=lanczos", "-c:v", "libwebp", "-quality", "78", path.join(dich, `${ten}.webp`)]);
writeFileSync(path.join(dich, `${ten}.vi.vtt`), captions(tl));
const f = path.join(goc, "src/data/lessons/lectures-3d.json"), L = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : {}, gan = x => Math.round(x * 100) / 100;
L[code.replace("H", "B")] = { title: film.title, seconds: gan(tl.seconds), parts: film.muc.flatMap((t, i) => t ? [{ name: t, at: gan(tl.scenes[i].start) }] : []) }; writeFileSync(f, `${JSON.stringify(Object.fromEntries(Object.entries(L).sort()), null, 2)}\n`);
console.log(film.title, `${Math.floor(tl.seconds / 60)} phút ${Math.round(tl.seconds % 60)} giây`);
