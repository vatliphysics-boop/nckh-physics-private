/**
 * Dựng web thành tệp có sẵn để đặt trên GitHub Pages (hay bất kì nơi nào chỉ chứa tệp).
 *   node scripts/web-tinh/dung.mjs [--goc /nckh-physics-private] [--ra out]
 * Làm trên một bản chép, không đụng tới thư mục đang làm việc:
 *  - bỏ những thứ .vercelignore đã bỏ, thêm cổng đăng nhập và API cũ vì nơi này không có máy chủ;
 *  - web nằm trong thư mục con --goc, xem src/lib/goc-web.ts và src/web-tinh/jsx-runtime.ts.
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, linkSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ignore from "ignore";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), arg = name => { const i = process.argv.indexOf(name); return i < 0 ? undefined : process.argv[i + 1]; };
const goc = (arg("--goc") ?? "").replace(/\/+$/, ""), out = path.resolve(root, arg("--ra") ?? "out");
if (goc && !/^\/[\w.-]+$/.test(goc)) throw new Error(`Thư mục con “${goc}” phải có dạng /ten-thu-muc`);
/** Những phần cần máy chủ: cổng đăng nhập cũ và các đường API. Trang công khai không dùng tới. */
const SERVER = ["src/app/api", "src/app/auth", "src/app/login", "src/app/register", "src/app/student", "src/app/teacher", "src/proxy.ts"];

const work = mkdtempSync(path.join(root, ".web-tinh-"));
try {
  const skip = ignore().add(readFileSync(path.join(root, ".vercelignore"), "utf8"));
  const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], { cwd: root, maxBuffer: 1 << 28 }).toString().split("\0").filter(file => file && existsSync(path.join(root, file)) && !skip.ignores(file) && !SERVER.some(gone => file === gone || file.startsWith(`${gone}/`)));
  for (const file of files) { const to = path.join(work, file); mkdirSync(path.dirname(to), { recursive: true }); if (file.startsWith("public/")) linkSync(path.join(root, file), to); else cpSync(path.join(root, file), to); }
  try { execFileSync("cp", ["-al", path.join(root, "node_modules"), path.join(work, "node_modules")]); } catch { cpSync(path.join(root, "node_modules"), path.join(work, "node_modules"), { recursive: true }); }

  const tsconfig = JSON.parse(readFileSync(path.join(work, "tsconfig.json"), "utf8"));
  tsconfig.compilerOptions.jsxImportSource = "@/web-tinh";
  writeFileSync(path.join(work, "tsconfig.json"), JSON.stringify(tsconfig, null, 2));

  const env = { ...process.env, WEB_TINH: "1", NEXT_PUBLIC_GOC: goc, NEXT_TELEMETRY_DISABLED: "1" };
  for (const name of Object.keys(env)) if (/SUPABASE|INCLUDE_LICENSED_BOOK_BANK/.test(name)) delete env[name];
  execFileSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], { cwd: work, env, stdio: "inherit" });
  execFileSync(process.execPath, ["scripts/kiem-ban-dung.mjs"], { cwd: work, env, stdio: "inherit" });

  /* Trang rời trong public, như đề luyện tập, không đi qua bộ dựng nên phải thêm thư mục con ở đây. */
  const made = path.join(work, "out");
  if (goc) for (const file of readdirSync(path.join(work, "public"), { recursive: true, encoding: "utf8" }).filter(name => name.endsWith(".html"))) {
    const page = path.join(made, file), text = readFileSync(page, "utf8").replace(/\b(href|src)="\/(?!\/)([^"]*)"/g, (_, name, rest) => `${name}="${goc}/${rest}"`);
    rmSync(page); writeFileSync(page, text);
  }
  rmSync(out, { recursive: true, force: true }); renameSync(made, out);
  const all = readdirSync(out, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile());
  console.log(`Xong: ${all.length} tệp, ${all.filter(entry => entry.name.endsWith(".html")).length} trang, ở ${path.relative(root, out) || out}${goc ? `, chạy dưới ${goc}/` : ""}`);
} finally { rmSync(work, { recursive: true, force: true }); }
