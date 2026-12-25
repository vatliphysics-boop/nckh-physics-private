/**
 * Chụp hình minh hoạ cho giáo án từ web đang chạy và từ phim, ghi vào scripts/giao-an/hinh/web/.
 * Dùng: npm run dev, rồi node scripts/giao-an/chup-web.mjs http://localhost:3000 [tên hình…]. Cần Playwright và ffmpeg.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
const { chromium } = createRequire(import.meta.url)("playwright"), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), dir = path.join(root, "scripts/giao-an/hinh/web"), base = process.argv[2] ?? "http://localhost:3000", only = process.argv.slice(3);
mkdirSync(dir, { recursive: true });
const films = JSON.parse(readFileSync(path.join(root, "src/data/lessons/films.json"), "utf8")), out = name => path.join(dir, `${name}.jpg`);
/** Khung phim ngay trước điểm dừng, khi câu hỏi đang hiện. Số cuối là số giây lùi lại, chọn lúc nhân vật không chớp mắt. */
for (const [code, point, back] of [["B21", "batnguoc", .3], ["B22", "hutkhoi", .3], ["B23", "tuphat", .3], ["B24", "chieuxa", .3], ["B25", "motnua", .9]])
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", String(films[code].checkpoints[point] - back), "-i", path.join(root, `public/videos/phim/${code.toLowerCase()}.mp4`), "-frames:v", "1", "-vf", "scale=960:540", "-q:v", "4", out(`${code.toLowerCase()}-1`)]);

const browser = await chromium.launch(), context = await browser.newContext({ viewport: { width: 1366, height: 1000 }, deviceScaleFactor: 1.4 });
async function shot(name, url, play, find) {
  if (only.length && !only.includes(name)) return;
  const page = await context.newPage(); page.setDefaultTimeout(9000);
  await page.goto(`${base}${url}`); await page.addStyleTag({ content: "canvas{height:auto!important;aspect-ratio:16/9}[class$=__bar],header{visibility:hidden}nextjs-portal{display:none}" }); await page.waitForTimeout(900);
  const step = page.locator(`section[data-step]#${url.split("#")[1]}`); await play(page, step);
  /* Mọi hình cùng khổ 900 × 506 để xếp thẳng hàng trong giáo án. */
  await sharp(await find(step).screenshot({ type: "png" })).resize(900, 506, { fit: "contain", background: "#ffffff" }).jpeg({ quality: 80 }).toFile(out(name)); await page.close(); console.log(name);
}
const canvas = step => step.locator("canvas").first(), wait = (page, ms) => page.waitForTimeout(ms);
await Promise.all([
  shot("b21-2", "/bai-hoc/B21?giai-doan=truoc#tanxa", async (page, step) => { for (const [b, guess] of [["85", /đi thẳng/], ["14", /Bật/], ["40", /Lệch/]]) { await step.locator("input[type=range]").fill(b); await step.getByRole("button", { name: guess }).click(); await step.getByRole("button", { name: "Bắn hạt α" }).click(); await wait(page, 2500); } }, canvas),
  shot("b21-3", "/bai-hoc/B21?giai-doan=trong#dunghat", async (page, step) => { for (let i = 0; i < 4; i++) { await step.getByRole("button", { name: "Thêm một proton" }).click(); await step.getByRole("button", { name: "Thêm một neutron" }).click(); } await wait(page, 700); }, canvas),
  shot("b22-2", "/bai-hoc/B22?giai-doan=truoc#lienket", async (page, step) => { for (const name of ["helium-4", "sắt-56", "vàng-197", "uranium-235"]) { await step.getByRole("button", { name }).click(); await step.locator("input[type=range]").fill(name === "sắt-56" ? "8.7" : "7.3"); await step.getByRole("button", { name: "Xem vị trí thật" }).click(); await wait(page, 1100); } await step.getByRole("button", { name: "Nối thành đồ thị" }).click(); await wait(page, 2300); }, canvas),
  shot("b22-3", "/bai-hoc/B22?giai-doan=trong#canbang", async (page, step) => { await step.getByLabel("Số khối A", { exact: true }).fill("16"); await step.getByLabel("Số proton Z", { exact: true }).fill("8"); await step.getByRole("button", { name: "Cân hai vế" }).click(); await wait(page, 1200); }, canvas),
  shot("b23-2", "/bai-hoc/B23?giai-doan=trong#nhieulan", async (page, step) => { await step.getByRole("button", { name: /^800 hạt/ }).click(); await step.getByRole("button", { name: /Chạy một lượt/ }).click(); await wait(page, 1500); }, canvas),
  shot("b23-3", "/bai-hoc/B23?giai-doan=trong#dothi", async (page, step) => { await step.getByRole("button", { name: "Nhóm 3", exact: true }).click(); for (let i = 0; i < 8; i++) await step.getByRole("button", { name: /Đọc số tiếp theo/ }).click(); await step.locator("input[type=range]").first().fill("50"); await step.getByLabel("Chu kì bán rã đọc được, tính bằng giây").fill("50"); await step.getByRole("button", { name: "Kiểm tra", exact: true }).click(); await step.locator("input[type=range]").nth(1).fill("50"); await wait(page, 200); }, step => step.locator("svg[role=img]").first()),
  shot("b24-2", "/bai-hoc/B24?giai-doan=truoc#lo", async page => { await wait(page, 700); }, canvas),
  sharp(path.join(root, "public/minh-hoa/hoi-dong.webp")).resize(900, 506).jpeg({ quality: 80 }).toFile(out("b24-3")),
  shot("b25-2", "/bai-hoc/B25?giai-doan=trong#sodo", async (page, step) => { await step.locator("input[type=range]").first().fill("39"); await wait(page, 200); }, step => step.locator("svg[role=img]").first()),
  shot("b25-3", "/bai-hoc/B25?giai-doan=trong#trochoi", async page => { await wait(page, 300); }, step => step.locator("[class*=arena]").first()),
]);
await browser.close();
