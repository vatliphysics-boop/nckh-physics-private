/**
 * Kiểm web đang chạy: đi từ trang đầu tới mọi trang nối với nhau, thử mọi hình, phim, tệp mà các trang ấy trỏ tới, rồi thử cả các tệp trong public.
 *   node scripts/web-tinh/kiem.mjs https://vatliphysics-boop.github.io/nckh-physics-private/
 * Dùng ngay sau khi đưa web lên mạng (xem .github/workflows/web.yml) và khi thử trên máy với phuc-vu.mjs. Có gì không mở được thì dừng với mã 1.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const start = new URL(process.argv[2].replace(/\/?$/, "/")), pages = new Set([start.href, ...Object.keys(JSON.parse(readFileSync("src/data/kho/mo-phong.json", "utf8"))).map(key => new URL(`hoc-lieu/mo-phong/${key}/`, start).href)]), files = new Map(), bad = [], wait = ms => new Promise(done => setTimeout(done, ms));
async function ask(url, method) {
  for (let turn = 1; ; turn++) {
    try { const answer = await fetch(url, { method, redirect: "follow", signal: AbortSignal.timeout(30000) }); if (answer.ok || turn === 4 || ![404, 429, 500, 502, 503, 504].includes(answer.status)) return answer; } catch (error) { if (turn === 4) return { ok: false, status: error.name, text: async () => "" }; }
    /* Web vừa đưa lên thì vài máy chủ của GitHub còn giữ bản cũ trong ít phút. */
    await wait(start.hostname === "localhost" ? 50 : turn * 4000);
  }
}
async function each(list, jobs, work) { const left = [...list]; await Promise.all(Array.from({ length: jobs }, async () => { for (let one = left.shift(); one !== undefined; one = left.shift()) await work(one); })); }
const isPage = url => url.pathname.endsWith("/") || /\.html$/.test(url.pathname) || !/\.[a-z0-9]+$/i.test(url.pathname);

for (let todo = [...pages]; todo.length;) {
  const found = new Set();
  await each(todo, 8, async page => {
    const answer = await ask(page, "GET"); if (!answer.ok) { bad.push(`${answer.status} ${page}`); return; }
    const html = await answer.text(), links = [...html.matchAll(/<[a-z][^>]*?\s(?:href|src|poster)="([^"]+)"/g)].map(m => m[1]);
    for (const [, set] of html.matchAll(/\ssrcset="([^"]+)"/gi)) links.push(...set.split(",").map(part => part.trim().split(/\s+/)[0]));
    for (const link of links) {
      let url; try { url = new URL(link.replace(/&amp;/g, "&"), page); } catch { bad.push(`địa chỉ hỏng ${link} ở ${page}`); continue; }
      if (url.origin !== start.origin) continue; url.hash = ""; url.search = "";
      if (!url.pathname.startsWith(start.pathname)) { bad.push(`thiếu thư mục con: ${link} ở ${page}`); continue; }
      if (isPage(url)) { if (!pages.has(url.href)) found.add(url.href); } else if (!files.has(url.href)) files.set(url.href, page);
    }
  });
  for (const page of found) pages.add(page); todo = [...found];
}
/* Tệp mà trang chỉ gọi khi bấm, như phim của từng bài hay nội dung kho: lấy thẳng danh sách trong public. */
const left = new Set(readFileSync(".vercelignore", "utf8").split("\n").filter(line => line.startsWith("/public/")).map(line => line.slice(1)));
for (const file of execFileSync("git", ["ls-files", "-z", "public"]).toString().split("\0").filter(file => file && !left.has(file))) { const url = new URL(file.slice(7).split("/").map(encodeURIComponent).join("/"), start).href; if (!files.has(url)) files.set(url, "public"); }
await each(files, 16, async ([file, from]) => { const answer = await ask(file, "HEAD"); if (!answer.ok) bad.push(`${answer.status} ${file} (gọi từ ${from})`); });
if ((await ask(new URL("khong-co-trang-nay/", start).href, "GET")).ok) bad.push("trang không tồn tại mà vẫn báo có");
console.log(`${pages.size} trang, ${files.size} tệp, ${bad.length} chỗ hỏng`); if (bad.length) { console.log([...new Set(bad)].slice(0, 60).join("\n")); process.exit(1); }
