/** Hồ sơ kiểm chứng thí nghiệm, mô phỏng và video: dựa vào định luật nào, so với cái gì, kết quả ra sao, còn việc gì phải nhờ người. Số lượng đếm thẳng từ dữ liệu web. */
import films from "@/data/lessons/films.json" with { type: "json" };
import lectures from "@/data/lessons/lectures.json" with { type: "json" };
import lectures3d from "@/data/lessons/lectures-3d.json" with { type: "json" };
import { demDang } from "../de-cuong/chung.mjs";
import { DE as D21 } from "../phim-3d/canh/h21.mjs";
import { DE as D22 } from "../phim-3d/canh/h22.mjs";
import { DE as D23 } from "../phim-3d/canh/h23.mjs";
import { DE as D25 } from "../phim-3d/canh/h25.mjs";
import { chuDe } from "../phim-hoat-hinh/de-bai.mjs";
import { film as g21 } from "../phim-hoat-hinh/phim/g21.mjs";
import { film as g22 } from "../phim-hoat-hinh/phim/g22.mjs";
import { film as g23 } from "../phim-hoat-hinh/phim/g23.mjs";
import { film as g25 } from "../phim-hoat-hinh/phim/g25.mjs";
import { box, gap, h1, list, p, table, title } from "./khung.mjs";

export const meta = { file: "ho-so-kiem-chung-thi-nghiem.docx", web: false, footer: "Hồ sơ kiểm chứng, chương Vật lí hạt nhân", titleText: "Hồ sơ kiểm chứng thí nghiệm, mô phỏng và video, chương Vật lí hạt nhân 12" };
const T = (w, r, o) => table(w, r, { size: 10.5, pad: [45, 20], ...o }), video = [films, lectures, lectures3d].reduce((n, x) => n + Object.keys(x).length, 0);
/** Đề lấy thẳng từ kịch bản video, nên bảng này luôn khớp với chữ trên hình. */
const deViet = (film, muc) => { const i = film.muc.findIndex(m => m?.startsWith(muc)); if (!film.de[i]) throw new Error(`Không thấy đề: ${film.code} ${muc}`); return chuDe(film.de[i]); };
export const build = () => [
  title("HỒ SƠ KIỂM CHỨNG THÍ NGHIỆM, MÔ PHỎNG VÀ VIDEO", 16), p("Chương Vật lí hạt nhân, Vật lí 12. Ngày 30/12/2026", { align: "center", after: 140 }),
  box("ĐỌC NHANH", [`- **Đã kiểm:** ${video} video (năm phim, năm bài giảng hoạt hình 3D, năm bài giảng viết bảng), ${demDang("o")} mô phỏng trong kho và các mô phỏng trong năm bài học, 14 mục lịch sử, ${demDang("x")} thí nghiệm làm tay, ${demDang("h")} hạt nhân, ${demDang("p")} phương trình, đáp số của năm giáo án.`, "- **Kết quả:** không còn lỗi kiến thức đã biết. Những chỗ sai tìm thấy và cách sửa ghi ở mục 7.", "- **Chưa thay được cho người:** đây là phần nhóm tự kiểm bằng cách tính lại và đối chiếu. Cô Nhị và giáo viên Vật lí vẫn cần thẩm định (phiếu TĐ). Các thí nghiệm làm tay chưa được làm thật, nên làm thử một lần trước khi dạy."], { size: 12.5 }), gap(120),

  h1("1. Kiểm bằng cách nào"),
  T([4.2, 6.6, 5.7], [["Loại", "So với gì", "Làm thế nào"],
    ["Hình và chuyển động trong video", "Hình, lời mô tả trong SGK; định luật của hiện tượng", "Xem từng cảnh qua ảnh chụp cách đều; đọc lại toàn bộ lời; máy nghe lại tiếng rồi so với lời viết"],
    ["Mô phỏng", "Công thức lí thuyết, số liệu đã công bố", "Viết phép thử tự động, chạy lại mỗi lần sửa; so nhiều lượt chạy với giá trị lí thuyết"],
    ["Hạt nhân, phương trình phản ứng", "Bảng khối lượng AME2020; chu kì, kiểu phân rã theo NUBASE2020 và ICRP-107", "Tính lại toàn bộ bằng chương trình, không gõ tay"],
    ["Bài tập, đáp số", "Cách giải thứ hai", "Câu trả lời ngắn, câu tự luận có phép tính kèm theo để máy tính lại"],
    ["Thuật ngữ, kí hiệu, đơn vị", "SGK Vật lí 12, Kết nối tri thức", "Đọc đối chiếu; chương trình bắt các chữ viết sai lối"]]),

  h1("2. Thí nghiệm trong phim và bài giảng"),
  T([3.6, 2.9, 5.4, 4.6], [["Thí nghiệm", "Ở đâu", "Đúng ra phải thế nào", "Đã kiểm, kết quả"],
    ["Bắn hạt α vào lá vàng", "Phim 21, hai bài giảng 21, mô phỏng tán xạ", "Phần lớn đi gần thẳng, số ít lệch, khoảng 1/10 000 bật ngược; đường bay cong vì lực đẩy tĩnh điện, bay gần tâm thì lệch nhiều", "Đường bay tính từ lực Coulomb, trùng công thức Rutherford (lệch dưới 0,3°). Bắn thẳng tâm: dừng cách tâm 29,5 fm rồi quay lại, đúng bằng 2Ze²/E. Trung bình 1,07 hạt bật ngược trong 10 000"],
    ["Cân bốn nucleon rời và hạt nhân helium", "Phim 22, bài giảng 22", "Phía nucleon rời nặng hơn", "4,0319 – 4,0015 = 0,0304 amu, ứng với 28,3 MeV; cân nghiêng đúng phía"],
    ["Phân hạch uranium-235, phản ứng dây chuyền", "Phim 22, 24; bài giảng 24", "Nhận một neutron, vỡ thành hai mảnh, kèm 2–3 neutron; mỗi lần khoảng 200 MeV", "Số khối luôn bằng 236, điện tích 92; dây chuyền 1, 2, 4, 8"],
    ["Tổng hợp hạt nhân trong Mặt Trời", "Phim 22", "Hai proton nhập lại thành ²₁H, phát positron và neutrino; lõi khoảng 15 triệu độ", "Phương trình cân bằng; Mặt Trời nhẹ đi khoảng 4 triệu tấn mỗi giây, khớp với công suất phát sáng"],
    ["Tấm kính ảnh của Becquerel", "Phim 23", "Năm 1896, trời không nắng, để trong ngăn kéo tối mà kính vẫn đen", "Đúng trình tự SGK trang 104"],
    ["Mẫu 800 hạt nhân", "Phim 23, mô phỏng bài 23", "Từng hạt phân rã ngẫu nhiên; sau mỗi chu kì còn khoảng một nửa", "Mỗi hạt có cùng xác suất; sau một chu kì, 95% số lượt còn 372 đến 428 hạt"],
    ["Ba tia qua giấy, nhôm, chì; ba tia trong điện trường", "Phim 23, bài giảng 23", "Giấy chặn α; nhôm cỡ milimét chặn β; chì dày chỉ làm γ yếu đi. α lệch về bản âm, β⁻ về bản dương và lệch nhiều hơn, γ đi thẳng", "Đúng chiều lệch, đúng thứ tự đâm xuyên. SGK ghi nhôm khoảng 1 mm, phim nói vài milimét: tia β năng lượng cao cần nhôm dày hơn"],
    ["Nhà máy điện, lò nước áp lực", "Phim 24, bài giảng 24", "Nước vòng một không sôi, tách khỏi vòng hai; hơi quay tua-bin; tháp làm mát nhả hơi nước", "Đúng Hình 24.1 SGK; không có bọt sôi trong lò"],
    ["Thanh điều khiển", "Phim 24, bài giảng 24", "Cắm sâu thì hấp thụ thêm neutron, công suất giảm; ổn định khi trung bình một phân hạch gây ra một phân hạch", "Hệ số trong mô phỏng: rút hết 1,25; nửa chừng 1,00; cắm hết 0,75"],
    ["Chụp hình, xạ trị, chiếu xạ trái cây", "Phim 24, bài giảng 24", "Tia γ ra khỏi cơ thể tới máy dò; nhiều chùm cùng chiếu vào khối u; trái cây không thành chất phóng xạ", "Technetium-99m chu kì 6 giờ; đúng SGK trang 116–117"],
    ["Định tuổi bằng carbon-14, trừ phông nền", "Phim 25, bài giảng 25", "Cây chết mới bắt đầu giảm; 5 730 năm còn một nửa; phải trừ phông", "Còn 25% ứng với 11 460 năm; 36 – 4 = 32 xung mỗi phút"]]),

  h1("3. Con số trong năm video bài giảng 3D"),
  p("Mỗi con số nói trong lời hoặc hiện trên hình đều được tính lại từ bảng khối lượng AME2020 và chu kì bán rã. Hình vẽ phóng to, thu nhỏ khi cần; chỗ nào không đúng tỉ lệ thì video nói ra."),
  T([3.4, 7.4, 5.7], [["Video", "Con số được dùng", "Tính lại"],
    ["21. Bay vào trong nguyên tử vàng", "Nguyên tử vàng rộng gấp khoảng 20 000 lần hạt nhân; một thìa hạt nhân nặng hơn một tỉ tấn", "Bán kính hạt nhân vàng 1,2·197^(1/3) = 7,0 fm, bán kính nguyên tử 0,144 nm, tỉ số 20 600. Khối lượng riêng 2,3·10¹⁷ kg/m³, 5 cm³ nặng 1,1·10¹² kg"],
    ["22. Nắng từ đâu mà có?", "Deuterium và tritium nhập lại hụt 0,0189 amu, toả 17,6 MeV; Mặt Trời nhẹ đi 4 triệu tấn mỗi giây; 1 gam khối lượng hụt đi ứng với hơn 3 000 tấn than; oxygen-16 bền hơn uranium-235", "5,0291 – 5,0102 = 0,0189; nhân 931,5 được 17,6. Công suất 3,8·10²⁶ W chia c² được 4,3·10⁹ kg/s. 0,001·c² = 9·10¹³ J, chia 29 GJ mỗi tấn được 3 100 tấn. 127,6 : 16 = 8,0; 1 784 : 235 = 7,6"],
    ["23. Một nghìn hạt không nghe lời ai", "Khối 1 000 hạt gieo ngẫu nhiên; một quả chuối có mười mấy phân rã mỗi giây; iodine-131 sau 24 ngày còn 1/8", "Số hạt đếm trên hình trùng với phép gieo. Khoảng 0,42 g potassium, 31 Bq mỗi gam, được 13 Bq. 24 ngày là ba chu kì"],
    ["24. Bay qua nhà máy điện hạt nhân", "Nhà máy 1 000 MW mỗi năm cần khoảng 27 tấn nhiên liệu, nhà máy than cùng cỡ đốt gần 3 triệu tấn", "Nhiệt 3 000 MW trong một năm là 1 095 GW·ngày; mỗi tấn nhiên liệu cho 40 đến 45 GW·ngày nên cần 24 đến 27 tấn. Than 29 GJ mỗi tấn, chạy 90% thời gian: 2,9 triệu tấn"],
    ["25. Ba ổ khoá hạt nhân", "Sắt-56 hụt 0,5284 amu, 8,8 MeV mỗi nucleon; iodine-131 từ 800 MBq còn 141 MBq sau 20 ngày; 1 gam uranium-235 toả 8,2·10¹⁰ J, bằng đốt khoảng ba tấn than", "56,4491 – 55,9207 = 0,5284, tức 492 MeV; 800·2^(–2,5) = 141; 2,56·10²¹ hạt nhân, mỗi hạt 200 MeV, được 8,2·10¹⁰ J, chia 29 GJ mỗi tấn được 2,8 tấn"]]),
  p("**Đề bài ghi trên hình.** Chỗ nào video ra bài tập, ví dụ hay câu hỏi thì trên hình ghi trọn đề, không ghi kiểu tóm tắt. Bảng dưới gồm các đề có phép tính; đáp số được tính lại từ đúng dữ kiện ghi trong đề.", { before: 140 }),
  T([2.6, 8.3, 5.6], [["Video", "Đề, đúng như trên hình", "Tính lại"],
    ["21, 3D", chuDe(D21.be), "4 proton, 5 neutron, 9 nucleon: beryllium-9"],
    ["21, viết bảng", deViet(g21, "Làm mẫu"), "92 proton; 235 – 92 = 143 neutron; 92 electron"],
    ["21, viết bảng", deViet(g21, "Đến lượt em"), "13 proton; 27 – 13 = 14 neutron"],
    ["22, 3D", chuDe(D22.can), "5,0291 – 5,0102 = 0,0189 amu; nhân 931,5 được 17,6 MeV"],
    ["22, 3D", chuDe(D22.ben), "127,6 : 16 = 8,0 lớn hơn 1 784 : 235 = 7,6 nên oxygen-16 bền vững hơn"],
    ["22, viết bảng", deViet(g22, "Phản ứng hạt nhân"), "A = 4 + 14 – 17 = 1; Z = 2 + 7 – 8 = 1: proton"],
    ["22, viết bảng", deViet(g22, "Làm mẫu"), "4,03188 – 4,0015 = 0,0304 amu; nhân 931,5 được 28,3 MeV"],
    ["22, viết bảng", deViet(g22, "Đến lượt em"), "0,0091 · 931,5 = 8,48 MeV; chia 3 được 2,8 MeV/nucleon"],
    ["23, 3D", chuDe(D23.iot), "24 : 8 = 3 chu kì; còn 1/8"],
    ["23, viết bảng", deViet(g23, "Làm mẫu"), "42 : 14 = 3 chu kì; 640 : 8 = 80 Bq"],
    ["23, viết bảng", deViet(g23, "Đến lượt em"), "15 : 5 = 3 chu kì; 1 – 1/8 = 87,5%"],
    ["25, 3D", chuDe(D25.sat), "0,5284 amu; 492 MeV; chia 56 được 8,8 MeV/nucleon"],
    ["25, 3D", chuDe(D25.iot), "800 · 2^(–2,5) = 141 triệu becquerel"],
    ["25, 3D", chuDe(D25.uran), "6,022·10²³ : 235 = 2,56·10²¹ hạt; nhân 200 MeV được 8,2·10¹⁰ J"],
    ["25, 3D", chuDe(D25.thori), "232 – 4 = 228; 90 – 2 + 1 = 89: actinium-228. A giảm 4, Z giảm 1"],
    ["25, viết bảng", deViet(g25, "Dạng 1"), "236 = 140 + 94 + x nên x = 2; 92 = 58 + 40 – y nên y = 6"],
    ["25, viết bảng", deViet(g25, "Dạng 2"), "5,3 · log₂(1/0,93) = 0,555 năm, khoảng 6,7 tháng"],
    ["25, viết bảng", deViet(g25, "Dạng 3"), "25% là hai chu kì; 2 · 5 730 = 11 460 năm"],
    ["25, viết bảng", deViet(g25, "Đến lượt em"), "1/16 là bốn chu kì; 12 : 4 = 3 giờ"]]),

  h1("4. Mô phỏng trong kho học liệu"),
  T([5.1, 6, 5.4], [["Mô phỏng", "Dựa vào", "Kết quả so"],
    ["Mô hình 3D hạt nhân; phóng to tới hạt nhân; so bán kính", "R = 1,2·A^(1/3) fm", "A = 27: 3,60 fm; A = 238: 7,44 fm"],
    ["Một phân hạch, xem từng bước; tìm vết rẽ trong buồng sương", "Bảo toàn số khối, điện tích", "Hai vế bằng nhau ở mọi bước"],
    ["Tổng hợp hạt nhân: nóng bao nhiêu thì đủ", "Tốc độ phản ứng của deuterium và tritium đã đo", "Ở 116 triệu độ: 1,14·10⁻¹⁶ cm³/s, trùng số liệu công bố; từ 15 lên 150 triệu độ tăng hơn 7 000 lần"],
    ["Gieo đồng xu, gieo xúc xắc", "Xác suất 1/2 và 1/6 mỗi lượt", "Còn một nửa sau 1 lượt và 3,8 lượt"],
    ["Gọi tên ba tia; ba hộp bí ẩn", "Dấu điện tích; khả năng đâm xuyên", "Mỗi nguồn cho một kết quả khác nhau, phân biệt được"],
    ["Mười bốn bước từ uranium tới chì; bảng hạt nhân", "Quy tắc dịch chuyển; NUBASE2020", "8 lần α, 6 lần β⁻, kết thúc ở chì-206"],
    ["Đoán tuổi năm hiện vật", "t = T·log₂(N₀/N), T = 5 730 năm", "Tuổi và phần còn lại tính xuôi, tính ngược ra như nhau"],
    ["Đứng đâu, bao lâu, che bằng gì", "Bình phương khoảng cách; tia γ của caesium-137, chì 0,65 cm giảm một nửa", "Xa gấp đôi còn 1/4; chì 5 cm còn 0,5%"],
    ["Máy đếm Geiger", "Số xung dao động theo phân bố Poisson", "Qua 6 000 lượt, phương sai bằng trung bình trong phạm vi 12%"],
    ["Chọn ống thuốc cho bệnh viện; máy PET", "Chu kì bán rã; hai photon bay ngược chiều", "Fluorine-18 sau 2 giờ còn 47%; mỗi yêu cầu chỉ hợp một ống"],
    ["Soi mối hàn", "Thép 1,3 cm làm tia γ của iridium-192 còn một nửa", "Chỗ rỗ cho qua nhiều hơn 1,5 lần"],
    ["Lăn bi vào hộp kín", "Định luật phản xạ", "Bốn hình cho bốn kiểu bật khác nhau; điểm chạm nằm đúng trên mép vật"],
    ["Máy khối phổ", "Độ phổ biến đồng vị trong tự nhiên, khối lượng làm tròn theo số khối", "Trung bình: chlorine 35,48; đồng 63,62; bảng tuần hoàn ghi 35,45 và 63,55. Lệch vì dùng số khối thay cho khối lượng đúng"],
    ["Nhà máy điện cắt đôi, lõi lò xoay được", "Sơ đồ lò nước áp lực, SGK trang 114; công suất đứng yên khi hệ số nhân neutron bằng 1", "Ba vòng nước tách nhau; k = 1 thì công suất không đổi, lớn hơn thì tăng, nhỏ hơn thì giảm"],
    ["Khối một nghìn hạt nhân", "Mỗi hạt có cùng xác suất phân rã", "Số đếm trùng với số hạt vẽ trên hình; 60 khối, sau một chu kì trung bình lệch 500 chưa tới 8 hạt"],
    ["Dãy núi năng lượng liên kết riêng", "Bảng khối lượng AME2020", "Lệch dưới 0,03 MeV mỗi nucleon ở sáu hạt nhân được đánh dấu; cao nhất quanh sắt"],
    ["Tia trải ra trong không gian", "Bình phương khoảng cách", "Xa gấp đôi còn 1/4, gấp ba còn 1/9; số đếm dao động ngẫu nhiên, ghi rõ là số liệu mô hình"],
    ["Lá vàng dày bao nhiêu nguyên tử; ngắm bắn hạt nhân vàng", "Mạng tinh thể vàng; lực đẩy Coulomb với hạt α 5,5 MeV", "2 000 lớp dày 0,0004 mm, hạt nhân che 3,7 phần triệu diện tích; góc lệch của đường bay khớp công thức Rutherford trong 3°"],
    ["Băng chuyền chiếu xạ thanh long", "Liều tỉ lệ với thời gian ở trong phòng chiếu; khoảng liều 0,4 đến 1 kGy", "Đạt khi băng chuyền chạy 2 đến 5 m mỗi phút"],
    ["Mô hình nguyên tử qua bảy thời kì; mười bốn nhà khoa học; đường đi của năng lượng", "SGK trang 91–93, 114–115", "Đúng thứ tự năm, đúng dòng năng lượng"]]),

  h1("5. Thí nghiệm lịch sử"),
  p("Nhắc tới nhà khoa học nào thì web có hình động về việc làm tiêu biểu của người ấy. Mười mục là thí nghiệm hoặc phép đo thật, liệt kê dưới đây. Bốn mục là suy luận, lí thuyết (Democritus, Einstein, Bohr, Schrödinger); web ghi rõ như vậy, không gọi là thí nghiệm."),
  T([4.3, 12.2], [["Nhà khoa học", "Việc được dựng thành hình động"], ["Dalton, 1803", "Cân các chất, thấy tỉ lệ khối lượng đơn giản"], ["Becquerel, 1896", "Muối uranium và miếng kim loại đặt trên kính ảnh bọc giấy đen"], ["Thomson, 1897", "Tia cathode lệch trong điện trường, từ trường"], ["Marie và Pierre Curie, 1898", "Đo dòng điện do tia làm không khí dẫn điện"], ["Rutherford, 1911", "Hạt α bật ngược khỏi lá vàng"], ["Blackett, 1925", "Vết rẽ trong buồng sương: khoảng 23 000 ảnh, 8 vết rẽ"], ["Chadwick, 1932", "Hạt không mang điện hất proton khỏi paraffin"], ["Hahn và Meitner, 1938–1939", "Tìm thấy barium trong uranium bị bắn neutron"], ["Fermi, 1942", "Rút dần thanh cadmium khỏi khối graphite và uranium"], ["Libby, 1947", "Đo carbon-14 trong gỗ đã biết tuổi"]]),

  h1("6. Thí nghiệm làm tay"),
  p(`${demDang("x")} thí nghiệm dùng đồ dễ kiếm đã được đọc lại từng bước và tính lại các con số, ví dụ: xúc xắc còn một nửa sau 3,8 lượt; cắt đôi dải giấy 28 cm khoảng 31 lần thì tới cỡ nguyên tử; đường xu hướng của Bảng 25.1 cho chu kì khoảng 90 s nếu lấy mọi điểm, khoảng 40 s nếu lấy ba điểm đầu.`),
  ...list(["**Phải có người lớn:** chong chóng hơi nước, làm nguội cốc nước nóng, tháp làm mát từ khăn ướt (nước nóng); cành hoa uống mực (dao); buồng sương trong hộp nhựa (cồn dễ cháy, đá khô gây bỏng lạnh, phòng phải thoáng).", "**Không thí nghiệm nào dùng nguồn phóng xạ.**", "**Nên làm thử trước khi dạy**, vì đồ dùng mỗi nơi mỗi khác."]),

  h1("7. Chỗ sai đã tìm thấy và đã sửa"),
  T([6.3, 5.2, 5], [["Chỗ sai", "Vì sao sai", "Đã sửa"],
    ["Thẻ potassium-40 ghi phát tia β⁺", "Potassium-40 chủ yếu phát β⁻ (khoảng 89%), còn lại bắt electron", "Ghi đúng hai kiểu; soát lại mọi hạt nhân bắt electron"],
    ["Bài giảng 22: “Hạt nhân nào cũng vậy” khi nói về độ hụt khối", "Hydrogen-1 chỉ có một proton nên không có độ hụt khối", "“Hạt nhân nào có từ hai nucleon trở lên cũng vậy”, thu lời lại"],
    ["Mục Becquerel: “lần đầu biết có hạt nhân tự biến đổi”", "Năm 1896 chưa ai biết tới hạt nhân", "Viết lại: lần đầu thấy một chất tự phát ra tia"],
    ["Đo đồng xu bằng cách thả hạt đậu: “càng nhiều hạt càng sát”", "Hạt đậu có bề ngang nên chạm mép cũng tính là trúng, kết quả luôn hơi lớn", "Thêm lời giải thích, khuyên dùng hạt nhỏ"],
    ["Bài giảng 21, 22, 24, 25: nhãn đè lên mũi tên, chạm mép khung, chữ chui dưới chân dung", "Khó đọc khi chiếu lên lớp", "Dời nhãn, rút ngắn chữ, vẽ lại; viết phép đo để máy soi mọi nhãn"],
    ["13 món trong kho và một bước của bài 22 ghi sai trang sách của phần độ hụt khối, hệ thức E = mc²", "Lẫn trang lí thuyết (99) với trang bài tập (100)", "Sửa số trang; đếm lại trang của cả kho theo từng chủ đề để tìm chỗ lệch"],
    ["Một câu ở bài giảng 24 và một câu ở phim 24 có tiếng lạc cuối câu", "Lỗi của máy đọc", "Cắt bỏ; quét cả 415 câu, không còn câu nào khác"],
    ["Các lỗi của đợt trước", "Bọt sôi trong lò áp lực, khối lượng ¹³⁸Sn, bảng số liệu lệch…", "Ghi ở mục 5, tài liệu Hướng dẫn dùng AI"]]),

  h1("8. Chỗ bản SGK dùng để đối chiếu khác số chuẩn"),
  p("Nhóm đối chiếu với bản mẫu của sách, chưa đối chiếu với bản in. Bạn mở bản in kiểm lại các chỗ sau; web đang dùng cột bên phải."),
  T([6.2, 5.1, 5.2], [["Chỗ trong sách", "Bản mẫu ghi", "Số chuẩn, web đang dùng"], ["Khối lượng hạt nhân helium-4", "4,00015 amu", "4,00151 amu"], ["Khối lượng hạt nhân oxygen-16", "15,99492 amu (là khối lượng nguyên tử)", "15,99053 amu"], ["Bán kính uranium-238, Bảng 21.1", "5,9 fm (bán kính phần tích điện)", "Công thức cho 7,44 fm; giữ cả hai, giải thích trong giáo án"], ["Năm Rutherford thực hiện phản ứng hạt nhân đầu tiên", "1909", "1919"], ["Năm phát hiện phản ứng tổng hợp hạt nhân", "1927", "Oliphant, 1934"]]),
  p("Nếu bản in vẫn ghi như bản mẫu thì thầy cô báo trước cho học sinh, và khi làm bài kiểm tra thì theo số liệu đề cho.", { size: 12, before: 60 }),
];
