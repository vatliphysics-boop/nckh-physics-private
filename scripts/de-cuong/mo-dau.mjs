/** Phần mở đầu của đề cương, theo đúng tên mục trong mẫu đề tài của giảng viên hướng dẫn. */
import { h1, h2, h3, list } from "../giao-an/khung.mjs";
import { L, P, soMonRieng, T, tenBang, tongPhim } from "./chung.mjs";

export const moDau = () => [
  h1("MỞ ĐẦU"),
  h2("1. Lí do chọn đề tài"),
  h3("1.1. Yêu cầu phát triển năng lực tự học trong giáo dục phổ thông"),
  P("Chương trình giáo dục phổ thông (GDPT) 2018 xếp tự chủ và tự học vào nhóm năng lực chung mà môn học nào cũng phải góp phần hình thành (Bộ GD-ĐT, 2018a). Ở cấp THPT, học sinh (HS) cần biết xác định nhiệm vụ học tập, lập kế hoạch, chọn nguồn tài liệu, nhận ra và sửa sai sót của mình. Với HS lớp 12, năng lực này có ý nghĩa ngay trước mắt: các em phải tự ôn một khối lượng kiến thức lớn và sắp bước vào môi trường học tập không còn thầy cô kèm từng ngày."),
  P("Giao một đường link video hay một tập đề chưa phải là dạy tự học. HS chỉ học được cách tự học khi nhiệm vụ buộc các em đặt mục tiêu, tự thử, tự kiểm tra, chỉ ra được mình sai ở đâu rồi sửa lại, và khi giáo viên (GV) nhìn thấy những việc ấy để giúp đúng lúc."),
  h3("1.2. Tiềm năng của học liệu số và mô hình lớp học đảo ngược"),
  P("Học liệu số cho HS học theo nhịp của mình: dừng, xem lại, thử nhiều lần, được phản hồi ngay. Mô hình lớp học đảo ngược (LHĐN) đưa phần tiếp nhận kiến thức ra trước giờ học để dành thời gian trên lớp cho thảo luận, xử lí số liệu và vận dụng (Bergmann & Sams, 2012). Phân tích gộp 114 nghiên cứu cho thấy mô hình có tác động tích cực nhưng nhỏ tới kết quả học tập, lớn hơn khi không cắt giờ trên lớp và khi có câu hỏi kiểm tra ngắn (van Alten và cộng sự, 2019). Một phân tích gộp khác trên 198 nghiên cứu ghi nhận tác động ở mức trung bình, đồng thời cho rằng phần quan trọng là cơ hội học tập tích cực và giải quyết vấn đề (Strelan và cộng sự, 2020). Hai kết quả này đặt ra yêu cầu cho đề tài: học liệu phải gắn với nhiệm vụ, phải có cách biết HS đã chuẩn bị thật, và tiết học phải dùng đến phần chuẩn bị ấy."),
  h3("1.3. Tiềm năng của trí tuệ nhân tạo trong xây dựng và sử dụng học liệu số"),
  P("Trí tuệ nhân tạo (AI) tạo sinh giúp GV soạn nháp kịch bản, câu hỏi, gợi ý, mã mô phỏng nhanh hơn nhiều so với làm tay. Trong nước đã có nghiên cứu dùng AI để thiết kế một số dạng học liệu số (Lê Thanh Huy & Trần Văn Hưng, 2024), để tăng hứng thú học Vật lí (Nguyễn Thị Thu Thủy và cộng sự, 2026), để HS lớp 10 tự học Vật lí với trợ lí AI (Cao Thị Kim Thanh và cộng sự, 2026). Tuy vậy, AI có thể viết sai với giọng rất chắc chắn, và một đáp án có sẵn dễ làm HS bỏ qua phần suy nghĩ. UNESCO khuyến cáo con người phải giữ quyền kiểm chứng và quyết định (Miao & Holmes, 2023). Đề tài theo nguyên tắc đã ghi trong thuyết minh: AI hỗ trợ, GV kiểm duyệt, HS chịu trách nhiệm."),
  h3("1.4. Đặc điểm của nội dung chương “Vật lí hạt nhân” ở lớp 12"),
  P("Chương này khó học theo cách quen thuộc vì ba lẽ. //Thứ nhất//, đối tượng không nhìn thấy được, và HS phổ thông không làm thí nghiệm với nguồn phóng xạ. //Thứ hai//, quy luật mang tính thống kê: không ai đoán được lúc nào một hạt nhân phân rã, nhưng số hạt còn lại của cả mẫu lại tuân theo quy luật hàm mũ. //Thứ ba//, nhiều đại lượng dễ lẫn: khối lượng hạt nhân với khối lượng nguyên tử, năng lượng liên kết với năng lượng liên kết riêng, số hạt nhân với độ phóng xạ. Khảo sát 191 HS trung học và 29 giáo sinh ở Tây Ban Nha cho thấy người học có nhiều quan niệm sai về phóng xạ (Morales López & Tuzón Marco, 2022)."),
  P("Đó cũng là những chỗ học liệu số có lợi thế: mô phỏng chạy lại được nhiều lần, số liệu vẽ ngay thành đồ thị, phim kể được câu chuyện người ta đã tìm ra hạt nhân và phóng xạ như thế nào."),
  h3("1.5. Khoảng trống nghiên cứu"),
  P("Các công trình nhóm đã đọc phần lớn nối từng cặp yếu tố: LHĐN với kết quả học tập, LHĐN với tự học, học liệu số với một chủ đề Vật lí, AI với hứng thú học. Trong phạm vi tài liệu đã khảo sát, nhóm chưa thấy nghiên cứu nào gắn cả bốn yếu tố (học liệu số có AI hỗ trợ, LHĐN, năng lực tự học, Vật lí hạt nhân lớp 12) thành một tiến trình dạy học thống nhất. Còn hai câu hỏi cụ thể chưa có lời đáp rõ: AI nên giúp ở khâu nào của việc tự học và dừng ở đâu để không học thay HS; mỗi học liệu để lại minh chứng gì về năng lực tự học. Đề tài tập trung vào hai câu hỏi ấy."),
  P("Về phía người dạy, những bộ học liệu nhóm đã xem phần lớn được giao thành bài trọn gói, khó sửa cho hợp từng lớp. Đề tài chia học liệu thành món nhỏ để GV chọn, sửa và tự viết thêm, đồng thời giới thiệu các kiểu lớp học đảo ngược đã được nghiên cứu như gợi ý, không như quy định."),

  h2("2. Mục tiêu nghiên cứu"),
  h3("2.1. Mục tiêu tổng quát"),
  P("Xây dựng và sử dụng hiệu quả học liệu số có hỗ trợ trí tuệ nhân tạo trong tổ chức dạy học theo mô hình lớp học đảo ngược nhằm phát triển năng lực tự học của học sinh lớp 12 qua chủ đề “Vật lí hạt nhân”."),
  h3("2.2. Mục tiêu cụ thể"),
  ...list(["Hệ thống hoá cơ sở lí luận về học liệu số, trí tuệ nhân tạo trong giáo dục, lớp học đảo ngược và năng lực tự học.", "Khảo sát thực trạng sử dụng học liệu số, công cụ AI và tổ chức hoạt động tự học trong dạy học Vật lí lớp 12.", "Xây dựng khung năng lực tự học và các tiêu chí đánh giá năng lực tự học của học sinh.", "Xác định các nguyên tắc sử dụng AI an toàn, có kiểm soát trong dạy học Vật lí.", "Đề xuất quy trình xây dựng và sử dụng học liệu số có hỗ trợ AI trong dạy học Vật lí ở trường trung học phổ thông.", "Xây dựng hệ thống học liệu số có hỗ trợ AI cho chủ đề “Vật lí hạt nhân”.", "Thiết kế tiến trình dạy học theo mô hình lớp học đảo ngược có sử dụng học liệu số và trợ lí AI.", "Tổ chức thực nghiệm sư phạm để đánh giá tính khả thi và hiệu quả của giải pháp."], { numbered: true, ref: "so10" }),

  h2("3. Giả thuyết khoa học"),
  P("Nếu xây dựng được bộ học liệu số có hỗ trợ AI bảo đảm tính chính xác khoa học, tính sư phạm, khả năng cá nhân hoá, phản hồi kịp thời và an toàn dữ liệu; đồng thời tổ chức sử dụng theo tiến trình lớp học đảo ngược phù hợp, thì năng lực tự học của học sinh lớp 12 trong chủ đề “Vật lí hạt nhân” sẽ được phát triển."),
  P("Giả thuyết được kiểm chứng ở chương 3 bằng cách so điểm năng lực tự học của lớp thực nghiệm và lớp đối chứng sau khi loại ảnh hưởng của điểm ban đầu, kèm quan sát, sản phẩm học tập và phỏng vấn. Thực nghiệm đánh giá **cả gói** học liệu và tiến trình, nên không tách riêng được phần đóng góp của AI."),

  h2("4. Nhiệm vụ nghiên cứu"),
  ...list(["Tổng quan các nghiên cứu liên quan đến AI trong giáo dục, học liệu số, lớp học đảo ngược và năng lực tự học.", "Khảo sát thực trạng sử dụng học liệu số và AI của giáo viên, học sinh.", "Xây dựng khung năng lực tự học và bộ chỉ báo đánh giá.", "Xây dựng bộ tiêu chí đánh giá học liệu số có hỗ trợ AI.", "Phân tích nội dung và yêu cầu cần đạt của chủ đề “Vật lí hạt nhân”.", "Thiết kế hệ thống học liệu số.", "Thiết kế kế hoạch bài dạy theo mô hình lớp học đảo ngược.", "Thẩm định sản phẩm bằng ý kiến chuyên gia.", "Thử nghiệm quy mô nhỏ và điều chỉnh hệ thống.", "Tổ chức thực nghiệm sư phạm.", "Phân tích dữ liệu và đánh giá tác động."], { numbered: true, ref: "so11" }),

  h2("5. Đối tượng nghiên cứu và phạm vi nghiên cứu"),
  ...L(["**Đối tượng nghiên cứu:** quá trình tổ chức dạy học chủ đề Vật lí hạt nhân lớp 12 bằng học liệu số có hỗ trợ AI theo mô hình LHĐN; sự phát triển năng lực tự học (NLTH) của HS trong quá trình đó.", "**Khách thể nghiên cứu:** HS lớp 12 và GV Vật lí tại các trường THPT được chọn để khảo sát, thực nghiệm sư phạm.", "**Phạm vi nội dung:** trọn chương Vật lí hạt nhân (bài 21 đến bài 25, sách Vật lí 12 bộ Kết nối tri thức với cuộc sống), 15 yêu cầu cần đạt của Chương trình môn Vật lí.", "**Phạm vi khảo sát:** dự kiến 20–30 GV Vật lí và 150–250 HS lớp 12.", "**Phạm vi thực nghiệm:** tại Thành phố Hồ Chí Minh, tính theo **cặp lớp** (một lớp thực nghiệm, một lớp đối chứng). Cặp thứ nhất là bắt buộc, theo mục 10 của thuyết minh (01 trường, 02 lớp); cặp thứ hai làm thêm khi nhà trường đồng ý, theo mục 12.4 (hai lớp thực nghiệm, hai lớp đối chứng).", "**Giới hạn vai trò của AI:** hỗ trợ thiết kế, gợi ý, phản hồi sơ bộ, tổng hợp lỗi. GV kiểm duyệt nội dung, quyết định hoạt động dạy học và đánh giá. Không đưa thông tin nhận dạng của HS vào công cụ AI."]),

  h2("6. Phương pháp nghiên cứu"),
  P("Đề tài dùng phương pháp hỗn hợp: định lượng giữ vai trò chính, định tính giúp giải thích kết quả."),
  tenBang("0.1", "Phương pháp nghiên cứu"),
  ...T([4.3, 7.9, 4.3], [["Phương pháp", "Cách làm", "Dùng ở"], ["Nghiên cứu lí luận", "Phân tích văn bản chương trình, sách giáo khoa, các công trình trong và ngoài nước; mỗi nguồn được đối chiếu với trang của tạp chí", "Mục 1.1 đến 1.6"], ["Điều tra, khảo sát", "Phiếu hỏi trực tuyến hoặc giấy cho GV và HS, phỏng vấn ngắn", "Mục 1.7"], ["Nghiên cứu thiết kế giáo dục (McKenney & Reeves, 2019)", "Phân tích, thiết kế, thử, sửa qua nhiều vòng", "Mục 1.8, chương 2"], ["Chuyên gia", "Giảng viên, GV Vật lí chấm học liệu và công cụ bằng phiếu thẩm định", "Mục 2.7"], ["Thực nghiệm sư phạm", "Bán thực nghiệm, đo trước và sau, có lớp đối chứng; quan sát; theo dõi trường hợp", "Chương 3"], ["Thống kê toán học", "Mô tả, độ tin cậy, so sánh hai lớp, cỡ ảnh hưởng bằng SPSS", "Mục 3.6"]]),

  h2("7. Kết quả của đề tài"),
  P("Đề tài có năm đóng góp dự kiến theo mục 9 của thuyết minh. Bảng 0.2 ghi rõ phần nào đã có bản làm việc, phần nào còn chờ."),
  tenBang("0.2", "Sản phẩm và tình trạng đến cuối tháng 12/2026"),
  ...T([4.7, 7.6, 4.2], [["Sản phẩm", "Nội dung", "Tình trạng"],
    ["1. Quy trình thiết kế và bộ học liệu số", `Quy trình sáu bước; trang web năm bài học theo ba giai đoạn; năm phim hoạt hình có câu hỏi, tổng khoảng ${tongPhim} phút; năm video bài giảng hoạt hình 3D và năm video bài giảng viết bảng; mô phỏng, câu hỏi, bộ số liệu, trò chơi; kho ${soMonRieng} học liệu nhỏ để GV chọn, sửa, viết thêm và ghép thành bài của mình`, "Đã có bản dùng thử. Chờ chuyên gia thẩm định"],
    ["2. Hướng dẫn dùng AI tạo sinh để tạo học liệu số", "Cách viết câu lệnh, câu lệnh mẫu cho chín loại học liệu, bảng kiểm, hồ sơ kiểm duyệt", "Đã có bản thảo"],
    ["3. Ba kế hoạch dạy học", "Năm giáo án cho mười tiết, xếp thành ba kế hoạch; kèm phiếu học tập, rubric", "Đã có bản thảo. Chờ giảng viên hướng dẫn duyệt"],
    ["4. Bộ công cụ đánh giá năng lực tự học", "Bốn nhóm công cụ, bảng tiêu chí mười biểu hiện, bốn mức (Phụ lục 2)", "Đã có bản thảo. Chờ thẩm định, thử nhóm nhỏ"],
    ["5. Kết quả thử nghiệm tại một trường THPT", "Số liệu trước và sau, quan sát, phỏng vấn", "Chưa có. Dự kiến 15/02 đến 09/04/2027"],
    ["Bài báo khoa học", "Quy trình xây dựng và sử dụng học liệu số, minh hoạ qua bài Hiện tượng phóng xạ", "Đã có bản thảo"]]),

  h2("8. Cấu trúc của đề tài"),
  P("Ngoài phần mở đầu, kết luận, tài liệu tham khảo và phụ lục, đề tài gồm ba chương:"),
  ...L(["**Chương 1.** Cơ sở lí luận và thực tiễn của việc xây dựng học liệu số với sự hỗ trợ của AI trong dạy học Vật lí theo mô hình lớp học đảo ngược phát triển năng lực tự học của học sinh ở trường phổ thông.", "**Chương 2.** Xây dựng và sử dụng bộ học liệu số với sự hỗ trợ của AI trong dạy học chương “Vật lí hạt nhân” Vật lí lớp 12 ở trường THPT theo mô hình lớp học đảo ngược.", "**Chương 3.** Thực nghiệm sư phạm."]),
];
