/**
 * Chạy thử bản tĩnh ngay trên máy, cư xử như GitHub Pages: thư mục thì tự thêm dấu gạch cuối, không có trang thì trả 404.html, không nhận POST, có đọc từng đoạn video.
 *   node scripts/web-tinh/phuc-vu.mjs [thư mục = out] [cổng = 3500] [thư mục con = /nckh-physics-private]
 */
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
const [dir = "out", port = "3500", goc = "/nckh-physics-private"] = process.argv.slice(2), root = path.resolve(dir);
const TYPES = { html: "text/html; charset=utf-8", js: "application/javascript; charset=utf-8", css: "text/css; charset=utf-8", json: "application/json; charset=utf-8", txt: "text/plain; charset=utf-8", vtt: "text/vtt; charset=utf-8", svg: "image/svg+xml", webp: "image/webp", png: "image/png", jpg: "image/jpeg", ico: "image/vnd.microsoft.icon", woff2: "font/woff2", mp4: "video/mp4", pdf: "application/pdf", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
createServer((request, response) => {
  const url = new URL(request.url, "http://may"), name = decodeURIComponent(url.pathname), end = (status, headers = {}, body = "") => { response.writeHead(status, headers); response.end(body); };
  if (!["GET", "HEAD"].includes(request.method)) return end(405, { "content-type": "text/html" }, "405 Not Allowed");
  const missing = () => end(404, { "content-type": TYPES.html }, name.startsWith(`${goc}/`) && existsSync(path.join(root, "404.html")) ? readFileSync(path.join(root, "404.html")) : "404");
  if (name === goc) return end(301, { location: `${goc}/${url.search}` });
  if (!name.startsWith(`${goc}/`)) return missing();
  let file = path.join(root, name.slice(goc.length)); if (!file.startsWith(root)) return missing();
  if (existsSync(file) && statSync(file).isDirectory()) { if (!name.endsWith("/")) return end(301, { location: `${name}/${url.search}` }); file = path.join(file, "index.html"); }
  if (!existsSync(file)) return missing();
  const size = statSync(file).size, headers = { "content-type": TYPES[path.extname(file).slice(1)] ?? "application/octet-stream", "accept-ranges": "bytes", "cache-control": "max-age=600" }, range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range ?? "");
  const from = range ? range[1] ? Number(range[1]) : size - Number(range[2]) : 0, to = range && range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  response.writeHead(range ? 206 : 200, { ...headers, "content-length": to - from + 1, ...(range && { "content-range": `bytes ${from}-${to}/${size}` }) });
  if (request.method === "HEAD" || !size) return response.end(); createReadStream(file, { start: from, end: to }).pipe(response);
}).listen(Number(port), () => console.log(`http://localhost:${port}${goc}/`));
