/**
 * Dựng cuốn hướng dẫn từ noi-dung.mjs và các hình trong hinh/: bản PDF để in, để mở trên web; bản Word để sửa chữ.
 * Dùng: npm run dev, rồi node scripts/huong-dan/dung.mjs http://localhost:3000. Web đang chạy chỉ để mượn phông chữ. Cần Playwright.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { box, gap, h1, h2, image, imageRow, list, p, pageBreak, table, title, write } from "../giao-an/khung.mjs";
import { BIA, TRANG as THO, TRA_NHANH } from "./noi-dung.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../.."), base = process.argv[2] ?? "http://localhost:3000";
const shot = name => path.join(here, "hinh", `${name}.jpg`), art = name => path.join(root, "public/minh-hoa", `${name}.webp`), NAME = "huong-dan-su-dung-web";
const total = THO.length + 1;
/** {{mã trang}} trong nội dung đổi thành số trang thật, thêm bớt trang thì số tự đúng. */
const soTrang = Object.fromEntries(THO.map((t, i) => [t.id, i + 2])), so = x => typeof x === "string" ? x.replace(/\{\{([a-z-]+)\}\}/g, (_, id) => { if (!soTrang[id]) throw new Error(`Không có trang ${id}`); return soTrang[id]; }) : Array.isArray(x) ? x.map(so) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, so(v)])) : x;
const TRANG = so(THO);

/* ---------- Bản PDF ---------- */
const b = text => text.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"), pic = (name, style = "") => `<img src="/hd/${name}.jpg" alt="" style="${style}">`;
const block = k =>
  k.anh ? `<figure class="hinh">${pic(k.anh, `width:${k.rong}%`)}</figure>`
  : k.cap ? `<figure class="cap" style="grid-template-columns:${k.chia[0]}fr ${k.chia[1]}fr">${k.cap.map(n => pic(n)).join("")}</figure>`
  : k.buoc ? `<ol class="buoc">${k.buoc.map((t, i) => `<li><i>${i + 1}</i><span>${b(t)}</span></li>`).join("")}</ol>`
  : k.y ? `<ul class="y">${k.y.map(t => `<li>${b(t)}</li>`).join("")}</ul>`
  : k.nho ? `<p class="nho"><b>Lưu ý.</b> ${b(k.nho)}</p>`
  : k.mau ? `<blockquote>${k.mau.map(t => `<p>${b(t)}</p>`).join("")}</blockquote>`
  : k.chu ? `<p>${b(k.chu)}</p>`
  : k.muc ? `<h2>${k.muc}</h2>`
  : k.bang ? `<table${k.gon ? ` class="gon"` : k.vua ? ` class="vua"` : ""}><colgroup>${k.cot.map(w => `<col style="width:${w}%">`).join("")}</colgroup>${k.bang.map((row, i) => `<tr>${row.map(c => i ? `<td>${b(c)}</td>` : `<th>${c}</th>`).join("")}</tr>`).join("")}</table>`
  : k.moc ? `<ol class="moc">${k.moc.map(([when, what, where, name], i) => `<li><img src="/minh-hoa/${name}.webp" alt=""><div><h2><i>${i + 1}</i>${when}</h2><p>${what}</p></div><em>${where}</em></li>`).join("")}</ol>`
  : k.dienThoai ? `<div class="may">${k.dienThoai.map(([name, text], i) => `<figure>${pic(name)}<figcaption><i>${i + 1}</i><span>${b(text)}</span></figcaption></figure>`).join("")}</div>` : "";
const css = `@page{size:A4;margin:0}*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font:400 12.2pt/1.5 var(--chu);color:#18213f;background:#fff}b{font-weight:700}
section{position:relative;width:210mm;height:297mm;padding:24mm 17mm 16mm;overflow:hidden;break-after:page}section:last-child{break-after:auto}
.dau{position:absolute;left:0;right:0;top:0;height:12mm;padding:0 17mm;display:flex;align-items:center;justify-content:space-between;background:#17214a;color:#eef2ff;font-weight:600;font-size:10pt}
.dau span:first-child{padding:1mm 4mm;border-radius:9mm;background:#ffc533;color:#17214a}
.so{position:absolute;right:17mm;bottom:7mm;font:800 15pt/1 var(--to);color:#17214a}.chan{position:absolute;left:17mm;bottom:7.4mm;font-size:9pt;color:#596483}
h1{margin:0 0 1.5mm;font:800 25pt/1.12 var(--to);letter-spacing:.002em;text-transform:uppercase}.dan{margin:0 0 4mm;font-size:12.6pt;color:#3c4767}
h2{margin:4.5mm 0 1.5mm;font-size:13.4pt;font-weight:700;line-height:1.3}p{margin:0 0 3mm}figure{margin:0}
.hinh{margin:0 0 3.5mm;text-align:center}.hinh img,.cap img{border:.5mm solid #17214a;border-radius:3mm;display:inline-block;vertical-align:top}
.cap{display:grid;gap:5mm;margin:0 0 4mm;align-items:start}.cap img{width:100%}
.buoc{list-style:none;margin:0 0 3.5mm;padding:0;display:grid;gap:1.9mm}.buoc li{display:grid;grid-template-columns:7.4mm 1fr;gap:3mm;align-items:start}
.buoc i,.may i,.moc i{display:inline-grid;place-items:center;width:7.2mm;height:7.2mm;border-radius:50%;background:#ea3b52;color:#fff;font:700 11.5pt/1 var(--chu)}.buoc span{padding-top:.35mm}
.y{margin:0 0 4mm;padding:0 0 0 5.5mm}.y li{margin:0 0 1.5mm}.y li::marker{color:#ea3b52}
.nho{margin:4mm 0 0;padding:3.2mm 4.5mm;border-radius:3mm;background:#fff3cf;border:.4mm solid #f3c95a}
blockquote{margin:0 0 4mm;padding:3mm 5mm;border-left:1.2mm solid #1f5fae;background:#eef4ff;border-radius:0 3mm 3mm 0}blockquote p{margin:0 0 1.2mm}blockquote p:last-child{margin:0}
table{width:100%;border-collapse:collapse;margin:3mm 0 2mm;font-size:11.8pt}th{padding:1.7mm 3mm;background:#17214a;color:#fff;text-align:left;font-weight:600}td{padding:1.65mm 3mm;border-bottom:.3mm solid #cbd4e7;vertical-align:top}td:first-child{font-weight:600}
.rong{padding-left:12mm;padding-right:12mm}.rong .dan{margin-bottom:2.5mm}.gon{margin:0 0 3.5mm;font-size:10.8pt;line-height:1.34}.gon th{padding:1.2mm 2.4mm}.gon td{padding:1.02mm 2.4mm}.vua{font-size:11.2pt;line-height:1.42}.vua td{padding:1.15mm 3mm}.gon :is(th,td):last-child{text-align:center;padding-left:1mm;padding-right:1mm}
.moc{list-style:none;margin:0 0 6mm;padding:0;display:grid;gap:4mm}.moc li{display:grid;grid-template-columns:46mm 1fr 26mm;gap:5mm;align-items:center;padding:3mm;border:.4mm solid #cbd4e7;border-radius:4mm}.moc img{width:46mm;border-radius:2.5mm;display:block}
.moc h2{display:flex;align-items:center;gap:2.5mm;margin:0 0 1.2mm}.moc p{margin:0}.moc em{font-style:normal;font-weight:600;color:#1f5fae;text-align:right;white-space:nowrap}
.may{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm;margin:2mm 0 3mm}.may img{width:100%;display:block;border:1.1mm solid #17214a;border-radius:5mm}.may figcaption{display:grid;grid-template-columns:7.2mm 1fr;gap:2.4mm;margin-top:2.6mm;font-size:11.4pt;line-height:1.45}
.bia{padding:0;background:#17214a;color:#fff}.bia .tranh{height:150mm;background:#0f1738;overflow:hidden}.bia .tranh img{width:100%;height:100%;object-fit:cover;display:block}
.bia .chu{padding:14mm 20mm 0}.bia h1{font-size:43pt;line-height:1.05;margin:0 0 3mm}.bia .phu{font:500 23pt/1.2 var(--to);color:#ffd23f;margin:0 0 5mm;text-transform:uppercase}.bia .cho{font-size:15pt;margin:0 0 9mm}
.bia .noi{display:flex;align-items:baseline;gap:3mm;font-size:12.5pt}.bia .noi u{flex:1;text-decoration:none;border-bottom:.4mm dotted #b6c2e8;height:6mm}
.bia .cuoi{position:absolute;left:20mm;right:20mm;bottom:13mm;font-size:10.6pt;line-height:1.55;color:#b6c2e8}.bia .cuoi p{margin:0}`;
const html = `<section class="bia"><div class="tranh"><img src="/hd/bia.jpg" alt=""></div><div class="chu"><h1>${BIA.ten}</h1><p class="phu">${BIA.phu}</p><p class="cho">${BIA.cho}. ${BIA.nho}</p><p class="noi"><span>Địa chỉ web:</span><u></u></p></div><div class="cuoi">${BIA.ai.map(t => `<p>${t}</p>`).join("")}</div></section>`
  + TRANG.map((t, i) => `<section${t.rongLe ? ` class="rong"` : ""}><div class="dau"><span>${t.phan}</span><span>${BIA.phu}</span></div><h1>${t.ten}</h1>${t.dan ? `<p class="dan">${b(t.dan)}</p>` : ""}${t.khoi.map(block).join("")}<span class="chan">${BIA.ten}</span><span class="so">${i + 2}</span></section>`).join("");

const { chromium } = createRequire(import.meta.url)("playwright"), browser = await chromium.launch(), page = await browser.newPage();
const cover = await sharp(art("bia-23")).resize(1600, 1143, { fit: "cover" }).jpeg({ quality: 86 }).toBuffer();
await page.route("**/hd/*.jpg", route => { const name = path.basename(new URL(route.request().url()).pathname, ".jpg"); return route.fulfill({ contentType: "image/jpeg", body: name === "bia" ? cover : readFileSync(shot(name)) }); });
/* Lấy phông của web, rồi dựng cuốn sách trên một trang trống cùng địa chỉ để không dính kiểu chữ và mã của web. */
await page.goto(`${base}/gioi-thieu`, { waitUntil: "load" });
const fonts = await page.evaluate(() => {
  const faces = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch { return []; } }).filter(r => r instanceof CSSFontFaceRule).map(r => r.cssText.replace(/url\("(?!http|data)([^"]+)"\)/g, (_, u) => `url("${new URL(u, r.parentStyleSheet.href ?? location.href)}")`)).join("\n");
  const root = getComputedStyle(document.documentElement), names = `:root{--chu:${root.getPropertyValue("--font-sans")},Arial,sans-serif;--to:${root.getPropertyValue("--font-phudu")},Arial,sans-serif}`;
  return faces + names;
});
await page.route("**/hd/trong.html", route => route.fulfill({ contentType: "text/html; charset=utf-8", body: `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${BIA.ten} ${BIA.phu}</title><style>${fonts}${css}</style></head><body>${html}</body></html>` }));
await page.goto(`${base}/hd/trong.html`);
await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
/* Trang nào dài quá khổ giấy thì dừng lại báo, không để mất chữ. */
const over = await page.evaluate(() => [...document.querySelectorAll("section")].map((s, i) => { const foot = s.querySelector(".so")?.getBoundingClientRect().top, end = Math.max(...[...s.children].filter(c => !c.matches(".so,.chan,.dau,.cuoi")).map(c => c.getBoundingClientRect().bottom)); return foot && end > foot - 4 ? `trang ${i + 1} dài thêm ${Math.round((end - foot + 4) * 25.4 / 96)} mm` : ""; }).filter(Boolean));
const motTrang = `<section class="rong"><div class="dau"><span>${BIA.ten}</span><span>${BIA.phu}</span></div><h1>${TRANG[0].ten}</h1><p class="dan">${b(TRANG[0].dan)}</p>${TRANG[0].khoi.map(block).join("")}<p class="chan" style="left:12mm;right:12mm">Địa chỉ web: ………………………………………………&emsp;Cột cuối là số trang trong cuốn hướng dẫn có hình.</p></section>`;
const rieng = await browser.newPage(); await rieng.route("**/hd/mot-trang.html", route => route.fulfill({ contentType: "text/html; charset=utf-8", body: `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${TRANG[0].ten}. ${BIA.phu}</title><style>${fonts}${css}</style></head><body>${motTrang}</body></html>` }));
await rieng.goto(`${base}/hd/mot-trang.html`); await rieng.evaluate(() => document.fonts.ready); await rieng.pdf({ path: path.join(root, "public/giao-vien/bang-tra-nhanh.pdf"), preferCSSPageSize: true, printBackground: true, tagged: true });
const pdf = path.join(root, "public/giao-vien", `${NAME}.pdf`); await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true, tagged: true, outline: false }); await browser.close();

/* ---------- Bản Word ---------- */
const size = new Map(); for (const k of TRANG.flatMap(t => t.khoi)) for (const n of [k.anh, ...(k.cap ?? []), ...(k.dienThoai ?? []).map(d => d[0])].filter(Boolean)) { const m = await sharp(shot(n)).metadata(); size.set(n, m.height / m.width); }
/** Mỗi hình đánh số lại từ 1, nên số được gõ thẳng vào chữ. */
const steps = items => items.map((t, i) => p(`**${i + 1}.** ${t}`, { indent: .6, after: 50 }));
const word = k => k.anh ? image(shot(k.anh), Math.min(16.5, 16.5 * k.rong / 100), size.get(k.anh), { alt: k.anh })
  : k.cap ? k.cap.map(n => image(shot(n), n === "gui-link" ? 6.6 : 8.6, size.get(n), { alt: n }))
  : k.buoc ? steps(k.buoc) : k.y ? list(k.y) : k.nho ? [gap(60), box("", [`**Lưu ý.** ${k.nho}`]), gap(60)] : k.mau ? box("", k.mau, { fill: "EEF4FF" }) : k.chu ? p(k.chu) : k.muc ? h2(k.muc)
  : k.bang ? [table(k.cot.map(w => 16.5 * w / 100), k.bang, k.gon ? { size: 10.5, center: [3], pad: [30, 10] } : { size: 12 }), gap(80)]
  : k.moc ? [table([4.2, 9.3, 3], [["Khi nào", "Thầy cô làm gì", "Xem"], ...k.moc.map(([when, what, where]) => [`**${when}**`, what, where])], { size: 12.5 }), gap(100)]
  : k.dienThoai ? [imageRow(k.dienThoai.map(([n, t]) => [readFileSync(shot(n)), t.replaceAll("**", "")]), 5.2, size.get(k.dienThoai[0][0])), ...steps(k.dienThoai.map(d => d[1]))] : [];
const doc = await write([title(BIA.ten.toUpperCase(), 20), title(BIA.phu.toUpperCase(), 15), p(`${BIA.cho}. ${BIA.nho}`, { align: "center", before: 80, after: 200 }), image(cover, 14, 1143 / 1600, { alt: "Bìa" }), p("Địa chỉ web: ……………………………………………………………", { align: "center", before: 200, after: 240 }), ...BIA.ai.map(t => p(t, { align: "center", after: 40 })),
  ...TRANG.flatMap((t, i) => [pageBreak(), h1(`${i + 2}. ${t.ten}`), ...(t.dan ? [p(t.dan)] : []), ...t.khoi.map(word)])], { footer: `${BIA.ten} ${BIA.phu}`, titleText: `${BIA.ten} ${BIA.phu}` });
const nhanh = await write([title(TRANG[0].ten.toUpperCase(), 17), p(TRANG[0].dan, { size: 11.5, after: 80 }), ...[TRA_NHANH.gv, TRA_NHANH.hs].map(so).flatMap(bang => [table(TRA_NHANH.cot.map(w => 16.5 * w / 100), bang, { size: 10.5, center: [3], pad: [30, 10] }), gap(90)]), p("Địa chỉ web: ………………………………………………………   Cột cuối là số trang trong cuốn hướng dẫn có hình.", { size: 11 })], { footer: `${BIA.ten} ${BIA.phu}`, titleText: `${TRANG[0].ten}. ${BIA.phu}` });
mkdirSync(path.join(root, "docs/huong-dan"), { recursive: true }); writeFileSync(path.join(root, "docs/huong-dan/bang-tra-nhanh.docx"), nhanh); writeFileSync(path.join(root, "docs/huong-dan", `${NAME}.docx`), doc);
console.log(`PDF ${total} trang, ${(readFileSync(pdf).length / 1048576).toFixed(1)} MB; Word ${(doc.length / 1048576).toFixed(1)} MB${over.length ? `\nTRÀN: ${over.join("; ")}` : ""}`);
