/** Dựng phim (B21…B25) hoặc bài giảng (G21…G25) từ kịch bản tới tệp mp4. PHIM_TOOLS=<thư mục công cụ> node dung.mjs B23 [giong|ve|nhe]. KHUC=2,3 chỉ vẽ lại vài khúc trong bốn khúc của phim; nhe chỉ làm lại bản nhẹ. */
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FPS, captions, compile, speechOf } from "./canh.mjs";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../.."), tools = process.env.PHIM_TOOLS;
if (!tools) throw new Error("Đặt PHIM_TOOLS tới thư mục chứa giọng đọc, phông chữ và @napi-rs/canvas. Xem README.md.");
const [code, step = "phim"] = process.argv.slice(2), { film } = await import(`./phim/${code.toLowerCase()}.mjs`);
/* Bài giảng nằm riêng một thư mục, một tệp số liệu; tên tệp theo mã bài: G21 → b21. */
const giang = film.kho === "bai-giang", bai = giang ? code.replace("G", "B") : code, target = path.join(root, "public/videos", giang ? "bai-giang" : "phim"), name = bai.toLowerCase();
const work = path.join(tools, "out", code); mkdirSync(work, { recursive: true });
const python = path.join(tools, "giong/venv/bin/python"), reader = path.join(tools, "voxcpm/env/bin/python"), at = name => path.join(work, name);
const run = (cmd, args, env = {}) => new Promise((ok, bad) => spawn(cmd, args, { stdio: "inherit", env: { ...process.env, ...env } }).on("close", c => c ? bad(new Error(`${path.basename(cmd)} ${args[0]} dừng với mã ${c}`)) : ok()));

/** Bản nhẹ cho điện thoại: khung nhỏ hơn, dung lượng chưa tới một nửa, mốc thời gian giữ nguyên. */
function light() {
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", path.join(target, `${name}.mp4`), "-vf", "scale=960:540:flags=lanczos", "-c:v", "libx264", "-preset", "medium", "-tune", "animation", "-crf", "28", "-pix_fmt", "yuv420p", "-c:a", "aac", "-aac_coder", "fast", "-b:a", "80k", "-movflags", "+faststart", path.join(target, `${name}-nhe.mp4`)], { stdio: "inherit" });
}
if (step === "nhe") { light(); process.exit(0); }
writeFileSync(at("lines.json"), JSON.stringify(speechOf(film)));
if (step !== "ve") await run(reader, [path.join(here, "giong.py"), tools, at("lines.json"), path.join(tools, "out/giong-vox")]);
if (step !== "ve") copyFileSync(path.join(tools, "out/giong-vox/voices.json"), at("voices.json"));
const tl = compile(film, JSON.parse(readFileSync(at("voices.json"), "utf8")));
writeFileSync(at("timeline.json"), JSON.stringify(tl));
console.log(`${code}: ${Math.floor(tl.seconds / 60)} phút ${Math.round(tl.seconds % 60)} giây, ${tl.scenes.length} cảnh; dừng ở ${Object.entries(tl.checkpoints).map(([id, c]) => `${id} ${c.at.toFixed(1)}`).join(", ")}`);
if (step === "phim" || step === "ve") {
  const frames = Math.round(tl.seconds * FPS), n = 4, cuts = Array.from({ length: n + 1 }, (_, i) => Math.round(frames * i / n / (FPS * 5)) * FPS * 5); cuts[n] = frames;
  const khuc = process.env.KHUC?.split(",").map(Number) ?? Array.from({ length: n }, (_, i) => i);
  await Promise.all([...khuc.map(i => run("node", [path.join(here, "ve.mjs"), code, at("timeline.json"), "doan", String(cuts[i]), String(cuts[i + 1]), at(`d${i}.mp4`)])), run(python, [path.join(here, "am-thanh.py"), at("timeline.json"), at("tieng.wav")])]);
  writeFileSync(at("noi.txt"), Array.from({ length: n }, (_, i) => `file '${at(`d${i}.mp4`)}'`).join("\n"));
  /* Tiếng lách cách của máy đếm rất gắt: lọc bớt phần trên 15 kHz và dùng bộ mã hoá đơn giản để tệp AAC không vọt quá ngưỡng. */
  const [ps, pc, po] = film.poster, poster = tl.scenes[ps].cues[pc] + po;
  mkdirSync(target, { recursive: true });
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", at("noi.txt"), "-i", at("tieng.wav"), "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-2:LRA=9,lowpass=f=15000,alimiter=limit=0.56:level=false", "-ar", "48000", "-c:a", "aac", "-aac_coder", "fast", "-b:a", "112k", "-shortest", "-movflags", "+faststart", "-metadata", `title=${film.title}`, path.join(target, `${name}.mp4`)], { stdio: "inherit" });
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", String(poster), "-i", path.join(target, `${name}.mp4`), "-frames:v", "1", "-vf", "scale=1280:-2:flags=lanczos", "-c:v", "libwebp", "-quality", "76", path.join(target, `${name}.webp`)]);
  writeFileSync(path.join(target, `${name}.vi.vtt`), captions(tl));
  const file = path.join(root, "src/data/lessons", giang ? "lectures.json" : "films.json"), films = JSON.parse(readFileSync(file, "utf8")), near = x => Math.round(x * 100) / 100, moc = key => Object.fromEntries(Object.entries(tl.checkpoints).map(([id, c]) => [id, near(c[key])]));
  /* Bài giảng ghi thêm lúc bắt đầu của từng mục để web hiện nút nhảy tới đúng mục. */
  films[bai] = { title: film.title, seconds: near(tl.seconds), ...(giang ? { parts: film.muc.flatMap((ten, i) => ten ? [{ name: ten, at: near(tl.scenes[i].start) }] : []) } : { checkpoints: moc("at"), resume: moc("resume") }) };
  writeFileSync(file, `${JSON.stringify(Object.fromEntries(Object.entries(films).sort()), null, 2)}\n`);
  light();
}
