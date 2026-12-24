/**
 * Khuôn giáo án theo cách trình bày của giảng viên hướng dẫn:
 *  - mỗi bài một giáo án, không gộp bài;
 *  - ba pha, tên hoạt động theo tiến trình 1.1 đến 3.2 (luận án Trần Thị Hương Xuân, 2026, Bảng 2.5);
 *  - mỗi hoạt động có mục tiêu và bốn bước tổ chức, đáp án nằm ở bước báo cáo, kiến thức chốt nằm ở bước kết luận;
 *  - phiếu dặn dò và phiếu học tập đặt ngay trong bài, từng câu ghi mã chỉ số hành vi;
 *  - rubric chấm theo từng câu của từng phiếu, bốn mức.
 */
import films from "@/data/lessons/films.json" with { type: "json" };
import { OUTCOMES } from "@/lib/lesson/outcomes";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { box, gap, h1, h2, h3, image, lines, list, p, table, title } from "./khung.mjs";
import { TH } from "./mau.mjs";

/** Độ dài phim lấy từ dữ liệu web, dựng lại phim thì giáo án tự đúng theo. */
export const daiPhim = code => { const s = Math.round(films[code].seconds), phut = Math.floor(s / 60), giay = s % 60; return giay ? `${phut} phút ${giay} giây` : `${phut} phút`; };
/** Số phút ghi trong phiếu dặn dò, trùng với số phút ghi trên web, đã kể lúc phim dừng hỏi. */
export const phutPhim = code => Math.max(4, Math.round(films[code].seconds / 60) + 1);
export const soDiemDung = code => Object.keys(films[code].checkpoints).length;
const th = codes => codes.map(c => `${c}. ${TH[c][1]}`);

export const dau = ({ bai, ten, trang, thoigian }) => [
  table([8.6, 7.9], [[["**Trường:** ……………………………", "**Tổ:** …………………………………"], ["**Giáo viên:** …………………………", "**Lớp:** ………   **Ngày dạy:** …………"]]], { head: false, borders: false, size: 12.5 }),
  gap(140), title("KẾ HOẠCH BÀI DẠY", 15), title(`BÀI ${bai}. ${ten.toUpperCase()}`, 16),
  p(`Môn học: Vật lí; lớp 12. SGK Kết nối tri thức với cuộc sống, trang ${trang}`, { align: "center", after: 30 }), p("Mô hình tổ chức: lớp học đảo ngược", { align: "center", after: 30 }), p(`Thời gian: ${thoigian}`, { align: "center", after: 140 }),
];

/** bang: [tên pha] hoặc [hoạt động, mục tiêu năng lực vật lí, chỉ báo tự học, công cụ]. */
export const mucTieu = ({ yc, bang, phamChat }) => [
  h1("I. MỤC TIÊU"), h2("1. Kiến thức"), p("Yêu cầu cần đạt theo Chương trình môn Vật lí (Thông tư 32/2018/TT-BGDĐT):", { after: 60, keep: true }), ...list(yc.map(id => OUTCOMES[id])),
  h2("2. Năng lực vật lí và năng lực tự học"), p("//Bảng 1. Mục tiêu phát triển năng lực qua từng hoạt động//", { align: "center", size: 12, after: 60, keep: true }),
  table([3.7, 7.2, 2.6, 3], [["Hoạt động", "Mục tiêu phát triển năng lực vật lí", "Năng lực tự học", "Công cụ"], ...bang.map(r => r.length === 1 ? [{ span: 4, text: r[0], fill: "EEF2F0", bold: true }] : [r[0], r[1], th(r[2]), r[3]])], { size: 11.5 }),
  p("//Mã N, T, V: chỉ số hành vi của năng lực vật lí theo luận án Trần Thị Hương Xuân (2026). Mã TH: chỉ báo năng lực tự học của đề tài.//", { size: 11.5, before: 50 }),
  h2("3. Phẩm chất"), ...list(phamChat),
];
/** Ba hình chụp từ phim và từ web, do chup-web.mjs tạo. hinh: ba lời chú thích. */
const hinhMau = (bai, hinh) => [gap(60), table([5.5, 5.5, 5.5], [hinh.map((ten, i) => [image(path.join(path.dirname(fileURLToPath(import.meta.url)), `hinh/web/b${bai}-${i + 1}.jpg`), 5.2, .5625, { alt: ten }), `//Hình ${i + 1}. ${ten}//`])], { head: false, borders: false, size: 11, center: [0, 1, 2] }), gap(40)];
export const hocLieu = ({ gv, hs, pisa, bai, hinh }) => [h1("II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU"), h2("1. Giáo viên"), ...list(gv), ...hinhMau(bai, hinh), h2("2. Học sinh"), ...list(hs), h2("3. Tài liệu"),
  p(`Chương trình môn Vật lí (Thông tư 32/2018/TT-BGDĐT); Công văn 5512/BGDĐT-GDTrH; SGK Vật lí 12 Kết nối tri thức với cuộc sống (số trang theo bản mẫu 01/2024); Trần Thị Hương Xuân, Nguyễn Bảo Hoàng Thanh, Nguyễn Thị Nhị (2024), TNU Journal of Science and Technology, 229(01/S), 37–46; Trần Thị Hương Xuân (2026), luận án tiến sĩ, Trường Đại học Sư phạm, Đại học Đà Nẵng${pisa ? "; Nguyễn Thị Hải Hồng, Trần Văn Nga, Nguyễn Thị Nhị (2022), Tạp chí Giáo dục, 22(14), 18–23" : ""}.`, { size: 12 })];

export const kichBan = (rows, nguon) => [h2("1. Kịch bản sử dụng học liệu số"), table([2.4, 3.3, 4.8, 3.1, 2.9], [["Giai đoạn", "Mục tiêu", "Học liệu và nhiệm vụ", "Vai trò giáo viên", "Sản phẩm, minh chứng"], ...rows.map(r => [`**${r[0]}**`, ...r.slice(1)])], { size: 11.5 }), ...(nguon ? [p(`//${nguon}//`, { size: 11.5, before: 50 })] : [])];
export const chuoi = rows => [h2("2. Chuỗi hoạt động dạy học và mạch phát triển nội dung"), table([1.9, 6.9, 3.8, 3.9], [["Hoạt động", "Nội dung hoạt động (thời gian)", "Phương pháp, kĩ thuật tổ chức", "Căn cứ đánh giá"], ...rows.map(r => r.length === 1 ? [{ span: 4, text: r[0], fill: "EEF2F0", bold: true }] : r)], { size: 11.5, center: [0] })];
export const pha = (so, ten) => h2(`3.${so}. Pha ${so}: ${ten}`);
export const tiet = ten => p(`**${ten}**`, { align: "center", before: 140, after: 60, keep: true });

export const cuThe = () => h2("3. Tổ chức các hoạt động dạy học cụ thể");
const nhieu = text => Array.isArray(text) ? text : [text];
const BUOC = [["giao", "Chuyển giao nhiệm vụ"], ["lam", "Thực hiện nhiệm vụ"], ["sanpham", "Sản phẩm"], ["baocao", "Báo cáo, thảo luận"], ["ketluan", "Kết luận, nhận định"]];
/** Một hoạt động. phieu: khung phiếu đặt trước phần tổ chức. Pha 2 trình bày bốn bước thành bảng, pha 1 và pha 3 thành gạch đầu dòng. */
export function hoatDong({ so, ten, phut, muctieu, phieu, bang = false, ...buoc }) {
  const head = [h3(`Hoạt động ${so}. ${ten} (${phut} phút)`), p(`**a. Mục tiêu:** ${nhieu(muctieu).join(" ")}`, { after: 40, keep: true })];
  if (!bang) return [...head, p("**b. Tổ chức thực hiện**", { after: 40, before: 40, keep: true }), ...BUOC.filter(([k]) => buoc[k]).flatMap(([k, name]) => [...list([`**${name}:** ${nhieu(buoc[k])[0]}`]), ...nhieu(buoc[k]).slice(1).flatMap(x => typeof x === "string" ? p(x, { indent: .8, after: 60 }) : [x, gap(80)]), ...(k === "giao" && phieu ? [phieu, gap(90)] : [])])];
  let n = 0;
  return [...head, p("**b. Tổ chức thực hiện**", { after: 50, before: 40, keep: true }), ...(phieu ? [phieu, gap(90)] : []), table([4, 12.5], [["Bước thực hiện", "Nội dung các bước"], ...BUOC.filter(([k]) => buoc[k] && k !== "sanpham").map(([k, name]) => [`**Bước ${++n}. ${name}**`, buoc[k]])], { size: 12 }), gap(90)];
}
export const phieuDanDo = (bai, ten, muc) => box(`PHIẾU DẶN DÒ NHIỆM VỤ TRƯỚC KHI ĐẾN LỚP. BÀI ${bai}: ${ten.toUpperCase()}`, muc, { size: 12 });
export const phieuHocTap = (so, ten, cau) => box(`PHIẾU HỌC TẬP SỐ ${so}. ${ten.toUpperCase()}`, cau, { size: 12 });
/** Phiếu tự đánh giá kết quả tự học, thang 1 đến 4 theo mẫu trong luận án. */
export const tuDanhGia = cau => table([12.1, 1.1, 1.1, 1.1, 1.1], [["PHIẾU TỰ ĐÁNH GIÁ KẾT QUẢ TỰ HỌC", "1", "2", "3", "4"], ...cau.map(c => [c, "", "", "", ""]), [{ span: 5, text: "//1: chưa tự thực hiện được; 2: thực hiện được nhưng còn nhiều thiếu sót; 3: thực hiện được nhờ thảo luận hoặc GV hỗ trợ; 4: tự thực hiện được đầy đủ.//" }]], { size: 11.5, center: [1, 2, 3, 4] });

export const danhGia = cach => [h1("IV. KIỂM TRA, ĐÁNH GIÁ"), h2("1. Cách đánh giá"), ...list(cach), h2("2. Rubric")];
/** rows: [câu, mã, mức 1, mức 2, mức 3, mức 4]. */
export const rubric = (so, ten, rows) => [p(`**Rubric ${so}. ${ten}**`, { before: 60, after: 50, keep: true }), table([2.5, 1.3, 3.1, 3.1, 3.2, 3.3], [["Nội dung", "Mã", "Mức 1", "Mức 2", "Mức 3", "Mức 4"], ...rows.map(r => [`**${r[0]}**`, ...r.slice(1)])], { size: 11, center: [1] }), gap(60)];
/** Rubric năng lực tự học: mô tả bốn mức lấy từ bộ mười chỉ báo của đề tài, minh chứng theo từng bài. */
export const rubricTuHoc = (so, rows) => [p(`**Rubric ${so}. Năng lực tự học**`, { before: 60, after: 50, keep: true }), table([2.6, 2.7, 2.7, 2.8, 2.8, 2.9], [["Chỉ báo", "Minh chứng", "Mức 1", "Mức 2", "Mức 3", "Mức 4"], ...rows.map(([c, minhchung]) => [`**${c}.** ${TH[c][1]}`, minhchung, ...TH[c].slice(2)])], { size: 11 }), gap(60)];
export const cuoi = (n = 2) => [h1("V. ĐIỀU CHỈNH SAU BÀI DẠY"), ...lines(n)];
/** Mức độ của câu hỏi gửi trước giờ và phiếu dự đoán, dùng chung cho năm bài. */
export const dongDuDoan = canCu => ["Phiếu dự đoán", "T2", "Chỉ chọn phương án, không nêu lí do.", "Nêu lí do theo cảm tính, chưa có căn cứ.", `Nêu lí do hợp lí, dựa vào ${canCu}.`, "Nêu lí do chặt chẽ, liên kết từ hai kiến thức trở lên."];
export const DONG_CAU_HOI = ["Câu hỏi gửi trước giờ học", "T1 TH10", "Không gửi, hoặc chỉ xin đáp án.", "Hỏi chung chung, chưa nêu đã thử gì.", "Hỏi đúng chỗ chưa rõ, kèm cách đã thử.", "Như mức 3 và đề xuất được cách kiểm tra."];
export const TRO_LI = "Trợ lí AI trên web (nút Hỏi gợi ý): chỉ gợi mở từng bước, không đưa đáp án. HS ghi đã thử gì trước khi hỏi và tự kiểm chứng câu trả lời; GV xem số lần hỏi trên bảng tổng hợp.";
export { box, gap, h1, h2, list, p, table };
