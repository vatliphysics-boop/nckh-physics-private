/** Xuất bài báo ra Word: node --experimental-strip-types --import ./scripts/test-resolver.mjs scripts/bai-bao/xuat.mjs */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { write } from "../giao-an/khung.mjs";
import { build, meta } from "./bai-bao.mjs";

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../docs/bai-bao"); mkdirSync(dir, { recursive: true });
const file = await write(build(), meta); writeFileSync(path.join(dir, meta.file), file); console.log(`docs/bai-bao/${meta.file} ${(file.length / 1024).toFixed(0)} KB`);
