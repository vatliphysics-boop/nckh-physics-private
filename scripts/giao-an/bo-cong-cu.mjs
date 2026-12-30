/** Bộ công cụ thực nghiệm sư phạm, sắp theo bốn nhóm công cụ trong bài của Trần Ngọc Thắng và Nguyễn Thị Nhị (2019):
 *  bảng kiểm quan sát, phiếu hỏi, phiếu đánh giá sản phẩm, bài kiểm tra. Có đề đo và đáp án nên không đặt lên web. */
import { TH_OF_LESSON } from "@/data/lessons/tu-hoc";
import { cauNguoc, consent, diary, dictionary, expertForm, GV02, HOC_LIEU, interview, lessonRubric, observe, selfReport, taskKey, taskSheet, teacherLog, teacherSurvey, testKey, testMatrix, testSheet } from "./cong-cu-do.mjs";
import { BANG } from "./phuong-an.mjs";
import { gap, h1, h2, h3, lines, list, p, pageBreak, sheet, table, title } from "./khung.mjs";
import { rubric, TH, THANH_PHAN } from "./mau.mjs";

export const meta = { file: "bo-cong-cu-thuc-nghiem-su-pham.docx", web: false, footer: "Bộ công cụ thực nghiệm sư phạm, chương Vật lí hạt nhân", titleText: "Bộ công cụ thực nghiệm sư phạm, đánh giá năng lực tự học, chương Vật lí hạt nhân, Vật lí 12" };
const h3Dam = text => p(`**${text}**`, { size: 13.5, before: 200, after: 100, keep: true });
const S = 12.5, T = (w, r, o) => table(w, r, { size: 11.5, ...o }), CODES = Object.keys(TH).sort((a, b) => a.slice(2) - b.slice(2));
const TEN_BAI = { B21: "Bài 21. Cấu trúc hạt nhân", B22: "Bài 22. Phản ứng hạt nhân và năng lượng liên kết", B23: "Bài 23. Hiện tượng phóng xạ", B24: "Bài 24. Công nghiệp hạt nhân", B25: "Bài 25. Bài tập về vật lí hạt nhân" };

/** Biểu hiện bộc lộ ra sao trong từng bài: người quan sát biết phải nhìn vào việc gì, ở hoạt động nào. */
export const THE_HIEN = {
  B21: { TH2: ["Nêu được điều mình chưa rõ về thí nghiệm lá vàng, ví dụ vì sao chỉ rất ít hạt α bật ngược.", "1.3, 2.1, 3.2"], TH5: ["Vở ghi tách riêng điều quan sát được và điều suy ra về nguyên tử.", "1.2, 2.1"], TH8: ["So bán kính hạt nhân tính bằng công thức với số liệu ở nguồn khác, nói được lệch bao nhiêu.", "2.3"], TH10: ["Hỏi đúng chỗ vướng, kể lại điều đã thử trên mô phỏng tán xạ.", "1.3, 2.2"] },
  B22: { TH6: ["Tính độ hụt khối, năng lượng liên kết đủ bước, giữ đủ chữ số, đổi đúng từ amu sang MeV.", "2.2, 2.4"], TH8: ["Kiểm tra thứ tự bền vững vừa tính bằng đồ thị năng lượng liên kết riêng.", "2.4, 2.5"], TH9: ["Tìm ra bước sai trong lời giải tính năng lượng phản ứng, sửa và nói vì sao sai.", "2.8, 3.2"], TH10: ["Hỏi đúng bước mình vướng, đưa kèm phép tính đã làm.", "1.3, 2.2"] },
  B23: { TH1: ["Viết mục tiêu trước khi xem phim, kèm dấu hiệu để tự biết đã đạt.", "1.1"], TH6: ["Đọc T trên đồ thị của nhóm, tính λ = ln2/T, ghi đơn vị s⁻¹.", "2.3"], TH7: ["Dừng lại làm lại câu sai ở điểm dừng của phim, nói được mình hiểu chưa đúng chỗ nào.", "1.2, 2.1"], TH9: ["Sửa lời giải nhầm số hạt còn lại với số hạt đã phân rã, nêu cách nhận ra lần sau.", "2.4, 3.2"], TH10: ["Hỏi về khác biệt giữa 10 hạt và 800 hạt, đưa kèm số liệu nhóm đã chạy.", "1.3, 2.2"] },
  B24: { TH4: ["Chọn nguồn cho ý kiến về nhà máy điện hạt nhân, nêu vì sao tin nguồn ấy (cơ quan nào, năm nào, số liệu gì).", "2.4, 2.5"], TH8: ["Khi bảo vệ ý kiến, ghi nguồn đã đối chiếu và nêu điều còn chưa chắc.", "2.5, 3.2"], TH10: ["Hỏi cụ thể về một ứng dụng, nói rõ đã tìm ở đâu.", "1.3, 2.4"] },
  B25: { TH1: ["Viết mục tiêu ôn tập của chương và cách tự biết đã đạt.", "1.1"], TH3: ["Kế hoạch ôn có thứ tự bài, thời gian, sản phẩm.", "3.2"], TH9: ["Kiểm tra chéo rồi tìm bước sai trong lời giải tính tuổi mẫu gỗ (quên trừ phông nền, chưa đổi đơn vị), sửa lại.", "2.3"], TH10: ["Hỏi đúng bước mình vướng, đưa kèm lời giải đang dở.", "1.3, 2.2"] },
};
/** Phiếu đánh giá sản phẩm: tiêu chí, biểu hiện, chỗ xem. */
const SAN_PHAM = [
  ["Mục tiêu học tập", "TH1", "Nhật kí tự học, mục Mục tiêu; hoặc dòng đầu vở ghi"], ["Điều chưa rõ và câu hỏi gửi thầy cô", "TH2, TH10", "Câu hỏi gửi trước giờ học; số lần nhờ gợi ý"],
  ["Kế hoạch học tiếp", "TH3", "Nhật kí tự học, mục Kế hoạch"], ["Chọn nguồn và ghi chép", "TH4, TH5", "Vở ghi, sơ đồ tư duy, phần nêu nguồn trong phiếu học tập"], ["Xử lí số liệu, tính toán", "TH6", "Phiếu học tập: bảng, đồ thị, lời giải"],
  ["Theo dõi cách hiểu của mình", "TH7", "Câu trả lời lần đầu và lần sửa ở phim, quiz"], ["Kiểm chứng kết quả", "TH8", "Phần đối chiếu dự đoán với kết quả"], ["Sửa sai", "TH9", "Sổ lỗi, phần phản tư"],
];
/** Biểu hiện nào đo bằng công cụ nào. Mỗi biểu hiện phải có ít nhất ba nguồn minh chứng. */
export const MA_TRAN = {
  TH1: ["1, 2", "1", "Phần 1"], TH2: ["3", "2", "Phần 1"], TH3: ["4, 6", "3", "Phần 1"], TH4: ["5", "4", "Phần 2"], TH5: ["7", "4", "Phần 2"],
  TH6: ["8, 9", "5", "Phần 2"], TH7: ["10", "6", "Phần 3"], TH8: ["11, 12", "7", "Phần 3"], TH9: ["13, 15", "8", "Phần 5"], TH10: ["14", "2", "Phần 4"],
};
const baiCo = code => Object.entries(TH_OF_LESSON).filter(([, list]) => list.includes(code)).map(([b]) => b.slice(1)).join(", ") || "quan sát chung";

const kiemBai = bai => [
  ...sheet(`BK-${bai.slice(1)}`, `Bảng kiểm quan sát năng lực tự học. ${TEN_BAI[bai]}`, "gv"), p("Học sinh (mã số): ………   Người đánh giá: ………………   Tiết: ………", { size: 12, after: 40 }),
  T([3.1, 6.1, 1.3, 1, 1, 1, 1, 2], [["Tiêu chí", "Thể hiện qua nội dung bài học", "Hoạt động", "M1", "M2", "M3", "M4", "Phút thứ, ghi chú"], ...TH_OF_LESSON[bai].map(code => [`**${code}.** ${TH[code][1]}`, THE_HIEN[bai][code][0], THE_HIEN[bai][code][1], "☐", "☐", "☐", "☐", ""])], { size: 11, center: [2, 3, 4, 5, 6], fixedHeight: 1.1, together: true }), gap(160),
];
const phieuHocLieu = () => { let n = 0; return [...sheet("HL", "Phiếu hỏi về học liệu (5 phút, lớp thực nghiệm, sau khi học xong)"), p("Khoanh một ô ở mỗi dòng: 1 rất không đúng với em, 2 không đúng, 3 phân vân, 4 đúng, 5 rất đúng. Không có câu trả lời đúng hay sai, không tính điểm.", { size: 12 }),
  T([1.3, 11.2, .8, .8, .8, .8, .8], [["Mã", "Phát biểu", "1", "2", "3", "4", "5"], ...HOC_LIEU.flatMap(([ten, cau]) => [[{ span: 7, text: ten, fill: "EEF2F0", bold: true }], ...cau.map(c => [`HL${++n}`, c.replace("*", ""), "1", "2", "3", "4", "5"])])], { center: [0, 2, 3, 4, 5, 6], pad: [45, 20] }), gap(80),
  p("**Viết ngắn.** Kể một lần học liệu giúp em tự hiểu ra điều gì. Lần ấy em đang làm bước nào?", { size: 12, after: 0 }), ...lines(3), p("Phần nào làm em nản hoặc mất thời gian? Em muốn bớt gì?", { size: 12, after: 0, before: 40 }), ...lines(2)]; };
const phieuSanPham = () => [
  ...sheet("SP", "Phiếu đánh giá sản phẩm tự học (học sinh chấm trước, giáo viên chấm sau)"), p("Bài: ………   Sản phẩm kèm theo:  ☐ nhật kí tự học   ☐ phiếu học tập số ………   ☐ vở ghi   ☐ sơ đồ tư duy", { size: 12, after: 40 }),
  T([3.7, 2, 4.6, 1.5, 1.5, 3.2], [["Tiêu chí", "Biểu hiện", "Xem ở đâu", "HS chấm (1–4)", "GV chấm (1–4)", "Minh chứng, góp ý"], ...SAN_PHAM.map(r => [`**${r[0]}**`, r[1], r[2], "", "", ""])], { size: 11, center: [1, 3, 4], fixedHeight: .95 }), gap(60),
  p("**Em viết:** điều em làm tốt nhất ở bài này và một việc em sẽ làm khác đi.", { size: 12, after: 0 }), ...lines(2), p("**Thầy cô viết:** một điều nên giữ, một điều cần sửa trước bài sau.", { size: 12, after: 0, before: 30 }), ...lines(2),
];

/** Phần nội dung, dùng cho cả tệp riêng lẫn Phụ lục 2 của đề cương. Trong đề cương, đề mục hạ một cấp để mục lục không rối. */
export const noiDungBoCongCu = ({ trongDeCuong = false } = {}) => { const [H1, H2] = trongDeCuong ? [h3Dam, h3] : [h1, h2]; return [
  H1("A. GIỚI THIỆU BỘ CÔNG CỤ"),
  H2("1. Căn cứ"),
  ...list(["**Đo cái gì:** năng lực tự học (NLTH), gồm bốn thành tố theo nghiên cứu về tự học môn Vật lí của Nguyen, Le, Nguyen Thi Nhi và Dang (2020), cụ thể hoá thành mười biểu hiện quan sát được.", "**Đo bằng gì:** bốn nhóm công cụ theo cách làm của Trần Ngọc Thắng và Nguyễn Thị Nhị (2019): bảng kiểm quan sát (giáo viên đánh giá), phiếu hỏi (học sinh), phiếu đánh giá sản phẩm (giáo viên và học sinh), bài kiểm tra (giáo viên đánh giá).", "**Vì sao cần cả bốn:** học sinh tự khai có thể khác với việc làm; một tiết quan sát không thấy hết phần tự học ở nhà; sản phẩm cho thấy kết quả nhưng khó biết ai giúp. Bốn nguồn bổ sung cho nhau, chỗ nào lệch nhau thì phải tìm hiểu."]),
  H2("2. Bốn nhóm công cụ"),
  T([3.9, 3.4, 2.7, 3.3, 3.2], [["Công cụ", "Phiếu", "Ai đánh giá", "Khi nào", "Lớp nào"], ["**1. Bảng kiểm quan sát**", "BK-21 đến BK-25; QS-01", "Giáo viên, người quan sát", "Trong tiết học", "BK: lớp thực nghiệm. QS-01: cả hai lớp"], ["**2. Phiếu hỏi**", "TB; HL", "Học sinh", "TB: trước và sau. HL: sau", "TB: cả hai lớp. HL: lớp thực nghiệm"], ["**3. Phiếu đánh giá sản phẩm**", "SP", "Học sinh, rồi giáo viên", "Sau mỗi bài", "Lớp thực nghiệm"], ["**4. Bài kiểm tra**", "TH-A, TH-B; VL-A, VL-B", "Hai người chấm độc lập", "Trước và sau", "Cả hai lớp"], ["Công cụ hỗ trợ", "NK, PV, TĐ, thư ngỏ", "Nhóm nghiên cứu", "Suốt đợt", "Cả hai lớp"], ["Cho giáo viên tự làm bài dạy", "NS, GV-02, BGV", "Giáo viên; hai người chấm", "Tháng 1, trước đợt dạy", "Không cần lớp học"]]),
  p("So sánh hai lớp chỉ dựa vào công cụ dùng cho **cả hai lớp**: TH, VL, TB, QS-01. Phiếu BK, SP, HL dùng để theo dõi sự tiến bộ trong lớp thực nghiệm và để giải thích kết quả. Bộ NS, GV-02, BGV đo việc khác: giáo viên có làm chủ được học liệu không (phần H, mục 5).", { before: 60 }),
  H2("3. Biểu hiện nào đo bằng công cụ nào"),
  T([4.9, 3, 3, 2.8, 2.8], [["Biểu hiện", "Bảng kiểm, bài", "Phiếu TB, câu", "Phiếu SP, dòng", "Bài TH"], ...[1, 2, 3, 4].flatMap(n => [[{ span: 5, text: `${n}. ${THANH_PHAN[n]}`, fill: "EEF2F0", bold: true }], ...CODES.filter(c => TH[c][0] === n).map(c => [`${c}. ${TH[c][1]}`, baiCo(c), ...MA_TRAN[c]])])], { center: [1, 2, 3, 4] }),

  H1("B. TIÊU CHÍ VÀ CÁCH TÍNH ĐIỂM"),
  H2("1. Bảng tiêu chí mười biểu hiện, bốn mức"), p("Mức 1 yếu, mức 2 trung bình, mức 3 khá, mức 4 tốt. Bảng này dùng chung cho bảng kiểm, phiếu sản phẩm và nhiệm vụ tự học. Chỉ chấm điều nhìn thấy; không đủ minh chứng thì ghi NA, không ghi 1.", { size: 12.5 }), rubric(CODES),
  H2("2. Quy điểm"),
  T([6.3, 4, 6.2], [["Thành tố", "Biểu hiện", "Điểm thành tố"], ...[[1, "TH1, TH2", "Trung bình các biểu hiện có điểm"], [2, "TH3, TH4, TH5, TH10", "Trung bình, cần ít nhất 3 biểu hiện"], [3, "TH6", "Điểm của biểu hiện"], [4, "TH7, TH8, TH9", "Trung bình, cần ít nhất 2 biểu hiện"]].map(([n, a, b]) => [THANH_PHAN[n], a, b])]),
  p("**Điểm NLTH** là trung bình mười biểu hiện, cần ít nhất tám biểu hiện có điểm. Muốn đổi sang thang 10 thì nhân với 2,5.", { before: 60 }),
  T([4.1, 4.1, 4.1, 4.2], [["Dưới 1,75", "Từ 1,75 đến dưới 2,50", "Từ 2,50 đến dưới 3,25", "Từ 3,25 trở lên"], ["Yếu", "Trung bình", "Khá", "Tốt"]], { center: [0, 1, 2, 3] }),
  p("Các ngưỡng là đề xuất của nhóm, phải chốt với giảng viên hướng dẫn **trước** khi thu số liệu, không đổi sau khi đã thấy điểm.", { size: 12, before: 60 }),
  pageBreak(),

  H1("C. CÔNG CỤ 1. BẢNG KIỂM QUAN SÁT"),
  p("Mỗi bài một bảng, chỉ ghi các biểu hiện mà giáo án của bài nhắm tới. Mỗi tiết theo dõi kĩ **3–4 em**; sau năm bài mỗi em trong nhóm trường hợp có ít nhất ba bảng. Đánh dấu ngay khi thấy, ghi phút thứ mấy; cuối tiết hai người quan sát so lại với nhau."),
  ...Object.keys(TEN_BAI).flatMap(bai => [...(bai === "B23" || bai === "B25" ? [pageBreak()] : []), ...kiemBai(bai)]), pageBreak(), ...observe(), pageBreak(),

  H1("D. CÔNG CỤ 2. PHIẾU HỎI"),
  p("Hai phiếu. Phiếu TB hỏi cách học, làm hai lần ở cả hai lớp. Phiếu HL hỏi về học liệu, chỉ làm một lần ở lớp thực nghiệm. Ở phiếu HL, câu " + cauNguoc(HOC_LIEU).map(i => `HL${i}`).join(" và ") + " là **câu ngược**: khi nhập liệu phải đảo điểm (1 thành 5, 2 thành 4)."), ...selfReport(), pageBreak(), ...phieuHocLieu(), pageBreak(),

  H1("E. CÔNG CỤ 3. PHIẾU ĐÁNH GIÁ SẢN PHẨM"),
  p("Học sinh tự chấm trước, nộp cùng sản phẩm. Giáo viên chấm mà không xem điểm học sinh tự cho. Lệch từ hai mức trở lên ở một dòng thì trao đổi riêng hai phút: em dựa vào đâu, thầy cô dựa vào đâu. Mức lệch giảm dần qua các bài là dấu hiệu em tự đánh giá đúng hơn."), ...phieuSanPham(), pageBreak(),

  H1("G. CÔNG CỤ 4. BÀI KIỂM TRA"),
  T([3.4, 5.6, 2.4, 5.1], [["Bài", "Đo gì", "Thời gian", "Vì sao cần"], ["**TH-A, TH-B.** Nhiệm vụ tự học", "Mười biểu hiện của NLTH, trong một tình huống học sinh chưa gặp", "25 phút", "**Kết quả chính.** Học sinh tự đặt mục tiêu, chọn nguồn, xử lí số liệu, kiểm tra và sửa ngay tại lớp, không ai làm hộ"], ["**VL-A, VL-B.** Bài kiểm tra Vật lí hạt nhân", "Yêu cầu cần đạt YC1–YC15 của chương", "35 phút", "Kết quả bổ trợ: để biết học sinh tự học nhiều hơn mà kiến thức có bị hụt không"]]),
  p("Mỗi loại có hai đề tương đương. Nửa lớp làm đề A trước, đề B sau; nửa kia ngược lại. Câu hỏi không trùng câu nào học sinh đã luyện trên web.", { before: 60 }), H2("Ma trận bài kiểm tra Vật lí"), testMatrix(), pageBreak(),
  ...taskSheet("A"), pageBreak(), ...taskSheet("B"), pageBreak(), h3("Hướng dẫn chấm nhiệm vụ tự học"), ...taskKey().slice(0, -2), p("Mười biểu hiện chấm theo bảng tiêu chí ở phần B.", { size: 12 }), pageBreak(),
  ...testSheet("A"), pageBreak(), ...testSheet("B"), pageBreak(), h3("Đáp án và thang điểm bài kiểm tra Vật lí"), ...testKey(), pageBreak(),

  H1("H. CÔNG CỤ HỖ TRỢ"),
  H2("1. Nhật kí giáo viên"), ...diary(), H2("2. Câu hỏi phỏng vấn"), ...interview(), pageBreak(), H2("3. Phiếu thẩm định học liệu và công cụ"), ...expertForm(), pageBreak(), H2("4. Thư ngỏ và phiếu đồng thuận"), ...consent(), pageBreak(),
  H2("5. Bộ phiếu cho giáo viên tự làm bài dạy"),
  p("Web để giáo viên chọn, sửa và viết thêm học liệu theo ý mình, nên cần biết thầy cô có làm được không và bài làm ra tốt tới đâu. Mời 6–10 giáo viên Vật lí, mỗi người một buổi 75 phút, không cần lớp học:"), BANG.nhanhGV(),
  p("Đây là phần bổ sung so với thuyết minh, chờ giảng viên hướng dẫn duyệt. Phiếu không ghi tên. Kết quả chỉ mô tả, không kiểm định thống kê vì ít người.", { size: 12, before: 60 }), ...teacherLog(), pageBreak(), ...teacherSurvey(), p(`Câu ${cauNguoc(GV02).map(i => `GV${i}`).join(" và ")} là **câu ngược**, nhập liệu thì đảo điểm. Hai nhóm câu đầu dựa trên mô hình của Davis (1989).`, { size: 12 }), pageBreak(), ...lessonRubric(), pageBreak(),

  H1("I. HƯỚNG DẪN SỬ DỤNG"),
  H2("1. Trước khi dùng"),
  T([1.2, 6.2, 5.3, 3.8], [["Bước", "Việc", "Đạt khi", "Chưa đạt thì"], ["1", "Xin 3–5 chuyên gia thẩm định bằng phiếu TĐ", "Không còn lỗi khoa học; mỗi tiêu chí từ 3 điểm", "Sửa, xin xem lại đúng chỗ đã sửa"], ["2", "Cho 10–15 em lớp 12 ngoài mẫu làm thử TH, VL, TB", "Kịp giờ, hiểu đúng yêu cầu", "Bớt câu, viết lại lời dẫn"], ["3", "Tính độ khó, độ phân biệt từng câu VL; so điểm đề A và đề B", "Độ khó 0,3–0,8; độ phân biệt từ 0,2; hai đề chênh không quá 0,5 điểm", "Thay câu rồi thử lại"], ["4", "Hai người chấm độc lập 10 bài TH, tính ICC", "ICC từ 0,75", "Thống nhất ví dụ cho từng mức, chấm lại 10 bài khác"]], { center: [0] }),
  H2("2. Lịch dùng"),
  T([3.6, 8.6, 4.3], [["Lúc", "Phiếu", "Thời gian của học sinh"], ["Tháng 1, trước đợt dạy", "Nhánh giáo viên: NS, GV-02; sau đó hai người chấm BGV", "Không mất"], ["Tuần tiền kiểm", "Buổi 1: TH, TB. Buổi 2: VL. Phát thư ngỏ và phiếu đồng thuận trước đó ba tuần", "30 phút; 35 phút"], ["Mỗi tiết", "QS-01 ở cả hai lớp (ít nhất bốn tiết mỗi lớp); BK ở lớp thực nghiệm; NK sau tiết", "Không mất"], ["Sau mỗi bài", "SP ở lớp thực nghiệm", "5 phút"], ["Tuần hậu kiểm", "TH, TB, VL như tiền kiểm, đổi đề; HL ở lớp thực nghiệm; phỏng vấn", "35 phút; 35 phút; 10 phút"]]),
  H2("3. Chấm và nhập liệu"),
  ...list(["Gỡ tên lớp và thời điểm khỏi bài, trộn bài hai lớp, hai người chấm độc lập. Lấy trung bình hai người; lệch từ hai mức trở lên thì chấm lại cùng nhau.", "Mỗi học sinh một dòng, mỗi biểu hiện một cột. Tên cột theo bảng ở mục 5, ví dụ th7\\_t là biểu hiện TH7, lần trước.", "Bỏ trống ô thiếu, ghi lí do ở cột ghi chú. Không điền 0, không tự điền số.", "Hai người nhập hai lần rồi so hai tệp."]),
  H2("4. Đọc kết quả"),
  T([5.6, 5.4, 5.5], [["Câu hỏi", "Phép phân tích trong SPSS", "Viết vào báo cáo"], ["Bộ tiêu chí có nhất quán không", "Cronbach’s Alpha cho 10 biểu hiện, 15 câu TB", "Từ 0,70 là chấp nhận được; thấp hơn thì phân tích từng biểu hiện"], ["Hai người chấm có thống nhất không", "ICC, mô hình hai chiều, thống nhất tuyệt đối", "Giá trị và khoảng tin cậy 95%"], ["Lớp thực nghiệm có tiến bộ hơn không", "Phân tích hiệp phương sai (ANCOVA), điểm trước là hiệp biến", "Chênh lệch đã hiệu chỉnh, khoảng tin cậy 95%, cỡ ảnh hưởng"], ["Từng lớp thay đổi ra sao", "Paired-Samples T Test; không chuẩn thì Wilcoxon", "Trung bình trước, sau, cỡ ảnh hưởng"], ["Tự đánh giá có sát với giáo viên chấm không", "So điểm HS chấm và GV chấm ở phiếu SP qua năm bài", "Biểu đồ mức lệch theo bài"], ["Giáo viên có tự làm được bài dạy không", "Trung vị, nhỏ nhất, lớn nhất của số phút soạn, điểm BGV, phiếu GV-02", "Kể thêm từng trường hợp; không kiểm định"]]),
  p("Với hai đến bốn lớp, kết luận chỉ là **bước đầu**. Chưa có số liệu thật thì để trống mọi bảng kết quả, không điền số giả định.", { before: 60 }),
  H2("5. Từ điển biến để nhập SPSS"), ...dictionary(),
  p("**Nguồn dùng trong đề đo và phiếu hỏi.** Thẻ S1: Urone, P. P., & Hinrichs, R. (2022). //College Physics 2e//, mục 31.5. OpenStax. Số liệu pin của tàu Voyager (đã làm tròn): NASA Jet Propulsion Laboratory. Khối lượng hạt nhân: bảng AME2020. Phiếu GV-02: Davis, F. D. (1989). Perceived usefulness, perceived ease of use, and user acceptance of information technology. //MIS Quarterly, 13//(3), 319-340.", { size: 11.5, before: 80 }),
]; };
export const build = () => [
  p("**TRƯỜNG ĐẠI HỌC SÀI GÒN**", { align: "center", after: 0, size: 12.5 }), p("KHOA SƯ PHẠM KHOA HỌC TỰ NHIÊN", { align: "center", after: 200, size: 12.5 }),
  title("BỘ CÔNG CỤ THỰC NGHIỆM SƯ PHẠM", 17), title("Đánh giá năng lực tự học của học sinh qua chương Vật lí hạt nhân, Vật lí 12", 13), p("//Bản đề xuất, chờ giảng viên hướng dẫn và chuyên gia thẩm định. Có đề đo và đáp án: không đưa lên web, không gửi vào nhóm lớp.//", { align: "center", after: 160, size: 12 }),
  ...noiDungBoCongCu(),
];
