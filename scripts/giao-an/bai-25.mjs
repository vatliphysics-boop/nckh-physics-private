/** Kế hoạch bài dạy bài 25. Bài tập về vật lí hạt nhân, 1 tiết. */
import { daiGiang, daiPhim, giaoAn, mucDuDoan, mucNhanh, mucQuiz, phieuDanDo, phieuHocTap, phutPhim, table, TRO_LI, tuDanhGia } from "./khuon.mjs";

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

export const bai = {
  so: 25, ten: "Bài tập về vật lí hạt nhân", trang: "119–122", thoigian: "1 tiết trên lớp, khoảng 20 phút trước giờ học, 20 phút sau giờ học",
  yc: ["YC11", "YC12"],
  vatLi: {
    N1: "Trình bày được định luật phóng xạ, chu kì bán rã và nguyên tắc xác định tuổi bằng carbon-14; hệ thống được kiến thức của chương.",
    N2: "Đọc được chu kì bán rã từ đồ thị H(t).",
    N4: "Giải thích được vì sao phải trừ phông nền trước khi tính.",
    T1: "Nhận ra vấn đề: số liệu đo thật có sai số và phông nền, làm thế nào xác định được chu kì bán rã?",
    T2: "Nêu được dự đoán có lí do về khoảng giá trị của chu kì bán rã từ bảng số liệu.",
    T3: "Nêu được cách xử lí bảng số liệu đo.",
    T4: "Vẽ được đồ thị H(t) từ số liệu đo.",
    T6: "Nêu được nguyên nhân sai lệch của số liệu; nhìn lại được điều làm thay đổi cách hiểu trong cả chương.",
    V1: "Vận dụng được x = x₀e^(–λt) khi thời gian không bằng số nguyên lần chu kì bán rã.",
    V2: "Giải thích và tính được thời gian chiếu xạ khi nguồn đã yếu đi.",
  },
  tuHoc: { TH1: "Viết được mục tiêu ôn tập và cách tự biết đã đạt mục tiêu.", TH3: "Lập được kế hoạch ôn tập có thời gian.", TH9: "Tìm và sửa được bước sai trong lời giải.", TH10: "Đặt được câu hỏi cụ thể, kèm cách đã thử." },
  hopTac: "Làm đúng vai trong nhóm và trong đội chơi; kiểm tra chéo, góp ý có căn cứ.",
  phamChat: ["Trung thực: giữ nguyên số liệu đo, kể cả điểm lệch khỏi đường lí thuyết (hoạt động 2.2).", "Chăm chỉ: tự xác định phần còn yếu và ôn theo kế hoạch (hoạt động 1.2, 3.2)."],
  hinh: ["Phim “Vụ án mẩu gỗ cổ”, dừng lại để hỏi", "Đồ thị từ số đo ở Bảng 25.1", "Bảng câu hỏi của trò chơi ôn tập"],
  gv: ["Bài học số “Bài 25” trên web của đề tài; GV tạo link lớp ở mục Giáo viên và gửi HS qua Zalo.", `Trước giờ học: video “Vụ án mẩu gỗ cổ” (${daiPhim("B25")}, 4 câu hỏi nhúng); quiz ôn 6 câu, mỗi câu thuộc một bài trong chương.`, "Trong giờ học: Bảng 25.1 SGK dạng tệp để vẽ bằng Excel hoặc Google Sheets; trò chơi “Đấu trường hạt nhân” 15 câu; máy chiếu; PHT số 1.", `Sau giờ học: bài tập chiếu xạ, quiz phân nhánh ôn chương, phiếu phản tư; bài giảng có lời (${daiGiang("B25")}) để ôn lại, không bắt buộc.`, TRO_LI, "Dự phòng khi thiếu máy hoặc mất mạng: vẽ đồ thị trên lưới in sẵn trong PHT số 1; GV đọc câu hỏi trò chơi từ phụ lục."],
  hs: ["Hoàn thành Phiếu dặn dò trước khi đến lớp.", "SGK, thước, máy tính cầm tay; điện thoại hoặc máy tính, hai HS dùng chung một máy."],
  tiet: ["Số liệu đo và bài toán thực tiễn"],
  hoatDong: [
    { so: "1.1", ten: "Xác định vấn đề và nêu dự đoán", phut: 5, pha: 1, loai: "Mở đầu", kt: "Đặt câu hỏi, dự đoán có lí do", sp: "Câu mục tiêu tự học, phiếu dự đoán",
      muctieu: ["T1. Nhận ra vấn đề khi xử lí số liệu đo thật.", "T2. Nêu được dự đoán có lí do.", "TH1. Viết được mục tiêu ôn tập."],
      noidung: "HS viết mục tiêu ôn tập, xem Bảng 25.1 và trả lời Phiếu dự đoán (mục I, II của Phiếu dặn dò).",
      phieu: phieuDanDo(25, "Bài tập về vật lí hạt nhân", ["**I.** Mở link bài học, nhập lớp và mã số của em (không ghi họ tên). (TH1) Đặt mục tiêu trên web (1 phút): chọn điều em muốn chắc nhất ở bài này và ghi cách em tự biết mình đạt. (TH1) Ghi vào vở mục tiêu ôn tập và cách em tự biết đã đạt mục tiêu.", "**II.** Xem Bảng 25.1 (SGK trang 121) về độ phóng xạ H của một nguồn theo thời gian, trả lời Phiếu dự đoán (4 phút):", BANG_25_1(), "- (T2) Chu kì bán rã của nguồn nằm trong khoảng nào: dưới 30 giây, từ 30 đến 60 giây, hay từ 60 đến 120 giây? Nêu lí do.", "- (T1) Nối tám điểm đo, em nghĩ chúng nằm đúng trên một đường cong không? Vì sao?",
        `**III.** Xem video “Vụ án mẩu gỗ cổ” (${phutPhim("B25")} phút), trả lời bốn câu hỏi ở các điểm dừng.`, "**IV.** Làm quiz ôn 6 câu (8 phút). Câu nào sai thì ghi lại tên bài cần ôn.", "**V.** Gửi cho GV (3 phút): (TH10) điều em chưa rõ, em đã thử hiểu bằng cách nào? (T3) Từ bảng số đo ở mục II, em làm thế nào để đọc ra chu kì bán rã?", "**VI.** Thời hạn: trước ……… giờ, ngày ……………. Nhóm trưởng nhắc các bạn làm đúng hạn. Ghi 1–2 câu còn thắc mắc vào vở để hỏi trên lớp. Không có máy: đọc SGK trang 119–122 và làm phiếu tự học bản giấy."]),
      sanpham: ["Phiếu dự đoán có lí do, ví dụ: từ 151 Bq xuống 85 Bq mất 30 giây, xuống 55 Bq mất 60 giây, nên chu kì bán rã nằm trong khoảng 30 đến 60 giây."],
      giao: "GV gửi link bài học và Phiếu dặn dò qua nhóm lớp trước 2–3 ngày.", lam: "HS viết mục tiêu, trả lời Phiếu dự đoán, nêu lí do. Hệ thống lưu câu trả lời đầu tiên để đối chiếu ở hoạt động 2.2.", baocao: "GV xem dự đoán của cả lớp trên bảng tổng hợp.", ketluan: "GV chưa công bố đáp án, chỉ nêu vấn đề của bài: làm thế nào xác định được chu kì bán rã từ số liệu đo có sai số?" },
    { so: "1.2", ten: "Tự học về carbon-14, phông nền; ôn kiến thức của chương", phut: TU_HOC, pha: 1, loai: "Hình thành kiến thức mới, luyện tập", pp: "Tự học có hướng dẫn (trực tuyến), dạy học trực quan", kt: "Video có câu hỏi dừng", sp: "Câu trả lời ở 4 điểm dừng, kết quả quiz, danh sách bài cần ôn",
      muctieu: ["N1. Trình bày được nguyên tắc xác định tuổi bằng carbon-14.", "N4. Giải thích được vì sao phải trừ phông nền."], noidung: "HS xem video, trả lời ở từng điểm dừng; làm quiz ôn 6 câu (mục III, IV của Phiếu dặn dò).",
      sanpham: ["Khi cây chết, gỗ không lấy thêm carbon nên lượng carbon-14 chỉ còn giảm do phân rã; đo phần còn lại thì tính được tuổi.", "Máy đếm luôn ghi nhận phông phóng xạ tự nhiên, phải trừ phông nền trước khi tính."],
      giao: "HS thực hiện mục III, IV của Phiếu dặn dò (nhiệm vụ cá nhân).", lam: "HS trả lời câu hỏi thì video chạy tiếp, xem hết video thì web mới mở bước sau; làm quiz, ghi lại tên bài còn yếu.", baocao: "GV xem bảng tổng hợp để biết HS nào chưa xem hết phim, bài nào HS còn yếu, chọn thứ tự câu hỏi cho trò chơi ở hoạt động 2.4.", ketluan: "Hệ thống phản hồi ngay sau từng câu; GV chọn lỗi phổ biến để chữa trên lớp." },
    { so: "1.3", ten: "Đặt câu hỏi, đề xuất cách giải quyết", phut: 3, pha: 1, loai: "Mở đầu", kt: "Đặt câu hỏi", sp: "Câu hỏi của HS, đề xuất cách xử lí số liệu",
      muctieu: ["T3. Nêu được cách xử lí bảng số liệu đo.", "TH10. Đặt được câu hỏi cụ thể."], noidung: "HS viết điều còn chưa rõ và đề xuất cách đọc chu kì bán rã từ bảng số đo (mục V của Phiếu dặn dò).",
      sanpham: ["Câu hỏi có kèm cách đã thử. Đề xuất, ví dụ: vẽ đồ thị rồi tìm lúc độ phóng xạ còn 75,5 Bq."],
      giao: "HS thực hiện mục V của Phiếu dặn dò.", lam: "HS viết và gửi trên web.", baocao: "GV đọc trên bảng tổng hợp, chọn một câu hỏi cho hoạt động 2.1.", ketluan: "Hướng giải quyết: vẽ đồ thị H(t) từ bảng số liệu và đọc thời gian để độ phóng xạ còn một nửa." },

    { so: "2.1", ten: "Tổng kết kiến thức tự học", phut: 3, pha: 2, tiet: 1, loai: "Mở đầu", pp: "Đàm thoại gợi mở", kt: "Đặt câu hỏi", sp: "Phiếu tự đánh giá, hệ thức viết trên bảng",
      muctieu: "N1. Trình bày lại được định luật phóng xạ và chu kì bán rã.", noidung: "HS tự đánh giá kết quả tự học, viết lại định luật phóng xạ.", phieu: tuDanhGia(TU_DANH_GIA),
      sanpham: ["Phiếu tự đánh giá; hệ thức x = x₀e^(–λt) và λ = ln2/T."],
      giao: "HS điền Phiếu tự đánh giá. GV mời một HS viết lại định luật phóng xạ.", lam: "HS tự đánh giá (1 phút), cả lớp viết hệ thức vào vở.", baocao: "Lớp nhận xét hệ thức trên bảng; GV giải đáp một câu hỏi HS đã gửi trước.", hotro: "HS chưa làm phần trước giờ thì ghép cặp với bạn đã làm, nghe bạn kể lại.", nhanxet: "GV nhận xét kết quả tự học của lớp qua Phiếu tự đánh giá và hệ thức trên bảng", ketluan: "Nhiệm vụ của tiết: áp dụng định luật phóng xạ cho số liệu đo thật." },
    { so: "2.2", ten: "Xác định chu kì bán rã từ số liệu đo", phut: 16, pha: 2, tiet: 1, loai: "Luyện tập", pp: "Dạy học khám phá, dạy học hợp tác", kt: "Chia nhóm theo vai", sp: "PHT số 1, phần A; đồ thị H(t)",
      muctieu: ["T4. Vẽ được đồ thị từ số liệu đo.", "N2. Đọc được chu kì bán rã.", "T6. Nêu được nguyên nhân sai lệch.", "HT. Làm đúng vai vẽ, đọc, tính hoặc kiểm tra trong nhóm."], noidung: "Nhóm 4 HS vẽ đồ thị H(t) từ Bảng 25.1, đọc T và nhận xét điểm lệch (phần A của PHT số 1).", phieu: phieuHocTap(1, PHT[1]),
      sanpham: ["**Câu 1.** Đồ thị là đường cong trơn, đủ nhãn trục; T khoảng 39 s, chấp nhận 36–42 s.", "**Câu 2.** Từ 120 s trở đi, các điểm nằm cao hơn đường lí thuyết, lệch nhiều nhất ở 180 s (đo 22 Bq, lí thuyết khoảng 6 Bq). Nguyên nhân có thể có: chưa trừ phông nền, nguồn lẫn chất phóng xạ khác phân rã chậm hơn, sai số khi số đếm nhỏ."],
      giao: "Phát PHT số 1; phân công vẽ, đọc, tính, kiểm tra. Nhóm có máy vẽ bằng Excel hoặc Google Sheets, nhóm khác vẽ tay.", lam: "HS vẽ tám điểm, kẻ mức 75,5 Bq, đọc T (9 phút). GV gợi hỏi: “Nối thẳng từng đoạn hay vẽ đường cong trơn? Vì sao?”.", baocao: "Các nhóm ghi giá trị T lên bảng, so sánh. GV hỏi thêm: “Từ 120 s đến 240 s độ phóng xạ mới giảm một nửa. Vì sao T đọc ở đoạn sau lớn hơn đoạn đầu?”.", nhanxet: "GV đánh giá đồ thị và cách giải thích các điểm lệch, khen nhóm ghi đủ số liệu" },
    { so: "2.3", ten: "Bài toán mẩu gỗ cổ và nguồn xạ trị", phut: 12, pha: 2, tiet: 1, loai: "Luyện tập, vận dụng", pp: "Dạy học giải quyết vấn đề", kt: "Kiểm tra chéo, gợi ý theo bậc", sp: "PHT số 1, phần B",
      muctieu: ["V1. Vận dụng được x = x₀e^(–λt) khi thời gian không bằng số nguyên lần chu kì bán rã.", "TH9. Sửa lời giải."], noidung: "HS giải hai bài toán ở phần B của PHT số 1, ghi giả thiết: máy đếm được mọi phân rã, không có phông nền.",
      sanpham: ["**Câu 3.** H = 240 : 60 = 4 Bq; N = H/λ ≈ 1,043·10¹² hạt; t = T·log₂(1,255 : 1,043) ≈ 1 530 năm.", "**Câu 4.** 0,93 = 2^(–t/T); t ≈ 0,555 năm ≈ 6,7 tháng."],
      giao: "Nửa lớp làm câu 3, nửa lớp làm câu 4.", lam: "HS giải (6 phút); GV gợi ý theo bậc: “Độ phóng xạ giảm 7% thì còn lại bao nhiêu phần trăm?”.", baocao: "Hai nửa lớp đổi phiếu, kiểm tra chéo và chỉ ra dòng sai cho bạn.", nhanxet: "GV đánh giá lời giải đã sửa, nhận xét việc kiểm tra chéo" },
    { so: "2.4", ten: "Trò chơi ôn tập chương", phut: 14, pha: 2, tiet: 1, loai: "Luyện tập", pp: "Trò chơi học tập", kt: "Chia đội, hỏi đáp nhanh", sp: "Bảng điểm, ba lỗi thường gặp của lớp",
      muctieu: ["N1. Hệ thống được kiến thức về cấu trúc hạt nhân, năng lượng liên kết, phóng xạ và ứng dụng.", "HT. Bàn với đội trước khi trả lời, giải thích được cho bạn."], noidung: "Các đội trả lời câu hỏi thuộc năm chủ đề của trò chơi “Đấu trường hạt nhân” trên web.",
      sanpham: ["Bảng điểm các đội; ba câu nhiều đội trả lời sai kèm lí do sai. Đáp án 15 câu ở phụ lục."],
      giao: "Chia 2–4 đội. Đội trả lời sai thì đội khác trả lời. Ưu tiên chủ đề lớp còn yếu.", lam: "Các đội luân phiên trả lời và giải thích trong 20 giây; 8–10 câu trong 10 phút.", baocao: "GV ghi lại ba câu nhiều đội trả lời sai; HS nêu vì sao sai.", hotro: "Đội trả lời đúng mà chưa giải thích được thì mời đội khác bổ sung.", nhanxet: "GV công bố điểm các đội, nhận xét cách phối hợp trong đội", ketluan: "GV giao nhiệm vụ sau giờ học." },

    { so: "3.1", ten: "Bài tập chiếu xạ và quiz ôn chương", phut: 13, pha: 3, loai: "Luyện tập, vận dụng", kt: "Quiz phân nhánh có phản hồi", sp: "Lời giải, điểm quiz, phần cần ôn",
      muctieu: ["V2. Giải thích và tính được thời gian chiếu xạ khi nguồn đã yếu đi.", "N1. Củng cố kiến thức của chương."], noidung: ["HS làm bài tập (6 phút) và quiz phân nhánh ôn bốn bài (7 phút) trên web.", "(V2) Tháng 1/2022, chiếu xạ một xe thuốc đông y mất 150 phút. Trung tâm vẫn dùng nguồn ⁶⁰Co ấy, T = 5,3 năm. Tháng 6/2024 (sau 29 tháng), chiếu lượng thuốc như vậy mất bao nhiêu phút?"],
      sanpham: ["Độ phóng xạ còn 2^(–29/63,6) ≈ 0,729 lần, thời gian chiếu 150 : 0,729 ≈ 206 phút. Kết quả quiz theo bốn bài."],
      giao: "GV giao nhiệm vụ cá nhân trên web cuối tiết.", lam: "HS giải bài, nhập đáp số; làm quiz, sai thì xem học liệu bù rồi làm câu thứ hai.", baocao: "GV xem bảng tổng hợp theo bốn bài.", ketluan: "Nguồn yếu đi thì phải chiếu lâu hơn để đạt cùng liều. GV giao bài ôn riêng theo nhóm lỗi." },
    { so: "3.2", ten: "Ghi sổ lỗi, phản tư và lập kế hoạch ôn tập", phut: 7, pha: 3, loai: "Vận dụng, tự đánh giá", pp: "Tự học có hướng dẫn, HS tự đánh giá", kt: "Ghi sổ lỗi, viết phản tư", sp: "Sổ lỗi, phiếu phản tư, kế hoạch ôn tập",
      muctieu: ["T6. Nhìn lại quá trình học cả chương.", "TH3. Lập được kế hoạch ôn tập có thời gian."], noidung: ["HS mở Sổ lỗi trên web: chọn một câu từng trả lời sai, ghi nguyên nhân và cách nhận ra lần sau. Sau đó đối chiếu mục tiêu đã đặt, đọc lại dự đoán ở hoạt động 1.1 và viết phản tư:", "1. (T6) Trong cả chương, mô phỏng hoặc số liệu nào làm thay đổi cách hiểu của em nhiều nhất?", "2. (TH3) Trước bài kiểm tra, em sẽ ôn phần nào trước, bằng cách nào, trong bao lâu?"],
      sanpham: ["Sổ lỗi có một lỗi đã sửa, ví dụ: “Em đọc chu kì ở đoạn cuối đồ thị nên lệch nhiều. Lần sau em đọc ở đoạn đầu và trừ phông nền.”", "Bài phản tư 5–7 dòng và kế hoạch ôn tập có phần cần ôn, cách ôn, thời gian."],
      giao: "GV giao câu hỏi phản tư trên web.", lam: "HS ghi sổ lỗi, viết phản tư rồi nộp trên web, tự đánh giá mức độ của bản thân. Nhật kí tự học tự gom lại các phần này.", baocao: "GV đối chiếu với phản tư ở bài 21 để nhận xét sự tiến bộ của HS.", ketluan: "GV phản hồi kế hoạch ôn tập, nhắc HS chỉnh lại phần chưa có thời gian cụ thể." },
  ],
  rubric: [
    { ten: "Nhiệm vụ trước khi đến lớp (hoạt động 1.1, 1.2, 1.3)", hd: ["1.1", "1.2", "1.3"], dong: [
      ["T1", "Nhận xét tám điểm đo (mục II)", "Trả lời có hoặc không, không nêu lí do.", "Nêu lí do chung chung.", "Nêu được số liệu đo thật có sai số nên không nằm đúng trên một đường cong.", "Như mức 3; nêu được một nguyên nhân, ví dụ phông nền."],
      ["T2", "Dự đoán chu kì bán rã có lí do (mục II)", ...mucDuDoan("số liệu trong Bảng 25.1")],
      ["N1", "Trả lời quiz ôn sáu câu của chương", ...mucQuiz],
      ["N4", "Trả lời câu hỏi về phông nền ở điểm dừng", "Cho rằng không cần làm gì, hoặc bỏ qua câu hỏi.", "Nêu “trừ đi” sau khi xem giải thích.", "Nêu đúng phải đo riêng phông nền rồi trừ khỏi số đếm.", "Như mức 3; giải thích điều gì sai nếu quên trừ."],
      ["T3", "Đề xuất cách đọc T từ bảng số đo (mục V)", "Chưa nêu được cách làm.", "Nêu “vẽ đồ thị” nhưng chưa rõ đọc ở đâu.", "Nêu được: vẽ H(t), tìm thời gian để H còn một nửa.", "Như mức 3; nêu cách kiểm tra lại bằng một cặp điểm khác."],
      ["TH1", "Mục tiêu ôn tập đặt trên web hoặc ghi vở (mục I)"], ["TH10", "Câu hỏi gửi trước giờ, số lần hỏi trợ lí"]] },
    { ten: "Số liệu đo và bài toán thực tiễn (hoạt động 2.1, 2.2, 2.3, 2.4; PHT số 1)", hd: ["2.1", "2.2", "2.3", "2.4"], dong: [
      ["N1", "Viết lại định luật phóng xạ", { o: "2.1" }, "Chưa viết được hệ thức.", "Viết được khi có gợi ý, còn nhầm λ với T.", "Tự viết đúng hệ thức và λ = ln2/T.", "Như mức 3; nói được ý nghĩa của từng đại lượng."],
      ["N1", "Trả lời câu hỏi trong trò chơi", { o: "2.4" }, "Trả lời sai phần lớn câu hỏi của đội.", "Trả lời đúng nhưng chưa giải thích.", "Trả lời đúng và giải thích được trong 20 giây.", "Như mức 3; chỉ ra được vì sao phương án khác sai."],
      ["T4", "Vẽ đồ thị từ số liệu đo (câu 1)", "Chưa vẽ được đồ thị, hoặc sai trục, sai tỉ lệ.", "Vẽ được các điểm nhưng nối gấp khúc hoặc thiếu nhãn.", "Vẽ đúng đường cong trơn, đủ nhãn trục và đơn vị.", "Như mức 3; giữ nguyên và đánh dấu được điểm lệch."],
      ["N2", "Đọc chu kì bán rã (câu 1)", "Chưa biết đọc ở mức nào.", "Đọc được khi có gợi ý, T còn sai nhiều.", "Tự đọc được T trong khoảng 36–42 s.", "Như mức 3; kiểm tra lại T bằng một cặp điểm khác trên đồ thị."],
      ["T6", "Nêu nguyên nhân sai lệch (câu 2)", "Không nhận ra điểm lệch, hoặc sửa số liệu.", "Chỉ ra điểm lệch, chưa nêu được nguyên nhân.", "Nêu được một nguyên nhân hợp lí (phông nền, sai số đếm).", "Như mức 3; đề xuất được cách đo để giảm sai lệch."],
      ["V1", "Giải bài toán thực tiễn (câu 3, 4)", "Chưa chọn được hệ thức, hoặc sai bản chất.", "Chọn đúng khi có gợi ý, biến đổi hoặc đổi đơn vị còn sai.", "Tự giải đúng, ghi giả thiết, đủ đơn vị.", "Như mức 3; ước lượng được kết quả trước khi tính."],
      ["TH9", "Lời giải đã sửa sau khi kiểm tra chéo", ["Không sửa, hoặc sửa không có căn cứ.", "Sửa được đáp án nhưng không nêu lí do.", "Sửa đúng bước sai và giải thích nguyên nhân.", "Như mức 3; nêu cách kiểm tra để lần sau không lặp lại."]], ["HT", "Làm đúng vai trong nhóm, trong đội chơi", "Không nhận việc trong nhóm, để đội trả lời thay.", "Làm phần của mình khi được nhắc, ít trao đổi trước khi trả lời.", "Làm đúng vai vẽ, đọc, tính hoặc kiểm tra; bàn với đội trước khi trả lời.", "Như mức 3; giải thích lại được cho bạn vì sao đáp án đúng."]] },
    { ten: "Nhiệm vụ sau giờ học (hoạt động 3.1, 3.2)", hd: ["3.1", "3.2"], dong: [
      ["V2", "Bài tập chiếu xạ", "Chưa nêu được quan hệ giữa nguồn yếu đi và thời gian chiếu.", "Nêu được phải chiếu lâu hơn, tính còn sai.", "Tính đúng khoảng 206 phút, nêu được lí do.", "Như mức 3; nêu được khi nào nên thay nguồn."],
      ["N1", "Kết quả quiz phân nhánh ôn bốn bài", ...mucNhanh(4)],
      ["T6", "Nêu điều làm thay đổi cách hiểu (câu 1)", "Chỉ ghi “em đã hiểu”, không có bằng chứng.", "Nêu được điều thay đổi, bằng chứng còn chung chung.", "Dẫn được mô phỏng hoặc số liệu cụ thể làm thay đổi cách hiểu.", "Như mức 3; so sánh cách hiểu trước và sau khi học chương."],
      ["TH3", "Kế hoạch ôn tập (câu 2)", ["Chưa lập được kế hoạch, hoặc chỉ ghi “ôn hết”.", "Nêu được phần cần ôn nhưng thiếu thời gian hoặc cách ôn.", "Có thứ tự, thời gian và cách ôn cho từng phần.", "Như mức 3; ưu tiên phần hay sai theo kết quả quiz, có cách tự kiểm tra."]]] },
  ],
};
export const build = () => giaoAn(bai);
