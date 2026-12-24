/** Bảng rà soát: thuyết minh, hd.docx, Bảng 3 so với web, giáo án, phương án. */
import { box, gap, h1, h2, list, p, table, title } from "./khung.mjs";
import { LESSON_LIST } from "@/data/lessons/all";
import { MATERIAL_KINDS } from "@/lib/lesson/types";
export const meta = { file: "bang-ra-soat.docx", web: false, footer: "Bảng rà soát ngày 24/12/2026", titleText: "Bảng rà soát thuyết minh, hd.docx, Bảng 3" };
const T = (w, r, o) => table(w, r, { size: 11.5, ...o });
const count = kind => LESSON_LIST.flatMap(l => l.blocks.filter(b => b.kind === kind).map(b => `B${l.code.slice(1)}: ${b.title.replace(/^Phim: /, "")}`));
const where = kind => count(kind).map(x => `- ${x}`);
export const build = () => [
  title("BẢNG RÀ SOÁT", 16), p("Thuyết minh, hd.docx, Bảng 3 của cô Nhị so với web, giáo án, phương án thực nghiệm. Ngày 24/12/2026.", { align: "center", after: 160 }),
  box("ĐỌC NHANH", ["- **Đủ:** 9/9 loại học liệu của hd.docx; đủ bốn giai đoạn của Bảng 3; ba kế hoạch bài dạy phủ trọn chương; 15/15 yêu cầu cần đạt.", "- **Chưa có và không được viết là đã có:** ý kiến thẩm định của cô Nhị và giáo viên; chấp thuận của trường; số liệu thực nghiệm; khảo sát thực trạng (mục 12.3 của thuyết minh).", "- **Cần bạn hoặc cô Nhị quyết định:** bảy chỗ ở mục 5."], { size: 12.5 }), gap(120),
  h1("1. Năm đóng góp trong thuyết minh (mục 9)"),
  T([5.4, 7.6, 3.5], [["Đóng góp", "Đang nằm ở đâu", "Còn thiếu"],
    ["1. Quy trình thiết kế và bộ học liệu số", "Web: 5 bài, 5 phim hoạt hình, kho học liệu. Quy trình 6 bước: Hướng dẫn dùng AI, mục 1", "Thẩm định"],
    ["2. Hướng dẫn dùng AI tạo sinh", "Tệp Hướng dẫn dùng AI tạo sinh để tạo học liệu số: câu lệnh mẫu cho 9 loại, bảng kiểm, hồ sơ kiểm duyệt", "Cô Nhị góp ý"],
    ["3. Ba kế hoạch dạy học", "Giáo án 1 (4 tiết), giáo án 2 (2 tiết), giáo án 3 (4 tiết)", "Cô Nhị sửa, giáo viên dạy thử"],
    ["4. Bộ công cụ đánh giá năng lực tự học", "Phương án thực nghiệm, Phụ lục 1–9; rubric trong từng giáo án", "Bốn bước thẩm định ở mục III.5"],
    ["5. Kết quả thử nghiệm tại một trường", "Chưa có. Có phương án, đơn xin phép, bảng trống để điền", "Dạy thật, 15/02–02/04/2027"]]),
  h1("2. Chín loại học liệu trong hd.docx"),
  T([4.6, 7.9, 4], [["Loại trong hd.docx", "Trên web", "Trong giáo án"],
    ["**Trước giờ 1.** Video hoạt hình khoa học ngắn", where("hoat-hinh"), "Hoạt động 1.1, 4.1, 7.1; giáo án 2: 1.2"],
    ["**Trước giờ 2.** Mô phỏng tương tác (PhET Nuclear Fission, Alpha Decay, Beta Decay)", [...where("mo-phong").slice(0, 8), "- Link PhET trong Kho học liệu"], "Phần trước giờ của cả ba giáo án"],
    ["**Trước giờ 3.** Infographic tương tác, sơ đồ cấu trúc, lịch sử", where("infographic"), "Phần sau giờ; bài 24 tiết 1"],
    ["**Trước giờ 4.** Phiếu học tập số, trắc nghiệm chẩn đoán", [`- ${count("cau-hoi").length} bộ câu hỏi, phiếu trong 5 bài, có phản hồi ngay`], "Mọi phiếu 2x.0"],
    ["**Trước giờ 5.** Video từng bài giảng", where("bai-giang"), "Dùng cho em vắng tiết, ôn bài"],
    ["**Trong giờ 1.** Bộ dữ liệu, Excel hoặc Google Sheets", where("du-lieu"), "Giáo án 2: 2.3; giáo án 3: 8.1"],
    ["**Trong giờ 2.** Bản đồ tư duy nhóm về ứng dụng đồng vị", where("tu-duy"), "Giáo án 3: 5.3"],
    ["**Trong giờ 3.** Đóng vai: chính quyền cân nhắc xây nhà máy điện hạt nhân, bốn vai", ["- B24: Hội đồng xét dự án nhà máy điện hạt nhân", "- Thêm 4 bộ tình huống ở bài 21, 22, 23, 24"], "Giáo án 3: 5.4"],
    ["**Trong giờ 4.** Trò chơi đồng đội: độ hụt khối, năng lượng liên kết, ΔE = Δm·c²", where("tro-choi"), "Giáo án 3: 8.3"]]),
  p(`Tên loại trên web: ${Object.values(MATERIAL_KINDS).join("; ")}.`, { size: 11.5, before: 60 }),
  h1("3. Bảng 3 của cô Nhị, bài Hiện tượng phóng xạ"),
  T([3, 6.5, 7], [["Giai đoạn", "Cô yêu cầu", "Đã làm"],
    ["Trước giờ 25–30 phút", ["- Video 7–9 phút có câu hỏi nhúng", "- Alpha Decay, Beta Decay với câu hỏi dự đoán", "- Quiz 6 câu", "- Giáo viên theo dõi, tổng hợp lỗi"], ["- Phim 7 phút 3 giây, dừng 5 câu", "- Bốn phân rã, phải đoán A, Z mới được chạy; link PhET", "- 6 câu, phản hồi ngay", "- Trang Tổng hợp lớp"]],
    ["Tiết 1", ["- Chạy mô phỏng nhiều lần, so một hạt với tập hợp lớn", "- Lập và đọc đồ thị, nối với x = x₀e^(–λt)"], ["- 1, 10, 800 hạt, mỗi loại ít nhất 3 lượt; phải đoán trước", "- Mười mẫu số liệu khác nhau cho mười nhóm"]],
    ["Tiết 2", ["- Bài tập H = λN, chu kì bán rã", "- Card sorting α, β, γ", "- Tình huống biển báo: thời gian, khoảng cách, che chắn"], ["- Bốn bài có thật, gợi ý theo bậc", "- 12 thẻ", "- Ba tình huống, gọi tên nguyên tắc. Không có thao tác với nguồn thật"]],
    ["Sau giờ 15–20 phút", ["- Quiz phân nhánh", "- Infographic", "- Phản tư: bằng chứng nào từ mô phỏng làm đổi cách hiểu"], ["- Năm phần, sai thì dẫn về đúng học liệu bù", "- Ba tia, ba cách giữ an toàn", "- Cho đọc lại dự đoán ban đầu rồi viết"]]]),
  h1("4. Các mục khác của thuyết minh"),
  T([4.2, 12.3], [["Mục", "Đối chiếu"],
    ["10. Mục tiêu", "02 lớp tại 01 trường là cặp lớp thứ nhất, bắt buộc"], ["11. Phạm vi nội dung", "Đủ: cấu trúc; độ hụt khối, năng lượng liên kết; phản ứng; phóng xạ; ứng dụng và an toàn"], ["11. Giới hạn vai trò AI", "Trợ lí chỉ gợi ý; không chấm điểm; không thu tên; bài nộp dùng mã số"], ["12.3. Khảo sát thực trạng", "**Chưa thấy dữ liệu trong kho.** Thuyết minh dự kiến 20–30 giáo viên, 150–250 học sinh trong 10/2026. Có thể ghép khảo sát giáo viên vào đợt thẩm định tháng 1"], ["12.4. Thực nghiệm", "Tiền kiểm, hậu kiểm, có đối chứng, cùng giáo viên, chung ma trận, 7 tuần: nằm trong khung 6–8 tuần"], ["12.5. SPSS", "Mười bước phân tích, từ điển biến, tệp CSV xuất từ web"], ["12.6. Đạo đức", "Thư ngỏ, phiếu đồng thuận, mã hoá, quyền rút lui"], ["13.2. Tiến độ", "Kế hoạch dạy học 01/2027 (đã có bản nháp); thực nghiệm 02–03/2027; hậu kiểm lấn sang 02/04, cần ghi rõ khi báo cáo"]]),
  h1("5. Bảy chỗ cần quyết định"),
  T([1, 6.2, 5.2, 4.1], [["", "Chỗ lệch", "Tôi đang làm theo", "Ai chốt"],
    ["1", "Mục 10 ghi 2 lớp, mục 12.4 ghi 4 lớp", "Tính theo cặp lớp: cặp 1 bắt buộc, cặp 2 thêm nếu được", "Bạn, cô Nhị"],
    ["2", "Đề cương để bài phóng xạ 5 tiết, Bảng 3 để 2 tiết", "2 tiết, theo cô", "Cô Nhị"],
    ["3", "Luận án khuyên video không quá 5 phút, Bảng 3 cần 7–9 phút", "7 phút 3 giây, chia nhỏ bằng 5 điểm dừng", "Cô Nhị"],
    ["4", "Thuyết minh xếp Phản ứng hạt nhân vào kế hoạch 3, SGK xếp trước bài phóng xạ", "Theo thuyết minh; ghi sẵn cách đổi sang thứ tự SGK", "Trường, cô Nhị"],
    ["5", "Đề đo trong đề cương có câu trùng câu luyện trên web", "Đã thay bằng câu mới, giữ ma trận và rubric TH1–TH10", "Cô Nhị"],
    ["6", "Bản mẫu SGK 01/2024 có hai số lệch: bán kính U-238, khối lượng He-4", "Dùng giá trị chuẩn, ghi chú cho giáo viên", "Bạn đối chiếu bản in"],
    ["7", "Bài báo có nội dung thực tiễn 2026 của cô chỉ đọc được phần tóm tắt", "Chưa trích dẫn trong giáo án", "Bạn xin cô toàn văn"]], { center: [0] }),
  h1("6. Tin nhắn mẫu gửi cô Nhị"),
  box("", ["Dạ em chào cô ạ. Nhóm em đã làm xong bản nháp học liệu số và giáo án cho cả chương Vật lí hạt nhân, trong đó bài Hiện tượng phóng xạ làm theo đúng Bảng 3 cô gửi.", "Em gửi cô: (1) giáo án số 2, bài Hiện tượng phóng xạ; (2) giáo án số 1 và số 3; (3) phương án thực nghiệm sư phạm. Phim, mô phỏng và phiếu của bài nằm trên trang web, em gửi link kèm theo ạ.", "Em xin cô góp ý giúp em ba điều trước: tiến trình của giáo án số 2 đã đúng ý cô chưa; rubric năng lực tự học có cần bớt chỉ báo không; đề đo trước và sau có dùng được không ạ.", "Nhóm em chưa dạy thử nên trong tài liệu chưa ghi kết quả nào. Nếu được, em xin cô góp ý trước ngày 08/01 để kịp nộp đơn cho trường ạ. Em cảm ơn cô."], { size: 12.5 }),
  h1("7. Việc chỉ bạn làm được"),
  ...list(["Đối chiếu số trang SGK với bản in năm 2026.", "Nghe lại năm phim, ghi chỗ giọng đọc chưa rõ.", "Dán mã vào Google Sheet và thử nộp một bài thật.", "Nối kho mã với Vercel để có địa chỉ web gửi cô.", "Nộp đơn và gặp Ban Giám hiệu trước 08/01."]),
];
