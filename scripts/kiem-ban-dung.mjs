/**
 * Chạy ngay sau "next build". Tệp mã hỏng cú pháp thì trình duyệt bỏ qua cả tệp và nút bấm im lặng, nên phải bắt ở đây,
 * trước khi bản hỏng lên web. Đồng thời chặn hai cú pháp iPhone trước iOS 16.4 không đọc được.
 */
import { readdirSync, readFileSync } from "node:fs";
import { Script } from "node:vm";

const dir = `${process.env.UI_REVIEW_BUILD === "1" ? ".next-ui" : ".next"}/static/chunks`, bad = [];
const files = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter(file => file.endsWith(".js"));
for (const file of files) {
  const code = readFileSync(`${dir}/${file}`, "utf8");
  try { new Script(code, { filename: file }); } catch (error) { bad.push(`${file}: hỏng cú pháp, ${error.message}`); continue; }
  if (/[;{}]static\s*\{/.test(code)) bad.push(`${file}: có khối static`);
  /* RegExp("…") chỉ hỏng khi được gọi tới; viết thẳng /(?<=…)/ thì cả tệp không đọc được. */
  if (/\(\?<[=!]/.test(code.replace(/RegExp\("(?:[^"\\]|\\.)*"/g, ""))) bad.push(`${file}: có biểu thức (?<=…)`);
}
if (bad.length) { console.error(`Bản dựng chưa dùng được:\n- ${bad.join("\n- ")}`); process.exit(1); }
console.log(`Đã kiểm ${files.length} tệp mã, trình duyệt cũ đọc được hết.`);
