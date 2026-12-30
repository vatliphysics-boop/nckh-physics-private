/** Chụp các màn hình dùng trong phim hướng dẫn, ghi luôn chỗ của từng nút để con trỏ chỉ cho trúng.
 *  node scripts/huong-dan/phim/chup.mjs http://localhost:3000 <thư mục làm việc> [số thứ tự nhóm hình, cách nhau dấu phẩy]   (máy chủ dev đang chạy, cần Playwright) */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright"), [base = "http://localhost:3000", out = "."] = process.argv.slice(2), nut = {};
mkdirSync(out, { recursive: true });
const CSS = "nextjs-portal{display:none!important} *{caret-color:transparent!important;scroll-behavior:auto!important;animation-duration:0s!important;transition-duration:0s!important}";
const browser = await chromium.launch(), button = (at, name) => at.getByRole("button", { name }).first(), link = (at, name) => at.getByRole("link", { name }).first();
async function trang(url, phone = false) {
  const context = await browser.newContext(phone ? { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await context.newPage(); page.setDefaultTimeout(12000); await page.goto(base + url, { waitUntil: "networkidle" }); await page.addStyleTag({ content: CSS }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(600); return page;
}
async function chup(page, ten, cho = {}) {
  await page.waitForTimeout(260);
  for (const [k, at] of Object.entries(cho)) { const b = await at.boundingBox(); if (!b) throw new Error(`Không thấy ${ten}.${k}`); nut[`${ten}.${k}`] = [b.x, b.y, b.width, b.height].map(Math.round); }
  await page.screenshot({ path: path.join(out, `${ten}.png`) }); console.log(ten, Object.keys(cho).join(" "));
}
const len = (page, at, top) => at.evaluate((node, y) => scrollBy(0, node.getBoundingClientRect().top - y), top);

const chi = process.argv[4]?.split(",").map(Number), viec = [
  async () => { const p = await trang("/"); await chup(p, "nha", { gv: link(p.locator("main"), /Dành cho giáo viên/) }); },
  async () => {
    const p = await trang("/giao-vien"), bia = p.getByRole("group", { name: "Chọn bài" }), form = p.locator("form").first();
    await chup(p, "gv", { bai: button(bia, /Bài 23/), to: button(p.locator("header"), /Chữ to/) });
    await button(bia, /Bài 23/).click(); await p.mouse.move(0, 0); await len(p, bia, 74);
    const cho = co => ({ giaoan: link(p, /^Giáo án/), pdf: link(p, /giáo án \(PDF\)/i), gui: form, lop: form.getByLabel("Tên lớp"), ...(co && { chep: button(form, "Chép tin nhắn") }), bang: link(p, "Mở bảng tổng hợp"), chieu: link(p, /Trình chiếu bài/) });
    await chup(p, "chon", cho()); await form.getByLabel("Tên lớp").fill("12A1"); const chu = () => form.locator("textarea").evaluate((node, b) => { node.value = node.value.replaceAll(b, "https://…"); }, base); await chu(); await chup(p, "go", cho(true)); await len(p, form, -150); await chup(p, "go2", cho(true)); await button(form, "Chép tin nhắn").click(); await p.mouse.move(0, 0); await chu(); await chup(p, "dachep", cho(true));
    await p.evaluate(() => scrollTo(0, 0)); await button(p.locator("header"), /Chữ to/).click(); await p.mouse.move(0, 0); await chup(p, "to", { tra: link(p, /Bảng tra nhanh/) });
  },
  async () => { const p = await trang("/giao-vien/tong-hop"); await button(p, "Xem thử với lớp mẫu").click(); await p.waitForTimeout(700); const dong = p.locator("section[aria-labelledby=nhanh]"); await len(p, dong, 250); await chup(p, "bang", { nhanh: dong, nhan: dong.getByText("Nhắc các em"), giang: dong.getByText("Giảng lại", { exact: true }) }); },
  async () => { const p = await trang("/bai-hoc/B23?giai-doan=trong&gv=1&chieu=1"), day = () => ({ tiep: button(p, /Bước tiếp theo/), chot: button(p, "Chốt kiến thức") }); await chup(p, "chieu1", day()); await button(p, /Bước tiếp theo/).click(); await p.mouse.move(640, 300); await chup(p, "chieu2", day()); await button(p, "Chốt kiến thức").click(); await p.mouse.move(640, 300); await chup(p, "chot"); },
  async () => {
    const p = await trang("/bai-hoc/B23?giai-doan=truoc&lop=12A1&mo=1", true); await chup(p, "dt1");
    await p.goto(`${base}/bai-hoc/B23?giai-doan=truoc&mo=1#phim`, { waitUntil: "networkidle" }); await p.addStyleTag({ content: CSS });
    const at = p.locator("section[data-step]#phim"), film = at.locator("video"); await film.waitFor(); const [m, s] = (await at.locator("[aria-label='Các điểm dừng của phim'] li span").first().textContent()).split(":").map(Number);
    await film.evaluate((node, t) => { node.muted = true; node.currentTime = t; }, m * 60 + s + .9); await at.getByText("Phim đang chờ em trả lời").waitFor(); await film.evaluate(node => { node.scrollIntoView({ block: "start" }); scrollBy(0, -16); }); await p.waitForTimeout(700); await chup(p, "dt2");
    const q = await trang("/bai-hoc/B23?giai-doan=truoc&lop=12A1", true), dau = q.locator("section[data-step]#muctieu"); await len(q, dau, 150); await chup(q, "dt3");
    await dau.locator("input[type=radio]").first().check(); await dau.getByLabel(/Em tự biết mình đạt/).fill("Em giải lại được bài mà không xem lời giải."); await button(dau, "Ghi mục tiêu").click(); await q.waitForTimeout(300); await len(q, dau, 150); await chup(q, "dt4");
  },
];
const hong = (await Promise.allSettled(viec.filter((_, i) => !chi || chi.includes(i)).map(f => f()))).filter(r => r.status === "rejected"); for (const h of hong) console.error("HỎNG", String(h.reason.message).slice(0, 300));
await browser.close(); const tep = path.join(out, "nut.json"); writeFileSync(tep, JSON.stringify({ ...(chi && existsSync(tep) ? JSON.parse(readFileSync(tep, "utf8")) : {}), ...nut })); process.exitCode = hong.length ? 1 : 0;
