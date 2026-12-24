/** Giáo án bài 25. Bài tập về vật lí hạt nhân, 1 tiết. */
import { chuoi, cuoi, cuThe, daiPhim, danhGia, dau, dongDuDoan, DONG_CAU_HOI, h1, hoatDong, hocLieu, kichBan, mucTieu, pha, phieuDanDo, phieuHocTap, phutPhim, rubric, rubricTuHoc, table, TRO_LI, tuDanhGia } from "./khuon.mjs";

export const meta = { file: "giao-an-bai-25-bai-tap-ve-vat-li-hat-nhan.docx", footer: "Kế hoạch bài dạy. Bài 25: Bài tập về vật lí hạt nhân", titleText: "Kế hoạch bài dạy bài 25: Bài tập về vật lí hạt nhân" };
const BANG_25_1 = () => table([2.3, ...Array(8).fill(1.7)], [["t (s)", "0", "30", "60", "120", "180", "240", "300", "360"], ["H (Bq)", "151", "85", "55", "31", "22", "15", "11", "9"]], { size: 11.5, center: [0, 1, 2, 3, 4, 5, 6, 7, 8] });
/** Phiếu học tập của bài. Giáo án và bản in trong phụ lục cùng lấy từ đây. */
export const PHT = {
  1: { ten: "Số liệu đo và bài toán thực tiễn", cau: [
    "**A. Chu kì bán rã từ số liệu đo**",
    "**Câu 1 (T4, N2).** Vẽ đồ thị H(t) từ Bảng 25.1. Xác định chu kì bán rã của nguồn.",
    "**Câu 2 (T6).** Điểm đo nào lệch xa đường lí thuyết nhất? Nêu nguyên nhân có thể có.",
    "**B. Bài toán thực tiễn**",
    "**Câu 3 (V1).** Mẩu gỗ cổ chứa 25 g carbon, ghi nhận 240 phân rã mỗi phút. ¹⁴C có T = 5 730 năm. Lúc cây còn sống, 25 g carbon chứa 1,255·10¹² hạt ¹⁴C. Mẩu gỗ khoảng bao nhiêu năm tuổi?",
    "**Câu 4 (V1).** Máy xạ trị dùng nguồn ⁶⁰Co có T = 5,3 năm. Máy phải được hiệu chỉnh trước khi độ phóng xạ giảm 7%. Sau bao nhiêu tháng thì độ phóng xạ giảm 7%?",
  ] },
};
export const TU_DANH_GIA = ["Em giải thích được vì sao carbon-14 cho biết tuổi của mẩu gỗ.", "Em biết phải trừ phông nền trước khi tính.", "Em biết khi nào dùng số chu kì bán rã, khi nào dùng logarit.", "Em xác định được bài nào trong chương mình còn yếu."];
const TU_HOC = phutPhim("B25") + 8;
export const build = () => [
  ...dau({ bai: 25, ten: "Bài tập về vật lí hạt nhân", trang: "119–122", thoigian: "1 tiết trên lớp, 20–25 phút trước giờ học, 20 phút sau giờ học" }),
  ...mucTieu({
    yc: ["YC11", "YC12"],
    bang: [["Trước khi đến lớp"],
      ["1.1. Xác định vấn đề", "T1. Nhận ra vấn đề: số liệu đo thật có sai số và phông nền, làm thế nào xác định được chu kì bán rã?", ["TH1"], "Phiếu dặn dò"],
      ["1.2. Đề xuất dự đoán", "T2. Nêu được dự đoán có lí do về khoảng giá trị của chu kì bán rã từ bảng số liệu.", [], "Phiếu dự đoán"],
      ["1.3. Thu thập và xử lí thông tin", ["N1. Trình bày được nguyên tắc xác định tuổi bằng carbon-14.", "N4. Giải thích được vì sao phải trừ phông nền."], ["TH1"], "Video có câu hỏi nhúng, quiz ôn 6 câu"],
      ["1.4. Đề xuất giải pháp", "T3. Nêu được cách xử lí bảng số liệu đo.", ["TH10"], "Câu hỏi gửi trước giờ học"],
      ["Trong giờ học"],
      ["2.1. Tổng kết kiến thức tự học", "N1. Trình bày lại được định luật phóng xạ và chu kì bán rã.", [], "Phiếu tự đánh giá"],
      ["2.2. Thực hiện giải pháp", ["T4, N2. Vẽ được đồ thị H(t) từ số liệu đo, đọc được chu kì bán rã.", "T6. Nêu được nguyên nhân sai lệch."], [], "PHT số 1, phần A"],
      ["2.3. Vận dụng", "V1. Vận dụng được x = x₀e^(–λt) khi thời gian không bằng số nguyên lần chu kì bán rã.", ["TH9"], "PHT số 1, phần B"],
      ["2.4. Báo cáo, kết luận", "N1, V1. Hệ thống được kiến thức của chương qua trò chơi ôn tập.", [], "Bảng điểm, ba lỗi thường gặp"],
      ["Sau giờ học"],
      ["3.1. Vận dụng kiến thức vào thực tiễn", "V2. Giải thích và tính được thời gian chiếu xạ khi nguồn đã yếu đi.", [], "Bài tập, quiz ôn chương"],
      ["3.2. Phản ánh", "T6. Nhìn lại quá trình học cả chương, lập được kế hoạch ôn tập.", ["TH3", "TH9"], "Phiếu phản tư"]],
    phamChat: ["Trung thực: giữ nguyên số liệu đo, kể cả điểm lệch khỏi đường lí thuyết.", "Chăm chỉ: tự xác định phần còn yếu và ôn theo kế hoạch."],
  }),
  ...hocLieu({ bai: 25, hinh: ["Phim “Vụ án mẩu gỗ cổ”, dừng lại để hỏi", "Đồ thị từ số đo ở Bảng 25.1", "Bảng câu hỏi của trò chơi ôn tập"],
    gv: ["Bài học số “Bài 25” trên web của đề tài; GV tạo link lớp ở mục Giáo viên và gửi HS qua Zalo.", `Trước giờ học: video “Vụ án mẩu gỗ cổ” (${daiPhim("B25")}, 4 câu hỏi nhúng); quiz ôn 6 câu, mỗi câu thuộc một bài trong chương.`, "Trong giờ học: Bảng 25.1 SGK dạng tệp để vẽ bằng Excel hoặc Google Sheets; trò chơi “Đấu trường hạt nhân” 15 câu; máy chiếu; PHT số 1.", "Sau giờ học: bài tập chiếu xạ, quiz phân nhánh ôn chương, phiếu phản tư.", TRO_LI, "Dự phòng khi thiếu máy hoặc mất mạng: vẽ đồ thị trên lưới in sẵn trong PHT số 1; GV đọc câu hỏi trò chơi từ phụ lục."],
    hs: ["Hoàn thành Phiếu dặn dò trước khi đến lớp.", "SGK, thước, máy tính cầm tay; điện thoại hoặc máy tính, hai HS dùng chung một máy."],
  }),
  h1("III. TIẾN TRÌNH TỔ CHỨC DẠY HỌC"),
  ...kichBan([
    ["Trước giờ học, 20–25 phút", "Ôn định luật phóng xạ; nhận biết phông nền.", "Video có 4 câu hỏi nhúng; phiếu dự đoán từ Bảng 25.1; quiz ôn 6 câu.", "Theo dõi hoàn thành, xác định bài HS còn yếu.", "Phiếu dự đoán, checkpoint, kết quả quiz."],
    ["Trên lớp, 1 tiết", "Xác định T từ số liệu đo; giải bài toán thực tiễn; hệ thống kiến thức.", "Vẽ đồ thị từ Bảng 25.1; hai bài toán thực tiễn; trò chơi ôn tập.", "Gợi hỏi về sai số, phông nền; chốt lỗi thường gặp.", "Đồ thị, lời giải, bảng điểm."],
    ["Sau giờ học, 20 phút", "Vận dụng, tự đánh giá, lập kế hoạch ôn tập.", "Bài tập chiếu xạ; quiz phân nhánh bốn bài; phản tư cả chương.", "Cung cấp phản hồi và học liệu bù theo lỗi.", "Lời giải, điểm quiz, kế hoạch ôn tập."],
  ]),
  ...chuoi([["Trước khi đến lớp"], ["1.1, 1.2", "Tình huống đặt vấn đề và dự đoán (4 phút)", "Trực tuyến", "Phiếu dự đoán"], ["1.3", `Thu thập và xử lí thông tin về carbon-14, phông nền; ôn chương (${TU_HOC} phút)`, "Trực tuyến", "Câu trả lời ở điểm dừng, kết quả quiz"], ["1.4", "Đề xuất cách xử lí số liệu, gửi câu hỏi (3 phút)", "Trực tuyến", "Câu hỏi của HS"],
    ["Trong giờ học"], ["2.1", "Tổng kết kiến thức tự học (3 phút)", "Tự đánh giá", "Phiếu tự đánh giá"], ["2.2", "Xác định chu kì bán rã từ số liệu đo (16 phút)", "Hợp tác nhóm, xử lí số liệu", "PHT số 1, phần A; Rubric 2"], ["2.3", "Bài toán mẩu gỗ cổ và nguồn xạ trị (12 phút)", "Giải quyết vấn đề, kiểm tra chéo", "PHT số 1, phần B; Rubric 2"], ["2.4", "Trò chơi ôn tập chương (14 phút)", "Trò chơi học tập", "Bảng điểm"],
    ["Sau giờ học"], ["3.1", "Bài tập chiếu xạ, quiz phân nhánh ôn chương (14 phút)", "Trực tuyến", "Lời giải, điểm quiz"], ["3.2", "Phản tư, lập kế hoạch ôn tập (6 phút)", "Trực tuyến", "Phiếu phản tư; Rubric 3"]]),

  cuThe(), pha(1, "Trước khi đến lớp"),
  ...hoatDong({ so: "1.1 và 1.2", ten: "Xác định vấn đề và đề xuất dự đoán", phut: 4, muctieu: ["T1. Nhận ra vấn đề khi xử lí số liệu đo thật.", "T2. Nêu được dự đoán có lí do. TH1. Xác định mục tiêu học tập."],
    giao: "GV gửi link bài học và Phiếu dặn dò qua nhóm lớp trước 2–3 ngày.",
    phieu: phieuDanDo(25, "Bài tập về vật lí hạt nhân", ["**I.** Mở link bài học, nhập lớp và mã số của em (không ghi họ tên). Ghi vào vở mục tiêu ôn tập và cách em tự biết đã đạt mục tiêu.", "**II.** Xem Bảng 25.1 (SGK trang 121) về độ phóng xạ H của một nguồn theo thời gian, trả lời Phiếu dự đoán (4 phút):", BANG_25_1(), "- (T2) Chu kì bán rã của nguồn nằm trong khoảng nào: dưới 30 giây, từ 30 đến 60 giây, hay từ 60 đến 120 giây? Nêu lí do.", "- (T2) Nối tám điểm đo, em nghĩ chúng nằm đúng trên một đường cong không?",
      `**III.** Xem video “Vụ án mẩu gỗ cổ” (${phutPhim("B25")} phút), trả lời bốn câu hỏi ở các điểm dừng.`, "**IV.** Làm quiz ôn 6 câu (8 phút). Câu nào sai thì ghi lại tên bài cần ôn.", "**V.** Gửi một câu hỏi (3 phút): em chưa rõ điều gì, đã thử hiểu bằng cách nào?", "**VI.** Thời hạn: trước ……… giờ, ngày ……………. Không có máy: đọc SGK trang 119–122 và làm phiếu tự học bản giấy."]),
    lam: "HS trả lời Phiếu dự đoán, nêu lí do. Câu trả lời đầu tiên được lưu lại để đối chiếu ở hoạt động 2.2.", baocao: "Dự đoán của HS được ghi trên hệ thống.", ketluan: "GV chưa công bố đáp án. Vấn đề của bài: làm thế nào xác định được chu kì bán rã từ số liệu đo có sai số?" }),
  ...hoatDong({ so: "1.3", ten: "Thu thập và xử lí thông tin", phut: TU_HOC, muctieu: ["N1. Trình bày được nguyên tắc xác định tuổi bằng carbon-14.", "N4. Giải thích được vì sao phải trừ phông nền."], giao: "HS thực hiện mục III, IV của Phiếu dặn dò (nhiệm vụ cá nhân).", lam: "HS xem video, trả lời ở từng điểm dừng; làm quiz, ghi lại tên bài còn yếu.", sanpham: "Câu trả lời ở bốn điểm dừng, kết quả quiz, danh sách bài cần ôn.", baocao: "GV xem bảng tổng hợp lớp để biết bài nào HS còn yếu, chọn thứ tự câu hỏi cho trò chơi ôn tập.", ketluan: "Khi cây chết, lượng carbon-14 trong gỗ chỉ còn giảm do phân rã. Máy đếm luôn ghi nhận phông phóng xạ tự nhiên, phải trừ phông nền trước khi tính." }),
  ...hoatDong({ so: "1.4", ten: "Đề xuất giải pháp", phut: 3, muctieu: ["T3. Nêu được cách xử lí bảng số liệu đo.", "TH10. Đặt được câu hỏi cụ thể."], giao: "HS thực hiện mục V của Phiếu dặn dò.", lam: "HS viết câu hỏi còn thắc mắc, kèm cách đã thử.", baocao: "Câu hỏi được ghi trên hệ thống; GV chọn một câu cho hoạt động 2.1.", ketluan: "Hướng giải quyết: vẽ đồ thị H(t) từ bảng số liệu và đọc thời gian để độ phóng xạ còn một nửa." }),

  pha(2, "Trong giờ học"),
  ...hoatDong({ so: "2.1", ten: "Tổng kết kiến thức tự học", phut: 3, bang: true, muctieu: "N1. Trình bày lại được định luật phóng xạ và chu kì bán rã.", phieu: tuDanhGia(TU_DANH_GIA),
    giao: "HS điền Phiếu tự đánh giá kết quả tự học. GV mời một HS viết lại định luật phóng xạ.", lam: "HS tự đánh giá (1 phút), viết hệ thức x = x₀e^(–λt) và λ = ln2/T.", baocao: "GV giải đáp một câu hỏi HS đã gửi trước.", ketluan: "Nhiệm vụ của tiết: áp dụng định luật phóng xạ cho số liệu đo thật." }),
  ...hoatDong({ so: "2.2", ten: "Thực hiện giải pháp: xác định chu kì bán rã từ số liệu đo", phut: 16, bang: true, muctieu: ["T4, N2. Vẽ được đồ thị, đọc được chu kì bán rã.", "T6. Nêu được nguyên nhân sai lệch."],
    phieu: phieuHocTap(1, PHT[1].ten, PHT[1].cau),
    giao: "Chia nhóm 4 HS, phát PHT số 1; phân công vẽ, đọc, tính, kiểm tra. Nhóm có máy vẽ bằng Excel hoặc Google Sheets, nhóm khác vẽ tay.", lam: "HS vẽ tám điểm, kẻ mức 75,5 Bq, đọc T (9 phút). GV gợi hỏi: “Nối thẳng từng đoạn hay vẽ đường cong trơn? Vì sao?”.",
    baocao: ["Các nhóm ghi giá trị T lên bảng, so sánh và nêu nguyên nhân khác nhau.", "Câu 1: T khoảng 39 s, chấp nhận 36–42 s. Câu 2: các điểm cuối nằm cao hơn đường lí thuyết, có thể do phông nền chưa trừ và sai số khi số đếm nhỏ."], ketluan: "Số liệu đo dao động quanh quy luật. Cần đo và trừ phông nền trước khi tính." }),
  ...hoatDong({ so: "2.3", ten: "Vận dụng: mẩu gỗ cổ và nguồn xạ trị", phut: 12, bang: true, muctieu: ["V1. Vận dụng được x = x₀e^(–λt) khi thời gian không bằng số nguyên lần chu kì bán rã.", "TH9. Sửa lời giải."],
    giao: "Nửa lớp làm câu 3, nửa lớp làm câu 4 của PHT số 1. Yêu cầu ghi giả thiết: máy đếm được mọi phân rã, không có phông nền.", lam: "HS giải (6 phút); GV gợi ý theo bậc: “Độ phóng xạ giảm 7% thì còn lại bao nhiêu phần trăm?”.",
    baocao: ["Hai nửa lớp đổi phiếu, kiểm tra chéo và chỉ ra dòng sai cho bạn.", "Câu 3: H = 4 Bq; N = H/λ ≈ 1,043·10¹² hạt; t = T·log₂(1,255 : 1,043) ≈ 1 530 năm. Câu 4: 0,93 = 2^(–t/T); t ≈ 0,555 năm ≈ 6,7 tháng."], ketluan: "Thời gian bằng số nguyên lần chu kì thì dùng 2^(–t/T) trực tiếp, trường hợp khác dùng logarit. Kết quả luôn đi kèm giả thiết." }),
  ...hoatDong({ so: "2.4", ten: "Báo cáo, kết luận: trò chơi ôn tập chương", phut: 14, bang: true, muctieu: "N1, V1. Hệ thống được kiến thức về cấu trúc hạt nhân, năng lượng liên kết, phóng xạ và ứng dụng.",
    giao: "Chia 2–4 đội chơi “Đấu trường hạt nhân” (5 chủ đề, 15 câu). Đội trả lời sai thì đội khác trả lời. Ưu tiên chủ đề lớp còn yếu.", lam: "Các đội luân phiên trả lời và giải thích trong 20 giây; 8–10 câu trong 10 phút.", baocao: "GV ghi lại ba câu nhiều đội trả lời sai; HS nêu vì sao sai.", ketluan: "GV hệ thống kiến thức chương theo mạch: cấu trúc hạt nhân, năng lượng liên kết, phản ứng hạt nhân, phóng xạ, ứng dụng và an toàn. Giao nhiệm vụ sau giờ học." }),

  pha(3, "Sau giờ học"),
  ...hoatDong({ so: "3.1", ten: "Vận dụng kiến thức vào thực tiễn", phut: 14, muctieu: "V2. Giải thích và tính được thời gian chiếu xạ khi nguồn đã yếu đi.", giao: ["HS làm bài tập (6 phút) và quiz phân nhánh ôn bốn bài (8 phút) trên web.", "(V2) Tháng 1/2022, chiếu xạ một xe thuốc đông y mất 150 phút. Trung tâm vẫn dùng nguồn ⁶⁰Co ấy, T = 5,3 năm. Tháng 6/2024 (sau 29 tháng), chiếu lượng thuốc như vậy mất bao nhiêu phút?"], lam: "HS giải bài, nhập đáp số; làm quiz, sai thì xem học liệu bù rồi làm câu thứ hai.", baocao: "Đáp án: độ phóng xạ còn 0,729 lần, thời gian chiếu 150 : 0,729 ≈ 206 phút.", ketluan: "Nguồn yếu đi thì phải chiếu lâu hơn để đạt cùng liều." }),
  ...hoatDong({ so: "3.2", ten: "Phản ánh và lập kế hoạch ôn tập", phut: 6, muctieu: ["T6. Nhìn lại quá trình học cả chương.", "TH3. Lập được kế hoạch ôn tập có thời gian. TH9. Điều chỉnh cách học."], giao: ["HS viết phản tư:", "1. (T6) Trong cả chương, mô phỏng hoặc số liệu nào làm thay đổi cách hiểu của em nhiều nhất?", "2. (TH3) Trước bài kiểm tra, em sẽ ôn phần nào trước, bằng cách nào, trong bao lâu?"], lam: "HS viết và nộp trên web, tự đánh giá mức độ của bản thân.", baocao: "GV đối chiếu với phản tư ở bài 21 để nhận xét sự tiến bộ của HS.", ketluan: "GV giao bài ôn riêng cho từng nhóm lỗi." }),

  ...danhGia(["Trước giờ học: câu hỏi ở điểm dừng và quiz, mỗi câu đúng 1 điểm; Phiếu dự đoán và câu hỏi của HS chấm theo Rubric 1.", "Trong giờ học: chấm PHT theo Rubric 2; GV quan sát 6–8 HS, HS tự đánh giá theo phiếu ở hoạt động 2.1.", "Sau giờ học: điểm bài tập và quiz; phản tư chấm theo Rubric 3; năng lực tự học theo Rubric 4.", "Mức 1 đến 4 ứng với 1 đến 4 điểm; điểm phiếu = tổng điểm : (4 × số câu) × 10."]),
  ...rubric(1, "Nhiệm vụ trước giờ học (hoạt động 1.2 và 1.4)", [dongDuDoan("số liệu trong Bảng 25.1"), DONG_CAU_HOI]),
  ...rubric(2, "Phiếu học tập số 1 (hoạt động 2.2 và 2.3)", [
    ["Câu 1", "T4 N2", "Chưa vẽ được đồ thị, hoặc sai trục, sai tỉ lệ.", "Vẽ được các điểm nhưng nối gấp khúc hoặc thiếu nhãn; đọc T còn sai.", "Vẽ đúng đường cong trơn, đủ nhãn; T trong khoảng 36–42 s.", "Như mức 3; kiểm tra lại T bằng một cặp điểm khác trên đồ thị."],
    ["Câu 2", "T6", "Không nhận ra điểm lệch, hoặc sửa số liệu.", "Chỉ ra điểm lệch, chưa nêu được nguyên nhân.", "Nêu được một nguyên nhân hợp lí (phông nền, sai số đếm).", "Như mức 3; đề xuất được cách đo để giảm sai lệch."],
    ["Câu 3, 4", "V1 TH9", "Chưa chọn được hệ thức, hoặc sai bản chất.", "Chọn đúng khi có gợi ý, biến đổi hoặc đổi đơn vị còn sai.", "Tự giải đúng, ghi giả thiết, đủ đơn vị.", "Như mức 3; tìm và giải thích được lỗi trong lời giải của bạn."]]),
  ...rubric(3, "Phiếu phản tư (hoạt động 3.2)", [
    ["Câu 1", "T6", "Chỉ ghi “em đã hiểu”, không có bằng chứng.", "Nêu được điều thay đổi, bằng chứng còn chung chung.", "Dẫn được mô phỏng hoặc số liệu cụ thể làm thay đổi cách hiểu.", "Như mức 3; so sánh cách hiểu trước và sau khi học chương."],
    ["Câu 2", "TH3", "Chưa có kế hoạch.", "Có kế hoạch nhưng thiếu thời gian hoặc cách ôn.", "Nêu rõ phần cần ôn, cách ôn, thời gian.", "Như mức 3; có cách tự kiểm tra và phương án điều chỉnh."]]),
  ...rubricTuHoc(4, [["TH1", "Mục tiêu ôn tập ghi trong vở"], ["TH3", "Câu 2 của phản tư"], ["TH9", "Lời giải đã sửa sau khi kiểm tra chéo"]]),
  ...cuoi(1),
];
