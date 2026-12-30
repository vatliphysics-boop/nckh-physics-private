/**
 * Cắt các đoạn hoạt hình không lời từ năm phim (nguon/doan-phim.txt) và các đoạn có lời từ năm bài giảng (nguon/trich-giang.txt).
 * Chạy: PHIM_TOOLS=<thư mục công cụ phim> node scripts/kho/doan-phim.mjs [mã phim hoặc bài giảng, ví dụ B23 G23…]   → public/kho/doan/*.mp4, *.webp, *.vtt và nguon/doan-phim.json
 * Mốc ghi theo cảnh và tín hiệu trong kịch bản (3.mua+0.2 là 0,2 giây sau tín hiệu "mua" của cảnh 3; bd, kt là đầu, cuối cảnh), nên dựng lại phim thì chỉ cần chạy lại tệp này.
 */
import { execFile } from "node:child_process";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile), noi = path.dirname(fileURLToPath(import.meta.url)), goc = path.join(noi, "..", ".."), tools = process.env.PHIM_TOOLS; if (!tools) throw new Error("đặt PHIM_TOOLS trước");
const chon = process.argv.slice(2), ra = path.join(goc, "public/kho/doan"); mkdirSync(ra, { recursive: true });
const truc = {}, dem = {};
const moc = (phim, chu) => {
  const tl = truc[phim] ??= JSON.parse(readFileSync(path.join(tools, "out", phim, "timeline.json"), "utf8")), m = /^(\d+)\.([a-z0-9]+)([+-][\d.]+)?$/.exec(chu); if (!m) throw new Error(`mốc lạ: ${chu}`);
  const canh = tl.scenes[Number(m[1])], goc = m[2] === "bd" ? canh.start : m[2] === "kt" ? canh.end : canh.cues[m[2]]; if (goc === undefined) throw new Error(`${phim} cảnh ${m[1]} không có tín hiệu ${m[2]}`);
  return goc + Number(m[3] ?? 0);
};
const ds = readFileSync(path.join(noi, "nguon/doan-phim.txt"), "utf8").split("\n").filter(d => d.trim() && !d.startsWith("#")).map(d => {
  const [phim, bai, muc, trang, chuDe, tu, toi, ten, hoi, goiY] = d.split("|").map(x => x.trim()); if (!goiY) throw new Error(`thiếu cột: ${d}`);
  const so = dem[phim] = (dem[phim] ?? 0) + 1, tep = `${phim.toLowerCase()}-${String(so).padStart(2, "0")}`, a = moc(phim, tu), b = moc(phim, toi); if (b - a < 3 || b - a > 30) throw new Error(`${ten}: dài ${(b - a).toFixed(1)} giây`);
  return { phim, a, b, mon: { loai: "a", bai: Number(bai), muc, trang: Number(trang), chuDe, hinhBia: `doan/${tep}`, ten, tep: `/kho/doan/${tep}.mp4`, giay: Math.round(b - a), hoi, goiY } };
});
/* Đoạn bài giảng: trọn một cảnh, giữ lời và có phụ đề riêng. */
const trich = readFileSync(path.join(noi, "nguon/trich-giang.txt"), "utf8").split("\n").filter(d => d.trim() && !d.startsWith("#")).map(d => {
  const [phim, canh, bai, muc, trang, chuDe, ten, hoi, goiY] = d.split("|").map(x => x.trim()); if (!goiY) throw new Error(`thiếu cột: ${d}`);
  const tep = `${phim.toLowerCase()}-${canh.padStart(2, "0")}`, a = moc(phim, `${canh}.bd+0.3`), b = moc(phim, `${canh}.kt-0.05`);
  return { phim, a, b, loi: truc[phim].scenes[Number(canh)].lines.map(l => [l.start - a, l.end - a, l.text]), mon: { loai: "a", bai: Number(bai), muc, trang: Number(trang), chuDe, hinhBia: `doan/${tep}`, ten, tep: `/kho/doan/${tep}.mp4`, giay: Math.round(b - a), hoi, goiY, loi: true } };
});
const phut = s => `00:${String(Math.floor(s / 60)).padStart(2, "0")}:${(s % 60).toFixed(3).padStart(6, "0")}`;
const viec = [...ds, ...trich].filter(x => !chon.length || chon.includes(x.phim)); let tong = 0;
await Promise.all(Array.from({ length: 3 }, async () => { for (let x; (x = viec.shift());) {
  const nguon = path.join(goc, "public/videos", x.loi ? `bai-giang/${x.phim.toLowerCase().replace("g", "b")}.mp4` : `phim/${x.phim.toLowerCase()}.mp4`), dich = path.join(goc, "public", x.mon.tep), dai = x.b - x.a;
  /* Mờ vào, mờ ra rất nhanh để đoạn lặp lại không bị giật. */
  await run("ffmpeg", ["-v", "error", "-y", "-ss", x.a.toFixed(3), "-t", dai.toFixed(3), "-i", nguon, ...(x.loi ? ["-c:a", "aac", "-b:a", "72k", "-ac", "1", "-af", `afade=t=in:st=0:d=0.12,afade=t=out:st=${(dai - .2).toFixed(3)}:d=0.2`] : ["-an"]), "-vf", `scale=960:540:flags=lanczos,fade=t=in:st=0:d=0.25:color=white,fade=t=out:st=${(dai - .25).toFixed(3)}:d=0.25:color=white`, "-c:v", "libx264", "-threads", "1", "-preset", "slow", "-tune", "animation", "-crf", "28", "-pix_fmt", "yuv420p", "-movflags", "+faststart", dich]);
  await run("ffmpeg", ["-v", "error", "-y", "-ss", (x.a + dai * (x.loi ? .86 : .62)).toFixed(3), "-i", nguon, "-frames:v", "1", "-vf", "scale=480:270:flags=lanczos", "-c:v", "libwebp", "-quality", "78", dich.replace(".mp4", ".webp")]);
  if (x.loi) writeFileSync(dich.replace(".mp4", ".vtt"), `WEBVTT\n\n${x.loi.map(([tu, den, chu], i) => `${i + 1}\n${phut(Math.max(0, tu))} --> ${phut(Math.min(dai, den))}\n${chu}\n`).join("\n")}`);
  tong += statSync(dich).size;
} }));
writeFileSync(path.join(noi, "nguon/doan-phim.json"), `${JSON.stringify([...ds, ...trich].map(x => x.mon), null, 1)}\n`);
console.log(ds.length, "đoạn không lời,", trich.length, "đoạn bài giảng; vừa cắt", (tong / 1048576).toFixed(1), "MB");
