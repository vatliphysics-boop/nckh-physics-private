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
  { phan: "Bắt đầu", ten: "Muốn làm gì thì vào đâu", dan: "Web có ba mục ở góc trên. Không cần tài khoản, không cần cài gì.", khoi: [
    { anh: "menu", rong: 86 },
    { buoc: ["**Bài học:** năm bài của chương. Mỗi bài chia ba phần: Trước giờ, Trên lớp, Sau giờ.", "**Kho học liệu:** lấy riêng một phim, một mô phỏng hay một tờ phiếu.", "**Giáo viên:** tải giáo án, gửi bài cho lớp, xem lớp sai ở đâu, tạo đề."] },
    { bang: [["Thầy cô muốn", "Xem trang"], ["Chuẩn bị dạy một bài", "4"], ["Gửi bài về nhà cho lớp", "5"], ["Nhận bài học sinh nộp", "6"], ["Chiếu lên bảng, dạy trên lớp", "7 và 8"], ["Biết em nào chưa làm, câu nào nhiều em sai", "9 và 10"], ["Bỏ bớt hoạt động cho vừa lớp mình", "11"], ["Ra đề kiểm tra", "12"], ["Tìm riêng một học liệu", "13"], ["Phát hướng dẫn cho học sinh", "14 và 15"], ["Xử lí khi mất mạng, thiếu máy", "16"]], cot: [80, 20] }] },
  { phan: "Bắt đầu", ten: "Dạy một bài: năm việc", dan: "Lần đầu, thầy cô cứ làm đúng thứ tự này. Quen rồi thì bỏ bớt tuỳ lớp.", khoi: [
    { moc: [
      ["Hai, ba ngày trước tiết học", "Tải giáo án về đọc. Gửi link phần Trước giờ vào nhóm của lớp.", "Trang 4, 5", "gui-link"],
      ["Tối hôm trước", "Mở Bảng tổng hợp lớp. Xem câu nào nhiều em sai, các em hỏi gì, em nào chưa làm.", "Trang 9, 10", "tong-hop-lop"],
      ["Trên lớp", "Mở phần Trên lớp, bấm Trình chiếu. Các nhóm làm trên điện thoại hoặc trên phiếu giấy.", "Trang 7, 8", "nhom"],
      ["Sau tiết học", "Gửi link phần Sau giờ để các em tự kiểm tra và ôn đúng chỗ còn yếu.", "Trang 5", "re-nhanh"],
      ["Trước tiết kế tiếp", "Xem lại bảng. So câu trả lời lần đầu với lúc nộp, nhắc riêng những em còn vướng.", "Trang 10", "nop-bai"]] },
    { nho: "Lớp không có điện thoại vẫn dạy được: thầy cô chiếu một máy, học sinh làm trên phiếu in sẵn. Cách làm ghi trong phụ lục của từng giáo án." }] },

  { phan: "Giáo viên", ten: "Chuẩn bị một bài", dan: "Vào mục **Giáo viên**.", khoi: [
    { anh: "chuan-bi", rong: 100 },
    { buoc: ["Chọn bài sắp dạy.", "Tải **giáo án** (Word, có rubric), **phụ lục** (Word, có đáp án và thẻ để cắt), **phiếu in** (PDF).", "Bấm vào một hoạt động để mở thử trên web, có kèm gợi ý cho giáo viên."] },
    { nho: "Số hoạt động trên web trùng với số trong giáo án, nên cầm giáo án là tìm được ngay hoạt động cần mở." }] },
  { phan: "Giáo viên", ten: "Gửi bài cho lớp", dan: "Vẫn ở trang **Giáo viên**, nhìn khung bên phải.", khoi: [
    { cap: ["gui-link", "ma-qr"], chia: [47, 53] },
    { buoc: ["Gõ tên lớp, ví dụ 12A1.", "Chọn phần học sinh cần làm: Trước giờ, Trên lớp hoặc Sau giờ.", "Bấm **Sao chép link**, dán vào nhóm Zalo của lớp.", "Hoặc bấm vào mã QR để phóng to, chiếu lên cho cả lớp quét."] },
    { muc: "Lời nhắn mẫu để dán kèm link" },
    { mau: ["Các em làm phần Trước giờ của bài 23 trước 21 giờ tối thứ Tư. Phim có năm chỗ dừng để hỏi, em nhớ trả lời hết.", "Tới bước Nộp bài, em gõ tên lớp và mã số của mình. Không cần ghi họ tên. Bạn nào vướng máy hoặc hết dung lượng thì nhắn riêng cho thầy cô."] },
    { nho: "Phát trước cho mỗi em một mã số, ví dụ số thứ tự trong sổ. Mã QR trong hình này chỉ để minh hoạ." }] },
  { phan: "Giáo viên", ten: "Nhận bài của học sinh", dan: "Có hai cách. Mới dùng thì chọn cách 1.", khoi: [
    { muc: "Cách 1. Qua Zalo, không cần chuẩn bị" },
    { chu: "Học sinh bấm **Lấy mã kết quả**, sao chép rồi gửi mã vào Zalo. Thầy cô chép các tin nhắn đó, dán vào **Bảng tổng hợp lớp** (trang 9)." },
    { muc: "Cách 2. Bài tự vào Google Sheet của thầy cô" },
    { chu: "Làm một lần, dùng cho mọi lớp. Vào **Giáo viên**, chọn **Nhận bài vào Google Sheet**, làm theo sáu bước. Chỗ cần bấm tô vàng." },
    { anh: "google-sheet", rong: 92 },
    { nho: "Lúc cấp quyền, Google có thể báo “Google chưa xác minh ứng dụng này”. Đoạn mã này do chính thầy cô dán và chạy trong tài khoản của thầy cô. Bấm **Nâng cao**, bấm dòng **Đi tới** tên dự án, rồi **Cho phép**." }] },
  { phan: "Giáo viên", ten: "Dạy trên lớp", dan: "Vào **Bài học**, mở bài sắp dạy.", khoi: [
    { anh: "len-lop", rong: 82 },
    { buoc: ["Chọn phần **Trên lớp**.", "Chọn hoạt động ở cột trái, đã xếp sẵn theo tiết.", "Bấm **Bước tiếp theo** để sang việc kế."] },
    { muc: "Chiếu cho cả lớp xem" },
    { chu: "Bấm **Trình chiếu** ở cuối cột trái. Chữ to hơn, menu được ẩn đi." },
    { anh: "trinh-chieu", rong: 66 },
    { buoc: ["Lùi một bước.", "Thoát trình chiếu, hoặc bấm phím Esc.", "Sang bước kế. Phím mũi tên và bút trình chiếu cũng dùng được."] }] },
  { phan: "Giáo viên", ten: "Xem gợi ý khi đang dạy", dan: "Hoạt động nào cũng có gợi ý riêng cho giáo viên.", khoi: [
    { anh: "cong-cu-gv", rong: 100 },
    { buoc: ["Mở chế độ trình chiếu.", "Hiện hoặc ẩn gợi ý. Lúc trình chiếu, web tự ẩn phần này.", "Mở phiếu giấy khi thiếu máy hoặc mất mạng.", "Khung gợi ý: thầy cô làm gì, sản phẩm cần có, trang sách giáo khoa, yêu cầu cần đạt."] },
    { nho: "Mở bài từ trang Giáo viên thì khung gợi ý hiện sẵn. Link gửi cho học sinh không hiện khung này." }] },
  { phan: "Giáo viên", ten: "Xem lớp học tới đâu", dan: "Vào **Giáo viên**, chọn **Bảng tổng hợp lớp**.", khoi: [
    { anh: "dan-ma", rong: 100 },
    { buoc: ["Dán cả cột “Mã kết quả” trong Google Sheet, hoặc dán các tin nhắn Zalo. Lẫn chữ khác cũng không sao.", "Bấm **Xem kết quả lớp**.", "Chưa có bài nào thì bấm **Xem thử với lớp mẫu** để làm quen."] },
    { anh: "ket-qua", rong: 100 },
    { buoc: ["Chọn lớp, bài, phần rồi gõ sĩ số.", "Bốn con số cho biết lớp làm tới đâu, đúng bao nhiêu ở lần đầu và khi nộp.", "Mã số những em chưa nộp."] }] },
  { phan: "Giáo viên", ten: "Đọc bảng để biết dạy lại chỗ nào", dan: "Kéo xuống dưới trang vừa mở. Số trong hai hình là của lớp mẫu do máy tạo.", khoi: [
    { anh: "giang-lai", rong: 100 },
    { y: ["Vạch nhạt là số em sai ở lần đầu, vạch đậm là số em sửa rồi vẫn sai.", "Vạch đậm còn dài thì nên giảng lại. Vạch đậm ngắn nghĩa là các em đã tự sửa được.", "Dòng **Gợi hỏi lớp** là câu hỏi dùng được ngay để mở đầu tiết học."] },
    { anh: "tung-em", rong: 100 },
    { y: ["Dòng tô vàng là em làm chưa tới một nửa, cần hỏi riêng.", "Có thêm hai mục: câu các em hỏi, và cách giải quyết các em đề xuất.", "Cuối trang có nút **Tải bảng cho SPSS (CSV)** để xử lí số liệu."] }] },
  { phan: "Giáo viên", ten: "Bỏ bớt hoạt động cho vừa lớp mình", dan: "Vào **Giáo viên**, chọn **Bàn soạn kế hoạch**.", khoi: [
    { anh: "soan-ke-hoach", rong: 88 },
    { buoc: ["Bỏ dấu ở hoạt động không dạy.", "Sửa số phút. Tổng của từng tiết hiện ở góc phải, quá 45 phút thì web báo.", "Chuyển hoạt động sang tiết khác.", "Điền thông tin lớp rồi tải bản Word."] },
    { nho: "Đây là bản rút gọn để mang lên lớp. Giáo án đầy đủ theo Công văn 5512 tải ở trang 4." }] },
  { phan: "Giáo viên", ten: "Tạo đề kiểm tra", dan: "Vào **Giáo viên**, chọn **Tạo đề kiểm tra**.", khoi: [
    { anh: "tao-de", rong: 84 },
    { buoc: ["Chọn cỡ đề có sẵn, hoặc tự đặt từ đầu.", "Sửa số câu theo bài và theo mức. Số nhỏ bên dưới là số câu đang có.", "Bấm **Chọn câu**, rồi tải đề, đáp án, ma trận và bản đặc tả."] },
    { anh: "doi-cau", rong: 54 },
    { buoc: ["Hiện đáp án để đọc lại.", "Câu nào chưa ưng thì bấm **Đổi câu khác**."] },
    { nho: "Đọc lại từng câu trước khi in. Muốn sửa chữ thì sửa trong tệp Word." }] },
  { phan: "Giáo viên", ten: "Tìm riêng một học liệu", dan: "Vào **Kho học liệu**.", khoi: [
    { anh: "kho", rong: 92 },
    { buoc: ["Lọc theo bài.", "Gõ từ cần tìm, không cần gõ dấu.", "Hoặc mở một ngăn: phim, mô phỏng, infographic, tình huống, trò chơi, tài liệu in."] },
    { nho: "Học liệu nào cũng có địa chỉ riêng. Mở ra, chép địa chỉ trên trình duyệt là gửi được cho lớp." }] },

  { phan: "Học sinh", ten: "Làm bài trên điện thoại", dan: "Hai trang này in ra phát cho lớp được.", khoi: [
    { dienThoai: [["hs-mo", "Mở link thầy cô gửi, hoặc quét mã QR. Làm xong một bước thì bấm **Bước tiếp theo**."], ["hs-phim", "Xem phim. Phim tự dừng để hỏi. Em trả lời, đọc phản hồi rồi bấm **Xem tiếp**."], ["hs-doan", "Với mô phỏng, em ghi dự đoán trước rồi mới chạy. Đoán sai cũng không sao."]] },
    { muc: "Năm điều nên biết" },
    { y: ["Link mở ngay trong Zalo thì bấm dấu ba chấm ở góc trên, chọn mở bằng trình duyệt của máy. Phim chạy tốt hơn, bài cũng lưu chắc hơn.", "Bài tự lưu trên máy em đang dùng. Tắt web rồi mở lại vẫn còn, miễn là cùng máy và cùng trình duyệt.", "Câu trả lời đầu tiên được giữ lại, để cuối bài em so với lần sửa và thấy mình đổi cách hiểu ở đâu.", "Phim không chạy hoặc mạng yếu thì bấm **Đọc bản chữ**.", "Nghe phim nên đeo tai nghe. Phim có phụ đề, bật ở góc dưới khung phim."] }] },
  { phan: "Học sinh", ten: "Hỏi gợi ý và nộp bài", dan: "", khoi: [
    { dienThoai: [["hs-goi-y", "Vướng thì bấm **Hỏi gợi ý**. Em ghi điều đã thử, chỗ còn vướng, rồi bấm **Xin gợi ý**."], ["hs-nop", "Tới bước **Nộp bài**: gõ tên lớp, mã số thầy cô phát, rồi bấm nút nộp."], ["hs-ma", "Nếu web hiện **mã kết quả**, bấm **Sao chép mã** rồi gửi cho thầy cô qua Zalo."]] },
    { muc: "Khi nộp bài" },
    { y: ["Chỉ ghi lớp và mã số. Không ghi họ tên, số điện thoại hay email.", "Chưa làm hết vẫn nộp được. Làm thêm thì nộp lại, thầy cô lấy lần mới nhất.", "Đang nộp mà mất mạng thì bài vẫn nằm trong máy. Có mạng, em mở lại trang này là bài tự gửi.", "Gợi ý có lúc lệch câu hỏi. Em đối chiếu sách giáo khoa trước khi ghi vào bài."] }] },
  { phan: "Khi cần", ten: "Khi gặp trục trặc", dan: "", khoi: [
    { bang: [["Chuyện gì", "Làm thế này"],
      ["Trường mất mạng", "Phát phiếu in (PDF). Mô phỏng thay bằng tung đồng xu hoặc hạt đậu hai màu, cách làm ghi trong phụ lục giáo án."],
      ["Chỉ có một máy chiếu", "Bấm Trình chiếu. Lớp giơ tay đoán trước, một bạn lên thao tác, cả lớp ghi vào phiếu."],
      ["Nhiều em chưa làm phần trước giờ", "Dành 8 phút đầu giờ chiếu phim ở các điểm dừng rồi làm tiếp."],
      ["Bấm tải giáo án mà không thấy tệp", "Trang đang mở bên trong Zalo hoặc Messenger. Bấm dấu ba chấm, chọn mở bằng trình duyệt rồi tải lại."],
      ["Học sinh nộp mà không gửi được", "Bài vẫn nằm trong máy. Cần gấp thì em sao chép mã kết quả gửi Zalo."],
      ["Bảng tính không nhận bài", "Mở trang Nhận bài vào Google Sheet, bấm Kiểm tra. Hay gặp nhất là chưa chọn quyền “Bất kỳ ai”."],
      ["Mã kết quả báo bị cắt", "Nhờ em bấm Sao chép mã rồi gửi lại cả đoạn, không tự bôi đen."],
      ["Đổi máy, mất bài đang làm", "Bài lưu trên từng máy. Nhắc các em nộp bài trước khi đổi máy."],
      ["Nhiều em chung một máy", "Em sau bấm **Em là bạn khác** ở đầu bài để làm từ đầu. Bài đã nộp vẫn còn."]], cot: [32, 68] },
    { muc: "Giữ an toàn cho học sinh" },
    { y: ["Học sinh dùng mã số. Danh sách mã số và họ tên thầy cô giữ riêng, không đưa lên web.", "Bài nộp nằm trong Google Sheet của thầy cô. Bảng tổng hợp xử lí ngay trên máy của thầy cô, không gửi đi đâu.", "Không đưa họ tên, hình ảnh, điểm của học sinh vào công cụ AI."] },
    { muc: "Dùng AI cho đúng" },
    { chu: "AI hỗ trợ, giáo viên kiểm duyệt, học sinh chịu trách nhiệm. Trợ lí trên web chỉ gợi ý, không chấm điểm. Giáo viên muốn tự làm học liệu bằng AI thì tải “Hướng dẫn dùng AI tạo sinh” ở cuối trang Giáo viên." }] },
];
