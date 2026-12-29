/** Chương 3 của đề cương. Các bảng lấy từ phương án thực nghiệm (scripts/giao-an/phuong-an.mjs) để hai tài liệu không lệch nhau. */
import { THANH_PHAN } from "@/data/lessons/tu-hoc";
import { list, p } from "../giao-an/khung.mjs";
import { BANG } from "../giao-an/phuong-an.mjs";
import { cho, chuong, L, m2, m3, P, T, tenBang } from "./chung.mjs";

const B = ten => [BANG[ten](), p("", { after: 40 })];
export const chuong3 = () => [
  chuong(3, "THỰC NGHIỆM SƯ PHẠM"),
  cho("Chương này là kế hoạch. Chưa có lớp nào học thực nghiệm, nên mục 3.6 chỉ có bảng để trống. Không điền số giả định."),

  m2("3.1. Mục đích thực nghiệm sư phạm"),
  m3("3.1.1. Đánh giá tính khả thi của bộ học liệu và tiến trình lớp học đảo ngược"),
  P("Trả lời câu hỏi: trong điều kiện thật của một trường THPT, GV có dạy được theo tiến trình không, HS có làm được phần trước giờ học không, vướng ở đâu. Căn cứ: tỉ lệ hoàn thành từng tiết, mức thực hiện đúng kế hoạch, sự cố, nhật kí và phỏng vấn GV."),
  m3("3.1.2. Đánh giá tác động đến năng lực tự học của học sinh"),
  P("Đây là **kết quả chính**. Câu hỏi: sau khi loại ảnh hưởng của điểm ban đầu, điểm NLTH của lớp thực nghiệm có cao hơn lớp đối chứng không; thành tố nào thay đổi nhiều, thành tố nào không."),
  m3("3.1.3. Đánh giá kết quả học tập Vật lí hạt nhân như chỉ báo bổ trợ"),
  P("Câu hỏi: khi HS tự học nhiều hơn, kiến thức có bị hụt không. Điểm bài kiểm tra Vật lí không dùng thay cho điểm NLTH."),

  m2("3.2. Nhiệm vụ thực nghiệm sư phạm"),
  m3("3.2.1. Chuẩn bị kế hoạch, công cụ và điều kiện thực nghiệm"),
  ...L(["Có đủ ba điều kiện mới bắt đầu: giảng viên hướng dẫn duyệt năm giáo án và rubric; bộ công cụ đã qua thẩm định; nhà trường đồng ý bằng văn bản.", "Chọn cặp lớp, tập huấn GV 90 phút, phát thư ngỏ và phiếu đồng thuận, in phiếu và thẻ mã số."]),
  m3("3.2.2. Tổ chức dạy học ở nhóm thực nghiệm và nhóm đối chứng"),
  P("Hai lớp học cùng nội dung, cùng số tiết, cùng thứ tự bài, do cùng một GV dạy. Khác nhau ở cách học (bảng 3.1)."),
  tenBang("3.1", "Khác nhau giữa hai lớp"), ...B("khac"),
  m3("3.2.3. Thu thập dữ liệu trước, trong và sau can thiệp"),
  P("Trước: nhiệm vụ tự học TH, phiếu TB, bài VL. Trong: bảng kiểm, phiếu quan sát, phiếu sản phẩm, dữ liệu trên web, nhật kí GV. Sau: TH, TB, VL với đề đổi chéo, phiếu HL, phỏng vấn. Mỗi loại dữ liệu có người phụ trách, nơi lưu và bản sao."),
  m3("3.2.4. Xử lí, phân tích và đối chiếu kết quả"),
  P("Chấm mù, nhập hai lần, phân tích theo kế hoạch đã viết trước (bảng 3.8). Số liệu cho biết có thay đổi hay không; quan sát và phỏng vấn giúp giải thích vì sao. Chỗ nào hai nguồn không khớp thì nêu ra."),

  m2("3.3. Đối tượng, địa bàn, thời gian và nội dung thực nghiệm"),
  m3("3.3.1. Đối tượng và địa bàn thực nghiệm"),
  P("Dự kiến tại Trường THPT Trần Hưng Đạo, Thành phố Hồ Chí Minh, chờ nhà trường chấp thuận. Tính theo cặp lớp có sẵn, không xếp lại HS. Tiêu chí chọn cặp, theo thứ tự ưu tiên:"),
  ...list(["Cùng một GV Vật lí dạy cả hai lớp.", "Cùng nhóm môn lựa chọn, cùng số tiết Vật lí mỗi tuần.", "Điểm trung bình Vật lí học kì I chênh không quá 0,5; sĩ số chênh không quá 5 em.", "Thời khoá biểu cho phép hai lớp học cùng một bài trong cùng tuần."], { numbered: true, ref: "so12" }),
  P("Chọn xong cặp lớp mới tung đồng xu để biết lớp nào là thực nghiệm, có GV chứng kiến và ghi biên bản. Một cặp lớp 40 em mỗi lớp chỉ đủ phát hiện chênh lệch khá lớn (d từ khoảng 0,63, mức ý nghĩa 0,05, lực thống kê 0,80); hai cặp phát hiện được từ khoảng 0,44. Vì vậy nên xin cặp thứ hai, và dù có hai cặp thì kết luận vẫn là bước đầu."),
  m3("3.3.2. Thời gian và nội dung can thiệp"),
  tenBang("3.2", "Lịch thực nghiệm dự kiến, học kì II năm học 2026–2027"), ...B("lich"),
  P("Tổng bảy tuần, trong khung 6–8 tuần của thuyết minh. Khi nộp đơn phải hỏi nhà trường ba thứ: phân phối chương trình, lịch nghỉ Tết, và lịch kiểm tra định kì. Từ ngày 01/12/2026, một số môn của lớp 12 kiểm tra theo đề chung do Sở GD-ĐT xây dựng (Bộ GD-ĐT, 2026); tuần hậu kiểm cần tránh trùng các ngày ấy."),
  m3("3.3.3. Giáo viên thực nghiệm và điều kiện tổ chức dạy học"),
  ...L(["GV của trường dạy cả hai lớp. Nhóm nghiên cứu lo học liệu, kĩ thuật, quan sát và chấm; không dạy thay nếu trường không yêu cầu.", "Lớp học cần một máy chiếu. Hai HS chung một điện thoại hoặc máy tính là đủ; không có máy thì dùng phiếu giấy.", "Điểm của bài đo không tính vào điểm học tập. Việc kiểm tra, đánh giá chính thức vẫn theo quy định của nhà trường."]),

  m2("3.4. Thiết kế và phương pháp thực nghiệm"),
  m3("3.4.1. Thiết kế bán thực nghiệm tiền kiểm – hậu kiểm có nhóm đối chứng"),
  tenBang("3.3", "Thiết kế"), ...B("nhom"),
  P("O là lần đo, X là tác động. Kèm theo là nghiên cứu trường hợp: mỗi lớp thực nghiệm chọn trước ba em (khá giỏi, trung bình, cần hỗ trợ), theo dõi qua cả năm bài, như cách làm của Nguyen và cộng sự (2020)."),
  m3("3.4.2. Biến tác động, biến kết quả và các yếu tố cần kiểm soát"),
  tenBang("3.4", "Biến và cách kiểm soát"), ...B("bien"),
  m3("3.4.3. Quy trình triển khai can thiệp"),
  tenBang("3.5", "Công cụ thu dữ liệu"), ...B("congCu"),
  P("Trong mỗi lớp, nửa số em làm đề A trước, đề B sau; nửa kia ngược lại. Câu hỏi trong bài đo không trùng câu nào HS đã luyện trên web, để lớp thực nghiệm không có lợi thế quen đề."),
  tenBang("3.6", "Thẩm định công cụ trước khi dùng"), ...B("thamDinh"),
  P("Ngưỡng ICC 0,75 theo hướng dẫn của Koo và Li (2016). Quy trình bốn bước theo luận án của Trần Thị Hương Xuân (2026). Nhóm thử 10–15 em là nhỏ, nên độ khó và độ phân biệt chỉ dùng để phát hiện câu bất thường."),

  m2("3.5. Tiến trình tổ chức thực nghiệm và thu thập dữ liệu"),
  m3("3.5.1. Giai đoạn trước thực nghiệm"), ...B("truoc"),
  m3("3.5.2. Giai đoạn trong thực nghiệm"), P("Tiết nào cũng làm theo cùng một trình tự:"), ...B("trong"),
  m3("3.5.3. Giai đoạn sau thực nghiệm"), ...B("sau"),
  tenBang("3.7", "Năm mức triển khai, phòng khi không đủ điều kiện"), ...B("mucTrienKhai"),
  P("Hơn ba mươi tình huống cụ thể (trường cắt tiết, HS không làm phần trước giờ, mất mạng, mất dữ liệu, lộ danh tính…) và cách xử lí nằm trong tệp Phương án thực nghiệm sư phạm, mục VII."),

  m2("3.6. Kết quả thực nghiệm"),
  cho("Tất cả các bảng trong mục này để trống. Chỉ điền từ số liệu thật; em nào thiếu dữ liệu thì để trống và ghi lí do."),
  tenBang("3.8", "Kế hoạch phân tích bằng SPSS, viết trước khi có số liệu"), ...B("spss"),
  m3("3.6.1. Kết quả kiểm tra mức tương đương trước thực nghiệm"), ...B("tuongDuong"),
  m3("3.6.2. Kết quả phát triển năng lực tự học"), ...B("ketQua"),
  tenBang("3.9", "Tỉ lệ HS theo mức năng lực tự học"), ...T([4.5, 3, 3, 3, 3], [["Lớp, lần đo", "Yếu", "Trung bình", "Khá", "Tốt"], ...["Thực nghiệm, trước", "Thực nghiệm, sau", "Đối chứng, trước", "Đối chứng, sau"].map(x => [x, "", "", "", ""])], { fixedHeight: .7 }),
  cho(`Viết theo bốn thành tố: ${Object.values(THANH_PHAN).map(t => t.toLowerCase()).join("; ")}. Mỗi thành tố một đoạn: số liệu nói gì, quan sát và phỏng vấn có khớp không, trích một minh chứng đã ẩn tên.`),
  m3("3.6.3. Kết quả học tập nội dung Vật lí hạt nhân"),
  ...T([5.5, 2.75, 2.75, 2.75, 2.75], [["Bài VL (thang 10)", "Thực nghiệm", "Đối chứng", "Chênh lệch đã hiệu chỉnh", "p; Hedges’ g"], ...["Trung bình (độ lệch chuẩn), trước", "Trung bình (độ lệch chuẩn), sau", "Số em tham gia đủ hai lần"].map(x => [x, "", "", "", ""])], { fixedHeight: .7 }),
  m3("3.6.4. Kết quả về mức độ sử dụng học liệu và phản hồi của giáo viên, học sinh"),
  ...T([6.5, 10], [["Nguồn", "Trình bày"], ["Dữ liệu trên web, từng bài", ""], ["Tỉ lệ em xem hết phim, làm đủ phần trước giờ", ""], ["Số lần nhờ gợi ý, so giữa bài đầu và bài cuối", ""], ["Phiếu HL của HS", ""], ["Phỏng vấn HS, GV; nhật kí GV", ""]], { fixedHeight: .7 }),
  m3("3.6.5. Bàn luận kết quả thực nghiệm"),
  cho("Viết sau khi có kết quả, trả lời ba câu: kết quả giống hay khác các nghiên cứu ở mục 1.1; điều gì trong tiến trình có thể giải thích kết quả; kết quả nào trái với giả thuyết."),
  m3("3.6.6. Hạn chế của thực nghiệm và điều kiện áp dụng"),
  P("Những hạn chế đã biết từ thiết kế, sẽ bổ sung hạn chế phát sinh khi làm thật:"),
  ...L(["Số lớp ít, HS trong một lớp ảnh hưởng lẫn nhau, nên không suy rộng cho HS cả nước.", "Lớp có sẵn, không chia ngẫu nhiên từng HS; có thể còn khác biệt không đo được.", "Lớp thực nghiệm có phần học trước ở nhà, nên phải hỏi thời gian tự học của cả hai lớp.", "Thực nghiệm đánh giá cả gói học liệu và tiến trình, không tách được riêng phần của AI.", "Bảy tuần là ngắn để hình thành một năng lực; kết quả cho thấy sự thay đổi bước đầu."]),

  m2("3.7. Kết luận Chương 3"),
  P("Chương 3 đã chuẩn bị đủ thiết kế, lịch, công cụ, cách phân tích và phương án dự phòng cho thực nghiệm. Phần kết quả chờ số liệu thật. Khi có số liệu, kết luận sẽ trả lời lần lượt ba mục đích ở mục 3.1 và nói rõ giả thuyết được ủng hộ tới mức nào."),
];
