/**
 * Xuất đề cương nghiên cứu ra Word, kèm tệp nguồn tham khảo .ris và đoạn mã tạo Biểu mẫu Google.
 *   node --experimental-strip-types --import ./scripts/test-resolver.mjs scripts/de-cuong/xuat.mjs
 * Chạy hai lượt: lượt đầu để biết mỗi mục nằm ở trang nào (cần LibreOffice, pdftotext), lượt sau ghi số trang vào mục lục.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AlignmentType, Paragraph, TableOfContents } from "docx";
import { gap, h1, h2, image, p, pageBreak, runs, table, write } from "../giao-an/khung.mjs";
import { noiDungBoCongCu } from "../giao-an/bo-cong-cu.mjs";
import { chuong1 } from "./chuong-1.mjs";
import { chuong2 } from "./chuong-2.mjs";
import { chuong3 } from "./chuong-3.mjs";
import { logo, P, T } from "./chung.mjs";
import { cachXuLi, maTaoBieuMau, phieuGiaoVien, phieuHocSinh } from "./khao-sat.mjs";
import { moDau } from "./mo-dau.mjs";
import { danhMuc, ris } from "./nguon.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), G = (text, size, after = 0, line = 276) => p(text, { size, align: "center", after, line });
const TEN = "XÂY DỰNG VÀ SỬ DỤNG HỌC LIỆU SỐ CÓ HỖ TRỢ TRÍ TUỆ NHÂN TẠO TRONG TỔ CHỨC DẠY HỌC THEO MÔ HÌNH LỚP HỌC ĐẢO NGƯỢC NHẰM PHÁT TRIỂN NĂNG LỰC TỰ HỌC CỦA HỌC SINH QUA CHỦ ĐỀ “VẬT LÍ HẠT NHÂN” MÔN VẬT LÍ LỚP 12 Ở TRƯỜNG THPT";
const bia = () => [G("ỦY BAN NHÂN DÂN THÀNH PHỐ HỒ CHÍ MINH", 13), G("**TRƯỜNG ĐẠI HỌC SÀI GÒN**", 14, 200), image(logo, 5, .749, { alt: "Trường Đại học Sài Gòn" }), gap(500), G("**ĐỀ CƯƠNG NGHIÊN CỨU**", 20, 60), G("ĐỀ TÀI NGHIÊN CỨU KHOA HỌC CỦA SINH VIÊN", 13, 460), G(`**${TEN}**`, 15, 420, 350),
  table([6.4, 9], [["Thuộc nhóm ngành khoa học:", "**Khoa học Giáo dục**"], ["Chủ nhiệm đề tài:", "**Võ Đoàn Đăng Khôi**"], ["Thành viên tham gia:", ["**Nguyễn Bảo Thy**", "**Bùi Ngọc Xuân Phương**"]], ["Giảng viên hướng dẫn:", "**PGS.TS. Nguyễn Thị Nhị**"]], { head: false, borders: false, size: 13.5 }), gap(900),
  G("//Bản thảo chờ giảng viên hướng dẫn góp ý//", 12, 60), G("Thành phố Hồ Chí Minh, tháng 12 năm 2026", 13)];
const VIET_TAT = [["AI", "Trí tuệ nhân tạo (artificial intelligence)"], ["GD-ĐT", "Giáo dục và Đào tạo"], ["GDPT", "Giáo dục phổ thông"], ["GV", "Giáo viên"], ["HS", "Học sinh"], ["LHĐN", "Lớp học đảo ngược"], ["LMS", "Hệ thống quản lí học tập"], ["NLTH", "Năng lực tự học"], ["THPT", "Trung học phổ thông"], ["TH1 đến TH10", "Mười biểu hiện của năng lực tự học (bảng 1.2)"], ["YC1 đến YC15", "Mười lăm yêu cầu cần đạt của chương Vật lí hạt nhân (bảng 2.3)"], ["TH, VL, TB, HL, SP, BK, QS", "Mã các công cụ đo (Phụ lục 2)"]];
const phuLuc = () => [
  pageBreak(), h1("PHỤ LỤC"),
  ...T([2.6, 13.9], [["Phụ lục", "Nội dung"], ["1", "Phiếu khảo sát thực trạng: giáo viên, học sinh"], ["2", "Bộ công cụ thực nghiệm sư phạm"], ["3", "Các tệp kèm theo: giáo án, phương án thực nghiệm, hướng dẫn"]], { center: [0] }),
  pageBreak(), h2("PHỤ LỤC 1. PHIẾU KHẢO SÁT THỰC TRẠNG"), ...phieuGiaoVien(), pageBreak(), ...phieuHocSinh(), ...cachXuLi(),
  pageBreak(), h2("PHỤ LỤC 2. BỘ CÔNG CỤ THỰC NGHIỆM SƯ PHẠM"), p("//Có đề đo và đáp án. Không đưa phụ lục này lên web, không gửi vào nhóm lớp.//", { size: 12 }), ...noiDungBoCongCu({ trongDeCuong: true }),
  pageBreak(), h2("PHỤ LỤC 3. CÁC TỆP KÈM THEO"), P("Để đề cương gọn, các tài liệu sau để thành tệp riêng, cùng số phiên bản với đề cương:"),
  ...T([6.6, 9.9], [["Tệp", "Nội dung"], ["Năm giáo án, bài 21 đến bài 25", "Kế hoạch bài dạy đầy đủ theo Công văn 5512: mục tiêu, thiết bị, tiến trình ba pha, rubric"], ["Năm phụ lục giáo án", "Phiếu học tập in sẵn, thẻ, đáp án, bài tập tình huống, cách xử lí tình huống phát sinh"], ["Phương án thực nghiệm sư phạm", "Lịch, phân công, tình huống xấu nhất và cách xử lí, danh mục đồ cần chuẩn bị"], ["Đơn xin phép thực nghiệm", "Mẫu gửi Ban Giám hiệu"], ["Hướng dẫn dùng AI tạo sinh để tạo học liệu số", "Câu lệnh mẫu, bảng kiểm, hồ sơ kiểm duyệt"], ["Hồ sơ kiểm chứng thí nghiệm, mô phỏng và video", "Mỗi thí nghiệm so với định luật nào, kết quả; các chỗ sai đã sửa; chỗ bản mẫu của sách khác số chuẩn"], ["Hướng dẫn sử dụng web", "Cuốn có hình từng bước và bảng tra nhanh một trang"]]),
];

const than = () => [...moDau(), pageBreak(), ...chuong1(), pageBreak(), ...chuong2(), pageBreak(), ...chuong3(), pageBreak(),
  h1("TÀI LIỆU THAM KHẢO"), ...danhMuc("d").map(text => p(text, { size: 12, after: 60 })), ...phuLuc()];
/** Mục lục: trường mục lục thật của Word, kèm sẵn các dòng đã có số trang để mở ra là đọc được ngay. */
const mucLuc = muc => new TableOfContents("Mục lục", { hyperlink: false, headingStyleRange: "1-2", cachedEntries: muc.map(m => ({ title: m.ten, level: m.cap, page: m.trang })), beginDirty: false });
const dau = muc => [...bia(), pageBreak(), h1Khong("DANH MỤC CHỮ VIẾT TẮT"), table([4.6, 11.9], VIET_TAT, { head: false, size: 12 }), pageBreak(), h1Khong("MỤC LỤC"), mucLuc(muc), pageBreak()];
/** Tiêu đề không đưa vào mục lục. */
const h1Khong = text => new Paragraph({ children: runs(`**${text}**`, { size: 28 }), alignment: AlignmentType.CENTER, spacing: { before: 60, after: 160 }, keepNext: true });

const META = { footer: "Đề cương nghiên cứu, đề tài học liệu số Vật lí hạt nhân 12", titleText: "Đề cương nghiên cứu: xây dựng và sử dụng học liệu số có hỗ trợ AI, chủ đề Vật lí hạt nhân 12" };
const chuCua = el => { let s = ""; const di = o => { if (typeof o === "string") return; if (Array.isArray(o)) return o.forEach(di); if (o?.root) { if (o.rootKey === "w:t") s += o.root.filter(x => typeof x === "string").join(""); di(o.root); } }; di(el); return s; };
const capCua = el => { const t = JSON.stringify(el?.root ?? "").slice(0, 900); return /Heading1/.test(t) ? 1 : /Heading2/.test(t) ? 2 : 0; };
const gon = s => s.replace(/\s+/g, "");

const body = than().flat(Infinity), muc = body.map(el => ({ cap: capCua(el), ten: chuCua(el) })).filter(m => m.cap && m.ten);
const tam = mkdtempSync(path.join(tmpdir(), "de-cuong-")), thu = path.join(tam, "de-cuong.docx");
writeFileSync(thu, await write([...dau(muc.map(m => ({ ...m, trang: 88 }))), ...body], META));
execFileSync("soffice", ["--headless", "--convert-to", "pdf", "--outdir", tam, thu], { stdio: "ignore" });
const trang = execFileSync("pdftotext", ["-layout", path.join(tam, "de-cuong.pdf"), "-"], { maxBuffer: 1 << 27 }).toString().split("\f").map(gon);
let tu = trang.findIndex(t => t.includes(gon("1.1. Yêu cầu phát triển năng lực tự học trong giáo dục phổ thông")));
for (const m of muc) { const dich = gon(m.ten).slice(0, 60); let k = tu; while (k < trang.length && !trang[k].includes(dich)) k++; if (k === trang.length) throw new Error(`Không thấy mục "${m.ten}" từ trang ${tu + 1}`); m.trang = k + 1; tu = k; }
const file = await write([...dau(muc), ...than().flat(Infinity)], META);
writeFileSync(path.join(root, "DE_CUONG_NGHIEN_CUU_HOAN_CHINH.docx"), file);
writeFileSync(path.join(root, "TAI_LIEU_THAM_KHAO_MENDELEY.ris"), ris());
mkdirSync(path.join(root, "docs/khao-sat"), { recursive: true });
writeFileSync(path.join(root, "docs/khao-sat/tao-bieu-mau-google.gs"), maTaoBieuMau());
for (const [ten, noi] of [["phieu-khao-sat-giao-vien.docx", phieuGiaoVien()], ["phieu-khao-sat-hoc-sinh.docx", phieuHocSinh()]]) writeFileSync(path.join(root, "docs/khao-sat", ten), await write(noi, { footer: "Phiếu khảo sát, không ghi tên", titleText: "Phiếu khảo sát thực trạng" }));
console.log(`DE_CUONG_NGHIEN_CUU_HOAN_CHINH.docx ${(file.length / 1024).toFixed(0)} KB, ${trang.length - 1} trang, ${muc.length} mục, ${danhMuc("d").length} nguồn`);
