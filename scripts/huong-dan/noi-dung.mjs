/** Nội dung cuốn hướng dẫn sử dụng web. Bản PDF và bản Word cùng dựng từ đây (dung.mjs). Tên nút phải trùng với chữ trên web. */
export const BIA = {
  ten: "Hướng dẫn sử dụng web", phu: "Vật lí hạt nhân 12", cho: "Dành cho giáo viên và học sinh",
  nho: "Đọc trang 2 đến trang 5 là dạy được một bài. Các trang sau mở ra khi cần.",
  ai: ["Nhóm đề tài nghiên cứu khoa học sinh viên, Trường Đại học Sài Gòn", "Giảng viên hướng dẫn: PGS.TS. Nguyễn Thị Nhị"],
};
/**
 * Mỗi trang một việc. khoi: danh sách khối theo thứ tự từ trên xuống.
 *   { anh, rong }          một hình, rộng bao nhiêu phần trăm trang
 *   { buoc: [...] }        các việc, số trùng với số đỏ trong hình ngay trên
 *   { dienThoai: [...] }   ba hình điện thoại, mỗi hình một câu
 *   { bang: [[...]], cot } bảng, dòng đầu là tiêu đề
 *   { moc: [[lúc nào, làm gì, xem trang, hình]] }
 *   { nho, chu, muc, y, mau }   khung nhắc, đoạn chữ, tiêu đề nhỏ, gạch đầu dòng, lời nhắn mẫu
 */
export const TRANG = [
  { phan: "Bắt đầu", ten: "Muốn làm gì thì vào đâu", dan: "Web có ba mục và một nút phóng chữ ở góc trên. Không cần tài khoản.", khoi: [
    { anh: "menu", rong: 66 },
    { buoc: ["**Bài học:** năm bài của chương. Mỗi bài chia ba phần: Trước giờ, Trên lớp, Sau giờ.", "**Kho học liệu:** hơn 1 000 món. Chọn món mình thích rồi ghép thành bài dạy.", "**Giáo viên:** tải giáo án, gửi bài cho lớp, xem lớp sai ở đâu, tạo đề.", "**Chữ to:** phóng to chữ cả trang. Máy nhớ cho lần mở sau."] },
    { bang: [["Thầy cô muốn", "Xem trang"], ["Chuẩn bị dạy một bài", "4"], ["Gửi bài về nhà cho lớp", "5"], ["Nhận bài học sinh nộp", "6"], ["Chiếu lên bảng, dạy trên lớp", "7 và 8"], ["Biết em nào chưa làm, câu nào nhiều em sai", "9 và 10"], ["Đọc câu trả lời, đọc nhật kí tự học của từng em", "11 và 12"], ["Bỏ bớt hoạt động cho vừa lớp mình", "13"], ["Tự chọn học liệu, ghép thành bài dạy riêng", "14, 15 và 16"], ["Ra đề kiểm tra", "17"], ["Phát hướng dẫn cho học sinh", "18, 19 và 20"], ["Xử lí khi mất mạng, thiếu máy", "21"]], cot: [80, 20] }] },
  { phan: "Bắt đầu", ten: "Dạy một bài: bốn việc", dan: "Trang Giáo viên đánh số sẵn bốn việc này. Lần đầu, thầy cô cứ làm đúng thứ tự.", khoi: [
    { moc: [
      ["Trước tiết học một tuần", "Việc 1. Tải giáo án về đọc, in phiếu và cắt thẻ nếu cần.", "Trang 4", "giao-an"],
      ["Trước hai, ba ngày", "Việc 2. Chép tin nhắn soạn sẵn, dán vào nhóm Zalo của lớp.", "Trang 5", "gui-link"],
      ["Tối hôm trước", "Việc 3. Mở Bảng tổng hợp lớp: lớp dự đoán thế nào, câu nào nhiều em sai, em nào chưa làm.", "Trang 9, 10", "tong-hop-lop"],
      ["Trong tiết", "Việc 4. Bấm Trình chiếu. Các nhóm làm trên điện thoại hoặc trên phiếu giấy.", "Trang 7, 8", "nhom"],
      ["Cuối tiết", "Quay lại việc 2, chọn phần Sau giờ rồi gửi. Tối đó đọc câu vận dụng, phản tư và nhật kí của các em.", "Trang 5, 11", "re-nhanh"]] },
    { nho: "Lớp không có điện thoại vẫn dạy được: thầy cô chiếu một máy, học sinh làm trên phiếu in sẵn. Cách làm ghi trong phụ lục của từng giáo án." }] },

  { phan: "Giáo viên", ten: "Chuẩn bị một bài", dan: "Vào mục **Giáo viên**.", khoi: [
    { anh: "chuan-bi", rong: 100 },
    { buoc: ["Chọn bài sắp dạy.", "Việc 1: tải **giáo án** (Word, có rubric), **phụ lục** (Word, có đáp án và thẻ để cắt), **phiếu in** (PDF).", "Việc 2: gửi bài cho lớp, xem trang 5.", "Việc 3: xem lớp vướng ở đâu, xem trang 9.", "Việc 4: lên lớp, bấm nút vàng để trình chiếu, xem trang 7."] },
    { nho: "Tệp tải về nằm trong thư mục Tải xuống (Downloads) của máy. Kéo xuống dưới trang có mục **Mở riêng từng hoạt động**: bấm vào hình để xem thử, có gợi ý cho giáo viên. Số hoạt động trùng với số trong giáo án." }] },
  { phan: "Giáo viên", ten: "Gửi bài cho lớp", dan: "Vẫn ở trang **Giáo viên**, khung số 2 bên phải.", khoi: [
    { cap: ["gui-link", "ma-qr"], chia: [47, 53] },
    { buoc: ["Gõ tên lớp, ví dụ 12A1.", "Chọn phần học sinh cần làm: Trước giờ, Trên lớp hoặc Sau giờ.", "Bấm **Chép tin nhắn**.", "Hoặc bấm vào mã QR để phóng to, chiếu lên cho cả lớp quét."] },
    { muc: "Dán vào nhóm Zalo" },
    { y: ["Mở nhóm Zalo của lớp, bấm vào ô nhắn tin, nhấn phím Ctrl và phím V cùng lúc, rồi gửi. Dùng điện thoại thì bấm **Gửi vào nhóm lớp** rồi chọn Zalo.", "Tin nhắn soạn sẵn đã có link, thời lượng và cách nộp. Muốn thêm ngày giờ hạn nộp thì bấm vào khung chữ, sửa rồi mới chép."] },
    { nho: "Phát trước cho mỗi em một mã số, ví dụ số thứ tự trong sổ. Mã QR trong hình này chỉ để minh hoạ." }] },
  { phan: "Giáo viên", ten: "Nhận bài của học sinh", dan: "Có hai cách. Mới dùng thì chọn cách 1.", khoi: [
    { muc: "Cách 1. Qua Zalo, không cần chuẩn bị" },
    { chu: "Học sinh bấm **Lấy mã kết quả**, rồi bấm **Gửi cho thầy cô** và chọn nhóm Zalo; máy không có nút này thì bấm **Sao chép mã**. Thầy cô chép các tin nhắn đó, dán vào **Bảng tổng hợp lớp** (trang 9). Chép nhanh: trên Zalo máy tính, bấm chuột phải vào một tin có mã, chọn “Chọn nhiều tin nhắn”." },
    { muc: "Cách 2. Bài tự vào Google Sheet của thầy cô" },
    { chu: "Làm một lần, dùng cho mọi lớp. Vào **Giáo viên**, chọn **Nhận bài vào Google Sheet**, làm theo sáu bước. Chỗ cần bấm tô vàng. Xong rồi thì Bảng tổng hợp lớp tự lấy bài về, khỏi phải chép mã." },
    { anh: "google-sheet", rong: 92 },
    { nho: "Lúc cấp quyền, Google có thể báo “Google chưa xác minh ứng dụng này”. Đoạn mã này do chính thầy cô dán và chạy trong tài khoản của thầy cô. Bấm **Nâng cao**, bấm dòng **Đi tới** tên dự án, rồi **Cho phép**." }] },
  { phan: "Giáo viên", ten: "Dạy trên lớp", dan: "Vào **Bài học**, mở bài sắp dạy.", khoi: [
    { anh: "len-lop", rong: 63 },
    { buoc: ["Chọn phần **Trên lớp**.", "Chọn hoạt động ở cột trái, đã xếp sẵn theo tiết.", "Bấm **Bước tiếp theo** để sang việc kế."] },
    { muc: "Chiếu cho cả lớp xem" },
    { chu: "Bấm nút vàng **Trình chiếu** ở đầu trang, hoặc nút Trình chiếu ở việc 4 của trang Giáo viên. Chữ to hơn, menu được ẩn đi." },
    { anh: "trinh-chieu", rong: 57 },
    { buoc: ["Lùi một bước.", "**Chốt kiến thức**: cả màn hình thành phần ghi vở, cùng câu chữ với Bước 4 trong giáo án. Bấm lần nữa để về hoạt động.", "Thoát trình chiếu, hoặc bấm phím Esc.", "Phóng kín màn hình, giấu thanh địa chỉ của trình duyệt.", "Sang bước kế. Phím mũi tên và bút trình chiếu cũng dùng được."] }] },
  { phan: "Giáo viên", ten: "Xem gợi ý khi đang dạy", dan: "Hoạt động nào cũng có gợi ý riêng cho giáo viên.", khoi: [
    { anh: "cong-cu-gv", rong: 100 },
    { buoc: ["Mở chế độ trình chiếu.", "Hiện hoặc ẩn gợi ý. Lúc trình chiếu, web tự ẩn phần này.", "Mở phiếu giấy khi thiếu máy hoặc mất mạng.", "Khung gợi ý: thầy cô làm gì, sản phẩm cần có, trang sách giáo khoa, yêu cầu cần đạt. Dòng cuối dẫn sang món cùng loại trong kho để thay."] },
    { nho: "Mở bài từ trang Giáo viên thì khung gợi ý hiện sẵn. Link gửi cho học sinh không hiện khung này." }] },
  { phan: "Giáo viên", ten: "Xem lớp học tới đâu", dan: "Vào **Giáo viên**, chọn **Bảng tổng hợp lớp**.", khoi: [
    { anh: "lay-bai", rong: 92 },
    { buoc: ["Đã nối Google Sheet: bấm **Lấy bài từ Google Sheet**. Sau đó cứ nửa phút web lấy thêm bài mới, thầy cô để mở trong tiết cũng được.", "Chưa nối: mở mục dán mã, dán cả cột “Mã kết quả” hoặc các tin nhắn Zalo rồi bấm **Xem kết quả lớp**.", "Chưa có bài nào thì bấm **Xem thử với lớp mẫu** để làm quen."] },
    { anh: "ket-qua", rong: 92 },
    { buoc: ["Chọn lớp, bài, phần rồi gõ sĩ số.", "Bốn con số cho biết lớp làm tới đâu, đúng bao nhiêu ở lần đầu và khi nộp.", "Mã số những em chưa nộp."] },
    { nho: "Máy dùng chung ở trường thì xem xong bấm **Quên bảng tính trên máy này**, nằm trong dòng “Mở ở máy khác, hoặc máy này dùng chung”." }] },
  { phan: "Giáo viên", ten: "Đọc bảng để chuẩn bị tiết học", dan: "Kéo xuống dưới trang vừa mở. Số trong hình là của lớp mẫu do máy tạo.", khoi: [
    { anh: "du-doan", rong: 100 },
    { y: ["Đây là lần chốt đầu tiên của Phiếu dự đoán. Lấy hai ý kiến trái ngược nhiều em chọn để mở đầu tiết học.", "Bấm **Đọc lí do các em viết** để xem các em nghĩ gì."] },
    { anh: "giang-lai", rong: 100 },
    { y: ["Vạch nhạt là số em sai ở lần đầu, vạch đậm là số em sửa rồi vẫn sai.", "Vạch đậm còn dài thì nên giảng lại. Vạch đậm ngắn nghĩa là các em đã tự sửa được.", "Dòng **Gợi hỏi lớp** là câu hỏi dùng được ngay khi giảng lại."] }] },
  { phan: "Giáo viên", ten: "Đọc bài viết và xem từng em", dan: "Vẫn ở **Bảng tổng hợp lớp**, chọn phần Sau giờ để đọc phản tư.", khoi: [
    { anh: "hoc-sinh-viet", rong: 86 },
    { buoc: ["Chọn câu hỏi muốn đọc: câu vận dụng, bằng chứng làm em đổi ý, cách tự học bài sau."] },
    { y: ["Câu viết giống nhau được gom một dòng, kèm mã số từng em.", "Chọn hai bài có dẫn bằng chứng rõ để đọc ở đầu tiết sau, không nêu mã số. Mức chấm ghi trong rubric của giáo án."] },
    { anh: "tung-em", rong: 84 },
    { y: ["Dòng tô vàng là em làm chưa tới một nửa, cần hỏi riêng.", "Ở phần Trước giờ còn có câu các em hỏi và cách giải quyết các em đề xuất.", "Cuối trang có nút **Tải bảng cho SPSS (CSV)** để xử lí số liệu."] }] },
  { phan: "Giáo viên", ten: "Đọc nhật kí tự học của từng em", dan: "Trong **Bảng tổng hợp lớp**, kéo tới danh sách lớp rồi bấm vào mã số.", khoi: [
    { anh: "nhat-ki-gv", rong: 84 },
    { y: ["Nhật kí tự ghép từ bài em đã làm: mục tiêu em đặt, điều em đoán và lần sửa, câu từng sai và cách sửa, điều em hỏi, cách em sẽ tự học bài sau.", "Dưới nhật kí là mười chỉ báo tự học, mỗi chỉ báo kèm minh chứng lấy từ bài làm. Chọn mức 1 tới 4 theo rubric trong giáo án; không đủ minh chứng thì chọn NA.", "Bấm **Tải điểm tự học** để lấy bảng điểm của cả lớp, mở bằng Excel hoặc SPSS. Điểm chấm nằm trên máy của thầy cô.", "Học sinh xem nhật kí của mình ở mục **Bài học**, ô **Nhật kí tự học**, và in ra được."] },
    { nho: "Hai người cùng chấm thì mỗi người chấm trên một máy, tải hai bảng rồi so. Chỗ lệch nhau thì đọc lại minh chứng và thống nhất." }] },
  { phan: "Giáo viên", ten: "Bỏ bớt hoạt động cho vừa lớp mình", dan: "Vào **Giáo viên**, chọn **Bàn soạn kế hoạch**.", khoi: [
    { anh: "soan-ke-hoach", rong: 82 },
    { buoc: ["Bỏ dấu ở hoạt động không dạy.", "Sửa số phút. Tổng của từng tiết hiện ở góc phải, quá 45 phút thì web báo.", "Chuyển hoạt động sang tiết khác.", "Điền thông tin lớp rồi tải bản Word."] },
    { nho: "Đây là bản rút gọn để mang lên lớp. Giáo án đầy đủ theo Công văn 5512 thì tải theo cách ở trang 4." }] },
  { phan: "Giáo viên", ten: "Chọn học liệu trong kho", dan: "Vào **Kho học liệu**, hoặc ở trang **Giáo viên** bấm **Chọn món cho bài** đang chuẩn bị.", khoi: [
    { anh: "kho", rong: 78 },
    { buoc: ["Lọc theo bài.", "Gõ từ cần tìm, không cần gõ dấu.", "Hoặc mở một ngăn. Bên trong còn lọc được theo dạng, chủ đề, mức độ Biết, Hiểu, Vận dụng."] },
    { anh: "xem-mon", rong: 78 },
    { buoc: ["Bấm vào một món để xem kĩ, bấm **Hiện đáp án** để đọc lời giải.", "Ưng thì bấm **Chọn vào bài dạy**.", "**Dùng ngay**: chiếu riêng món này, chép chữ, tải hình, tải bảng số liệu cho Excel."] }] },
  { phan: "Giáo viên", ten: "Ghép món thành bài dạy", dan: "Vào **Giáo viên**, chọn **Ghép bài dạy từ kho**. Các món vừa chọn đã nằm sẵn ở đây.", khoi: [
    { anh: "ghep-bai", rong: 87 },
    { buoc: ["Đặt tên bài. Dùng bài mẫu thì bấm **Đổi bộ khác** để web chọn lại.", "Sửa số phút, đưa món lên xuống, chuyển sang giai đoạn khác hoặc bỏ đi.", "**Chiếu lên lớp**, xem trang sau.", "**Chép link cho học sinh**, hoặc cho lớp quét mã QR.", "Tải Word: phiếu học sinh có chỗ viết, bản giáo viên có đáp án và cách dùng."] },
    { y: ["Chưa biết bắt đầu từ đâu thì bấm một trong năm **bài mẫu**: có phần tự học ở nhà, tám món vừa đúng 45 phút trên lớp và phần làm sau giờ.", "**Gửi đồng nghiệp cùng sửa** chép một link khác. Người nhận sửa thoải mái, bài của thầy cô không đổi.", "**Cất bài này** để dành cho lần sau. Bài cất nằm trên máy của thầy cô."] }] },
  { phan: "Giáo viên", ten: "Chiếu bài đã ghép, gửi cho lớp", dan: "Mỗi màn hình một món, chữ tự phóng to theo màn chiếu.", khoi: [
    { anh: "chieu-bai", rong: 62 },
    { buoc: ["**Hiện đáp án** khi lớp đã trả lời. Phím D cũng được.", "Bấm giờ theo số phút đã đặt.", "Nhảy tới món bất kì.", "Sang món kế. Phím mũi tên và bút trình chiếu cũng dùng được."] },
    { muc: "Học sinh mở link thì thấy gì" },
    { dienThoai: [["hs-ghep-mon", "Từng món một. Câu mở thì em viết ý mình trước, gợi ý mở ra sau."], ["hs-ghep-cau", "Câu có đáp án thì chấm ngay, kèm lời giải."], ["hs-ghep-xong", "Cuối bài bấm **Chép để gửi thầy cô** rồi dán vào Zalo, hoặc in ra."]] },
    { nho: "Bài ghép không tự vào Bảng tổng hợp lớp. Cần số liệu của cả lớp thì giao bài học có sẵn ở trang 5." }] },
  { phan: "Giáo viên", ten: "Tạo đề kiểm tra", dan: "Vào **Giáo viên**, chọn **Tạo đề kiểm tra**.", khoi: [
    { anh: "tao-de", rong: 73 },
    { buoc: ["Chọn cỡ đề có sẵn, hoặc tự đặt từ đầu.", "Sửa số câu theo bài và theo mức. Số nhỏ bên dưới là số câu đang có.", "Bấm **Chọn câu**, rồi tải đề, đáp án, ma trận và bản đặc tả."] },
    { anh: "doi-cau", rong: 54 },
    { buoc: ["Hiện đáp án để đọc lại.", "Câu nào chưa ưng thì bấm **Đổi câu khác**."] },
    { nho: "Đọc lại từng câu trước khi in. Muốn sửa chữ thì sửa trong tệp Word. Cần đề ôn nhanh thì cho lớp vào **Phòng luyện đề**, trang 20." }] },

  { phan: "Học sinh", ten: "Làm bài trên điện thoại", dan: "Ba trang này in ra phát cho lớp được.", khoi: [
    { dienThoai: [["hs-mo", "Mở link thầy cô gửi, hoặc quét mã QR. Làm xong một bước thì bấm **Bước tiếp theo**."], ["hs-phim", "Xem phim. Phim tự dừng để hỏi. Em trả lời, đọc phản hồi rồi bấm **Xem tiếp**."], ["hs-doan", "Với mô phỏng, em ghi dự đoán trước rồi mới chạy. Đoán sai cũng không sao."]] },
    { muc: "Sáu điều nên biết" },
    { y: ["Chọn sai lần đầu, web hỏi lại một câu để em tự nghĩ rồi chọn lại. Sai lần nữa, hoặc bấm **Xem giải thích**, mới có lời giải.", "Link mở ngay trong Zalo thì bấm dấu ba chấm ở góc trên, chọn mở bằng trình duyệt của máy. Phim chạy tốt hơn, bài cũng lưu chắc hơn.", "Bài tự lưu trên máy em đang dùng. Tắt web rồi mở lại vẫn còn, miễn là cùng máy và cùng trình duyệt.", "Câu trả lời đầu tiên được giữ lại, để cuối bài em so với lần sửa và thấy mình đổi cách hiểu ở đâu.", "Phim không chạy hoặc mạng yếu thì bấm **Đọc bản chữ**.", "Nghe phim nên đeo tai nghe. Phim có phụ đề, bật ở góc dưới khung phim."] }] },
  { phan: "Học sinh", ten: "Hỏi gợi ý và nộp bài", dan: "", khoi: [
    { dienThoai: [["hs-goi-y", "Vướng thì bấm **Hỏi gợi ý**. Em ghi điều đã thử, chỗ còn vướng, rồi bấm **Xin gợi ý**. Chưa trúng thì chọn ý khác trong danh sách."], ["hs-nop", "Tới bước **Nộp bài**: gõ tên lớp, mã số thầy cô phát, rồi bấm nút nộp."], ["hs-ma", "Nếu web hiện **mã kết quả**, bấm **Gửi cho thầy cô** rồi chọn Zalo, hoặc bấm **Sao chép mã** rồi tự dán."]] },
    { muc: "Khi nộp bài" },
    { y: ["Chỉ ghi lớp và mã số. Không ghi họ tên, số điện thoại hay email.", "Chưa làm hết vẫn nộp được. Làm thêm thì nộp lại, thầy cô lấy lần mới nhất.", "Đang nộp mà mất mạng thì bài vẫn nằm trong máy. Có mạng, em mở lại trang này là bài tự gửi.", "Trợ lí tìm theo từ khoá nên có lúc hiểu chưa trúng. Em đối chiếu sách giáo khoa trước khi ghi vào bài."] }] },
  { phan: "Học sinh", ten: "Luyện đề và xem nhật kí", dan: "Vào **Bài học**, hai ô cuối trang.", khoi: [
    { dienThoai: [["hs-luyen", "**Phòng luyện đề**: chọn bài cần ôn, chọn đề 15, 45 hoặc 50 phút. Mỗi lần một đề mới."], ["hs-diem", "Nộp xong biết điểm từng phần, từng bài và phần nên ôn. Bấm **Luyện phần còn yếu** để làm lại câu sai và câu cùng dạng."], ["hs-nhat-ki", "**Nhật kí tự học**: mục tiêu, câu từng sai và cách em đã sửa, gom theo từng bài."]] },
    { muc: "Nên biết" },
    { y: ["Đề 50 phút chia ba phần và chấm theo thang của đề tốt nghiệp: câu đúng sai được 0,1; 0,25; 0,5 hoặc 1 điểm tuỳ số ý đúng.", "Hết giờ máy tự nộp. Muốn làm thong thả thì bỏ dấu **Tính giờ** trước khi bắt đầu.", "Lỡ tắt trang, mở lại vẫn còn bài đang làm. Kết quả chỉ lưu trên máy em, không gửi cho ai.", "Sai câu nào, em viết một dòng vào vở: lần trước sai vì đâu. Lần sau gặp câu cùng dạng, em sẽ nhớ."] }] },
  { phan: "Khi cần", ten: "Khi gặp trục trặc", dan: "", khoi: [
    { bang: [["Chuyện gì", "Làm thế này"],
      ["Chữ nhỏ, khó đọc", "Bấm **Chữ to** ở góc trên bên phải. Cần to hơn nữa thì giữ phím Ctrl rồi nhấn dấu cộng."],
      ["Trường mất mạng", "Phát phiếu in (PDF). Mô phỏng thay bằng tung đồng xu hoặc hạt đậu hai màu, cách làm ghi trong phụ lục giáo án."],
      ["Chỉ có một máy chiếu", "Bấm Trình chiếu. Lớp giơ tay đoán trước, một bạn lên thao tác, cả lớp ghi vào phiếu."],
      ["Nhiều em chưa làm phần trước giờ", "Dành 8 phút đầu giờ chiếu phim ở các điểm dừng rồi làm tiếp."],
      ["Bấm tải giáo án mà không thấy tệp", "Trang đang mở bên trong Zalo hoặc Messenger. Bấm dấu ba chấm, chọn mở bằng trình duyệt rồi tải lại."],
      ["Bảng tính không nhận bài", "Mở trang Nhận bài vào Google Sheet, bấm Kiểm tra. Hay gặp nhất là chưa chọn quyền “Bất kỳ ai”."],
      ["Nộp không được, hoặc mã báo bị cắt", "Bài vẫn nằm trong máy. Nhờ em bấm Sao chép mã rồi gửi lại cả đoạn qua Zalo, không tự bôi đen."],
      ["Đổi máy, mất bài đang làm", "Bài lưu trên từng máy. Nhắc các em nộp bài trước khi đổi máy."],
      ["Nhiều em chung một máy", "Em sau bấm **Em là bạn khác** ở đầu bài để làm từ đầu. Bài đã nộp vẫn còn."]], cot: [32, 68] },
    { muc: "Giữ an toàn cho học sinh" },
    { y: ["Học sinh dùng mã số. Danh sách mã số và họ tên thầy cô giữ riêng, không đưa lên web.", "Bài nộp nằm trong Google Sheet của thầy cô. Bảng tổng hợp xử lí ngay trên máy của thầy cô, không gửi đi đâu.", "Không đưa họ tên, hình ảnh, điểm của học sinh vào công cụ AI."] },
    { muc: "Dùng AI cho đúng" },
    { chu: "AI hỗ trợ, giáo viên kiểm duyệt, học sinh chịu trách nhiệm. Trợ lí trên web chỉ gợi ý, không chấm điểm. Giáo viên muốn tự làm học liệu bằng AI thì tải “Hướng dẫn dùng AI tạo sinh” ở cuối trang Giáo viên." }] },
];
