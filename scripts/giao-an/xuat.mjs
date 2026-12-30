/**
 * Xuất tài liệu Word của đề tài.
 *   node --experimental-strip-types --import ./scripts/test-resolver.mjs scripts/giao-an/xuat.mjs [phuong-an bo-cong-cu huong-dan-ai don-xin-phep ra-soat kiem-chung]
 * Không ghi tên thì xuất tất cả. Giáo án, phụ lục, phiếu in không soạn ở đây nữa: lấy từ bản đã nộp giảng viên hướng dẫn, xem tach-ban-nop.py.
 */
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { write } from "./khung.mjs";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), all = ["phuong-an", "bo-cong-cu", "huong-dan-ai", "don-xin-phep", "ra-soat", "kiem-chung"], pick = process.argv.slice(2);
for (const name of pick.length ? pick : all) {
  if (!all.includes(name)) throw new Error(`Không xuất “${name}” ở đây. Giáo án, phụ lục, phiếu in: python3 -I scripts/giao-an/tach-ban-nop.py`);
  const { build, meta } = await import(`./${name}.mjs`), file = await write(build(), meta), target = path.join(root, "docs/thuc-nghiem", meta.file);
  mkdirSync(path.dirname(target), { recursive: true }); writeFileSync(target, file);
  if (meta.web !== false) { mkdirSync(path.join(root, "public/giao-vien"), { recursive: true }); copyFileSync(target, path.join(root, "public/giao-vien", meta.file)); }
  console.log(`${meta.file} ${(file.length / 1024).toFixed(0)} KB`);
}
