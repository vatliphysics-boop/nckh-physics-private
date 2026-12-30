/**
 * Chụp hình từng bước cho cuốn hướng dẫn sử dụng web, tự khoanh đỏ và đánh số đúng chỗ cần bấm.
 * Dùng: npm run dev, rồi
 *   node --experimental-strip-types --import ./scripts/test-resolver.mjs scripts/huong-dan/chup.mjs http://localhost:3000 [tên hình…]
 * Cần Playwright. Chụp xong thì chạy dung.mjs để ra bản PDF và bản Word.
 */
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { sampleClass } from "@/lib/lesson/sample-class";
const { chromium } = createRequire(import.meta.url)("playwright"), dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "hinh"), base = process.argv[2] ?? "http://localhost:3000", only = process.argv.slice(3);
mkdirSync(dir, { recursive: true });
const HIDE = "nextjs-portal{display:none!important} *{caret-color:transparent!important;scroll-behavior:auto!important} header[class*=SiteChrome]{position:static!important}";

/** Vẽ khung đỏ và số thứ tự lên trang. marks: [chỗ cần khoanh, lề thêm quanh khung, chỗ đặt số: "phai", "trai", "duoi", "canh", "giua" (giữa cạnh trái)]. */
async function number(page, marks, dots) {
  const boxes = [];
  for (const [i, mark] of marks.entries()) {
    const [spot, pad = 5, side = "phai"] = Array.isArray(mark) ? mark : [mark], box = await spot.boundingBox();
    if (!box) throw new Error(`Không thấy chỗ số ${i + 1}`);
    boxes.push({ n: i + 1, x: box.x - pad, y: box.y - pad, w: box.width + 2 * pad, h: box.height + 2 * pad, side });
  }
  await page.evaluate(([list, dots]) => {
    const layer = document.createElement("div");
    layer.style.cssText = "position:fixed;inset:0;z-index:2147483647;pointer-events:none;font:700 17px/30px 'Be Vietnam Pro',Arial,sans-serif";
    const host = document.querySelector("dialog[open]") ?? document.body;
    for (const b of list) {
      const frame = document.createElement("i"), dot = document.createElement("b");
      frame.style.cssText = `position:fixed;left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;box-sizing:border-box;border:3px solid #ea3b52;border-radius:11px`;
      dot.style.cssText = `position:fixed;left:${b.side === "phai" ? b.x + b.w - 15 : b.side === "canh" ? b.x + b.w + 6 : b.side === "duoi" ? b.x + b.w / 2 - 15 : b.x - 15}px;top:${b.side === "duoi" ? b.y + b.h - 15 : b.side === "canh" || b.side === "giua" ? b.y + b.h / 2 - 15 : b.y - 15}px;width:30px;height:30px;border-radius:50%;background:#ea3b52;color:#fff;text-align:center;box-shadow:0 0 0 3px #fff,0 3px 8px rgba(23,33,74,.35)`;
      dot.textContent = b.n; layer.append(frame); if (dots) layer.append(dot);
    }
    host.append(layer);
  }, [boxes, dots]);
}
const browser = await chromium.launch();
/** size: "ban" màn hình máy tính, "tay" điện thoại, "tay-ngan" điện thoại cắt ngắn cho trang nhiều hình. act trả về { clip, marks }. */
async function shot(name, url, size, act) {
  if (only.length && !only.includes(name)) return;
  const phone = size === "tay" || size === "tay-ngan", [w, h] = Array.isArray(size) ? size : phone ? [390, size === "tay" ? 780 : 560] : [1280, 760];
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone, reducedMotion: "no-preference" });
  const page = await context.newPage(); page.setDefaultTimeout(15000);
  try {
    await page.goto(`${base}${url}`); await page.addStyleTag({ content: HIDE }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(900);
    const { clip, marks = [], pad = 18 } = await act(page) ?? {};
    await page.waitForTimeout(200); await number(page, marks, !phone);
    const box = clip ? await clip.boundingBox() : null, view = page.viewportSize();
    const area = box ? { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad) } : { x: 0, y: 0 };
    const picture = await page.screenshot({ clip: box ? { ...area, width: Math.min(view.width, box.x + box.width + pad) - area.x, height: Math.min(view.height, box.y + box.height + pad) - area.y } : { x: 0, y: 0, width: view.width, height: view.height } });
    await sharp(picture).resize({ width: phone ? 780 : 1700, withoutEnlargement: true }).jpeg({ quality: 84, chromaSubsampling: "4:4:4" }).toFile(path.join(dir, `${name}.jpg`)); console.log(name);
  } catch (reason) { console.error(`HỎNG ${name}: ${String(reason.message).slice(0, 300)}`); process.exitCode = 1; }
  await context.close();
}
const wait = (page, ms) => page.waitForTimeout(ms), button = (at, name) => at.getByRole("button", { name }).first(), link = (at, name) => at.getByRole("link", { name }).first();
/** Khung bao cả hai phần, để chụp chung một hình. */
const both = (a, b) => ({ boundingBox: async () => { const [p, q] = [await a.boundingBox(), await b.boundingBox()], x = Math.min(p.x, q.x), y = Math.min(p.y, q.y); return { x, y, width: Math.max(p.x + p.width, q.x + q.width) - x, height: Math.max(p.y + p.height, q.y + q.height) - y }; } });
const step = (page, id) => page.locator(`section[data-step]#${id}`);
/** Nạp sẵn bài làm của một em trong lớp mẫu, rồi mở tới bước nộp bài. */
async function submitted(page) {
  const { first, last } = sampleClass()[1];
  await page.evaluate(work => localStorage.setItem("vlhn12.v1.B23", JSON.stringify(work)), { first, last });
  await page.goto(`${page.url().split("#")[0]}#nop`); await page.reload(); await page.addStyleTag({ content: HIDE }); await wait(page, 900);
  const klass = page.getByLabel("Lớp", { exact: true }), who = page.getByLabel("Mã số của em"); await klass.fill("12A1"); await who.fill("07"); await who.blur();
  return klass;
}

/** Bài ghép mẫu trên điện thoại: làm lần lượt tới món thứ n, quá món cuối là trang kết quả. */
const GHEP = "/bai-day?ten=Ôn+chu+kì+bán+rã&mon=k307-m309.n313.b301.n301";
async function walk(page, n) {
  await wait(page, 500);
  for (let i = 1; i < n; i++) {
    const choice = page.locator("main ul button"), text = page.locator("main textarea"); if (await text.count()) await text.first().fill("Em nghĩ còn khoảng một nửa, vì mỗi hạt phân rã ngẫu nhiên."); else if (await choice.count()) await choice.nth(1).click();
    const check = page.locator("main button", { hasText: /Kiểm tra|Xem gợi ý|Lật thẻ/ }); if (await check.count() && await check.first().isEnabled()) await check.first().click();
    await wait(page, 150); await page.locator("footer button", { hasText: /Tiếp|Xem kết quả/ }).click(); await wait(page, 250);
  }
}

const JOBS = [
  () => shot("menu", "/", [1280, 700], async page => { await wait(page, 1500); const nav = page.locator("header nav").first(); return { marks: [...["Bài học", "Kho học liệu", "Giáo viên"].map(name => [link(nav, name), 0, "duoi"]), [button(page.locator("header"), "Chữ to"), 2, "duoi"]] }; }),
  () => shot("chuan-bi", "/giao-vien", [1280, 1500], async page => { const covers = page.getByRole("group", { name: "Chọn bài" }), grid = page.locator("div[class*=prep]").first(); await button(covers, /Bài 23/).click(); await page.mouse.move(0, 0); await covers.evaluate(node => scrollBy(0, node.getBoundingClientRect().top - 90)); await wait(page, 200); const end = await grid.boundingBox(); await page.setViewportSize({ width: 1280, height: Math.round(end.y + end.height + 20) }); return { clip: page.locator("section[aria-labelledby=tl] > div").first(), marks: [button(covers, /Bài 23/), page.locator("ul[class*=files]").first(), [page.locator("form").first().locator("p[class*=waiting]"), 5], [link(page, "Mở bảng tổng hợp"), 4], [link(page, /Trình chiếu bài/), 4]] }; }),
  () => shot("gui-link", "/giao-vien", [1280, 1500], async page => { const form = page.locator("form").first(); await form.getByLabel("Tên lớp").fill("12A1"); await wait(page, 300); await form.getByLabel("Tên lớp").blur(); await form.locator("textarea").evaluate(node => { node.value = node.value.replace(/https?:\/\/[^/]+/, "https://…"); }); return { clip: form, marks: [[form.getByLabel("Tên lớp"), 5, "giua"], form.getByLabel("Phần cần làm"), [form.locator("label", { hasText: "Bắt làm lần lượt" }), 4], button(form, "Chép tin nhắn"), [form.getByRole("button", { name: "Phóng to mã QR" }).first(), 5, "trai"]] }; }),
  () => shot("ma-qr", "/giao-vien", [1280, 760], async page => { const form = page.locator("form").first(); await form.getByLabel("Tên lớp").fill("12A1"); await wait(page, 300); await form.locator("button", { hasText: "Phóng to mã QR" }).click(); await wait(page, 300); return {}; }),
  () => shot("google-sheet", "/giao-vien/nhan-bai", [1280, 1300], async page => ({ clip: page.locator("ol[class*=guide]").first() })),
  () => shot("len-lop", "/bai-hoc/B23?giai-doan=trong&gv=1", "ban", async page => { const rail = page.getByRole("navigation", { name: "Các bước của phần này" }); await wait(page, 700); return { marks: [[link(page.getByRole("navigation", { name: "Ba chặng của bài" }), /Trên lớp/), 2], [rail.locator("button").nth(1), 3], [button(page.locator("[class*=headTools]"), "Trình chiếu"), 3, "duoi"]] }; }),
  () => shot("cong-cu-gv", "/bai-hoc/B23?giai-doan=trong", [1280, 820], async page => { const tools = page.locator("[class*=headTools]"); await button(tools, "Gợi ý cho giáo viên").click(); await wait(page, 500); await page.evaluate(() => scrollTo(0, 0)); return { marks: [[button(tools, "Trình chiếu"), 3, "duoi"], [button(tools, /gợi ý giáo viên/i), 3, "duoi"], [link(tools, /Phiếu giấy/), 3, "duoi"], [page.getByRole("complementary", { name: "Gợi ý cho giáo viên" }).first(), 6]] }; }),
  () => shot("trinh-chieu", "/bai-hoc/B23?giai-doan=trong&chieu=1", "ban", async page => { await wait(page, 700); return { marks: [[button(page, "Quay lại"), 4], [button(page, "Chốt kiến thức"), 4], [button(page, "Thoát trình chiếu"), 4], [button(page, "Toàn màn hình"), 4], [button(page, /Bước tiếp theo/), 4]] }; }),
  () => shot("lay-bai", "/giao-vien/tong-hop", [1280, 900], async page => { await page.evaluate(() => localStorage.setItem("doc-bang-tinh.v1", JSON.stringify({ deployment: "AKfycbx".padEnd(56, "vidu0123"), key: "vidu".repeat(6) }))); await page.reload(); await page.addStyleTag({ content: HIDE }); await wait(page, 700); return { clip: page.locator("section[class*=intake]").first(), marks: [[button(page, "Lấy bài từ Google Sheet"), 4], [page.getByText("Hoặc dán mã bằng tay"), 4], [button(page, "Xem thử với lớp mẫu"), 3]] }; }),
  () => shot("ket-qua", "/giao-vien/tong-hop", [1280, 1500], async page => { await button(page, "Xem thử với lớp mẫu").click(); await wait(page, 600); const first = page.locator("section[aria-labelledby=kq]"); await page.locator("p[class*=sample]").evaluate(node => { node.style.visibility = "hidden"; }); await first.evaluate(node => node.scrollIntoView({ block: "start" })); await page.evaluate(() => scrollBy(0, -20)); await wait(page, 300); const brief = page.locator("section[aria-labelledby=nhanh]"); return { clip: both(first, brief), pad: 24, marks: [[first.locator("[class*=filters]"), 6], [first.locator("dl"), 6], [brief.locator("ul"), 6]] }; }),
  () => shot("du-doan", "/giao-vien/tong-hop", [1280, 1100], async page => { await button(page, "Xem thử với lớp mẫu").click(); await wait(page, 600); const part = page.locator("section[aria-labelledby=doan]"); await part.evaluate(node => { for (const li of [...node.querySelectorAll("ol > li")].slice(2)) li.remove(); node.scrollIntoView({ block: "start" }); }); await page.evaluate(() => scrollBy(0, -20)); await wait(page, 300); return { clip: part }; }),
  () => shot("hoc-sinh-viet", "/giao-vien/tong-hop", [1280, 1100], async page => { await button(page, "Xem thử với lớp mẫu").click(); await wait(page, 500); await page.getByLabel("Phần").selectOption("sau"); await wait(page, 300); const part = page.locator("section[aria-labelledby=viet]"), pick = part.getByLabel("Câu hỏi"); await pick.selectOption("phantu.bangchung"); await part.evaluate(node => node.scrollIntoView({ block: "start" })); await page.evaluate(() => scrollBy(0, -20)); await wait(page, 300); return { clip: part, marks: [[pick, 4]] }; }),
  () => shot("giang-lai", "/giao-vien/tong-hop", [1280, 1100], async page => { await button(page, "Xem thử với lớp mẫu").click(); await wait(page, 600); const part = page.locator("section[aria-labelledby=loi]"); await part.evaluate(node => { for (const li of [...node.querySelectorAll("ol > li")].slice(2)) li.remove(); node.scrollIntoView({ block: "start" }); }); await page.evaluate(() => scrollBy(0, -20)); await wait(page, 300); return { clip: part }; }),
  () => shot("tung-em", "/giao-vien/tong-hop", [1280, 1100], async page => { await button(page, "Xem thử với lớp mẫu").click(); await wait(page, 600); const part = page.locator("section[aria-labelledby=ds]"); await part.evaluate(node => { for (const tr of [...node.querySelectorAll("tbody tr")].slice(6)) tr.remove(); node.scrollIntoView({ block: "start" }); }); await page.evaluate(() => scrollBy(0, -20)); await wait(page, 300); return { clip: part }; }),
  () => shot("soan-ke-hoach", "/giao-vien/soan-ke-hoach?bai=B23", [1280, 1500], async page => { const slot = page.locator("section[class*=slot]").nth(1), row = slot.locator("li").first(), side = page.locator("form").first(); await slot.evaluate(node => node.scrollIntoView({ block: "start" })); await page.evaluate(() => scrollBy(0, -330)); await wait(page, 400); return { clip: page.locator("[class*=compose]").first(), marks: [[row.locator("input[type=checkbox]"), 6, "trai"], [row.locator("input[type=number]"), 4, "trai"], [row.locator("select"), 4], [button(side, /Tải Word/), 4]] }; }),
  () => shot("tao-de", "/giao-vien/tao-de", [1280, 1150], async page => { const side = page.getByRole("complementary", { name: "Tóm tắt đề" }); await button(side, "Chọn câu").click(); await wait(page, 1200); await page.evaluate(() => scrollTo(0, 0)); await wait(page, 300); const exam = page.locator("[class*=exam]").first(); await exam.evaluate(node => node.scrollIntoView({ block: "start" })); await page.evaluate(() => scrollBy(0, -20)); await wait(page, 300); const end = await side.boundingBox(); await page.setViewportSize({ width: 1280, height: Math.round(end.y + end.height + 14) }); await wait(page, 300); return { clip: exam, marks: [[page.getByRole("group", { name: "Cỡ đề" }), 5], [page.locator("table").first(), 5], [side.locator("[class*=downloads]"), 5]] }; }),
  () => shot("doi-cau", "/giao-vien/tao-de", [1280, 900], async page => { const side = page.getByRole("complementary", { name: "Tóm tắt đề" }); await button(side, "Chọn câu").click(); await wait(page, 1200); const paper = page.locator("section[aria-labelledby=xemde]"); await button(paper, "Hiện đáp án").click(); await paper.evaluate(node => node.scrollIntoView({ block: "start" })); await page.evaluate(() => scrollBy(0, -20)); await wait(page, 500); const second = paper.locator("ol > li").nth(1), end = await second.boundingBox(); await page.setViewportSize({ width: 1280, height: Math.round(end.y + end.height + 14) }); await wait(page, 200); return { clip: paper, marks: [[button(paper, "Ẩn đáp án"), 4], [button(paper, "Đổi câu khác"), 4]] }; }),
  () => shot("kho", "/hoc-lieu", [1280, 950], async page => { const nav = page.getByRole("navigation", { name: "Lọc theo bài" }), kinds = page.locator("ul[class*=kinds]"); await page.evaluate(() => { for (const li of [...document.querySelectorAll("ul[class*=kinds] > li")].slice(8)) li.remove(); }); await kinds.evaluate(node => node.scrollIntoView({ block: "end" })); await wait(page, 500); return { clip: page.locator("[class*=library]").first(), pad: 14, marks: [[nav, 4], [page.getByPlaceholder(/Tìm:/), 4], [kinds.locator("li").nth(3), 4]] }; }),
  () => shot("bo-cau-hoi", "/hoc-lieu?loai=cau-hoi&bai=B23&chu-de=chu-ki", [1280, 800], async page => { await wait(page, 700); const bank = page.locator("[class*=bank-module]").first(); await bank.evaluate(node => { scrollTo(0, node.getBoundingClientRect().top + scrollY - 150); }); await page.evaluate(() => { for (const li of [...document.querySelectorAll("ul[class*=rows] > li")].slice(8)) li.remove(); }); await wait(page, 300); return { clip: page.locator("[class*=library]").first(), pad: 14, marks: [[page.getByRole("navigation", { name: "Các mục câu hỏi" }), 3], [page.getByRole("navigation", { name: "Dạng câu" }), 4], [button(page, /^Lấy 5 câu/), 4], [page.locator("ul[class*=rows] li button").first(), 4]] }; }),
  () => shot("ghep-bo", "/giao-vien/ghep-bai?mon=-n313.s301.d301.n301-", [1280, 900], async page => { await wait(page, 700); const open = button(page, "Mở bài này"); if (await open.count()) await open.click(); await wait(page, 500); await button(page, /^Bộ câu hỏi/).click(); await wait(page, 400); const box = page.locator("section[aria-label='Trên lớp'] li[data-set]"); await box.evaluate(node => node.scrollIntoView({ block: "start" })); await page.evaluate(() => scrollBy(0, -120)); await wait(page, 300); return { clip: box, pad: 8 }; }),
  () => shot("xem-mon", "/hoc-lieu?bai=B23&loai=cau-hoi&mon=n313", [1280, 760], async page => { const box = page.locator("dialog[open]"); await button(box, "Hiện đáp án").waitFor(); await wait(page, 400); return { clip: box, pad: 0, marks: [[button(box, "Hiện đáp án"), 3], [button(box, "Chọn vào bài dạy"), 3], [box.locator("summary"), 3]] }; }),
  () => shot("ghep-bai", "/giao-vien/ghep-bai", [1280, 1180], async page => { await page.locator("li button", { hasText: "Bài 23" }).click(); await wait(page, 700); const name = page.getByLabel("Tên bài dạy"), use = page.locator("aside"), row = page.locator("section[aria-label='Trên lớp'] li").first(); await page.evaluate(() => { for (const s of document.querySelectorAll("section[aria-label='Trên lớp'] li")) if ([...s.parentElement.children].indexOf(s) > 2) s.remove(); }); await name.evaluate(node => node.scrollIntoView({ block: "start" })); await page.evaluate(() => scrollBy(0, -50)); await wait(page, 400); return { clip: page.locator("[class*=columns]").first(), marks: [[name, 4], [row.locator("[class*=tune]"), 5], [link(use, "Chiếu lên lớp"), 3], [button(use, "Chép link cho học sinh"), 3], [button(use, "Tải phiếu học sinh"), 3]] }; }),
  () => shot("tu-soan-dang", "/giao-vien/ghep-bai", [1280, 820], async page => { await button(page, /Tự viết món đầu tiên/).click(); await wait(page, 400); return { clip: page.locator("dialog[open]"), pad: 0 }; }),
  () => shot("tu-soan-ghep", "/giao-vien/ghep-bai", [1280, 900], async page => {
    await button(page, /Tự viết món đầu tiên/).click(); const box = page.locator("dialog[open]"); await button(box, /Ghép, xếp, điền/).click(); await wait(page, 300);
    await box.getByLabel("Tên món").fill("Tia nào, bản chất nấy"); const noiDung = box.getByLabel(/^Nội dung/); await noiDung.fill("Tia α = hạt nhân helium\nTia β⁻ = dòng electron\nTia γ = sóng điện từ"); await noiDung.blur(); await wait(page, 500);
    return { clip: box, pad: 0, marks: [[noiDung, 4], [box.getByText("Học sinh sẽ thấy").locator(".."), 2, "duoi"], [button(box, "Cho vào bài dạy"), 4]] };
  }),
  () => shot("kieu-day", "/giao-vien/kieu-day", [1280, 900], async page => { const first = page.locator("main section").first(); await first.evaluate(node => { node.scrollIntoView({ block: "start" }); scrollBy(0, -16); }); await wait(page, 300); return { clip: first, pad: 0 }; }),
  () => shot("loc-kieu", "/hoc-lieu?bai=B23&kieu=dat-roi-di-tiep", [1280, 860], async page => { await wait(page, 800); await page.evaluate(() => scrollTo(0, 150)); await wait(page, 300); const steps = page.getByRole("navigation", { name: /Các bước của kiểu/ }); return { marks: [[page.locator("label", { hasText: "Kiểu dạy" }).locator("select"), 4], [steps, 4], [link(page, "Ghép sẵn một bài theo kiểu này"), 4]] }; }),
  () => shot("chieu-bai", "/bai-day?ten=Ôn+chu+kì+bán+rã&mon=c321.k307-m303.n313.b301.l308.g305.r306-s323&xem=chieu", [1280, 720], async page => { await wait(page, 700); await page.locator("nav button").nth(3).click(); await wait(page, 400); const bar = page.locator("footer"); return { marks: [[button(bar, "Hiện đáp án"), 3], [page.locator("[class*=timer]"), 4, "duoi"], [bar.locator("nav"), 3], [button(bar, "Tiếp"), 3]] }; }),
  () => shot("hs-ghep-mon", GHEP, "tay-ngan", async page => { await walk(page, 2); await page.locator("main textarea").first().fill("Còn khoảng một nửa, vì mỗi hạt phân rã ngẫu nhiên."); await page.locator("main textarea").first().blur(); await wait(page, 200); return { marks: [[button(page.locator("footer"), "Tiếp"), 4]] }; }),
  () => shot("hs-ghep-cau", GHEP, "tay-ngan", async page => { await walk(page, 3); const answers = page.locator("main ul button"); await answers.nth(1).click(); await button(page.locator("main"), "Kiểm tra").click(); await wait(page, 500); return {}; }),
  () => shot("hs-ghep-xong", GHEP, "tay-ngan", async page => { await walk(page, 6); await page.locator("main input").first().fill("07"); await page.locator("main input").first().blur(); await button(page.locator("main"), /Chép để gửi/).evaluate(node => node.scrollIntoView({ block: "center" })); await wait(page, 300); return { marks: [[button(page.locator("main"), /Chép để gửi/), 4]] }; }),
  () => shot("nhat-ki-gv", "/giao-vien/tong-hop", [1280, 1050], async page => { await button(page, "Xem thử với lớp mẫu").click(); await wait(page, 600); await page.getByLabel("Phần").selectOption("sau"); await wait(page, 300); await page.locator("section[aria-labelledby=ds] tbody button").first().click(); await wait(page, 700); return { clip: page.locator("dialog[open]"), pad: 0 }; }),

  () => shot("hs-mo", "/bai-hoc/B23?giai-doan=truoc&lop=12A1", "tay", async page => { const at = step(page, "muctieu"); await at.locator("input[type=radio]").first().check(); await at.getByLabel(/Em tự biết mình đạt/).fill("Em giải lại được bài mà không xem lời giải."); await at.locator("button", { hasText: /Ghi|Lưu|Chốt|Đặt/ }).first().click(); await wait(page, 400); await page.evaluate(() => scrollTo(0, 0)); await wait(page, 300); return { marks: [[button(page, /Bước tiếp theo/), 4, "trai"]] }; }),
  () => shot("hs-phim", "/bai-hoc/B23?giai-doan=truoc#phim", "tay", async page => { const at = step(page, "phim"), film = at.locator("video"); await film.waitFor(); const stop = await at.locator("[aria-label='Các điểm dừng của phim'] li span").first().textContent(), [m, s] = stop.split(":").map(Number); await film.evaluate((node, t) => { node.muted = true; node.currentTime = t; }, m * 60 + s + .9); await at.getByText("Phim đang chờ em trả lời").waitFor(); await at.evaluate(node => node.querySelector("video").scrollIntoView({ block: "start" })); await page.evaluate(() => scrollBy(0, -16)); await wait(page, 700); return {}; }),
  () => shot("hs-doan", "/bai-hoc/B23?giai-doan=truoc#alphabeta", "tay", async page => { const at = step(page, "alphabeta"); await at.locator("canvas").waitFor(); const [a, z] = [at.locator("form input").nth(0), at.locator("form input").nth(1)]; await a.fill("231"); await z.fill("90"); await z.blur(); await a.evaluate(node => node.scrollIntoView({ block: "center" })); await wait(page, 900); return { marks: [[button(at, "Ghi dự đoán"), 4]] }; }),
  () => shot("hs-goi-y", "/bai-hoc/B23?giai-doan=truoc", "tay", async page => { await button(page, "Hỏi gợi ý").click(); await page.getByLabel("Em đã thử gì?").fill("Em lấy 800 – 400 – 400 = 0."); await page.getByLabel("Em vướng ở đâu?").fill("Vì sao phim nói còn 200 hạt?"); await page.getByLabel("Em vướng ở đâu?").blur(); await wait(page, 300); return { marks: [[button(page, "Xin gợi ý"), 4]] }; }),
  () => shot("hs-nop", `/bai-hoc/B23?giai-doan=truoc&lop=12A1&nop=${"AKfycbx".padEnd(56, "vidu0123")}`, "tay", async page => { const klass = await submitted(page); await klass.evaluate(node => node.scrollIntoView({ block: "center" })); await wait(page, 300); return { marks: [[page.getByLabel("Mã số của em"), 4], [button(page, "Nộp cho thầy cô"), 4]] }; }),
  () => shot("hs-ma", "/bai-hoc/B23?giai-doan=truoc&lop=12A1", "tay", async page => { await submitted(page); await button(page, "Lấy mã kết quả").click(); const copy = button(page, "Sao chép mã"); await copy.waitFor(); await copy.evaluate(node => node.scrollIntoView({ block: "center" })); await wait(page, 300); return { marks: [[copy, 4]] }; }),
  () => shot("hs-luyen", "/bai-hoc/luyen-de", "tay", async page => { await page.locator("[class*=setup]").evaluate(node => node.scrollIntoView({ block: "start" })); await page.evaluate(() => scrollBy(0, -20)); await wait(page, 300); return { marks: [[page.locator("ul[class*=papers] button").first(), 4]] }; }),
  () => shot("hs-diem", "/bai-hoc/luyen-de", "tay", async page => {
    await page.locator("ul[class*=papers] button").nth(1).click(); await page.locator("article").first().waitFor(); await wait(page, 500);
    /* Làm đúng phần lớn, sai vài câu, để hình có điểm và có phần cần ôn. */
    await page.evaluate(async () => { const now = JSON.parse(localStorage.getItem("luyen-de.v1")).now, load = async f => (await fetch(`/kho/${f}.json`)).json(), files = Object.assign({}, ...await Promise.all([...new Set(now.ids.map(id => id.slice(0, 2)))].map(load))); const saved = JSON.parse(localStorage.getItem("luyen-de.v1")); saved.now.answers = Object.fromEntries(now.ids.map((id, i) => { const q = files[id], bad = i % 5 === 2; return [id, q.loai === "n" ? String(bad ? (q.dapAn + 1) % 4 : q.dapAn) : q.loai === "d" ? q.y.map((y, k) => (y.dung !== (bad && k < 2)) ? "Đ" : "S").join("") : bad ? "1" : q.dapSo]; })); saved.now.begun -= 38 * 60000; localStorage.setItem("luyen-de.v1", JSON.stringify(saved)); });
    await page.reload(); await page.addStyleTag({ content: HIDE }); await page.locator("article").first().waitFor(); await button(page, "Nộp bài").click(); await wait(page, 700); await page.locator("[class*=summary]").evaluate(node => node.scrollIntoView({ block: "start" })); await page.evaluate(() => scrollBy(0, -14)); await wait(page, 300); return {};
  }),
  () => shot("hs-nhat-ki", "/bai-hoc/nhat-ki", "tay", async page => { const { first, last } = sampleClass()[1]; await page.evaluate(work => localStorage.setItem("vlhn12.v1.B23", JSON.stringify(work)), { first, last }); await page.reload(); await page.addStyleTag({ content: HIDE }); await wait(page, 900); await page.locator("article").first().evaluate(node => node.scrollIntoView({ block: "start" })); await page.evaluate(() => scrollBy(0, -70)); await wait(page, 300); return {}; }),
];
/* Ba trang một lúc để không quá tải máy. */
const queue = [...JOBS]; await Promise.all(Array.from({ length: 3 }, async () => { while (queue.length) await queue.shift()(); }));
await browser.close();
