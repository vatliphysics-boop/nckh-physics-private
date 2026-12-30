/**
 * Xuất tài liệu Word và phiếu học tập PDF.
 *   node --experimental-strip-types --import ./scripts/test-resolver.mjs scripts/giao-an/xuat.mjs [bai-21 … bai-25 phu-luc-21 … phu-luc-25 phuong-an bo-cong-cu huong-dan-ai don-xin-phep ra-soat kiem-chung phieu pdf]
 * Không ghi tên thì xuất tất cả. "phieu" (phiếu in) và "pdf" (bản đọc ngay của năm giáo án, năm phụ lục) cần LibreOffice.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { write } from "./khung.mjs";
const BAI = [21, 22, 23, 24, 25], root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), all = [...BAI.flatMap(b => [`bai-${b}`, `phu-luc-${b}`]), "phuong-an", "bo-cong-cu", "huong-dan-ai", "don-xin-phep", "ra-soat", "kiem-chung", "phieu", "pdf"], pick = process.argv.slice(2);
for (const name of pick.length ? pick : all) {
  if (name === "phieu") { await worksheets(); continue; }
  if (name === "pdf") { readable(); continue; }
  const bai = /^phu-luc-(\d+)$/.exec(name)?.[1], { build, meta } = bai ? (await import("./phu-luc.mjs")).phuLuc(Number(bai)) : await import(`./${name}.mjs`), file = await write(build(), meta), target = path.join(root, "docs/thuc-nghiem", meta.file);
  mkdirSync(path.dirname(target), { recursive: true }); writeFileSync(target, file);
  if (meta.web !== false) { mkdirSync(path.join(root, "public/giao-vien"), { recursive: true }); copyFileSync(target, path.join(root, "public/giao-vien", meta.file)); }
  console.log(`${meta.file} ${(file.length / 1024).toFixed(0)} KB`);
}
/** Bản PDF của giáo án và phụ lục đang có trên web: thầy cô đọc ngay trên điện thoại, không cần Word. */
function readable() {
  const web = path.join(root, "public/giao-vien"), files = readdirSync(web).filter(name => /^(giao-an|phu-luc)-bai-\d+.*\.docx$/.test(name));
  execFileSync("soffice", ["--headless", "--convert-to", "pdf", "--outdir", path.join(web, "doc-ngay"), ...files.map(name => path.join(web, name))], { stdio: "ignore" });
  console.log(`public/giao-vien/doc-ngay: ${files.length} tệp`);
}
/** Phiếu và thẻ của từng bài, đúng các phiếu trong phụ lục giáo án. */
async function worksheets() {
  const { phieuBai } = await import("./phieu.mjs"), dir = mkdtempSync(path.join(tmpdir(), "phieu-"));
  for (const b of BAI) writeFileSync(path.join(dir, `B${b}-worksheet.docx`), await write(phieuBai(b), { footer: `Phiếu học tập bài ${b}. Vật lí hạt nhân 12`, titleText: `Phiếu học tập bài ${b}` }));
  execFileSync("soffice", ["--headless", "--convert-to", "pdf", "--outdir", path.join(root, "public/learning"), ...BAI.map(b => path.join(dir, `B${b}-worksheet.docx`))], { stdio: "ignore" });
  console.log("public/learning/B21…B25-worksheet.pdf");
}
