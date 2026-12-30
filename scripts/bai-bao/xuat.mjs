/** Xuất bài báo ra Word, hai bản theo Thể lệ của Tạp chí Giáo dục: node --experimental-strip-types --import ./scripts/test-resolver.mjs scripts/bai-bao/xuat.mjs */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { write } from "../giao-an/khung.mjs";
import { build, TEN } from "./bai-bao.mjs";

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../docs/bai-bao"); mkdirSync(dir, { recursive: true });
/* Lề theo mẫu 2026 của tạp chí: trên 3,5; dưới 3,8; trái 2,5; phải 2,5; chân trang 2,5. */
const margin = { top: 3.5, bottom: 3.8, left: 2.5, right: 2.5, header: 2.5, footer: 2.5 };
for (const [ten, anDanh, footer] of [["ban-thao-an-danh.docx", true, "Bản thảo ẩn danh"], ["ban-thao-du-thong-tin-tac-gia.docx", false, "Bản thảo, chờ giảng viên hướng dẫn góp ý"]]) {
  const file = await write(build({ anDanh }), { footer, titleText: TEN, margin, ...(anDanh ? { creator: "" } : {}) }); writeFileSync(path.join(dir, ten), file); console.log(`docs/bai-bao/${ten} ${(file.length / 1024).toFixed(0)} KB`);
}
