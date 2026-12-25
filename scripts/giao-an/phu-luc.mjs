/** Phụ lục của từng giáo án: học liệu theo hoạt động, cách xử lí tình huống phát sinh, đáp án, phiếu và thẻ để in. */
import { LESSONS } from "@/data/lessons/all";
import sharp from "sharp";
import { artSrc, blockArt } from "@/data/lessons/art";
import { caption, gap, h1, h2, h3, image, imageRow, list, p, pageBreak, table, title } from "./khung.mjs";
import { daiPhim, soDiemDung } from "./khuon.mjs";
import { danhMucPhieu, hinh, phieuBai, PISA } from "./phieu.mjs";
import { pisaKey } from "./mau.mjs";
import { branchKey, casesKey, exerciseKey, filmTable, gameKey, nudgeTable, quizTable, sampleTable, sortKey } from "./tu-bai-hoc.mjs";

const NOI = { truoc: "Trước giờ", sau: "Sau giờ" }, note = text => p(text, { size: 12.5, before: 60 });
/** Hình của từng hoạt động, cùng hình với danh sách bước trên web để GV nhận ra ngay. */
const tenHinh = [...new Set(Object.values(LESSONS).flatMap(l => l.blocks.map(b => blockArt(l.code, b.id))))];
const hinhWeb = new Map(await Promise.all(tenHinh.map(async ten => [ten, await sharp(`public${artSrc(ten)}`).resize(400).jpeg({ quality: 82 }).toBuffer()])));
/** Bảng dẫn: hoạt động nào mở mục nào trên web, thiếu máy thì dùng gì. Tên mục lấy từ dữ liệu web. */
function bangDan(bai, giay) {
  const lesson = LESSONS[`B${bai}`], acts = [...new Set(lesson.blocks.map(b => b.act).filter(Boolean))].sort();
  return table([2, 8, 6.5], [["Hoạt động", "Mở trên web", "Khi thiếu máy hoặc mất mạng"], ...acts.map(act => {
    const blocks = lesson.blocks.filter(b => b.act === act), first = blocks[0], noi = first.stage === "trong" ? lesson.periods > 1 ? `Trên lớp, tiết ${first.period}` : "Trên lớp" : NOI[first.stage];
    return [act, [imageRow(blocks.map(b => [hinhWeb.get(blockArt(lesson.code, b.id)), b.title]), 2.05, .5625), `${noi}: ${blocks.map(b => b.type === "video" ? `${b.title} (${daiPhim(`B${bai}`)}, ${soDiemDung(`B${bai}`)} điểm dừng)` : b.title).join("; ")}`], giay[act]];
  })], { size: 11.5, center: [0] });
}
const suCo = rows => table([4.6, 11.9], [["Tình huống", "Cách xử lí"], ...rows], { size: 12 });
const TU_HOC = "Phiếu tự học bản giấy; tải sẵn tệp mp4 để chiếu, HS đọc bản chữ của phim";

const P = {
  21: {
    ten: "Cấu trúc hạt nhân",
    luuy: ["Bảng 21.1 trong bản mẫu SGK (01/2024) ghi bán kính uranium-238 là 5,9 fm, trong khi công thức cho 7,44 fm. GV xem lại bản in đang dùng trước khi dạy câu 5 của PHT số 1."],
    giay: { "1.1": "Phiếu tự học bản giấy, mục 1", "1.2": TU_HOC, "1.3": "Phiếu tự học bản giấy, mục 4", "2.2": "PHT số 1, phần A", "2.3": "PHT số 1, phần B", "2.4": "Hạt đậu hai màu và đĩa giấy", "2.5": "Thẻ bài 21", "2.6": "PHT số 2, phần C", "3.1": "Phiếu sau giờ học bản giấy; SGK trang 91–95", "3.2": "Phiếu sau giờ học bản giấy, mục Phản tư" },
    suco: [["Mất mạng", "Chiếu phim đã tải sẵn. Hoạt động 2.4 dùng hạt đậu hai màu. Các hoạt động khác làm trên PHT."], ["Mất điện", "Bỏ phim; GV mô tả thí nghiệm lá vàng bằng hình vẽ trên bảng (3 phút). Dùng hộp kín đựng một vật và viên bi để minh hoạ cách suy ra vật không nhìn thấy."], ["Thiếu máy", "Chỉ hoạt động 2.4 cần máy trong giờ: mỗi bàn một máy hoặc dùng hạt đậu."], ["Quá nửa lớp chưa tự học", "Chiếu phim đầu tiết 1, hỏi miệng bốn câu ở điểm dừng; giao câu 5 của PHT số 1 về nhà."], ["Lớp yếu tính toán", "Hoạt động 2.3 chỉ làm câu 3, 4; câu 5 GV hướng dẫn chung."], ["Hết giờ trước khi xong", "Tiết 1 dừng sau câu 4; tiết 2 bỏ một trạm ở hoạt động 2.6, giao về nhà."], ["HS nêu thông tin trái với SGK", "Hỏi nguồn, cho lớp kiểm tra bằng phép tính; chưa rõ thì ghi vào mục “Cần kiểm chứng”."]],
    dapan: () => [h3("PHT số 1, câu 1 và 2"), casesKey("B21", "mohinh"), h3("PHT số 1, câu 3, 4, 5"), exerciseKey("B21", "kichthuoc"), h3("PHT số 2, câu 1 và 2"), note("Câu 1: kiểm tra A = Z + N và vị trí của A (trên), Z (dưới). Câu 2: bớt neutron, nguyên tố không đổi vì Z không đổi; bớt proton, hạt nhân thuộc nguyên tố khác."), h3("PHT số 2, câu 3"), sortKey("B21", "the"), h3("PHT số 2, câu 4, 5, 6"), exerciseKey("B21", "kihieu")],
    tuhoc: "Mục 2: hạt đi sát tâm lệch nhiều hơn, vì lực đẩy giữa hai điện tích dương càng gần càng lớn.",
  },
  22: {
    ten: "Phản ứng hạt nhân và năng lượng liên kết",
    luuy: ["Bản mẫu SGK (01/2024) ghi khối lượng hạt nhân helium-4 là 4,00015 u; giá trị chuẩn là 4,00151 u. Giáo án dùng giá trị chuẩn, GV xem lại bản in đang dùng.", "Bài có 3 tiết. HS tự học hai lượt: trước tiết 1 (mục I đến VI của Phiếu dặn dò) và trước tiết 3 (mục VII)."],
    giay: { "1.1": "Phiếu tự học bản giấy, mục 1", "1.2": `${TU_HOC}; Hình 22.3 SGK`, "1.3": "Phiếu tự học bản giấy, mục 4", "2.2": "PHT số 1, phần A", "2.3": "PHT số 1, phần B", "2.4": "PHT số 2, phần A", "2.5": "PHT số 2, phần B; Thẻ bài 22", "2.6": "PHT số 3, phần A", "2.7": "PHT số 3, phần B; Thẻ bài 22", "2.8": "PHT số 3, phần C", "3.1": "Phiếu sau giờ học bản giấy; SGK trang 100–103", "3.2": "Phiếu sau giờ học bản giấy, mục Phản tư" },
    suco: [["Mất mạng", "Chiếu phim đã tải sẵn. Đồ thị năng lượng liên kết riêng đã in trong PHT số 2. Phản ứng dây chuyền: xếp domino, mỗi quân làm đổ hai quân."], ["Mất điện", "Như khi mất mạng, bỏ phim; GV nêu số liệu khối lượng trên bảng, HS vẫn làm đủ các PHT."], ["Quá nửa lớp chưa tự học", "Tiết 1: chiếu phim tới điểm dừng thứ ba, giao câu 5 của PHT số 1 về nhà. Tiết 3: GV giới thiệu phân hạch bằng hình trong SGK (3 phút)."], ["Lớp yếu tính toán", "Hoạt động 2.2: cho sẵn tổng khối lượng các nucleon. Hoạt động 2.4: bỏ oxygen-16, chỉ so sánh sắt và uranium. Hoạt động 2.8: làm câu 4, GV hướng dẫn câu 5."], ["Hết giờ trước khi xong", "Tiết 1 giao câu 5 về nhà; tiết 2 bỏ phòng tranh; tiết 3 giao câu 5 về nhà."], ["Nhà trường chỉ xếp được 2 tiết", "Ghép hoạt động 2.3 vào phần tự học, ghép 2.6 và 2.7 vào cuối tiết 2, chuyển 2.8 thành bài về nhà. Ghi vào nhật kí tiết dạy vì ảnh hưởng tới so sánh hai lớp."], ["HS hỏi về vũ khí hạt nhân", "Trả lời ở mức nguyên lí có trong SGK, nêu rõ vật liệu hạt nhân được quản lí theo pháp luật; không hướng dẫn thao tác."]],
    dapan: () => [h3("PHT số 1, câu 1, 2, 3"), exerciseKey("B22", "canhatnhan"), h3("PHT số 1, câu 4 và 5"), casesKey("B22", "emc2"), h3("PHT số 2, câu 1, 2, 3"), exerciseKey("B22", "bangben"), note("Câu 3: Fe-56 (8,79), O-16 (7,98), U-238 (7,57), He-4 (7,07) MeV/nucleon. Uranium có nhiều nucleon hơn nên năng lượng tổng lớn hơn, nhưng tính cho mỗi nucleon thì nhỏ hơn sắt."), h3("PHT số 2, câu 4 và 5"), sortKey("B22", "vungbe"), note("Câu 5: hạt nhân nhẹ kết hợp, hạt nhân nặng tách ra; cả hai cách đều tạo hạt nhân có năng lượng liên kết riêng lớn hơn."),
      h3("PHT số 3, câu 1"), table([5.5, 5.5, 5.5], [["Phương trình", "Số khối", "Điện tích"], ["a) ⁴₂He + ¹⁴₇N → ¹⁷₈O + ¹₁H", "4 + 14 = 17 + 1", "2 + 7 = 8 + 1"], ["b) k = 3", "1 + 235 = 95 + 138 + 3 × 1", "0 + 92 = 39 + 53 + 0"], ["c) neutron ¹₀n", "2 + 3 = 4 + 1", "1 + 1 = 2 + 0"], ["d) hạt α ⁴₂He", "238 = 234 + 4", "92 = 90 + 2"]], { size: 11.5 }), h3("PHT số 3, câu 2 và 3"), sortKey("B22", "phanhach"), note("Câu 3: đều tạo hạt nhân bền vững hơn, tổng khối lượng nghỉ giảm nên toả năng lượng."), h3("PHT số 3, câu 4 và 5"), exerciseKey("B22", "nangluong")],
    tuhoc: "Mục 2: vùng số khối trung bình, khoảng 50 đến 80, nằm cao nhất.", diem: 10,
  },
  23: {
    ten: "Hiện tượng phóng xạ",
    luuy: ["Bài học không dùng nguồn phóng xạ thật. Số đếm trong bài do mô hình tạo ra; mười bảng số liệu là các lượt chạy được chọn để đọc ra chu kì bán rã gần giá trị đã đặt. GV nói rõ điều này với HS."],
    giay: { "1.1": "Phiếu tự học bản giấy, mục 1", "1.2": TU_HOC, "1.3": "Phiếu tự học bản giấy, mục 4", "2.2": "Tung đồng xu (phiếu dự phòng)", "2.3": "Bảng số liệu của mười nhóm (phiếu dự phòng); PHT số 1, phần B", "2.4": "PHT số 2", "2.5": "Thẻ bài 23; PHT số 3, phần A", "2.6": "PHT số 3, phần B", "3.1": "Phiếu sau giờ học bản giấy; SGK trang 104–113", "3.2": "Phiếu sau giờ học bản giấy, mục Phản tư" },
    suco: [["Mất mạng", "Chiếu phim đã tải sẵn. Hoạt động 2.2: cả lớp tung đồng xu. Hoạt động 2.3: phát bảng số liệu in sẵn. Các hoạt động khác làm trên PHT."], ["Mất điện", "Bỏ phim; GV kể thí nghiệm năm 1896 của Becquerel (2 phút), sau đó làm như khi mất mạng."], ["Chỉ có một máy chiếu", "Bấm Trình chiếu trong bài. Trước mỗi lượt chạy, cả lớp dự đoán bằng cách giơ tay; một HS thao tác, các nhóm cùng ghi. Mỗi nhóm vẽ đồ thị theo bảng số liệu riêng."], ["Quá nửa lớp chưa tự học", "Dùng 10 phút đầu tiết 1 chiếu phim tới điểm dừng thứ ba, hỏi miệng ba câu; bỏ mẫu 1 hạt ở hoạt động 2.2, chuyển phần so sánh hai đồ thị sang đầu tiết 2. Ghi vào nhật kí tiết dạy."], ["HS vắng tiết 1", "Xếp vào nhóm có HS làm tốt; giao xem lại bài giảng tóm tắt và làm hoạt động 2.3 trên web."], ["Hết giờ trước khi xong 2.3", "Dừng khi đã đọc được T; phần λ và định luật chuyển thành 5 phút đầu tiết 2, bỏ câu 2 của PHT số 2."], ["Hai tiết liền nhau", "Nghỉ 5 phút giữa hai tiết; phần đọc trước SGK trang 109–113 đổi thành 3 phút đọc tại lớp."], ["HS hoặc người thân đang điều trị ung thư, tuyến giáp", "Bỏ tình huống 3 và bài “Bà nội về nhà”, thay bằng tình huống bệnh viện. Không yêu cầu HS kể chuyện riêng."]],
    dapan: () => [h3("PHT số 1, câu 1 và 2"), note("Sau một chu kì bán rã, mẫu 10 hạt thường còn 2 đến 8 hạt; mẫu 800 hạt thường còn 372 đến 428 hạt (khoảng 95% số lượt). Mẫu càng lớn, độ lệch tương đối càng nhỏ."), h3("PHT số 1, câu 3 và 4: số liệu, T và λ của mười nhóm"), sampleTable(true), image(hinh("dap-an-n.png"), 10.5, .6, { alt: "Đồ thị đáp án của nhóm 1" }), caption("Đồ thị nhóm 1: chấm đen là số liệu, đường đỏ là quy luật, T ≈ 60 s"), h3("PHT số 2"), exerciseKey("B23", "baitap"), h3("PHT số 3, câu 1"), sortKey("B23", "the"), h3("PHT số 3, câu 2"), casesKey("B23", "tinhhuong")],
    tuhoc: "Mục 2: ²³¹₉₀Th; ⁹⁰₃₉Y; ¹⁸₈O.", diem: 12,
  },
  24: {
    ten: "Công nghiệp hạt nhân",
    luuy: ["Phần lò phản ứng là mô hình khái niệm, không phải hướng dẫn vận hành. Không bàn cách chế tạo hoặc lấy vật liệu phóng xạ.", "GV chia nhóm vai và phát thẻ vai từ cuối tiết 1 để HS chuẩn bị."],
    giay: { "1.1": "Phiếu tự học bản giấy, mục 1", "1.2": TU_HOC, "1.3": "Phiếu tự học bản giấy, mục 4", "2.2": "Sơ đồ nhà máy in trong PHT số 1; Thẻ bài 24", "2.3": "PHT số 1, phần B", "2.4": "Giấy A3, bút màu; PHT số 2, phần A", "2.5": "Thẻ vai; PHT số 2, phần B", "2.6": "PHT số 2, phần C", "3.1": "Phiếu sau giờ học bản giấy; SGK trang 114–118", "3.2": "Phiếu sau giờ học bản giấy, mục Phản tư" },
    suco: [["Mất mạng", "Chiếu phim đã tải sẵn; dùng sơ đồ nhà máy in trong PHT số 1; sơ đồ tư duy vẽ trên giấy A3."], ["Mất điện", "Như khi mất mạng, bỏ phim. Tiết 2 không cần điện nên có thể dạy trước tiết 1."], ["Tranh luận gay gắt hoặc lạc đề", "Chủ toạ dừng, nhắc quy tắc, yêu cầu các nhóm viết căn cứ trước khi nói tiếp. Ý kiến về chính sách ghi vào mục “Cần kiểm chứng”, không kết luận thay cơ quan có thẩm quyền."], ["Nhóm vai chưa chuẩn bị ở nhà", "Cho 3 phút đọc thẻ vai tại lớp, bỏ phòng tranh ở hoạt động 2.4."], ["Lớp yếu tính toán", "Hoạt động 2.3 chỉ làm câu 3, 4; câu 5 GV hướng dẫn chung."], ["Hết giờ trước khi xong", "Giao câu 3 của PHT số 2 về nhà, chữa 3 phút đầu tiết sau."], ["Có tin thời sự về sự cố hạt nhân", "Dành 3 phút hỏi HS đã biết gì, từ nguồn nào; đối chiếu với nguyên tắc an toàn; không suy đoán số liệu chưa công bố."], ["HS hoặc người thân đang điều trị bằng bức xạ", "Bỏ ý b của câu 3. Không yêu cầu HS kể chuyện riêng."]],
    dapan: () => [h3("PHT số 1, câu 1 và 2"), sortKey("B24", "bavong"), note("Câu 2: nước vòng sơ cấp có thể mang chất phóng xạ. Ống thủng thì nước này lọt sang vòng thứ cấp, vì vậy nhà máy luôn đo độ phóng xạ của vòng thứ cấp."), h3("PHT số 1, câu 3, 4, 5"), exerciseKey("B24", "nhamay"), note("Câu 5: 1,226·10¹⁷ J : 3,0·10⁷ J/kg ≈ 4,1·10⁹ kg, khoảng 4,1 triệu tấn than."),
      h3("PHT số 2, câu 1: ý nên có"), table([3, 6.8, 6.7], [["Nhánh", "Ứng dụng và cơ chế", "Yêu cầu an toàn"], ["Y học", ["- Xạ trị: chùm tia γ hoặc nguồn đặt gần khối u phá huỷ tế bào ung thư.", "- Chẩn đoán: dược chất phóng xạ lượng rất nhỏ, tia γ ra ngoài cho máy ghi hình.", "- Iodine-131: tuyến giáp hấp thụ iodine nên tia β tác động tại chỗ."], "Tính liều, che chắn, giữ khoảng cách với người vừa dùng thuốc; chọn đồng vị có chu kì bán rã ngắn."], ["Nông nghiệp, thực phẩm", ["- Chiếu xạ thực phẩm: tia γ diệt vi khuẩn, nấm mốc, làm chậm nảy mầm.", "- Gây đột biến tạo giống; đánh dấu phóng xạ để theo dõi cây hấp thụ phân bón."], "Nguồn đặt trong buồng kín, người không vào khi đang chiếu. Thực phẩm không trở thành chất phóng xạ."], ["Công nghiệp", ["- Đo độ dày, dò khuyết tật mối hàn nhờ tia bị yếu đi khi qua vật liệu.", "- Đánh dấu để tìm chỗ rò của ống ngầm.", "- Khử khuẩn dụng cụ y tế."], "Người làm nghề được đào tạo, đeo liều kế, tuân thủ quy định về nguồn phóng xạ."]], { size: 11.5 }),
      h3("PHT số 2, câu 2"), note("Chấm theo Rubric 3, không chấm quan điểm ủng hộ hay phản đối. Căn cứ khoa học cần có: phân hạch toả năng lượng vì sản phẩm có năng lượng liên kết riêng lớn hơn; phản ứng dây chuyền được giữ ổn định bằng thanh điều khiển; chất thải phóng xạ phải che chắn và lưu giữ lâu dài."), h3("PHT số 2, câu 3"), casesKey("B24", "tinhhuong")],
    tuhoc: "Mục 2: năng lượng hạt nhân → nhiệt → cơ → điện. Hai vòng nước tách rời để nước tiếp xúc với nhiên liệu không ra khỏi khu vực lò.", diem: 10,
  },
  25: {
    ten: "Bài tập về vật lí hạt nhân",
    luuy: ["Bảng 25.1 là số liệu đo thật nên không nằm đúng trên một đường cong. GV không yêu cầu HS sửa số liệu cho khớp."],
    giay: { "1.1": "Phiếu tự học bản giấy, mục 1", "1.2": TU_HOC, "1.3": "Phiếu tự học bản giấy, mục 3", "2.2": "Lưới vẽ đồ thị in trong PHT số 1", "2.3": "PHT số 1, phần B", "2.4": "Bảng 15 câu hỏi ở mục C; GV đọc câu hỏi, kẻ bảng điểm", "3.1": "Phiếu sau giờ học bản giấy, mục 1 và 2", "3.2": "Phiếu sau giờ học bản giấy, mục Phản tư" },
    suco: [["Mất mạng hoặc mất điện", "HS vẽ đồ thị bằng tay trên PHT số 1; GV đọc câu hỏi trò chơi in ở mục C, kẻ bảng điểm."], ["Quá nửa lớp chưa tự học", "Bỏ hoạt động 2.3, dành thời gian cho 2.2 và trò chơi ôn tập; giao câu 3, 4 về nhà."], ["Lớp yếu tính toán", "Cả lớp cùng làm câu 4; câu 3 chuyển thành bài đọc có lời giải."], ["Hết giờ trước khi xong", "Giảm số câu trong trò chơi còn 5–6 câu, ưu tiên chủ đề lớp còn yếu."], ["Nhà trường không xếp được tiết này", "Giao hoạt động 2.2 làm bài thực hành ở nhà với bảng số liệu tải trên web; dùng 15 phút của tiết ôn tập cho trò chơi. Ghi vào nhật kí tiết dạy."]],
    dapan: () => [h3("PHT số 1, câu 1 và 2"), image(hinh("dap-an-h.png"), 10.5, .6, { alt: "Đồ thị đáp án độ phóng xạ theo thời gian" }), caption("Chấm đen là số liệu trong Bảng 25.1, đường đỏ là quy luật với T ≈ 39 s"), note("Câu 1: chấp nhận T từ 36 đến 42 s. Câu 2: từ 120 s trở đi, các điểm nằm cao hơn đường lí thuyết, lệch nhiều nhất ở 180 s (đo 22 Bq, lí thuyết khoảng 6 Bq). Có thể do chưa trừ phông nền, nguồn lẫn chất phóng xạ khác phân rã chậm hơn, sai số khi số đếm nhỏ. HS đọc T từ đoạn 120–240 s sẽ được khoảng 115 s: đó là chỗ để bàn, không phải lỗi tính."), h3("PHT số 1, câu 3 và 4"), exerciseKey("B25", "baitap"), h3("Bài tập sau giờ học"), exerciseKey("B25", "vandung"), h3("Trò chơi Đấu trường hạt nhân: 15 câu"), gameKey()],
  },
};
const TEP = { 21: "cau-truc-hat-nhan", 22: "phan-ung-hat-nhan-va-nang-luong-lien-ket", 23: "hien-tuong-phong-xa", 24: "cong-nghiep-hat-nhan", 25: "bai-tap-ve-vat-li-hat-nhan" };
export function phuLuc(bai) {
  const { ten, luuy, giay, suco, dapan, tuhoc, diem } = P[bai], B = `B${bai}`;
  return {
    meta: { file: `phu-luc-bai-${bai}-${TEP[bai]}.docx`, footer: `Phụ lục giáo án bài ${bai}: ${ten}`, titleText: `Phụ lục giáo án bài ${bai}: ${ten}` },
    build: () => [
      title("PHỤ LỤC GIÁO ÁN", 15), title(`BÀI ${bai}. ${ten.toUpperCase()}`, 16), p("Dùng kèm kế hoạch bài dạy. Mục A, B, C dành cho giáo viên; mục D in phát cho học sinh.", { align: "center", after: 140 }),
      h1("A. HỌC LIỆU THEO TỪNG HOẠT ĐỘNG"), bangDan(bai, giay), h3("Lưu ý trước khi dạy"), ...list(luuy),
      h1("B. XỬ LÍ TÌNH HUỐNG PHÁT SINH"), suCo(suco),
      h1("C. ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM"), h2("1. Trước giờ học"), h3("Câu hỏi ở các điểm dừng của phim"), filmTable(B), h3("Quiz 6 câu"), quizTable(B), ...(tuhoc ? [note(`Phiếu tự học bản giấy. ${tuhoc}`)] : []),
      h2("2. Trong giờ học"), ...dapan(), h2("3. Sau giờ học"), h3("Quiz phân nhánh: đáp án và học liệu bù"), branchKey(B),
      ...(PISA[B] ? [h3(`Bài tập tình huống “${PISA[B].ten}”: hướng dẫn chấm`), pisaKey(PISA[B]), note(`Mỗi câu chấm theo mã 2, 1, 0. Điểm tối đa ${diem}${diem === 10 ? "" : ", quy về thang 10 khi dùng làm điểm thường xuyên"}. Bài soạn theo quy trình xây dựng bài tập tiếp cận PISA của Nguyễn Thị Hải Hồng, Trần Văn Nga, Nguyễn Thị Nhị (2022).`)] : []),
      h2("4. Câu gợi hỏi theo lỗi thường gặp"), nudgeTable([B]),
      h1("D. PHIẾU VÀ THẺ ĐỂ IN"), table([1.2, 8.3, 7], [["STT", "Tên phiếu", "Số bản và lúc dùng"], ...danhMucPhieu(bai).map(([a, b], i) => [String(i + 1), a, b])], { size: 12, center: [0] }), pageBreak(), ...phieuBai(bai), gap(0),
    ],
  };
}
