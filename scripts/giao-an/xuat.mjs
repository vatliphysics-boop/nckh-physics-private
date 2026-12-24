/**
 * Xuất tài liệu Word và phiếu học tập PDF.
 *   node --experimental-strip-types --import ./scripts/test-resolver.mjs scripts/giao-an/xuat.mjs [giao-an-1 giao-an-2 giao-an-3 phuong-an huong-dan-ai don-xin-phep ra-soat phieu]
 * Không ghi tên thì xuất tất cả. Riêng "phieu" cần LibreOffice để đổi sang PDF.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { write } from "./khung.mjs";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), all = ["giao-an-1", "giao-an-2", "giao-an-3", "phuong-an", "huong-dan-ai", "don-xin-phep", "ra-soat", "phieu"], pick = process.argv.slice(2);
for (const name of pick.length ? pick : all) {
  if (name === "phieu") { await worksheets(); continue; }
  const { build, meta } = await import(`./${name}.mjs`), file = await write(build(), meta), target = path.join(root, "docs/thuc-nghiem", meta.file);
  mkdirSync(path.dirname(target), { recursive: true }); writeFileSync(target, file);
  if (meta.web !== false) { mkdirSync(path.join(root, "public/giao-vien"), { recursive: true }); const shown = path.join(root, "public/giao-vien", meta.file); if (meta.publicBuild) writeFileSync(shown, await write(build({ web: true }), meta)); else copyFileSync(target, shown); }
  console.log(`${meta.file} ${(file.length / 1024).toFixed(0)} KB`);
}
/** Phiếu giấy của từng bài, đúng các phiếu trong giáo án. */
async function worksheets() {
  const { sheets, SHEET_CODES } = await import("./phieu.mjs"), dir = mkdtempSync(path.join(tmpdir(), "phieu-"));
  for (const [code, codes] of Object.entries(SHEET_CODES)) writeFileSync(path.join(dir, `${code}-worksheet.docx`), await write(sheets(...codes), { footer: `Phiếu học tập bài ${code.slice(1)}. Vật lí hạt nhân 12`, titleText: `Phiếu học tập bài ${code.slice(1)}` }));
  execFileSync("soffice", ["--headless", "--convert-to", "pdf", "--outdir", path.join(root, "public/learning"), ...Object.keys(SHEET_CODES).map(code => path.join(dir, `${code}-worksheet.docx`))], { stdio: "ignore" });
  console.log("public/learning/B21…B25-worksheet.pdf");
}
