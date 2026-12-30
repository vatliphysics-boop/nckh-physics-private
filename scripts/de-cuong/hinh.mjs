/** Vẽ hai sơ đồ của đề cương thành PNG: node scripts/de-cuong/hinh.mjs (cần Playwright, đặt NODE_PATH=$(npm root -g)). */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(path.join(process.env.NODE_PATH ?? "", "x.js"))("playwright");
const day = path.dirname(fileURLToPath(import.meta.url)), font = w => `@font-face{font-family:"BVP";font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(path.join(day, `../../src/app/fonts/be-vietnam-pro-${w}.woff2`)).toString("base64")})}`;
const CSS = `${[500, 600, 700].map(font).join("")}*{box-sizing:border-box;margin:0}body{font:500 20.5px/1.4 "BVP",Arial,sans-serif;color:#14231f;background:#fff}
.k{position:relative;width:1600px}.o{position:absolute;border-radius:14px;padding:16px 20px;background:#fff;border:2.5px solid #7f8c89}.o b{display:block;font-weight:700;font-size:24px;margin-bottom:6px}
.cot{border:none;background:#eef3f1;border-radius:20px}.dau{position:absolute;font-weight:700;font-size:28px;color:#0c4a43}.viec{border-color:#0f6b60}.th{position:absolute;font-size:18.5px;font-weight:600;color:#8a3b12;background:#fdf1e7;border-radius:9px;padding:5px 11px}
svg{position:absolute;inset:0;overflow:visible}.nhan{position:absolute;font-size:18.5px;font-weight:600;color:#0c4a43;text-align:center}.phu{text-align:left;font-weight:500}.ma{position:absolute;left:20px;bottom:14px;font-size:17.5px;font-weight:600;color:#8a3b12;background:#fdf1e7;border-radius:8px;padding:3px 10px}.o sup{font-size:.7em;line-height:0}.o i{font-style:normal;white-space:nowrap}`;
const MUI = `<defs><marker id="m" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#0f6b60"/></marker></defs>`, duong = d => `<path d="${d}" fill="none" stroke="#0f6b60" stroke-width="4" marker-end="url(#m)"/>`;
const o = (x, y, w, h, html, lop = "") => `<div class="o ${lop}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${html}</div>`, th = (x, y, t) => `<div class="th" style="left:${x}px;top:${y}px">${t}</div>`, nhan = (x, y, w, t) => `<div class="nhan" style="left:${x}px;top:${y}px;width:${w}px">${t}</div>`, dau = (x, y, t) => `<div class="dau" style="left:${x}px;top:${y}px">${t}</div>`;

const coChe = `<div class="k" style="height:896px">
 ${o(20, 20, 480, 690, "", "cot")}${o(560, 20, 480, 690, "", "cot")}${o(1100, 20, 480, 690, "", "cot")}
 ${dau(48, 40, "TRƯỚC GIỜ HỌC")}${dau(588, 40, "TRONG GIỜ HỌC")}${dau(1128, 40, "SAU GIỜ HỌC")}
 <div class="nhan phu" style="left:48px;top:78px;width:424px">chuẩn bị</div><div class="nhan phu" style="left:588px;top:78px;width:424px">thực hiện, kiểm chứng</div><div class="nhan phu" style="left:1128px;top:78px;width:424px">tự phản ánh</div>
 ${o(44, 120, 432, 128, "<b>Đặt mục tiêu, dự đoán</b>Câu mục tiêu, phiếu dự đoán có lí do", "viec")}${th(48, 254, "TH1")}
 ${o(44, 310, 432, 128, "<b>Tự học, tự kiểm tra</b>Phim có câu hỏi, mô phỏng, quiz; làm lại câu sai", "viec")}${th(48, 444, "TH7")}
 ${o(44, 500, 432, 128, "<b>Hỏi đúng chỗ vướng</b>Câu hỏi gửi thầy cô, cách đã thử", "viec")}${th(48, 634, "TH2, TH10")}
 ${o(584, 120, 432, 128, "<b>Bắt đầu từ dự đoán của lớp</b>Hai ý kiến trái nhau trở thành vấn đề của tiết học", "viec")}${th(588, 254, "TH2")}
 ${o(584, 310, 432, 128, "<b>Kiểm tra bằng số liệu</b>Chạy nhiều lượt, lập bảng, vẽ đồ thị, chọn nguồn", "viec")}${th(588, 444, "TH4, TH5, TH6, TH8")}
 ${o(584, 500, 432, 128, "<b>Trình bày, phản biện, vận dụng</b>Phiếu học tập, lời giải, tình huống", "viec")}${th(588, 634, "TH8, TH9")}
 ${o(1124, 120, 432, 128, "<b>Kiểm tra lại</b>Quiz phân nhánh dẫn về đúng phần còn yếu", "viec")}${th(1128, 254, "TH7")}
 ${o(1124, 310, 432, 128, "<b>Sửa và nói vì sao</b>Sổ lỗi, so dự đoán ban đầu với kết quả", "viec")}${th(1128, 444, "TH9")}
 ${o(1124, 500, 432, 128, "<b>Lập kế hoạch</b>Lần sau em làm khác thế nào", "viec")}${th(1128, 634, "TH1, TH3")}
 <svg width="1600" height="896">${MUI}${duong("M502 372H554")}${duong("M1042 372H1094")}${duong("M1340 716V812H260V720")}</svg>
 ${nhan(480, 770, 640, "Điều rút ra trở thành mục tiêu của bài sau")}
 ${nhan(300, 830, 1000, "GV phản hồi ở cả ba giai đoạn, nhờ bảng tổng hợp lớp và nhật kí tự học. AI: gợi ý, không làm thay.")}
</div>`;
const ma = t => `<span class="ma">${t}</span>`;
const mach = `<div class="k" style="height:770px">
 ${o(10, 10, 350, 190, `<b>Thí nghiệm tán xạ α</b>Bằng chứng về hạt nhân, kích thước hạt nhân${ma("Bài 21 · YC1, YC3")}`, "viec")}
 ${o(430, 10, 330, 190, `<b>Hạt nhân</b>Proton, neutron, kí hiệu hạt nhân, đồng vị${ma("Bài 21 · YC2, YC3")}`, "viec")}
 ${o(830, 10, 360, 190, `<b>Năng lượng liên kết</b>Độ hụt khối, E = mc², năng lượng liên kết riêng${ma("Bài 22 · YC5, YC6")}`, "viec")}
 ${o(1260, 10, 330, 190, `<b>Phản ứng hạt nhân</b>Phương trình; phân hạch, tổng hợp hạt nhân${ma("Bài 22 · YC4, YC7")}`, "viec")}
 ${o(170, 290, 390, 190, `<b>Phóng xạ</b>Tự phát, ngẫu nhiên; tia <i>α, β, γ</i>; phương trình phân rã${ma("Bài 23 · YC4, YC9, YC13")}`, "viec")}
 ${o(640, 290, 400, 190, `<b>Quy luật phân rã</b>λ, H = λN, chu kì bán rã, <i>x = x₀e<sup>–λt</sup></i>${ma("Bài 23, 25 · YC10, YC11, YC12")}`, "viec")}
 ${o(1130, 290, 460, 190, `<b>Điện hạt nhân</b>Lò phản ứng, ba dòng nước, lợi ích và rủi ro${ma("Bài 24 · YC8")}`, "viec")}
 ${o(170, 570, 870, 180, `<b>Ứng dụng của đồng vị phóng xạ</b>Chẩn đoán, xạ trị, xác định tuổi mẫu vật, chiếu xạ thực phẩm, công nghiệp${ma("Bài 24, 25 · YC8, YC11")}`, "viec")}
 ${o(1130, 570, 460, 180, `<b>An toàn phóng xạ</b>Biển báo; thời gian, khoảng cách, che chắn${ma("Bài 23, 24 · YC14, YC15")}`, "viec")}
 <svg width="1600" height="770">${MUI}${duong("M362 105H424")}${duong("M762 105H824")}${duong("M1192 105H1254")}${duong("M595 202V245H365V284")}${duong("M562 385H634")}${duong("M1425 202V284")}${duong("M840 482V564")}${duong("M1360 482V564")}${duong("M1042 660H1124")}</svg>
</div>`;
const browser = await chromium.launch(), page = await browser.newPage({ deviceScaleFactor: 1.5, viewport: { width: 1600, height: 900 } });
for (const [ten, html] of [["co-che", coChe], ["mach-kien-thuc", mach]]) { await page.setContent(`<style>${CSS}</style>${html}`); await page.waitForTimeout(300); await page.locator(".k").screenshot({ path: path.join(day, "hinh", `${ten}.png`) }); }
await browser.close(); console.log("scripts/de-cuong/hinh: co-che.png, mach-kien-thuc.png");
