/** Nội dung cuốn hướng dẫn sử dụng web. Bản PDF và bản Word cùng dựng từ đây (dung.mjs). Tên nút phải trùng với chữ trên web. */
export const BIA = {
  ten: "Hướng dẫn sử dụng web", phu: "Vật lí hạt nhân 12", cho: "Dành cho giáo viên và học sinh",
  nho: "Bận thì chỉ cần đọc trang 2. Các trang sau mở ra khi cần, việc nào cũng có hình.",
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
/** Bảng một trang: muốn làm gì, bấm ở đâu, thấy gì là đúng. Vừa là trang 2 của cuốn, vừa in riêng dán ở bàn giáo viên. */
export const TRA_NHANH = {
  ten: "Bảng tra nhanh", dan: "Bấm nhầm thì bấm **Giáo viên** ở menu trên cùng để quay về, không mất gì.",
  gv: [["Thầy cô muốn", "Bấm ở đâu", "Thấy gì là đúng", "Trang"],
    ["Chữ to hơn", "**Chữ to** ở góc trên. Trên điện thoại, nút này ở cuối trang", "Chữ cả trang to lên, lần sau mở vẫn to", "{{vao}}"],
    ["Lấy giáo án, phiếu in", "**Giáo viên**, chọn bài, việc 1, **Giáo án**. Đọc ngay thì bấm **PDF**", "Tệp Word nằm trong mục Tải xuống", "{{chuan-bi}}"],
    ["Giao bài về nhà, giao phần sau giờ", "**Giáo viên**, việc 2, gõ tên lớp, **Chép tin nhắn**, dán vào Zalo", "Tin nhắn có sẵn link và cách nộp bài", "{{gui}}"],
    ["Biết em nào chưa làm", "**Giáo viên**, việc 3, **Mở bảng tổng hợp**", "Khung **Đọc nhanh trước giờ dạy** ghi sẵn mã số từng em", "{{xem-lop}}"],
    ["Biết nên giảng lại chỗ nào", "Khung **Đọc nhanh trước giờ dạy**, dòng **Giảng lại**, bấm **Xem kĩ**", "Câu nhiều em sửa rồi vẫn sai, kèm câu để hỏi lớp", "{{doc-bang}}"],
    ["Chiếu bài, cho lớp ghi vở", "**Giáo viên**, việc 4, **Trình chiếu**. Cần ghi vở thì bấm **Chốt kiến thức**", "Chữ to, menu ẩn đi. Phần chốt hiện kín màn hình", "{{day}}"],
    ["Lớp mở bước nào cũng được", "Việc 2, bỏ dấu **Bắt làm lần lượt**, chép lại tin nhắn", "Học sinh thấy mọi bước đều mở", "{{gui}}"],
    ["Bỏ bớt hoạt động", "**Giáo viên**, **Bàn soạn kế hoạch**", "Tổng số phút từng tiết hiện ở góc phải", "{{bot}}"],
    ["Tự chọn học liệu", "**Kho học liệu**, bấm một món, **Chọn vào bài dạy**", "Món nằm trong **Ghép bài dạy của tôi**", "{{kho}}"],
    ["Bài giảng 3D", "**Kho học liệu**, **Video bài giảng**", "Dưới video có tên từng phần", "{{video}}"],
    ["Lấy câu hỏi", "**Kho học liệu**, **Bộ câu hỏi**, bấm một mục, **Lấy 5 câu bất kì**", "Năm câu nằm chung một khối trong bài dạy", "{{bo-cau-hoi}}"],
    ["Tự viết hoặc sửa một món", "**Ghép bài dạy của tôi**, bấm **Tự viết một món** hoặc **Sửa nội dung**", "Bên cạnh hiện đúng hình học sinh sẽ thấy", "{{tu-soan}}"],
    ["Lấy bài dạy làm sẵn", "**Giáo viên**, **Bài dạy dựng sẵn**, chọn bài, kiểu dạy, bản", "Ba phần đều có món, trên lớp vừa 45 phút", "{{dung-san}}"],
    ["Ra đề kiểm tra", "**Giáo viên**, **Tạo đề kiểm tra**, **Chọn câu**", "Đề, đáp án, ma trận tải về bằng Word", "{{de}}"],
    ["Dạy khi mất mạng", "Tải sẵn **Phiếu in** ở việc 1", "Phiếu PDF và thẻ để cắt", "{{truc-trac}}"]],
  hs: [["Học sinh", "Bấm ở đâu", "Thấy gì là đúng", "Trang"],
    ["Làm bài", "Mở link thầy cô gửi, làm từng bước", "Nút **Bước tiếp theo** hiện ra", "{{hs-lam}}"],
    ["Xem phim", "Xem hết, trả lời khi phim dừng. Mạng yếu: **Đọc bản chữ**", "Dòng dưới cùng cho biết đã xem bao nhiêu phần trăm", "{{hs-lam}}"],
    ["Bị vướng", "**Hỏi gợi ý**, ghi điều đã thử", "Gợi ý, không phải đáp án", "{{hs-nop}}"],
    ["Nộp bài", "Bước **Nộp bài**, gõ lớp và mã số", "Web báo đã nộp, hoặc hiện mã để gửi thầy cô", "{{hs-nop}}"]],
  cot: [21, 39, 32, 8],
};

export const TRANG = [
  { phan: "Bắt đầu", id: "tra", rongLe: true, ten: TRA_NHANH.ten, dan: TRA_NHANH.dan, khoi: [{ bang: TRA_NHANH.gv, cot: TRA_NHANH.cot, gon: true }, { bang: TRA_NHANH.hs, cot: TRA_NHANH.cot, gon: true }] },
  { phan: "Bắt đầu", id: "vao", ten: "Muốn làm gì thì vào đâu", dan: "Web có ba mục và một nút phóng chữ ở góc trên. Không cần tài khoản.", khoi: [
    { anh: "menu", rong: 54 },
    { buoc: ["**Bài học:** năm bài của chương. Mỗi bài chia ba phần: Trước giờ, Trên lớp, Sau giờ.", "**Kho học liệu:** hơn 2 500 món. Chọn, sửa hoặc viết thêm rồi ghép thành bài dạy.", "**Giáo viên:** tải giáo án, gửi bài cho lớp, xem lớp sai ở đâu, tạo đề.", "**Chữ to:** phóng to chữ cả trang. Máy nhớ cho lần mở sau."] },
    { bang: [["Thầy cô muốn", "Xem trang"], ["Chuẩn bị dạy một bài", "{{chuan-bi}}"], ["Gửi bài về nhà cho lớp", "{{gui}}"], ["Nhận bài học sinh nộp", "{{nhan}}"], ["Chiếu lên bảng, chiếu một cảnh phim", "{{day}}, {{video}} và {{goi-y-gv}}"], ["Biết em nào chưa làm, câu nào nhiều em sai", "{{xem-lop}} và {{doc-bang}}"], ["Đọc câu trả lời, đọc nhật kí tự học của từng em", "{{tung-em}} và {{nhat-ki}}"], ["Bỏ bớt hoạt động cho vừa lớp mình", "{{bot}}"], ["Tự chọn học liệu, ghép thành bài dạy riêng", "{{kho}}, {{ghep}} và {{chieu-ghep}}"], ["Lấy câu hỏi theo bài, chủ đề, dạng câu", "{{bo-cau-hoi}}"], ["Tự viết món của mình, chọn một kiểu dạy", "{{tu-soan}} và {{kieu-day}}"], ["Ra đề kiểm tra", "{{de}}"], ["Phát hướng dẫn cho học sinh", "{{hs-lam}}, {{hs-nop}} và {{hs-luyen}}"], ["Xử lí khi mất mạng, thiếu máy", "{{truc-trac}}"]], cot: [80, 20] }] },
  { phan: "Bắt đầu", id: "bon-viec", ten: "Dạy một bài: bốn việc", dan: "Trang Giáo viên đánh số sẵn bốn việc này. Lần đầu, thầy cô cứ làm đúng thứ tự.", khoi: [
    { moc: [
      ["Trước tiết học một tuần", "Việc 1. Tải giáo án về đọc, in phiếu và cắt thẻ nếu cần.", "Trang {{chuan-bi}}", "giao-an"],
      ["Trước hai, ba ngày", "Việc 2. Chép tin nhắn soạn sẵn, dán vào nhóm Zalo của lớp.", "Trang {{gui}}", "gui-link"],
      ["Tối hôm trước", "Việc 3. Mở Bảng tổng hợp lớp: lớp dự đoán thế nào, câu nào nhiều em sai, em nào chưa làm.", "Trang {{xem-lop}}, {{doc-bang}}", "tong-hop-lop"],
      ["Trong tiết", "Việc 4. Bấm Trình chiếu. Các nhóm làm trên điện thoại hoặc trên phiếu giấy.", "Trang {{day}}, {{goi-y-gv}}", "nhom"],
      ["Cuối tiết", "Quay lại việc 2, chọn phần Sau giờ rồi gửi. Tối đó đọc câu vận dụng, phản tư và nhật kí của các em.", "Trang {{gui}}, {{tung-em}}", "re-nhanh"]] },
    { nho: "Lớp không có điện thoại vẫn dạy được: thầy cô chiếu một máy, học sinh làm trên phiếu in sẵn. Cách làm ghi trong phụ lục của từng giáo án." }] },

  { phan: "Giáo viên", id: "chuan-bi", ten: "Chuẩn bị một bài", dan: "Vào mục **Giáo viên**.", khoi: [
    { anh: "chuan-bi", rong: 100 },
    { buoc: ["Chọn bài sắp dạy.", "Việc 1: tải **giáo án** (Word), **phụ lục** (Word, có đáp án, thẻ để cắt và rubric), **phiếu in** (PDF). Máy không có Word thì bấm dòng chữ bên dưới để đọc bản PDF.", "Việc 2: gửi bài cho lớp, xem trang {{gui}}.", "Việc 3: xem lớp vướng ở đâu, xem trang {{xem-lop}}.", "Việc 4: lên lớp, bấm nút vàng để trình chiếu, xem trang {{day}}."] },
    { nho: "Tệp tải về nằm trong thư mục Tải xuống (Downloads) của máy. Bấm dòng **Mở riêng từng hoạt động** ở dưới trang để xem thử từng hoạt động, có gợi ý cho giáo viên. Số hoạt động trùng với số trong giáo án." }] },
  { phan: "Giáo viên", id: "gui", ten: "Gửi bài cho lớp", dan: "Vẫn ở trang **Giáo viên**, khung số 2 bên phải.", khoi: [
    { cap: ["gui-link", "ma-qr"], chia: [47, 53] },
    { buoc: ["Gõ tên lớp, ví dụ 12A1.", "Chọn phần học sinh cần làm: Trước giờ, Trên lớp hoặc Sau giờ.", "Để nguyên dấu **Bắt làm lần lượt** thì học sinh phải xem hết phim, xong bước này mới mở được bước sau. Bỏ dấu nếu thầy cô muốn lớp mở bước nào cũng được.", "Bấm **Chép tin nhắn**.", "Hoặc bấm vào mã QR để phóng to, chiếu lên cho cả lớp quét."] },
    { muc: "Dán vào nhóm Zalo" },
    { y: ["Mở nhóm Zalo của lớp, bấm vào ô nhắn tin, nhấn phím Ctrl và phím V cùng lúc, rồi gửi. Dùng điện thoại thì bấm **Gửi vào nhóm lớp** rồi chọn Zalo.", "Tin nhắn soạn sẵn đã có link, thời lượng và cách nộp. Muốn thêm ngày giờ hạn nộp thì bấm vào khung chữ, sửa rồi mới chép."] },
    { nho: "Phát trước cho mỗi em một mã số, ví dụ số thứ tự trong sổ. Mã QR trong hình này chỉ để minh hoạ." }] },
  { phan: "Giáo viên", id: "nhan", ten: "Nhận bài của học sinh", dan: "Có hai cách. Mới dùng thì chọn cách 1.", khoi: [
    { muc: "Cách 1. Qua Zalo, không cần chuẩn bị" },
    { chu: "Học sinh bấm **Lấy mã kết quả**, rồi bấm **Gửi cho thầy cô** và chọn nhóm Zalo; máy không có nút này thì bấm **Sao chép mã**. Thầy cô chép các tin nhắn đó, dán vào **Bảng tổng hợp lớp** (trang {{xem-lop}}). Chép nhanh: trên Zalo máy tính, bấm chuột phải vào một tin có mã, chọn “Chọn nhiều tin nhắn”." },
    { muc: "Cách 2. Bài tự vào Google Sheet của thầy cô" },
    { chu: "Làm một lần, dùng cho mọi lớp. Vào **Giáo viên**, chọn **Nhận bài vào Google Sheet**, làm theo sáu bước. Chỗ cần bấm tô vàng. Xong rồi thì Bảng tổng hợp lớp tự lấy bài về, khỏi phải chép mã." },
    { anh: "google-sheet", rong: 92 },
    { nho: "Lúc cấp quyền, Google có thể báo “Google chưa xác minh ứng dụng này”. Đoạn mã này do chính thầy cô dán và chạy trong tài khoản của thầy cô. Bấm **Nâng cao**, bấm dòng **Đi tới** tên dự án, rồi **Cho phép**." }] },
  { phan: "Giáo viên", id: "day", ten: "Dạy trên lớp", dan: "Vào **Giáo viên**, chọn bài, tới việc 4 bấm nút vàng **Trình chiếu**.", khoi: [
    { anh: "trinh-chieu", rong: 60 },
    { buoc: ["Lùi một bước.", "**Chốt kiến thức**: cả màn hình thành phần ghi vở, cùng câu chữ với phần GV chốt kiến thức trong giáo án. Bấm lần nữa để về hoạt động.", "Thoát trình chiếu, hoặc bấm phím Esc.", "Phóng kín màn hình, giấu thanh địa chỉ của trình duyệt.", "**Bước tiếp theo**: sang bước kế. Phím mũi tên và bút trình chiếu cũng dùng được."] },
    { muc: "Muốn xem kĩ trước khi chiếu" },
    { chu: "Thoát trình chiếu thì hiện danh sách bước ở cột trái và gợi ý cho thầy cô. Thầy cô vào thẳng từ mục **Bài học** mà web hỏi về phần trước đó thì bấm **Tôi là giáo viên**, mọi bước sẽ mở." },
    { anh: "len-lop", rong: 50 },
    { buoc: ["Chọn phần của bài.", "Chọn hoạt động, đã xếp sẵn theo tiết.", "Trở lại màn chiếu."] }] },
  { phan: "Giáo viên", id: "video", ten: "Chiếu một cảnh phim, một phần bài giảng", dan: "Mỗi bài có một phim hoạt hình và hai video bài giảng. Không cần chiếu trọn, thầy cô tới thẳng chỗ cần.", khoi: [
    { anh: "hai-ban", rong: 60 },
    { buoc: ["Trong bài học, mở phần **Sau giờ**, bấm **Xem lại bài giảng**.", "Chọn bản: **Hoạt hình 3D** đi vào trong nguyên tử, lò phản ứng; **Viết bảng** thì cô giáo làm mẫu từng bước.", "Bấm tên một phần để tới thẳng phần ấy."] },
    { anh: "toi-canh", rong: 60 },
    { y: ["Dưới phim hoạt hình có dòng **Tới thẳng một cảnh**. Thầy cô chiếu từ đây thì phim chạy thẳng, không dừng hỏi. Muốn phim dừng hỏi lại thì bấm **Bật lại câu hỏi**.", "Học sinh cũng thấy các cảnh này, nhưng cảnh sau câu hỏi chưa trả lời thì chưa mở.", "Trong **Kho học liệu**, ngăn **Video bài giảng** có đủ mười video; ngăn **Mô phỏng tương tác** có tám mô hình 3D, kéo chuột hoặc bấm nút mũi tên để xoay."] }] },
  { phan: "Giáo viên", id: "goi-y-gv", ten: "Xem gợi ý khi đang dạy", dan: "Hoạt động nào cũng có gợi ý riêng cho giáo viên.", khoi: [
    { anh: "cong-cu-gv", rong: 100 },
    { buoc: ["Mở chế độ trình chiếu.", "Hiện hoặc ẩn gợi ý. Lúc trình chiếu, web tự ẩn phần này.", "Mở phiếu giấy khi thiếu máy hoặc mất mạng.", "Khung gợi ý: thầy cô làm gì, sản phẩm cần có, trang sách giáo khoa, yêu cầu cần đạt. Dòng cuối dẫn sang món cùng loại trong kho để thay."] },
    { nho: "Mở bài từ trang Giáo viên thì khung gợi ý hiện sẵn. Link gửi cho học sinh không hiện khung này." }] },
  { phan: "Giáo viên", id: "xem-lop", ten: "Xem lớp học tới đâu", dan: "Vào **Giáo viên**, chọn **Bảng tổng hợp lớp**.", khoi: [
    { anh: "lay-bai", rong: 72 },
    { buoc: ["Đã nối Google Sheet: bấm **Lấy bài từ Google Sheet**. Sau đó cứ nửa phút web lấy thêm bài mới, thầy cô để mở trong tiết cũng được.", "Chưa nối: mở mục dán mã, dán cả cột “Mã kết quả” hoặc các tin nhắn Zalo rồi bấm **Xem kết quả lớp**.", "Chưa có bài nào thì bấm **Xem thử với lớp mẫu** để làm quen."] },
    { anh: "ket-qua", rong: 84 },
    { buoc: ["Chọn lớp, bài, phần rồi gõ sĩ số.", "Bốn con số cho biết lớp làm tới đâu, đúng bao nhiêu ở lần đầu và khi nộp.", "**Đọc nhanh trước giờ dạy**: nhắc em nào, mở đầu bằng câu nào, giảng lại chỗ nào, trả lời câu hỏi nào. Bấm **Xem kĩ** để tới đúng chỗ."] },
    { nho: "Máy dùng chung ở trường thì xem xong bấm **Quên bảng tính trên máy này**, nằm trong dòng “Mở ở máy khác, hoặc máy này dùng chung”." }] },
  { phan: "Giáo viên", id: "doc-bang", ten: "Đọc bảng để chuẩn bị tiết học", dan: "Kéo xuống dưới trang vừa mở. Số trong hình là của lớp mẫu do máy tạo.", khoi: [
    { anh: "du-doan", rong: 100 },
    { y: ["Đây là lần chốt đầu tiên của Phiếu dự đoán. Lấy hai ý kiến trái ngược nhiều em chọn để mở đầu tiết học.", "Bấm **Đọc lí do các em viết** để xem các em nghĩ gì."] },
    { anh: "giang-lai", rong: 100 },
    { y: ["Vạch nhạt là số em sai ở lần đầu, vạch đậm là số em sửa rồi vẫn sai.", "Vạch đậm còn dài thì nên giảng lại. Vạch đậm ngắn nghĩa là các em đã tự sửa được.", "Dòng **Gợi hỏi lớp** là câu hỏi dùng được ngay khi giảng lại."] }] },
  { phan: "Giáo viên", id: "tung-em", ten: "Đọc bài viết và xem từng em", dan: "Vẫn ở **Bảng tổng hợp lớp**, chọn phần Sau giờ để đọc phản tư.", khoi: [
    { anh: "hoc-sinh-viet", rong: 86 },
    { buoc: ["Chọn câu hỏi muốn đọc: câu vận dụng, bằng chứng làm em đổi ý, cách tự học bài sau."] },
    { y: ["Câu viết giống nhau được gom một dòng, kèm mã số từng em.", "Chọn hai bài có dẫn bằng chứng rõ để đọc ở đầu tiết sau, không nêu mã số. Mức chấm ghi trong rubric, mục E của phụ lục."] },
    { anh: "tung-em", rong: 84 },
    { y: ["Cột **Xem phim** cho biết em đã xem hết, đọc bản chữ hay chưa hết. Dòng tô vàng là em làm chưa tới một nửa, cần hỏi riêng.", "Ở phần Trước giờ còn có câu các em hỏi và cách giải quyết các em đề xuất.", "Cuối trang có nút **Tải bảng cho SPSS (CSV)** để xử lí số liệu."] }] },
  { phan: "Giáo viên", id: "nhat-ki", ten: "Đọc nhật kí tự học của từng em", dan: "Trong **Bảng tổng hợp lớp**, kéo tới danh sách lớp rồi bấm vào mã số.", khoi: [
    { anh: "nhat-ki-gv", rong: 84 },
    { y: ["Nhật kí tự ghép từ bài em đã làm: mục tiêu em đặt, điều em đoán và lần sửa, câu từng sai và cách sửa, điều em hỏi, cách em sẽ tự học bài sau.", "Dưới nhật kí là mười chỉ báo tự học, mỗi chỉ báo kèm minh chứng lấy từ bài làm. Chọn mức 1 tới 4 theo rubric ở phụ lục; không đủ minh chứng thì chọn NA.", "Bấm **Tải điểm tự học** để lấy bảng điểm của cả lớp, mở bằng Excel hoặc SPSS. Điểm chấm nằm trên máy của thầy cô.", "Học sinh xem nhật kí của mình ở mục **Bài học**, ô **Nhật kí tự học**, và in ra được."] },
    { nho: "Hai người cùng chấm thì mỗi người chấm trên một máy, tải hai bảng rồi so. Chỗ lệch nhau thì đọc lại minh chứng và thống nhất." }] },
  { phan: "Giáo viên", id: "bot", ten: "Bỏ bớt hoạt động cho vừa lớp mình", dan: "Vào **Giáo viên**, chọn **Bàn soạn kế hoạch**.", khoi: [
    { anh: "soan-ke-hoach", rong: 82 },
    { buoc: ["Bỏ dấu ở hoạt động không dạy.", "Sửa số phút. Tổng của từng tiết hiện ở góc phải, quá 45 phút thì web báo.", "Chuyển hoạt động sang tiết khác.", "Điền thông tin lớp rồi tải bản Word."] },
    { nho: "Đây là bản rút gọn để mang lên lớp. Giáo án đầy đủ theo Công văn 5512 thì tải theo cách ở trang {{chuan-bi}}." }] },
  { phan: "Giáo viên", id: "dung-san", ten: "Lấy một bài dạy dựng sẵn", dan: "Vào **Giáo viên**, chọn **Bài dạy dựng sẵn**. Học liệu đã chia sẵn cho từng bài.", khoi: [
    { anh: "dung-san", rong: 56 },
    { buoc: ["Chọn bài.", "Chọn kiểu dạy. Mỗi ô ghi sẵn lớp nào thì hợp. Chưa rõ thì chọn **Đảo ngược cơ bản**."] },
    { anh: "dung-san-ban", rong: 62 },
    { buoc: ["Chọn một trong ba bản, không món nào trùng nhau. Dạy hai tiết thì lấy hai bản.", "**Sửa lại cho lớp mình:** đổi, bỏ, thêm món tuỳ ý.", "**Gửi cho lớp:** web chép sẵn tin nhắn, dán vào nhóm lớp hoặc cho quét mã QR.", "**Chiếu lên lớp:** vừa một tiết 45 phút, tên từng bước hiện ở góc trên."] }] },
  { phan: "Giáo viên", id: "kho", ten: "Chọn học liệu trong kho", dan: "Vào **Kho học liệu**, hoặc ở trang **Giáo viên** bấm **Chọn món cho bài** đang chuẩn bị.", khoi: [
    { anh: "kho", rong: 78 },
    { buoc: ["Lọc theo bài.", "Gõ từ cần tìm, không cần gõ dấu.", "Hoặc mở một ngăn. Bên trong còn lọc được theo dạng, chủ đề, mức độ Biết, Hiểu, Vận dụng."] },
    { anh: "xem-mon", rong: 78 },
    { buoc: ["Bấm vào một món để xem kĩ, bấm **Hiện đáp án** để đọc lời giải.", "Ưng thì bấm **Chọn vào bài dạy**.", "**Dùng ngay**: chiếu riêng món này, chép chữ, tải hình, video, ảnh động thí nghiệm, bảng số liệu cho Excel."] }] },
  { phan: "Giáo viên", id: "bo-cau-hoi", ten: "Lấy câu hỏi trong Bộ câu hỏi", dan: "Mọi câu hỏi nằm chung một chỗ, xếp sẵn theo mục. Vào **Kho học liệu**, bấm ô **Bộ câu hỏi**.", khoi: [
    { anh: "bo-cau-hoi", rong: 80 },
    { buoc: ["Bấm một mục ở cột bên trái: chọn bài rồi chọn chủ đề. Con số là số câu của mục. Trên điện thoại, các mục nằm trong một ô chọn.", "Lọc theo dạng câu: **Chọn đáp án**, **Đúng sai**, **Trả lời ngắn**, **Tự luận** và các dạng khác.", "Cần nhanh thì bấm **Lấy 5 câu bất kì**. Web chọn nhiều dạng, xếp từ dễ tới khó. Không ưng thì bỏ rồi lấy lại.", "Tự chọn từng câu: bấm vào câu để đọc đáp án, bấm **Chọn** để lấy."] },
    { anh: "ghep-bo", rong: 64 },
    { y: ["Trong bài dạy, các câu nằm chung một khối. Bấm **Mở ra** để sửa số phút, đổi thứ tự, bỏ từng câu. Bấm **Thêm câu** để quay lại lấy tiếp.", "Cần đề kiểm tra có ma trận thì xem trang {{de}}."] }] },
  { phan: "Giáo viên", id: "ghep", ten: "Ghép món thành bài dạy", dan: "Vào **Giáo viên**, chọn **Ghép bài dạy của tôi**. Các món vừa chọn đã nằm sẵn ở đây.", khoi: [
    { anh: "ghep-bai", rong: 82 },
    { buoc: ["Đặt tên bài. Dùng bài mẫu thì bấm **Đổi bộ món khác** để web chọn lại.", "Sửa số phút, đưa món lên xuống, chuyển sang giai đoạn khác hoặc bỏ đi. Trên điện thoại thì bấm **Sửa** ở món đó trước. Lỡ tay thì bấm **Lấy lại**.", "**Chiếu lên lớp**, xem trang sau.", "**Chép link cho học sinh**, hoặc cho lớp quét mã QR. Dấu **Bắt làm lần lượt** nghĩa là xong món này mới mở món sau.", "Tải Word: phiếu học sinh có chỗ viết, bản giáo viên có đáp án và cách dùng."] },
    { y: ["Chưa biết bắt đầu từ đâu thì bấm một trong năm **bài mẫu**: có phần tự học ở nhà, tám món vừa đúng 45 phút trên lớp và phần làm sau giờ.", "**Gửi đồng nghiệp cùng sửa** chép một link khác. Người nhận sửa thoải mái, bài của thầy cô không đổi.", "**Cất bài này** để dành cho lần sau. Bài cất nằm trên máy của thầy cô."] }] },
  { phan: "Giáo viên", id: "tu-soan", ten: "Tự viết món của mình", dan: "Trong **Ghép bài dạy của tôi**, bấm **Tự viết một món** ở phần muốn thêm.", khoi: [
    { anh: "tu-soan-dang", rong: 72 },
    { y: ["Bốn dạng đầu máy tự chấm. Câu tự luận, tình huống, trò chơi, nhiệm vụ nhóm nằm trong **Dạng khác**.", "Video YouTube, tệp Drive, trang web: chọn **Lời dặn, link, video** rồi dán link."] },
    { anh: "tu-soan-ghep", rong: 80 },
    { buoc: ["Gõ nội dung. Bài ghép đôi thì mỗi dòng một cặp, cách nhau bằng dấu bằng.", "Nhìn bên phải: học sinh sẽ thấy đúng như vậy. Thử bấm luôn được.", "Bấm **Cho vào bài dạy**."] },
    { y: ["Muốn sửa một món có sẵn trong kho: ở món đó bấm **Sửa nội dung**. Bản gốc không đổi.", "Món thầy cô viết đi theo link bài dạy, không cần đăng nhập, không gửi lên máy chủ nào. Muốn giữ lâu thì bấm **Cất bài này**."] }] },
  { phan: "Giáo viên", id: "kieu-day", ten: "Chọn một kiểu dạy", dan: "Vào **Giáo viên**, chọn **Mười hai kiểu lớp học đảo ngược**. Đây chỉ là gợi ý, thầy cô trộn vài kiểu hoặc bỏ qua đều được.", khoi: [
    { anh: "kieu-day", rong: 74 },
    { y: ["Mỗi ô ghi sẵn lớp nào thì hợp kiểu nào. Bấm vào để đọc cách làm, điều cần tránh và bài nghiên cứu đã thử."] },
    { anh: "loc-kieu", rong: 78 },
    { buoc: ["Trong **Kho học liệu**, chọn một kiểu ở ô **Kiểu dạy**.", "Bấm từng bước để xem món hợp với bước ấy.", "Bấm **Xem ba bản dựng sẵn** để lấy bài đã xếp đủ món."] }] },
  { phan: "Giáo viên", id: "chieu-ghep", ten: "Chiếu bài đã ghép, gửi cho lớp", dan: "Mỗi màn hình một món, chữ tự phóng to theo màn chiếu.", khoi: [
    { anh: "chieu-bai", rong: 57 },
    { buoc: ["**Hiện đáp án** khi lớp đã trả lời. Phím D cũng được.", "Bấm giờ theo số phút đã đặt.", "Nhảy tới món bất kì.", "Sang món kế. Phím mũi tên và bút trình chiếu cũng dùng được."] },
    { muc: "Học sinh mở link thì thấy gì" },
    { dienThoai: [["hs-ghep-mon", "Từng món một, làm xong thì nút **Tiếp** mới hiện. Câu mở thì em viết ý mình trước."], ["hs-ghep-cau", "Câu có đáp án thì chấm ngay, kèm lời giải."], ["hs-ghep-xong", "Cuối bài bấm **Chép để gửi thầy cô** rồi dán vào Zalo, hoặc in ra."]] },
    { nho: "Bài ghép không tự vào Bảng tổng hợp lớp. Cần số liệu của cả lớp thì giao bài học có sẵn ở trang {{gui}}." }] },
  { phan: "Giáo viên", id: "de", ten: "Tạo đề kiểm tra", dan: "Vào **Giáo viên**, chọn **Tạo đề kiểm tra**.", khoi: [
    { anh: "tao-de", rong: 73 },
    { buoc: ["Chọn cỡ đề có sẵn, hoặc tự đặt từ đầu.", "Sửa số câu theo bài và theo mức. Số nhỏ bên dưới là số câu đang có.", "Bấm **Chọn câu**, rồi tải đề, đáp án, ma trận và bản đặc tả."] },
    { anh: "doi-cau", rong: 54 },
    { buoc: ["Hiện đáp án để đọc lại.", "Câu nào chưa ưng thì bấm **Đổi câu khác**."] },
    { nho: "Đọc lại từng câu trước khi in. Muốn sửa chữ thì sửa trong tệp Word. Cần đề ôn nhanh thì cho lớp vào **Phòng luyện đề**, trang {{hs-luyen}}." }] },

  { phan: "Học sinh", id: "hs-lam", ten: "Làm bài trên điện thoại", dan: "Ba trang này in ra phát cho lớp được.", khoi: [
    { dienThoai: [["hs-mo", "Mở link thầy cô gửi, hoặc quét mã QR. Làm xong một bước thì nút **Bước tiếp theo** mới hiện."], ["hs-phim", "Xem hết phim. Phim tự dừng để hỏi. Em trả lời, đọc phản hồi rồi bấm **Xem tiếp**."], ["hs-doan", "Với mô phỏng, em ghi dự đoán trước rồi mới chạy. Đoán sai cũng không sao."]] },
    { muc: "Nên biết" },
    { y: ["Tua qua một đoạn phim thì web chỉ chỗ còn thiếu, bấm **Xem đoạn này** để xem nốt. Ở lâu một bước mà vẫn bị kẹt thì web cho để lại, làm bước sau.", "Chọn sai lần đầu, web hỏi lại một câu để em tự nghĩ rồi chọn lại. Sai lần nữa, hoặc bấm **Xem giải thích**, mới có lời giải.", "Link mở ngay trong Zalo thì bấm dấu ba chấm ở góc trên, chọn mở bằng trình duyệt của máy. Phim chạy tốt hơn, bài cũng lưu chắc hơn.", "Bài tự lưu trên máy em đang dùng. Tắt web rồi mở lại vẫn còn, miễn là cùng máy và cùng trình duyệt.", "Câu trả lời đầu tiên được giữ lại, để cuối bài em so với lần sửa và thấy mình đổi cách hiểu ở đâu.", "Phim không chạy hoặc mạng yếu thì bấm **Đọc bản chữ**.", "Nghe phim nên đeo tai nghe. Phim có phụ đề, bật ở góc dưới khung phim."] }] },
  { phan: "Học sinh", id: "hs-nop", ten: "Hỏi gợi ý và nộp bài", dan: "", khoi: [
    { dienThoai: [["hs-goi-y", "Vướng thì bấm **Hỏi gợi ý**. Em ghi điều đã thử, chỗ còn vướng, rồi bấm **Xin gợi ý**. Chưa trúng thì chọn ý khác trong danh sách."], ["hs-nop", "Tới bước **Nộp bài**: gõ tên lớp, mã số thầy cô phát, rồi bấm nút nộp."], ["hs-ma", "Nếu web hiện **mã kết quả**, bấm **Gửi cho thầy cô** rồi chọn Zalo, hoặc bấm **Sao chép mã** rồi tự dán."]] },
    { muc: "Khi nộp bài" },
    { y: ["Chỉ ghi lớp và mã số. Không ghi họ tên, số điện thoại hay email.", "Chưa làm hết vẫn nộp được. Làm thêm thì nộp lại, thầy cô lấy lần mới nhất.", "Đang nộp mà mất mạng thì bài vẫn nằm trong máy. Có mạng, em mở lại trang này là bài tự gửi.", "Trợ lí tìm theo từ khoá nên có lúc hiểu chưa trúng. Em đối chiếu sách giáo khoa trước khi ghi vào bài."] }] },
  { phan: "Học sinh", id: "hs-luyen", ten: "Luyện đề và xem nhật kí", dan: "Vào **Bài học**, hai ô cuối trang.", khoi: [
    { dienThoai: [["hs-luyen", "**Phòng luyện đề**: chọn bài cần ôn, chọn đề 15, 45 hoặc 50 phút. Mỗi lần một đề mới."], ["hs-diem", "Nộp xong biết điểm từng phần, từng bài và phần nên ôn. Bấm **Luyện phần còn yếu** để làm lại câu sai và câu cùng dạng."], ["hs-nhat-ki", "**Nhật kí tự học**: mục tiêu, câu từng sai và cách em đã sửa, gom theo từng bài."]] },
    { muc: "Nên biết" },
    { y: ["Đề 50 phút chia ba phần và chấm theo thang của đề tốt nghiệp: câu đúng sai được 0,1; 0,25; 0,5 hoặc 1 điểm tuỳ số ý đúng.", "Hết giờ máy tự nộp. Muốn làm thong thả thì bỏ dấu **Tính giờ** trước khi bắt đầu.", "Lỡ tắt trang, mở lại vẫn còn bài đang làm. Kết quả chỉ lưu trên máy em, không gửi cho ai.", "Sai câu nào, em viết một dòng vào vở: lần trước sai vì đâu. Lần sau gặp câu cùng dạng, em sẽ nhớ."] }] },
  { phan: "Khi cần", id: "truc-trac", ten: "Khi gặp trục trặc", dan: "", khoi: [
    { bang: [["Chuyện gì", "Làm thế này"],
      ["Chữ nhỏ, khó đọc", "Bấm **Chữ to** ở góc trên bên phải. Cần to hơn nữa thì giữ phím Ctrl rồi nhấn dấu cộng."],
      ["Trường mất mạng", "Phát phiếu in (PDF). Mô phỏng thay bằng tung đồng xu hoặc hạt đậu hai màu, cách làm ghi trong phụ lục giáo án."],
      ["Chỉ có một máy chiếu", "Bấm Trình chiếu. Lớp giơ tay đoán trước, một bạn lên thao tác, cả lớp ghi vào phiếu."],
      ["Học sinh báo bước sau không mở", "Bước trước chưa xong, dòng chữ dưới cùng ghi còn thiếu gì. Cần mở hết thì bỏ dấu **Bắt làm lần lượt** rồi gửi lại link."],
      ["Nhiều em chưa làm phần trước giờ", "Dành 8 phút đầu giờ chiếu phim ở các điểm dừng rồi làm tiếp."],
      ["Bấm tải giáo án mà không thấy tệp", "Trang đang mở bên trong Zalo hoặc Messenger. Bấm dấu ba chấm, chọn mở bằng trình duyệt rồi tải lại."],
      ["Bảng tính không nhận bài", "Mở trang Nhận bài vào Google Sheet, bấm Kiểm tra. Thường do chưa chọn quyền “Bất kỳ ai”."],
      ["Nộp không được, hoặc mã báo bị cắt", "Bài vẫn nằm trong máy. Nhờ em bấm Sao chép mã rồi gửi lại cả đoạn qua Zalo, không tự bôi đen."],
      ["Đổi máy, mất bài đang làm", "Bài lưu trên từng máy. Nhắc các em nộp bài trước khi đổi máy."],
      ["Nhiều em chung một máy", "Em sau bấm **Em là bạn khác** ở đầu bài để làm từ đầu. Bài đã nộp vẫn còn."]], cot: [32, 68], vua: true },
    { muc: "Giữ an toàn cho học sinh" },
    { y: ["Học sinh dùng mã số. Danh sách mã số và họ tên thầy cô giữ riêng, không đưa lên web.", "Bài nộp nằm trong Google Sheet của thầy cô, bảng tổng hợp xử lí ngay trên máy của thầy cô.", "Không đưa họ tên, hình ảnh, điểm của học sinh vào công cụ AI."] },
    { muc: "Dùng AI cho đúng" },
    { chu: "AI hỗ trợ, giáo viên kiểm duyệt, học sinh chịu trách nhiệm. Trợ lí trên web chỉ gợi ý, không chấm điểm. Cách tự làm học liệu bằng AI: tệp “Hướng dẫn dùng AI tạo sinh” ở cuối trang Giáo viên." }] },
];
