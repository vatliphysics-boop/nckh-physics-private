import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { LESSON_LIST } from "@/data/lessons/all";
import { ART_ALT, artSrc, type ArtName } from "@/data/lessons/art";

/** Các tệp và gói mà một trang phải tải ngay, không kể phần import() tải sau. */
function upfront(entry: string) {
  const seen = new Set([path.resolve(entry)]), packages = new Set<string>(), queue = [...seen];
  const find = (from: string, spec: string) => {
    const base = spec.startsWith("@/") ? path.resolve("src", spec.slice(2)) : spec.startsWith(".") ? path.resolve(path.dirname(from), spec) : null;
    return base && ["", ".tsx", ".ts", ".mjs", "/index.tsx", "/index.ts"].map(end => base + end).find(file => existsSync(file) && statSync(file).isFile());
  };
  while (queue.length) {
    const file = queue.shift()!;
    if (!/\.(tsx?|mjs)$/.test(file)) continue;
    for (const [, type, spec] of readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(?:^|\n)\s*(?:import|export)\s+(type\s+)?(?:[^"';]*?\sfrom\s*)?["']([^"']+)["']/g)) {
      if (type) continue;
      const next = find(file, spec);
      if (next) { if (!seen.has(next)) { seen.add(next); queue.push(next); } } else if (!/^[@.]\/|^\.\./.test(spec)) packages.add(spec);
    }
  }
  return { files: [...seen].map(file => path.relative(".", file)), packages: [...packages] };
}

test("trang bài học, trang chủ, kho và trang giáo viên không tải sẵn thư viện nặng", () => {
  for (const entry of ["src/components/lesson/LessonPage.tsx", "src/app/page.tsx", "src/app/hoc-lieu/page.tsx", "src/app/giao-vien/page.tsx"]) {
    const { files, packages } = upfront(entry);
    assert.deepEqual(packages.filter(name => /^(katex|three|@react-three|docx|jszip|@supabase|pdf|motion|framer)/.test(name)), [], entry);
    assert.deepEqual(files.filter(file => /portal\.css|nuclear-learning\.json|unified-question-bank/.test(file)), [], entry);
  }
});

test("tệp kiểu dáng chung nhỏ và không lẫn phần của cổng tài khoản cũ", () => {
  const shared = readFileSync("src/app/globals.css", "utf8"), layout = readFileSync("src/app/layout.tsx", "utf8");
  assert.ok(shared.length < 6000, `globals.css đã ${shared.length} ký tự, kiểu dáng của từng trang nên để trong tệp .module.css`);
  assert.deepEqual([...layout.matchAll(/import "([^"]+\.css)"/g)].map(m => m[1]), ["./globals.css"]);
  for (const part of ["teacher", "student", "login", "register", "auth"]) assert.match(readFileSync(`src/app/${part}/layout.tsx`, "utf8"), /portal\.css/, part);
});

test("mỗi hình minh hoạ có đủ hai cỡ, bản nhỏ thật sự nhẹ", async () => {
  await Promise.all((Object.keys(ART_ALT) as ArtName[]).map(async name => {
    const [large, small] = [artSrc(name), artSrc(name, true)].map(src => `public${src}`);
    assert.equal((await sharp(large).metadata()).width, 960, large);
    assert.equal((await sharp(small).metadata()).width, 480, small);
    assert.ok(statSync(small).size < Math.max(18_000, statSync(large).size * .45), `${small} nặng ${statSync(small).size} byte`);
  }));
});

test("ảnh bìa phim và bài giảng có thật, đủ nhẹ để hiện nhanh trên mạng yếu", async () => {
  for (const lesson of LESSON_LIST) for (const block of lesson.blocks) if (block.type === "video" || block.type === "clip") for (const poster of block.type === "video" ? [block.poster] : block.versions.map(v => v.poster)) {
    const file = `public${poster}`;
    assert.ok(existsSync(file), file);
    assert.ok(statSync(file).size < 100_000, `${file} nặng ${statSync(file).size} byte`);
    assert.equal((await sharp(file).metadata()).width, 1280, file);
  }
});
