import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { tuGoc } from "@/lib/goc-web";
import { classLink } from "@/lib/lesson/submission";

const read = (file: string) => readFileSync(file, "utf8"), GOC = "/nckh-physics-private";
/** Mọi tệp mã mà trang công khai dùng tới, lần theo từng lệnh import. */
function reachable() {
  const under = (dir: string) => readdirSync(dir, { recursive: true, encoding: "utf8" }).map(file => path.posix.join(dir, file)).filter(file => file.endsWith(".tsx"));
  const todo = ["src/app/layout.tsx", "src/app/page.tsx", "src/app/not-found.tsx", ...["bai-day", "bai-hoc", "giao-vien", "gioi-thieu", "hoc-lieu"].flatMap(dir => under(`src/app/${dir}`))], seen = new Set<string>();
  const find = (base: string) => ["", ".ts", ".tsx", "/index.ts", "/index.tsx"].map(end => base + end).find(file => /\.\w+$/.test(file) && existsSync(file));
  for (let file = todo.pop(); file; file = todo.pop()) {
    if (seen.has(file)) continue; seen.add(file); if (!/\.(tsx?|mjs)$/.test(file)) continue;
    for (const [, name] of read(file).matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) { const to = name.startsWith("@/") ? find(`src/${name.slice(2)}`) : name.startsWith(".") ? find(path.posix.join(path.posix.dirname(file), name)) : undefined; if (to) todo.push(to); }
  }
  return [...seen];
}

test("đường dẫn khi web nằm trong thư mục con", () => {
  assert.equal(tuGoc("/bai-day?mon=k301", GOC), `${GOC}/bai-day/?mon=k301`);
  assert.equal(tuGoc("/giao-vien/tong-hop#bang=x", GOC), `${GOC}/giao-vien/tong-hop/#bang=x`);
  assert.equal(tuGoc("/videos/phim/b21.mp4", GOC), `${GOC}/videos/phim/b21.mp4`);
  assert.equal(tuGoc("/", GOC), `${GOC}/`);
  for (const same of ["https://phet.colorado.edu/vi", "//cdn.vn/a.js", "#phim", "data:image/png;base64,AA", `${GOC}/kho/n1.json`]) assert.equal(tuGoc(same, GOC), same);
  /* Web có địa chỉ riêng thì mọi thứ như cũ. */
  assert.equal(tuGoc("/bai-day?mon=k301"), "/bai-day?mon=k301");
  assert.equal(new URL(classLink("https://web.vn", "B23", "truoc", "12A1")).pathname, "/bai-hoc/B23");
});

test("trang công khai không cần máy chủ, nên đặt được trên GitHub Pages", () => {
  const files = reachable();
  assert.ok(files.length > 150, `mới lần được ${files.length} tệp`);
  assert.deepEqual(files.filter(file => /^src\/app\/(api|auth|login|register|student|teacher)\//.test(file)), [], "trang công khai gọi tới cổng đăng nhập cũ");
  for (const file of files.filter(name => /^src\/app\/.*page\.tsx$/.test(name))) {
    const text = read(file);
    assert.ok(!/searchParams|cookies\(|headers\(|force-dynamic/.test(text), `${file} đọc dữ liệu ở máy chủ`);
    if (file.includes("[")) assert.match(text, /generateStaticParams/, `${file} chưa kê hết các trang`);
  }
});

test("chỗ nào tự ghép địa chỉ cũng qua tuGoc", () => {
  const bad: string[] = [];
  for (const file of reachable()) {
    const text = read(file);
    if (file.endsWith(".css")) { if (/url\(["']?\//.test(text)) bad.push(`${file}: url(/…)`); continue; }
    if (!/\.tsx?$/.test(file) || file === "src/lib/goc-web.ts") continue;
    for (const [line] of text.matchAll(/^.*(?:\bfetch\((?!tuGoc|"\/api|deploymentUrl)|\.src = (?!tuGoc)|\$\{origin\}(?!\$\{tuGoc)|new URL\([`"]\/|(?:push|replace)State\((?:[^()]|\([^()]*\))*url\((?<!tuGoc\(url\()).*$/gm)) bad.push(`${file}: ${line.trim().slice(0, 120)}`);
    for (const [tag] of text.matchAll(/<Image\b[^>]*?src=\{(?!tuGoc)[^}]*\}/g)) bad.push(`${file}: ${tag.slice(0, 100)}`);
  }
  assert.deepEqual(bad, []);
});

test("bộ dựng bỏ đúng những gì không được đưa lên mạng", () => {
  const maker = read("scripts/web-tinh/dung.mjs"), flow = read(".github/workflows/web.yml");
  assert.match(maker, /\.vercelignore/); assert.match(maker, /INCLUDE_LICENSED_BOOK_BANK/);
  for (const part of ["src/app/api", "src/app/teacher", "src/app/student", "src/proxy.ts"]) { assert.ok(maker.includes(`"${part}"`), part); assert.ok(existsSync(part), part); }
  assert.match(flow, /branches: \[main\]/); assert.match(flow, /scripts\/web-tinh\/dung\.mjs --goc/); assert.match(flow, /scripts\/web-tinh\/kiem\.mjs/);
});
