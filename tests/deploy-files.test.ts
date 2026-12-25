import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import ignore from "ignore";

const left = ignore().add(readFileSync(".vercelignore", "utf8"));
const walk = (dir: string) => readdirSync(dir, { recursive: true, encoding: "utf8" }).map(file => path.posix.join(dir, file));

test("đưa lên Vercel không mất tệp nào web đang dùng", () => {
  const needed = new Set<string>();
  const code = [...walk("src"), "next.config.ts", "package.json", "tsconfig.json"].filter(file => /\.(tsx?|css|json)$/.test(file));
  for (const file of code) {
    needed.add(file);
    if (!/\.tsx?$/.test(file)) continue;
    const text = readFileSync(file, "utf8");
    /* Tệp trong public mà mã nguồn gọi tới. */
    for (const [, asset] of text.matchAll(/["'`(]\/((?:giao-vien|learning|minh-hoa|videos|scientists|illustrations)\/[\w./-]+\.\w{2,5})/g)) if (existsSync(`public/${asset}`)) needed.add(`public/${asset}`);
    /* Mã dùng chung với bộ dựng phim. */
    for (const [, target] of text.matchAll(/from "(\.[^"]+\.mjs)"/g)) needed.add(path.posix.normalize(path.posix.join(path.posix.dirname(file), target)));
  }
  /* Các tệp mjs gọi lẫn nhau. */
  for (const file of needed) if (file.endsWith(".mjs")) {
    assert.ok(existsSync(file), file); needed.add(file.replace(/\.mjs$/, ".d.mts"));
    for (const [, target] of readFileSync(file, "utf8").matchAll(/from "(\.[^"]+\.mjs)"/g)) needed.add(path.posix.normalize(path.posix.join(path.posix.dirname(file), target)));
  }
  for (const file of walk("public/giao-vien")) needed.add(file);
  needed.add("scripts/kiem-ban-dung.mjs");
  assert.ok([...needed].some(file => file.endsWith(".docx")) && [...needed].some(file => file.startsWith("scripts/")));
  assert.deepEqual([...needed].filter(file => left.ignores(file)), []);
});

test("tài liệu nội bộ, đề đo và biến môi trường không lên Vercel", () => {
  for (const file of ["docs/thuc-nghiem/phuong-an-thuc-nghiem-su-pham.docx", "hd.docx", ".env.local", "scripts/giao-an/cong-cu-do.mjs", "tests/teacher-files.test.ts"]) assert.ok(left.ignores(file), file);
});

test("mã chạy trên điện thoại không dùng (?<=…): iPhone trước iOS 16.4 gặp là trắng trang", () => {
  const files = [...walk("src/components"), ...walk("src/lib"), ...walk("src/data"), ...["khoi", "hinh", "dung-cu", "ve-minh-hoa"].map(name => `scripts/phim-hoat-hinh/${name}.mjs`)].filter(file => /\.(tsx?|mjs)$/.test(file));
  const found = files.filter(file => /\(\?<[=!]/.test(readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "")));
  assert.deepEqual(found, []);
});

test("mốc trình duyệt cũ không làm bộ dựng chuyển sai mã", () => {
  /* Đặt Safari thấp hơn 16.3 thì bộ dựng đổi (...args) => super(...args) thành hàm thường, thư viện tạo tệp Word hỏng cú pháp và nút tải đề im lặng.
     Đặt từ 16.4 trở lên thì mã còn khối static, iPhone chạy iOS 15 gặp là trắng trang. */
  const { browserslist, scripts } = JSON.parse(readFileSync("package.json", "utf8"));
  assert.deepEqual(browserslist, ["chrome 90", "edge 90", "firefox 90", "safari 16.3", "ios_saf 16.3"]);
  assert.equal(scripts.postbuild, "node scripts/kiem-ban-dung.mjs");
});
