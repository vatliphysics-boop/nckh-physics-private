/** Phiếu khảo sát thực trạng (mục 1.7, Phụ lục 1). Khai báo một lần, dùng cho cả bản Word và đoạn mã tạo Google Biểu mẫu.
 *  kieu: mot chọn một, nhieu chọn nhiều (toi: số ý tối đa), thang chấm 1–5 cho nhiều dòng, viet trả lời ngắn. */
import { gap, lines, p, sheet, table } from "../giao-an/khung.mjs";
import { TB } from "../giao-an/cong-cu-do.mjs";
import { cho, T, tenBang } from "./chung.mjs";

export const GV01 = { ma: "GV-01", ten: "Phiếu hỏi giáo viên Vật lí", loi: "Phiếu tìm hiểu cách tổ chức cho HS tự học Vật lí, khoảng 7 phút. Không hỏi tên thầy cô, tên trường. Thầy cô có thể bỏ qua câu không muốn trả lời.", phan: [
  ["Thông tin chung", [{ kieu: "mot", hoi: "Số năm dạy Vật lí", y: ["Dưới 5", "5–10", "11–20", "Trên 20"] }, { kieu: "mot", hoi: "Thầy cô đã dạy Vật lí 12 theo Chương trình 2018 chưa?", y: ["Rồi", "Chưa"] }]],
  ["Giao việc tự học, dùng học liệu số", [
    { kieu: "mot", hoi: "Trong bốn tuần gần nhất, thầy cô giao HS chuẩn bị trước giờ Vật lí mấy lần?", y: ["0", "1–2", "3–4", "Trên 4"] },
    { kieu: "nhieu", hoi: "Việc thầy cô thường giao trước giờ học", y: ["Đọc sách giáo khoa", "Xem video", "Xem video có câu hỏi", "Chạy mô phỏng", "Làm bài tập", "Tự đặt mục tiêu, kế hoạch", "Chưa giao"] },
    { kieu: "nhieu", hoi: "Thầy cô biết HS đã chuẩn bị hay chưa bằng cách nào?", y: ["Không kiểm tra", "Hỏi vài em đầu giờ", "Thu bài cả lớp", "Xem trên hệ thống trực tuyến"] },
    { kieu: "mot", hoi: "Thầy cô đã dạy theo lớp học đảo ngược chưa?", y: ["Chưa", "Thử 1–2 lần", "Một số bài mỗi năm", "Thường xuyên"] },
    { kieu: "nhieu", hoi: "Loại học liệu số thầy cô đã dùng trong học kì này", y: ["Bài trình chiếu", "Video", "Mô phỏng", "Câu hỏi trực tuyến", "Bảng số liệu", "Infographic", "Trò chơi", "Chưa dùng"] },
    { kieu: "nhieu", toi: 3, hoi: "Khó khăn lớn nhất khi dùng học liệu số", y: ["Không có thời gian làm", "Khó tìm học liệu đúng chương trình", "Không chắc nội dung có đúng không", "HS thiếu thiết bị", "Mạng, phòng học không đủ", "Chưa quen công cụ"] }]],
  ["Dùng AI", [
    { kieu: "nhieu", hoi: "Thầy cô đã dùng AI vào việc gì?", y: ["Chưa dùng", "Soạn câu hỏi", "Soạn kế hoạch bài dạy", "Làm hình, video", "Tra cứu, giải thích kiến thức", "Việc khác"] },
    { kieu: "nhieu", hoi: "Thầy cô kiểm tra nội dung AI viết bằng cách nào?", y: ["Không kiểm tra", "Tự giải lại", "Đối chiếu sách giáo khoa", "Hỏi đồng nghiệp", "Tra nguồn khác", "Chưa dùng AI"] },
    { kieu: "nhieu", toi: 2, hoi: "Điều thầy cô lo nhất khi HS dùng AI", y: ["Chép đáp án", "Tin kiến thức sai", "Lộ thông tin cá nhân", "HS có điều kiện không đều", "Không lo"] }]],
  ["Dạy chương Vật lí hạt nhân", [
    { kieu: "nhieu", toi: 3, hoi: "HS hay vướng nhất ở đâu?", y: ["Suy ra hạt nhân từ thí nghiệm tán xạ", "Độ hụt khối, năng lượng liên kết", "Phân biệt năng lượng liên kết và năng lượng liên kết riêng", "Tính ngẫu nhiên của phóng xạ", "Dùng công thức hàm mũ", "Phân biệt số hạt nhân và độ phóng xạ", "An toàn phóng xạ", "Chưa dạy chương này"] },
    { kieu: "thang", hoi: "Thầy cô cần những thứ sau ở mức nào? (1 không cần, 5 rất cần)", dong: ["Học liệu đã được kiểm duyệt", "Kế hoạch bài dạy theo lớp học đảo ngược", "Công cụ đánh giá năng lực tự học", "Hướng dẫn dùng AI an toàn", "Bản dùng khi không có mạng"] },
    { kieu: "viet", dongKe: 3, hoi: "Điều gì khiến thầy cô chưa muốn dạy theo lớp học đảo ngược? Điều gì sẽ giúp thầy cô làm được?" }]],
] };
export const HS01 = { ma: "HS-01", ten: "Phiếu hỏi học sinh lớp 12", loi: "Phiếu tìm hiểu cách em học Vật lí, khoảng 10 phút. Không hỏi tên, không tính điểm, không có câu trả lời đúng hay sai. Em có thể bỏ qua câu không muốn trả lời.", phan: [
  ["Thông tin chung", [{ kieu: "mot", hoi: "Em có chọn Vật lí để thi tốt nghiệp không?", y: ["Có", "Không", "Chưa quyết định"] }, { kieu: "mot", hoi: "Em đã học chương Vật lí hạt nhân chưa?", y: ["Chưa", "Một phần", "Rồi"] }]],
  ["Điều kiện học ở nhà", [
    { kieu: "mot", hoi: "Thiết bị em thường dùng để học ở nhà", y: ["Điện thoại riêng", "Máy tính riêng", "Dùng chung với người nhà", "Không có"] },
    { kieu: "mot", hoi: "Mạng ở nhà em", y: ["Ổn định", "Hay chập chờn", "Không có"] },
    { kieu: "mot", hoi: "Mỗi tuần em tự học Vật lí ngoài giờ lên lớp", y: ["Dưới 30 phút", "30–60 phút", "1–2 giờ", "Trên 2 giờ"] }]],
  ["Cách em học", [
    { kieu: "nhieu", hoi: "Trước giờ Vật lí, em thường làm gì?", y: ["Không chuẩn bị", "Đọc sách giáo khoa", "Xem video", "Làm bài tập", "Chạy mô phỏng", "Tìm trên mạng", "Hỏi AI"] },
    { kieu: "mot", hoi: "Khi được giao xem video bài học, em thường", y: ["Xem hết", "Tua nhanh", "Xem một phần", "Mở rồi làm việc khác", "Chưa từng được giao"] },
    { kieu: "mot", hoi: "Khi gặp bài khó, em làm gì trước tiên?", y: ["Tự thử cách khác", "Xem lại sách giáo khoa", "Hỏi bạn", "Hỏi thầy cô", "Hỏi AI", "Tra đáp án", "Bỏ qua"] },
    { kieu: "nhieu", toi: 3, hoi: "Điều làm em khó hoàn thành việc chuẩn bị ở nhà", y: ["Không đủ thời gian", "Không hiểu phải làm gì", "Kiến thức khó", "Thiếu máy hoặc mạng", "Không thấy cần", "Không ai xem lại bài em làm"] }]],
  ["Dùng AI", [
    { kieu: "mot", hoi: "Em dùng AI để học Vật lí", y: ["Chưa bao giờ", "Thỉnh thoảng", "Hằng tuần", "Gần như mỗi ngày"] },
    { kieu: "nhieu", hoi: "Với câu trả lời của AI, em thường", y: ["Chép lại", "Đọc để hiểu", "So với sách giáo khoa", "Tự làm lại rồi so", "Hỏi thầy cô", "Chưa dùng AI"] },
    { kieu: "viet", dongKe: 2, hoi: "Kể một lần em nhận ra mình hiểu sai rồi tự sửa được. Em đã làm gì?" }]],
] };

/** Bản in một phiếu. Câu đánh số liên tục để nhập liệu. */
function phieu(ph) {
  let n = 0; const dongTB = ph === HS01 ? [p("**Trong bốn tuần gần nhất, khi học Vật lí** (1 chưa bao giờ, 2 hiếm khi, 3 thỉnh thoảng, 4 thường xuyên, 5 gần như luôn luôn, K chưa gặp)", { size: 12, before: 80, after: 40, keep: true }), table([1.5, 10.2, .8, .8, .8, .8, .8, .8], [["Mã", "Phát biểu", "1", "2", "3", "4", "5", "K"], ...TB.flatMap(([, cau]) => cau).map((c, i) => [`TB${i + 1}`, c, "1", "2", "3", "4", "5", "K"])], { size: 11, center: [0, 2, 3, 4, 5, 6, 7], pad: [25, 10], together: true })] : [];
  return [...sheet(ph.ma, ph.ten, "khaosat"), p(ph.loi, { size: 11.5, after: 20 }), ...ph.phan.flatMap(([ten, cau], k) => [p(`**${ten}**`, { size: 12, before: 40, after: 10, keep: true }), ...cau.flatMap(c => { n++; const dau = `**${n}.** ${c.hoi}${c.kieu === "nhieu" ? ` //(chọn ${c.toi ? `tối đa ${c.toi} ý` : "một hoặc nhiều ý"})//` : ""}`;
    if (c.kieu === "viet") return [p(dau, { size: 11.5, after: 0, keep: true, line: 252 }), ...lines(c.dongKe, { size: 11 })];
    if (c.kieu === "thang") return [p(dau, { size: 11.5, after: 20, keep: true, line: 252 }), table([11.5, 1, 1, 1, 1, 1], c.dong.map(d => [d, "1", "2", "3", "4", "5"]), { head: false, size: 11, center: [1, 2, 3, 4, 5], pad: [10, 0], together: true }), gap(30)];
    return [p(dau, { size: 11.5, after: 0, keep: true, line: 252 }), p(c.y.map(y => `☐\u00A0${y.replaceAll(" ", "\u00A0")}`).join("   "), { size: 11.5, indent: .6, after: 20, line: 252 })]; }), ...(k === 2 ? dongTB : [])])];
}
export const phieuGiaoVien = () => phieu(GV01), phieuHocSinh = () => phieu(HS01);
export const soCau = ph => ph.phan.reduce((n, [, cau]) => n + cau.length, 0);
export const cachXuLi = () => [p("**Cách nhập và đọc số liệu**", { size: 12.5, before: 80, after: 40 }), ...T([4.6, 11.9], [["Loại câu", "Cách làm"], ["Chọn một ý", "Mỗi câu một cột; ghi số phiếu và tỉ lệ phần trăm trên số phiếu có trả lời câu đó"], ["Chọn nhiều ý", "Mỗi ý một cột 0/1; tổng tỉ lệ có thể vượt 100%"], ["Thang 1–5", "Trung bình, độ lệch chuẩn; K và bỏ trống không tính"], ["Trả lời viết", "Hai người đọc, gom theo chủ đề, đếm số ý; trích nguyên văn kèm mã phiếu"], ["TB1–TB15", "Trung bình theo năm nhóm ba câu: đặt mục tiêu; lập và làm theo kế hoạch; xử lí thông tin; theo dõi, kiểm chứng; điều chỉnh, tìm hỗ trợ"]])];
/** Bảng kết quả để trống trong mục 1.7. */
export const bangTrong = (so, ten, dong) => [tenBang(so, `${ten} (để trống, điền khi có số liệu)`), ...T([9.5, 3.5, 3.5], [["Nội dung", "Số phiếu hợp lệ", "Kết quả"], ...dong.map(d => [d, "", ""])], { fixedHeight: .7 }), cho("Nhận xét: viết sau khi có số liệu, tối đa năm dòng, nêu cả điều trái với dự đoán.")];

/** Đoạn mã dán vào script.google.com để tạo hai Biểu mẫu Google, khỏi gõ lại từng câu. */
export function maTaoBieuMau() {
  const du = JSON.stringify([GV01, HS01].map(f => ({ ten: f.ten, loi: f.loi, phan: f.phan, tb: f === HS01 ? TB.flatMap(([, c]) => c) : null })), null, 1);
  return `/**
 * Tạo hai Biểu mẫu Google khảo sát thực trạng: giáo viên (GV-01) và học sinh (HS-01).
 * Cách dùng: mở script.google.com, tạo dự án mới, dán toàn bộ đoạn này, bấm Chạy hàm taoPhieu, cho phép truy cập.
 * Đường link hai phiếu hiện trong Nhật kí thực thi. Phiếu không thu địa chỉ email.
 * Chỉ gửi phiếu học sinh khi nhà trường đã đồng ý.
 */
const PHIEU = ${du};

function taoPhieu() {
  PHIEU.forEach(ph => {
    const f = FormApp.create(ph.ten).setDescription(ph.loi).setCollectEmail(false).setProgressBar(true);
    ph.phan.forEach(([ten, cau], k) => {
      if (k) f.addPageBreakItem().setTitle(ten); else f.addSectionHeaderItem().setTitle(ten);
      cau.forEach(c => {
        if (c.kieu === "mot") f.addMultipleChoiceItem().setTitle(c.hoi).setChoiceValues(c.y);
        if (c.kieu === "nhieu") {
          const q = f.addCheckboxItem().setTitle(c.hoi).setChoiceValues(c.y);
          if (c.toi) q.setHelpText("Chọn tối đa " + c.toi + " ý").setValidation(FormApp.createCheckboxValidation().requireSelectAtMost(c.toi).build());
        }
        if (c.kieu === "thang") f.addGridItem().setTitle(c.hoi).setRows(c.dong).setColumns(["1", "2", "3", "4", "5"]);
        if (c.kieu === "viet") f.addParagraphTextItem().setTitle(c.hoi);
      });
      if (ph.tb && k === 2) f.addGridItem().setTitle("Trong bốn tuần gần nhất, khi học Vật lí").setHelpText("1 chưa bao giờ, 2 hiếm khi, 3 thỉnh thoảng, 4 thường xuyên, 5 gần như luôn luôn, K chưa gặp tình huống này").setRows(ph.tb).setColumns(["1", "2", "3", "4", "5", "K"]);
    });
    Logger.log(ph.ten + ": " + f.getPublishedUrl());
  });
}
`;
}
