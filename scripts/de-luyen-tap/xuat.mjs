/** Ghi bốn đề luyện tập và đáp án vào public/learning/exams.
 * Chạy: node --experimental-strip-types --no-warnings --import ./scripts/test-resolver.mjs scripts/de-luyen-tap/xuat.mjs */
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DE } from "./de.mjs";
import { trangDapAn, trangDe } from "./trang.mjs";

const noi = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../public/learning/exams");
for (const de of DE) { writeFileSync(path.join(noi, `${de.id}.html`), trangDe(de)); writeFileSync(path.join(noi, `${de.id}-answers.html`), trangDapAn(de)); console.log(de.id, de.title); }
