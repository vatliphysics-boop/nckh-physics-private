/** Các khối dùng chung của ba kế hoạch bài dạy. */
import { box, gap, h1, h2, h3, lines, list, p, table, title, WIDTH } from "./khung.mjs";

/** Chỉ số hành vi của năng lực vật lí, theo khung ba thành tố trong luận án do PGS.TS. Nguyễn Thị Nhị hướng dẫn (Trần Thị Hương Xuân, 2026), Bảng 2.1. */
export const NLVL = {
  N1: "Trình bày được các kiến thức vật lí bằng lời nói hoặc viết", N2: "Biểu diễn được hiện tượng, quá trình, quy luật bằng hình vẽ, sơ đồ, bảng, đồ thị", N3: "Mô tả, phân tích, giải thích được hiện tượng; nhận ra và điều chỉnh chỗ chưa đúng", N4: "Giải thích được mối liên hệ giữa các sự vật, hiện tượng bằng suy luận khoa học", N5: "Nhận biết được ngành nghề liên quan đến vật lí",
  T1: "Nêu được câu hỏi liên quan đến vấn đề", T2: "Đề xuất được phán đoán, giả thuyết", T3: "Lập được kế hoạch kiểm chứng giả thuyết", T4: "Thực hiện được giải pháp, thu thập và xử lí dữ liệu", T5: "Trình bày, giải thích và bảo vệ được kết quả", T6: "Đánh giá được quá trình, nêu giới hạn và vấn đề tiếp theo",
  V1: "Vận dụng được định luật, mô hình để giải quyết tình huống", V2: "Giải thích, chứng minh được hiện tượng thực tiễn", V3: "Đánh giá, phản biện được tác động của vấn đề thực tiễn", V4: "Thực hiện được giải pháp đáp ứng yêu cầu thực tiễn", V5: "Đề ra được cách ứng xử thích hợp với công nghệ và thiên nhiên",
};
/** Mười chỉ báo tự học của đề tài, xếp vào bốn thành phần trong bài báo Nguyen, Le, Nguyen Thi Nhi và Dang (2020). */
export const THANH_PHAN = { 1: "Xác định mục tiêu và nhiệm vụ học tập", 2: "Lập kế hoạch và thực hiện kế hoạch học", 3: "Vận dụng kiến thức vào học tập và thực tiễn", 4: "Tự đánh giá và điều chỉnh việc học" };
export const TH = {
  TH1: [1, "Xác định mục tiêu", "Không nêu mục tiêu phù hợp", "Nêu chung chung khi được gợi", "Nêu việc cần làm và sản phẩm rõ ràng", "Thêm tiêu chí để tự biết đã đạt hay chưa"],
  TH2: [1, "Nhận diện khó khăn", "Không chỉ ra điều chưa biết", "Chỉ ra mơ hồ hoặc cần hỏi dẫn", "Nêu đúng điểm mình thiếu hiểu biết", "Xếp thứ tự khó khăn và nêu cách tìm hiểu"],
  TH3: [2, "Lập kế hoạch", "Không có trình tự làm được", "Có các bước nhưng thiếu thời gian hoặc nguồn", "Có trình tự, thời gian, sản phẩm", "Có phương án dự phòng và chỉnh theo tiến độ"],
  TH4: [2, "Chọn nguồn học liệu", "Chọn theo tiện tay, không có căn cứ", "Biết nguồn nhưng chưa đánh giá", "Chọn nguồn phù hợp và nêu căn cứ", "Đối chiếu độ tin cậy và giới hạn của nguồn"],
  TH5: [2, "Ghi chép, tổ chức thông tin", "Chép rời rạc, không liên quan", "Có ý đúng nhưng thiếu liên hệ", "Ghi chọn lọc, có liên hệ giữa các ý", "Sắp xếp lại để dùng được khi giải quyết vấn đề"],
  TH6: [3, "Xử lí thông tin", "Không làm được", "Làm được một phần khi được gợi ý", "Xử lí đúng, ghi đơn vị và điều kiện", "Tự ước lượng để kiểm tra và giải thích kết quả"],
  TH7: [4, "Tự theo dõi cách hiểu", "Không kiểm tra mình hiểu tới đâu", "Nhận ra khó khăn sau khi được nhắc", "Tự dừng lại kiểm tra và chỉ ra chỗ vướng", "Dùng tiêu chí để quyết định bước tiếp theo"],
  TH8: [4, "Kiểm chứng", "Chấp nhận kết quả không kiểm tra", "Kiểm tra hình thức hoặc cần nhắc", "Dùng nguồn hoặc quy tắc để kiểm tra", "Đối chiếu nhiều căn cứ và nêu giới hạn"],
  TH9: [4, "Điều chỉnh", "Không sửa, hoặc sửa không có căn cứ", "Sửa đáp án nhưng không nêu lí do", "Sửa đúng bước sai và giải thích nguyên nhân", "Đổi cách làm và kiểm tra lại hiệu quả"],
  TH10: [2, "Tìm hỗ trợ", "Xin đáp án, nhờ làm thay hoặc bỏ cuộc", "Hỏi chung, chưa kể đã thử gì", "Hỏi cụ thể, kèm cách đã thử", "Chọn mức trợ giúp vừa đủ rồi tự làm tiếp"],
};
export const cover = ({ so, ten, dong, bai, thoiluong }) => [
  table([8.6, 7.9], [[["**Trường:** THPT Trần Hưng Đạo (dự kiến)", "**Tổ:** ………………………………"], ["**Giáo viên dạy:** …………………………", "**Lớp:** ……………   **Ngày:** ……………"]]], { head: false, borders: false, size: 12.5 }),
  gap(160), title(`KẾ HOẠCH BÀI DẠY SỐ ${so}`, 15), title(ten, 17), ...(dong ? [title(dong, 13)] : []),
  p(`Môn Vật lí, lớp 12. ${bai}`, { align: "center", after: 40 }), p(`**Thời lượng:** ${thoiluong}`, { align: "center", after: 160 }),
];
export const outcomesTable = rows => table([11.2, 5.3], [["Yêu cầu cần đạt (Thông tư 32/2018/TT-BGDĐT, tr. 27–28)", "Hoạt động"], ...rows], { size: 12, center: [1] });
export const nlvlTable = rows => table([1.3, 5.2, 7.4, 2.6], [["Mã", "Chỉ số hành vi", "Biểu hiện trong bài này", "Hoạt động"], ...rows.map(([m, b, hd]) => [`**${m}**`, NLVL[m], b, hd])], { size: 11.5, center: [0, 3] });
export const selfStudyTable = rows => table([3.7, 3.3, 5.5, 4], [["Thành phần", "Chỉ báo", "Biểu hiện quan sát được", "Minh chứng"], ...rows.map(([m, b, mc]) => [THANH_PHAN[TH[m][0]], `**${m}.** ${TH[m][1]}`, b, mc])], { size: 11.5 });
export const rubric = codes => table([2.7, 3.45, 3.45, 3.45, 3.45], [["Chỉ báo", "Mức 1", "Mức 2", "Mức 3", "Mức 4"], ...codes.map(c => [`**${c}.** ${TH[c][1]}`, ...TH[c].slice(2)])], { size: 11.5 });
/** Một hoạt động học theo Công văn 5512, tổ chức theo bốn bước. steps: [giao, thực hiện, báo cáo, kết luận], mỗi bước là [GV, HS, sản phẩm]. */
export const activity = ({ ten, phut, buoc, web, muctieu, noidung, sanpham, steps, them = [] }) => [
  h3(`${ten} (${phut} phút)`),
  p(`**Bước ${buoc}** của quy trình dạy học khám phá theo lớp học đảo ngược.${web ? ` **Trên web:** ${web}${/[?.!]$/.test(web) ? "" : "."}` : ""}`, { size: 12.5, after: 60, keep: true }),
  p(`**a) Mục tiêu:** ${muctieu}`, { after: 60 }), p(`**b) Nội dung:** ${noidung}`, { after: 60 }), p(`**c) Sản phẩm:** ${sanpham}`, { after: 60 }), p("**d) Tổ chức thực hiện:**", { after: 60, keep: true }),
  table([2.4, 5.6, 4.9, 3.6], [["Các bước", "Hoạt động của giáo viên", "Hoạt động của học sinh", "Sản phẩm dự kiến"], ...["Chuyển giao nhiệm vụ", "Thực hiện nhiệm vụ", "Báo cáo, thảo luận", "Kết luận, nhận định"].map((name, i) => [`**${name}**`, ...steps[i]])], { size: 11.5 }),
  gap(100), ...them,
];
export const chain = rows => table([2.2, 6.6, 3.9, 3.8], [["Bước", "Hoạt động (thời gian)", "Phương pháp, kĩ thuật", "Căn cứ đánh giá"], ...rows.map(r => r.length === 1 ? [{ span: 4, text: r[0], fill: "EEF2F0", bold: true }] : r)], { size: 11.5, center: [0] });
export const scenario = rows => table([2.5, 3.2, 4.6, 3.2, 3], [["Giai đoạn", "Mục tiêu", "Hoạt động của học sinh và học liệu số", "Vai trò giáo viên", "Sản phẩm, minh chứng"], ...rows], { size: 11.5 });
export const trouble = rows => table([4.2, 12.3], [["Tình huống", "Cách xử lí ngay trong tiết"], ...rows], { size: 12 });
export const pisa = ({ ten, dan, cau }) => [box(`BÀI TẬP TÌNH HUỐNG: ${ten.toUpperCase()}`, dan, { size: 12.5 }), gap(80), ...cau.flatMap((c, i) => [p(`**Câu ${i + 1} (${c.nl}).** ${c.hoi}`, { after: 20, size: 12.5, keep: true }), ...lines(c.dong ?? 2)])];
export const pisaKey = ({ cau }) => table([1.1, 3.4, 5.4, 3.7, 2.9], [["Câu", "Năng lực, mức độ", "Mã 2: đầy đủ", "Mã 1: chưa đầy đủ", "Mã 0: không đạt"], ...cau.map((c, i) => [String(i + 1), `${c.nl}. ${c.muc}`, c.du, c.thieu, c.khong ?? "Trả lời sai hoặc bỏ trống"])], { size: 11.5, center: [0] });
/** Phiếu tự đánh giá kết quả tự học, thang 1 đến 4 theo mẫu trong luận án; làm trong một phút đầu tiết. */
export const selfCheck = (bai, statements) => [p(`**PHIẾU TỰ ĐÁNH GIÁ KẾT QUẢ TỰ HỌC, BÀI ${bai}**`, { align: "center", after: 40, keep: true }), p("Làm trong một phút đầu tiết. Mã số: ………   Lớp: ………", { align: "center", size: 12.5, keep: true }),
  p("Khoanh một số: **1** không tự làm được; **2** làm được nhưng còn thiếu sót nhiều chỗ; **3** làm được nhờ bạn hoặc thầy cô hỗ trợ; **4** tự làm được đầy đủ.", { size: 12.5 }),
  table([11.7, 1.2, 1.2, 1.2, 1.2], [["Sau phần tự học ở nhà, em…", "1", "2", "3", "4"], ...statements.map(s => [s, "1", "2", "3", "4"])], { size: 12.5, center: [1, 2, 3, 4], together: true }), p("Điều em còn thắc mắc nhất:", { size: 12.5, before: 80, after: 0, keep: true }), ...lines(1)];
export const sources = extra => [h1("TÀI LIỆU CĂN CỨ"), ...list([
  "Bộ Giáo dục và Đào tạo (2018). //Chương trình giáo dục phổ thông môn Vật lí//, ban hành kèm Thông tư 32/2018/TT-BGDĐT.", "Bộ Giáo dục và Đào tạo (2020). Công văn 5512/BGDĐT-GDTrH về xây dựng và tổ chức thực hiện kế hoạch giáo dục của nhà trường.", "SGK Vật lí 12, bộ Kết nối tri thức với cuộc sống. Số trang ghi theo bản mẫu 01/2024, thầy cô đối chiếu lại với bản in đang dùng.",
  "Trần Thị Hương Xuân, Nguyễn Bảo Hoàng Thanh, Nguyễn Thị Nhị (2024). Quy trình tổ chức dạy học khám phá theo mô hình lớp học đảo ngược để phát triển năng lực vật lí của học sinh. //TNU Journal of Science and Technology//, 229(01/S), 37–46.", "Trần Thị Hương Xuân (2026). //Vận dụng mô hình lớp học đảo ngược trong dạy học phần “Động lực học” – Vật lí lớp 10 nhằm phát triển năng lực vật lí của học sinh//. Luận án tiến sĩ, Trường Đại học Sư phạm, Đại học Đà Nẵng. Người hướng dẫn: PGS.TS. Nguyễn Thị Nhị, PGS.TS. Nguyễn Bảo Hoàng Thanh.",
  "Nguyen, N. T. L., Le, H. T. T., Nguyen, N. T., & Dang, T. M. (2020). Using blended learning model in improving self-study competence in Physics subject of high school students. //Vietnam Journal of Education//, 4(1), 53–60.", "Nguyễn Thị Hải Hồng, Trần Văn Nga, Nguyễn Thị Nhị (2022). Xây dựng bài tập phát triển năng lực vật lí cho học sinh trong dạy học chủ đề “Khí lí tưởng” (Vật lí 12). //Tạp chí Giáo dục//, 22(14), 18–23.", ...(extra ?? [])], { size: 12 })];
export { h1, WIDTH };
/** Đoạn nói về trợ lí và quy tắc dùng AI, theo mô hình của thuyết minh đề tài. */
export const aiRule = () => p("**Quy tắc dùng AI:** AI hỗ trợ, giáo viên kiểm duyệt, học sinh chịu trách nhiệm. Nút **Hỏi gợi ý** trên web bắt em ghi đã thử gì, hỏi lại trước rồi mới giải thích, không làm hộ, và đếm số lần em hỏi. Học sinh dùng công cụ AI khác thì ghi lại câu đã hỏi và cách mình kiểm tra câu trả lời. Phim dùng giọng đọc tổng hợp, thầy cô nghe trước khi giao.");
/** Phiếu dặn dò gửi học sinh. */
export const reminder = (bai, ten, phut, viec, giay) => [box(`PHIẾU DẶN DÒ TRƯỚC KHI ĐẾN LỚP, BÀI ${bai}: ${ten.toUpperCase()}`, [`Làm trước ……… giờ, ngày ……………, khoảng ${phut} phút. Mở link thầy cô gửi, nhập mã số của em, không ghi họ tên.`, "**Đặt mục tiêu.** Ghi vào vở một câu em muốn trả lời được sau phần này.", ...viec.map((v, i) => `**${i + 1}.** ${v}`), "**Nộp.** Bấm Nộp. Mất mạng thì bài tự gửi khi có mạng lại, hoặc em bấm Sao chép mã kết quả rồi gửi cho thầy cô.", `**Không có máy:** ${giay}. Làm trên giấy có giá trị như làm trên web.`], { size: 12.5 }), gap(100)];
