/** Chương 2 của đề cương. Mục 2.2, 2.3 đếm từ dữ liệu web; mục 2.4 đến 2.6 dựng từ chính năm giáo án nên luôn khớp với giáo án. */
import { TH } from "@/data/lessons/tu-hoc";
import { MATERIAL_KINDS } from "@/lib/lesson/types";
import { OUTCOMES } from "@/lib/lesson/outcomes";
import { p } from "../giao-an/khung.mjs";
import { bai as b21 } from "../giao-an/bai-21.mjs";
import { bai as b22 } from "../giao-an/bai-22.mjs";
import { bai as b23 } from "../giao-an/bai-23.mjs";
import { bai as b24 } from "../giao-an/bai-24.mjs";
import { bai as b25 } from "../giao-an/bai-25.mjs";
import { THE_HIEN } from "../giao-an/bo-cong-cu.mjs";
import { BAI, baiGiang, baiGiang3d, chuong, cho, demDang, demLoai, diemDung, H, HH, hinh, hinhWeb, L, m2, m3, nghin, P, phut, soCauHoi, soMonKho, soMonRieng, soMonTrung, T, tenBang, theoLoai } from "./chung.mjs";

const GA = { 21: b21, 22: b22, 23: b23, 24: b24, 25: b25 }, web = so => BAI.find(l => l.code === `B${so}`);
const GIAI_DOAN = { truoc: "Trước giờ", trong: "Trong giờ", sau: "Sau giờ" }, chuoi = x => (Array.isArray(x) ? x : [x]).filter(y => typeof y === "string");
/** Câu trong bài kiểm tra VL đo yêu cầu cần đạt nào, theo ma trận ở Phụ lục 2. */
const CAU_VL = { YC1: "1", YC2: "2", YC3: "1, 2", YC4: "11", YC5: "9", YC6: "3, 9", YC7: "7, 11", YC8: "12", YC9: "4", YC10: "10", YC11: "5", YC12: "5, 12", YC13: "6", YC14: "8", YC15: "8" };

/* ---------- Ba kế hoạch bài dạy của thuyết minh, ghép từ năm giáo án ---------- */
const KE_HOACH = {
  1: [{ so: 21, tiet: [1, 2], yc: ["YC1", "YC3", "YC2"], th: ["TH2", "TH5", "TH8", "TH10"] }, { so: 22, tiet: [1, 2], yc: ["YC5", "YC6"], th: ["TH6", "TH8", "TH10"] }],
  2: [{ so: 23, tiet: [1, 2], yc: b23.yc, th: Object.keys(b23.tuHoc) }],
  3: [{ so: 22, tiet: [3], yc: ["YC4", "YC7"], th: ["TH9"], truoc: ["Xem lại đoạn cuối phim về phân hạch và tổng hợp hạt nhân", "Dự đoán số hạt nhân đã vỡ sau ba lượt, chạy mô phỏng phân hạch để kiểm tra (15 phút)"], sp: "Dự đoán và kết quả kiểm tra" }, { so: 24, tiet: [1, 2], yc: ["YC8", "YC15"], th: Object.keys(b24.tuHoc) }, { so: 25, tiet: [1], yc: ["YC11", "YC12"], th: Object.keys(b25.tuHoc) }],
};
const tenPhan = ({ so, tiet }) => `**Bài ${so}. ${GA[so].ten}** (${web(so).periods === tiet.length ? `${tiet.length} tiết` : `tiết ${tiet.join(", ")}`})`;
const mucTieu = kh => T([4.2, 6.9, 5.4], [["Bài", "Yêu cầu cần đạt", "Biểu hiện năng lực tự học"], ...KE_HOACH[kh].map(x => [tenPhan(x), x.yc.map(id => `- ${OUTCOMES[id]}`), x.th.map(c => `- ${c}. ${GA[x.so].tuHoc[c] ?? TH[c][1]}`)])]);
const truocGio = kh => T([4.2, 7.9, 4.4], [["Bài", "HS làm gì", "Sản phẩm"], ...KE_HOACH[kh].map(x => [tenPhan(x), (x.truoc ?? web(x.so).blocks.filter(b => b.stage === "truoc" && !b.extra).map(b => `${b.title} (${b.minutes} phút)`)).map(t => `- ${t}`), x.sp ?? GA[x.so].hoatDong.filter(h => h.pha === 1).map(h => `- ${h.sp}`)])]);
const trongGio = kh => KE_HOACH[kh].flatMap(x => x.tiet.flatMap(t => [p(`**Bài ${x.so}, tiết ${t}. ${GA[x.so].tiet[t - 1]}**`, { size: 12.5, before: 60, after: 50, keep: true }), ...T([3.8, 6.1, 3.5, 3.1], [["Hoạt động", "HS làm gì", "Phương pháp, kĩ thuật", "Sản phẩm"], ...GA[x.so].hoatDong.filter(h => h.pha === 2 && h.tiet === t).map(h => [`**${h.so}.** ${h.ten} (${h.phut} phút)`, chuoi(h.noidung)[0], [h.pp, `//${h.kt}//`], h.sp])], { size: 11 })]));
const sauGio = kh => T([4.2, 7.9, 4.4], [["Bài", "HS làm gì", "Sản phẩm"], ...KE_HOACH[kh].filter(x => x.tiet.includes(web(x.so).periods)).map(x => [tenPhan(x), web(x.so).blocks.filter(b => b.stage === "sau" && !b.extra).map(b => `- ${b.title} (${b.minutes} phút)`), GA[x.so].hoatDong.filter(h => h.pha === 3).map(h => `- ${h.sp}`)])]);
const danhGia = kh => T([1.6, 3.5, 7.2, 2, 2.2], [["Bài", "Biểu hiện", "Thể hiện qua bài học", "Hoạt động", "Ghi ở phiếu"], ...KE_HOACH[kh].flatMap(x => x.th.filter(c => THE_HIEN[`B${x.so}`][c]).map(c => [String(x.so), `${c}. ${TH[c][1]}`, THE_HIEN[`B${x.so}`][c][0], THE_HIEN[`B${x.so}`][c][1], `BK-${x.so}`]))], { size: 11, center: [0, 3, 4] });

/* ---------- Học liệu theo mạch kiến thức ---------- */
const CHUNG = new Set(["goal", "ask", "mistakes", "reflect", "clip"]);
const mach = chon => T([7.2, 4.4, 2.4, 2.5], [["Học liệu", "Loại", "Giai đoạn", "Yêu cầu cần đạt"], ...chon.flatMap(([so, dieuKien = () => true]) => web(so).blocks.filter(b => !CHUNG.has(b.type) && dieuKien(b)).map(b => [`${b.title}`, MATERIAL_KINDS[b.kind], GIAI_DOAN[b.stage], b.yc.join(", ")]))], { size: 11, center: [2, 3] });

export const chuong2 = () => [
  chuong(2, "XÂY DỰNG VÀ SỬ DỤNG BỘ HỌC LIỆU SỐ VỚI SỰ HỖ TRỢ CỦA AI TRONG DẠY HỌC CHƯƠNG “VẬT LÍ HẠT NHÂN” VẬT LÍ LỚP 12 Ở TRƯỜNG THPT THEO MÔ HÌNH LỚP HỌC ĐẢO NGƯỢC"),

  m2("2.1. Phân tích Chương trình GDPT 2018 và nội dung Vật lí hạt nhân lớp 12"),
  m3("2.1.1. Vị trí và yêu cầu cần đạt của nội dung Vật lí hạt nhân trong Vật lí 12"),
  P("Vật lí hạt nhân và phóng xạ là mạch nội dung cuối của Vật lí 12 (Bộ GD-ĐT, 2018b). Trong sách giáo khoa bộ Kết nối tri thức với cuộc sống, mạch này là chương IV, gồm năm bài, từ bài 21 đến bài 25 (Vũ Văn Hùng và cộng sự, 2024). Nội dung có mặt trong đề thi tốt nghiệp THPT và liên quan trực tiếp tới y học, năng lượng, khảo cổ, an toàn. Đề tài đánh mã 15 yêu cầu cần đạt, YC1 đến YC15, để theo dõi xem yêu cầu nào đã có hoạt động, học liệu và câu đánh giá (bảng 2.3)."),
  m3("2.1.2. Cấu trúc kiến thức của nội dung Vật lí hạt nhân"),
  ...H(hinh("mach-kien-thuc.png"), 16.2, .48125, "2.1", "Cấu trúc kiến thức chương Vật lí hạt nhân"),
  P("Hai ý lớn nối cả chương. //Ý thứ nhất// là năng lượng: khối lượng của hạt nhân nhỏ hơn tổng khối lượng các nucleon, phần hụt đi ứng với năng lượng liên kết; phản ứng nào dẫn tới hạt nhân bền vững hơn thì toả năng lượng. //Ý thứ hai// là quy luật thống kê: từng hạt nhân phân rã ngẫu nhiên, cả mẫu giảm theo hàm mũ. Hai ý gặp nhau ở phần ứng dụng: nhà máy điện hạt nhân dùng ý thứ nhất, y học và khảo cổ dùng ý thứ hai."),
  m3("2.1.3. Đặc điểm nhận thức và khó khăn học tập của học sinh"),
  P("Bảng 2.1 liệt kê những cách hiểu sai mà học liệu nhắm tới, rút từ các nghiên cứu ở mục 1.1.6 và từ kinh nghiệm dạy học. Mức phổ biến ở HS địa bàn thực nghiệm sẽ được xác định bằng phiếu dự đoán và tiền kiểm."),
  tenBang("2.1", "Cách hiểu sai thường gặp và học liệu xử lí"),
  ...T([5.6, 5.3, 5.6], [["HS thường nghĩ", "Đúng ra là", "Học liệu giúp HS tự phát hiện"],
    ["Nguyên tử đặc, điện tích dương trải đều", "Điện tích dương và gần như toàn bộ khối lượng nằm trong hạt nhân rất nhỏ", "Phim bài 21; so hai đường bay của hạt α"],
    ["Số khối quyết định đó là nguyên tố nào", "Số proton Z quyết định", "Dựng hạt nhân; phân loại đồng vị"],
    ["Khối lượng hạt nhân bằng tổng khối lượng các nucleon", "Nhỏ hơn, phần chênh là độ hụt khối", "Phim bài 22; tính cho hạt nhân helium"],
    ["Năng lượng liên kết càng lớn thì càng bền vững", "Phải so năng lượng liên kết riêng", "So sánh bốn hạt nhân; đọc đồ thị"],
    ["10 hạt, sau một chu kì bán rã còn đúng 5 hạt", "Trung bình 5, mỗi lượt một khác", "Chạy nhiều lượt với 1, 10, 800 hạt"],
    ["Sau hai chu kì bán rã thì mẫu hết sạch", "Còn một phần tư", "Phiếu dự đoán; đồ thị phân rã"],
    ["Đun nóng hay nén lại thì phân rã nhanh hơn", "Phân rã tự phát, không phụ thuộc nhiệt độ, áp suất", "Phim bài 23"],
    ["Thực phẩm chiếu xạ trở thành chất phóng xạ", "Tia đi qua, không để lại chất phóng xạ", "Phim bài 24; tình huống thực tiễn"]]),
  m3("2.1.4. Khả năng tích hợp học liệu số và AI vào từng mạch nội dung"),
  tenBang("2.2", "Học liệu số và AI trong từng mạch nội dung"),
  ...T([3.4, 4.3, 4.9, 3.9], [["Mạch nội dung", "Khó khi dạy theo cách thường", "Học liệu số giúp được", "AI hỗ trợ GV"], ["Cấu trúc hạt nhân", "Không làm được thí nghiệm tán xạ", "Phim về lá vàng; mô phỏng hai đường bay; dựng hạt nhân", "Nháp kịch bản, mã mô phỏng"], ["Năng lượng liên kết", "Số rất nhỏ, dễ tính sai mà không biết", "Bài tính có phản hồi theo từng bước; đồ thị năng lượng liên kết riêng", "Nháp phương án sai và lời phản hồi"], ["Phản ứng hạt nhân", "HS thuộc tên mà không phân biệt được bản chất", "Mô phỏng phân hạch; phân loại thẻ", "Nháp thẻ, câu so sánh"], ["Phóng xạ", "Khó thấy cùng lúc tính ngẫu nhiên và quy luật", "Mô phỏng một hạt và tập hợp lớn; bảng số liệu tự vẽ đồ thị", "Nháp mã mô phỏng, tình huống an toàn"], ["Ứng dụng, an toàn", "Dễ thành buổi đọc thông tin", "Hội đồng xét dự án, sơ đồ tư duy, tình huống", "Nháp thẻ vai cân bằng các phía"]]),
  m3("2.1.5. Ma trận sơ bộ mục tiêu – nội dung – hoạt động – đánh giá"),
  P("Phân bố mười tiết: bài 21 hai tiết, bài 22 ba tiết, bài 23 hai tiết, bài 24 hai tiết, bài 25 một tiết. Số tiết sẽ khớp lại với phân phối chương trình của trường thực nghiệm."),
  tenBang("2.3", "Ma trận mục tiêu, hoạt động, đánh giá"),
  ...T([1.3, 5.6, 1.2, 6.2, 2.2], [["Mã", "Yêu cầu cần đạt", "Bài", "Hoạt động, học liệu chính", "Câu trong bài VL"], ...Object.entries(OUTCOMES).map(([id, text]) => { const co = BAI.flatMap(l => l.blocks.filter(b => b.yc.includes(id) && !CHUNG.has(b.type) && !["quiz", "branch", "predict", "video"].includes(b.type)).map(b => [l.code.slice(1), b.title])); return [id, text, [...new Set(co.map(c => c[0]))].join(", "), co.slice(0, 3).map(c => `- ${c[1]}`), CAU_VL[id]]; })], { size: 11, center: [0, 2, 4] }),

  m2("2.2. Cấu trúc bộ học liệu số của chương “Vật lí hạt nhân”"),
  P(`Bộ học liệu đặt trên một trang web, mở bằng trình duyệt, không cần tài khoản. Mỗi bài học là một trang chia ba giai đoạn; mỗi giai đoạn gồm vài bước, xong bước này mới mở bước sau. GV không muốn dùng trọn bài có thể vào kho, chọn từng học liệu nhỏ, sửa lại hoặc tự viết thêm, rồi ghép thành bài của mình (mục 2.2.7).`),
  ...HH([[hinhWeb("b23-1.jpg"), "Phim dừng lại để hỏi"], [hinhWeb("b23-2.jpg"), "Mẫu 800 hạt nhân"], [hinhWeb("b23-3.jpg"), "Đồ thị phân rã"]], 5.35, .5625, "2.2", "Ba học liệu của bài 23: phim dừng lại để hỏi, mẫu 800 hạt nhân đang phân rã, đồ thị phân rã"),
  tenBang("2.4", "Kho học liệu xếp theo chín loại"),
  ...T([10.5, 6], [["Loại", "Số học liệu"], ...theoLoai.map(([ten, n]) => [ten, nghin(n)]), ["Tài liệu in và trang ngoài", String(Number(soMonKho.replace(/\D/g, "")) - theoLoai.reduce((a, [, n]) => a + n, 0))], ["**Cộng**", `**${soMonKho}**`]], { center: [1] }),
  P(`Con số trên là số học liệu nhỏ dùng riêng được (một câu hỏi, một tình huống, một bộ số liệu, một hình), không phải số bài học. Bỏ ${soMonTrung} câu đã có sẵn trong hoạt động của năm bài thì còn **${soMonRieng}** món khác nhau. Món nào cũng ghi bài, trang sách giáo khoa, chủ đề và mức độ Biết, Hiểu hoặc Vận dụng để GV lọc.`),
  m3("2.2.1. Hướng dẫn học tập, mục tiêu và checklist tự học"),
  P("Mỗi bài mở đầu bằng việc HS chọn một mục tiêu và ghi dấu hiệu để tự biết mình đạt. Thanh bước ở đầu trang cho HS thấy đã xong gì, còn gì. GV gửi kèm Phiếu dặn dò ghi rõ việc phải làm, thời lượng, hạn nộp."),
  m3("2.2.2. Video ngắn, hình ảnh động và infographic"),
  P("Mỗi bài có một phim hoạt hình kể một câu chuyện khoa học, dừng lại ở vài chỗ để hỏi, và hai video bài giảng dài chừng ba phút, làm theo hai cách khác nhau (bảng 2.5). Phim có phụ đề, có bản chữ cho em mạng yếu. HS phải xem đủ phim mới sang bước sau; tua qua thì đoạn bỏ sót vẫn tính là chưa xem. Giọng đọc là giọng tổng hợp, có ghi chú trên web."),
  P(`Bản hoạt hình 3D đưa HS vào trong những thứ không nhìn thấy được: lá vàng, lõi Mặt Trời, khối một nghìn hạt nhân, lò phản ứng, hạt nhân uranium. Bản viết bảng trình bày như trên lớp: cô giáo viết từng dòng, làm mẫu một bài rồi dừng để HS tự làm bài tương tự. Hai bản có lời riêng, GV chọn bản hợp với lớp. Mỗi video có mục lục, bấm là tới đúng phần cần xem lại hoặc cần chiếu. Phần lịch sử vật lí có 14 nhà khoa học; nhắc tới ai thì có hình động về thí nghiệm đặc trưng của người ấy.`),
  tenBang("2.5", "Năm phim hoạt hình và mười video bài giảng"),
  ...T([3.7, 3.5, 2.3, 1.4, 2.8, 2.8], [["Bài", "Tên phim", "Độ dài phim", "Số câu hỏi", "Bài giảng 3D", "Bài giảng viết bảng"], ...BAI.map(l => [`${l.code.slice(1)}. ${l.title}`, `“${l.blocks.find(b => b.type === "video").title.replace(/^Phim: /, "")}”`, phut(l.code), String(diemDung(l.code)), baiGiang3d(l.code), baiGiang(l.code)])], { center: [2, 3, 4, 5] }),
  m3("2.2.3. Mô phỏng và dữ liệu số"),
  P(`Trong năm bài có ${demLoai("mo-phong")} hoạt động mô phỏng và ${demLoai("du-lieu")} hoạt động xử lí số liệu. HS phải ghi dự đoán trước khi được chạy. Mô phỏng phân rã dùng đúng xác suất e^(–λt) cho từng hạt nên mỗi lượt cho kết quả khác nhau. Bảng số đo thật (Bảng 25.1 của sách giáo khoa) và bảng số liệu mô hình được ghi nhãn khác nhau. Trong kho còn ${demDang("o")} mô phỏng dùng riêng, ví dụ lăn bi vào hộp kín để đoán hình bên trong, máy khối phổ tách đồng vị, bảng hạt nhân bấm để xem chuỗi phân rã, tám mô hình 3D xoay được (nhà máy điện hạt nhân cắt đôi, lõi lò, khối một nghìn hạt nhân…), và ${demDang("x")} thí nghiệm làm với đồ dễ kiếm cho lớp không có máy.`),
  m3("2.2.4. Hệ thống câu hỏi tương tác và bài kiểm tra ngắn"),
  P("Gồm phiếu dự đoán, câu hỏi trong phim, quiz sáu câu trước giờ học, bài tập có gợi ý theo nấc trên lớp, quiz phân nhánh sau giờ học. Mỗi phương án sai có lời phản hồi riêng, nói vì sao sai và nên xem lại chỗ nào. Web còn có phòng luyện đề để HS tự ôn cả chương."),
  P(`Mọi câu hỏi nằm chung trong một **bộ câu hỏi** gồm ${soCauHoi} câu, chia mục theo bài, chủ đề và dạng câu để GV tìm nhanh. Bộ có đủ các dạng của đề tốt nghiệp: ${demDang("n")} câu bốn lựa chọn, ${demDang("d")} câu đúng sai, ${demDang("s")} câu trả lời ngắn. Thêm ${demDang("f")} câu tự luận có thang điểm từng ý, ${demDang("j")} bài ghép, xếp, điền máy tự chấm và ${demDang("l")} lời giải sai để HS tìm lỗi.`),
  m3("2.2.5. Hệ thống gợi ý và phản hồi có AI hỗ trợ"),
  P("Trợ lí “Hỏi gợi ý” nhận câu hỏi viết tự do của HS, tìm trong phần kiến thức đã duyệt của bài, trả lời khi khớp rõ, còn không thì đưa danh sách ý để HS chọn. Trợ lí không giải bài hộ. Các lời gợi ý được soạn trước với sự hỗ trợ của AI rồi kiểm duyệt; trong đợt thực nghiệm không bật mô hình AI trực tiếp, để mọi HS nhận cùng một nội dung."),
  m3("2.2.6. Phiếu học tập số, nhật kí học tập và công cụ tự đánh giá"),
  P("Nhật kí tự học tự gom từ những gì HS đã làm: mục tiêu, dự đoán, câu sai và cách sửa, câu hỏi, số lần nhờ gợi ý, phản tư, kế hoạch. HS xem lại, tự chấm và in ra được. Phiếu học tập có bản giấy, đúng nội dung trên web."),
  m3("2.2.7. Dữ liệu theo dõi và tài liệu hướng dẫn giáo viên"),
  P("Bài nộp đi thẳng vào Google Sheet của GV; web đọc lại thành bảng tổng hợp lớp: ai đã xem hết phim, câu nào nhiều em sai lần đầu và vẫn sai sau khi sửa, lớp hỏi gì. Tài liệu cho GV gồm năm giáo án, năm phụ lục, cuốn hướng dẫn dùng web có hình, một bảng tra nhanh một trang và một phim hướng dẫn dài hơn một phút."),
  P("Bộ học liệu không buộc GV dạy theo một khuôn. GV dùng ở mức nào cũng được, và đi từ mức dễ tới mức khó khi đã quen (bảng 2.6)."),
  tenBang("2.6", "Ba mức giáo viên làm chủ học liệu"),
  ...T([2.6, 5.3, 5.6, 3], [["Mức", "GV làm gì", "Web giúp gì", "Kết quả"],
    ["**1. Dùng nguyên**", "Mở một bài có sẵn, gửi link cho lớp, chiếu lên và dạy", "Năm bài học ba giai đoạn, năm giáo án đi kèm", "Tiết dạy theo giáo án"],
    ["**2. Chọn và sửa**", "Lọc kho theo bài, dạng, chủ đề, mức độ hoặc theo một trong mười hai kiểu ở bảng 1.7; hoặc lấy một bài dạy dựng sẵn; chọn món; sửa lời, sửa số; xếp thứ tự, đặt số phút", "Học liệu của mỗi bài đã chia sẵn cho mười hai kiểu, mỗi kiểu ba bản khác video và khác câu hỏi, tổng cộng 180 bài dạy vừa một tiết. GV đổi được từng món, bản gốc trong kho không đổi", "Bài dạy riêng: link cho HS, bản trình chiếu, phiếu Word"],
    ["**3. Tự viết**", "Viết câu hỏi, tình huống, bài ghép đôi, nhiệm vụ nhóm của mình; dán video, tệp của mình", "16 dạng có ô điền sẵn, bên cạnh hiện đúng hình HS sẽ thấy; bốn dạng máy tự chấm", "Món mới nằm trong bài dạy, gửi được cho đồng nghiệp sửa tiếp"]], { size: 11 }),
  P("Món do GV viết đi theo đường link của bài dạy, không gửi lên máy chủ nào, nên không cần tài khoản. Mỗi kiểu lớp học đảo ngược có một mục riêng trên web: khi nào hợp, các bước, điều cần tránh, nghiên cứu nói gì; kho lọc được món theo từng bước của kiểu ấy. Bài dạy do GV tự làm được đánh giá bằng phiếu BGV (Phụ lục 2)."),

  m2("2.3. Thiết kế học liệu số cho các mạch kiến thức Vật lí hạt nhân lớp 12"),
  P("Các bảng dưới đây liệt kê học liệu chính của từng mạch. Ngoài ra bài nào cũng có bước đặt mục tiêu, gửi câu hỏi, sổ lỗi, phản tư và video bài giảng."),
  m3("2.3.1. Học liệu về cấu trúc hạt nhân và các đại lượng đặc trưng"),
  P("Ý chính cần làm rõ: hạt nhân được **suy ra** từ số liệu, không ai nhìn thấy nó. HS xem cảnh bắn hạt α vào lá vàng, tách điều quan sát được với điều suy ra, rồi tự chọn mô hình nguyên tử phù hợp."), ...mach([[21]]),
  m3("2.3.2. Học liệu về độ hụt khối và năng lượng liên kết"),
  P("Phim đặt vấn đề như một vụ mất trộm: ghép bốn hạt lại thì nhẹ đi. HS tính độ hụt khối của helium, thảo luận hệ thức E = mc², rồi so bốn hạt nhân để thấy vì sao phải chia cho số nucleon."), ...mach([[22, b => b.yc.some(y => y === "YC5" || y === "YC6") && b.period !== 3 && b.stage !== "sau"]]),
  m3("2.3.3. Học liệu về phản ứng hạt nhân"),
  P("HS hoàn thành phương trình bằng hai định luật bảo toàn, phân biệt phân hạch với tổng hợp hạt nhân, rồi tính năng lượng của 1 kg uranium-235 và so với than."), ...mach([[22, b => b.period === 3 || b.id === "infographic" || b.id === "nhanh"]]),
  m3("2.3.4. Học liệu về hiện tượng phóng xạ"),
  P("Hoạt động trung tâm là chạy lại nhiều lần với 1 hạt, 10 hạt và 800 hạt. Từ bảng số liệu của chính mình, HS thấy số hạt giảm theo tỉ lệ, đọc được chu kì bán rã và rút ra quy luật hàm mũ. Bài 25 cho HS làm lại với số đo thật."), ...mach([[23], [25, b => b.stage === "trong" || b.id === "vandung"]]),
  m3("2.3.5. Học liệu về ứng dụng, công nghiệp hạt nhân và an toàn bức xạ"),
  P("Phần này tránh đọc thông tin một chiều. HS phân tích ba dòng nước trong nhà máy để hiểu vì sao nước tới tua-bin không mang chất phóng xạ từ lò, đóng vai hội đồng xét dự án và xử lí tình huống bằng ba nguyên tắc thời gian, khoảng cách, che chắn."), ...mach([[24]]),

  ...[[1, "2.4", "Cấu trúc hạt nhân – độ hụt khối và năng lượng liên kết", "Bốn tiết. Chuỗi câu hỏi của kế hoạch: hạt nhân được tìm ra thế nào, lớn bao nhiêu, gồm những gì; vì sao ghép các nucleon lại thì khối lượng giảm; hạt nhân nào bền vững hơn."],
    [2, "2.5", "Hiện tượng phóng xạ – định luật phóng xạ – chu kì bán rã", "Hai tiết, làm đúng từng việc trong ma trận mà giảng viên hướng dẫn đã giao cho bài này. Câu hỏi của kế hoạch: vì sao không đoán được một hạt nhân, nhưng mô tả được cả mẫu."],
    [3, "2.6", "Phản ứng hạt nhân – năng lượng – ứng dụng và an toàn bức xạ", "Bốn tiết: tiết 3 của bài 22, hai tiết bài 24, một tiết bài 25. Câu hỏi của kế hoạch: năng lượng hạt nhân từ đâu ra, dùng vào việc gì, giữ an toàn bằng cách nào."]]
    .flatMap(([kh, so, ten, loi]) => [m2(`${so}. Kế hoạch bài dạy ${kh}: ${ten}`), P(loi),
      m3(`${so}.1. Mục tiêu, yêu cầu cần đạt và chỉ báo năng lực tự học`), ...mucTieu(kh), m3(`${so}.2. Hoạt động trước giờ học`), ...truocGio(kh), m3(`${so}.3. Hoạt động trong giờ học`), ...trongGio(kh), m3(`${so}.4. Hoạt động sau giờ học`), ...sauGio(kh),
      m3(`${so}.5. Kiểm tra, đánh giá và minh chứng năng lực tự học`), P(`Mỗi giáo án có rubric bốn mức cho từng nhóm hoạt động: ${KE_HOACH[kh].map(x => `bài ${x.so} có ${GA[x.so].rubric.length} rubric`).join(", ")}. Biểu hiện tự học được ghi nhận như bảng sau.`), ...danhGia(kh)]),
  p("//Toàn văn năm giáo án, kèm phiếu học tập, đáp án, rubric và cách xử lí tình huống, nằm trong các tệp ở Phụ lục 3.//", { size: 12 }),

  m2("2.7. Thử nghiệm và hoàn thiện bộ học liệu trước thực nghiệm"),
  m3("2.7.1. Kiểm duyệt nội dung Vật lí và sự phù hợp chương trình"),
  tenBang("2.7", "Việc kiểm tra nội dung nhóm đã tự làm"),
  ...T([5.4, 6.4, 4.7], [["Kiểm tra gì", "Bằng cách nào", "Kết quả"], ["Kí hiệu, khối lượng hạt nhân, phương trình phản ứng", `Tính lại từ bảng AME2020 cho ${demDang("h")} hạt nhân và ${demDang("p")} phương trình`, "Sửa các số lệch, trong đó có khối lượng của ¹³⁸Sn; sửa kiểu phân rã của ⁴⁰K (bắt electron, không phải phát β⁺)"], ["Đáp số của bài tập, câu hỏi", "Tính lại bằng cách thứ hai; chương trình tự soát mỗi lần sửa", "Không còn đáp số sai đã biết"], ["Mô phỏng", "So kết quả nhiều lượt chạy với công thức lí thuyết", "Khớp trong phạm vi dao động thống kê"], ["Thuật ngữ, kí hiệu, đơn vị", "Đối chiếu sách giáo khoa Vật lí 12", "Thống nhất theo sách"], ["Hình và chuyển động trong phim, bài giảng", "Xem từng cảnh, đối chiếu mô tả trong sách và tài liệu", "Sửa đường bay của hạt α, chi tiết lò phản ứng"], ["Món trùng ý trong kho", "Chương trình so từng cặp, người đọc lại các cặp gần giống nhau", "Bỏ hoặc viết lại món trùng"], ["Mức phủ chương trình", "Đối chiếu 15 yêu cầu cần đạt với hoạt động", "Yêu cầu nào cũng có hoạt động (bảng 2.3)"]]),
  cho("Từng thí nghiệm, mô phỏng, video đã so với gì, kết quả ra sao, chỗ nào từng sai được ghi trong Hồ sơ kiểm chứng (Phụ lục 3). Phần này do nhóm tự kiểm tra, chưa thay cho ý kiến chuyên gia. Kết quả thẩm định của giảng viên và GV Vật lí ghi ở bảng 2.8 sau khi có phiếu thật."),
  m3("2.7.2. Kiểm duyệt thiết kế sư phạm và mức độ hỗ trợ tự học"),
  P("Xin 3–5 người thẩm định (giảng viên, GV Vật lí THPT) chấm bằng phiếu TĐ ở Phụ lục 2, thang 1–4. Đạt khi mọi tiêu chí có trung bình từ 3 trở lên và không còn lỗi khoa học hay an toàn nào."),
  tenBang("2.8", "Kết quả thẩm định (để trống, điền từ phiếu TĐ)"),
  ...T([7.5, 3, 6], [["Tiêu chí", "Điểm trung bình", "Góp ý và cách sửa"], ...["Đúng yêu cầu cần đạt", "Chính xác khoa học", "Nhiệm vụ rõ, vừa sức", "Phản hồi giúp HS tự nghĩ", "Cho thấy biểu hiện tự học", "Dùng được khi thiếu máy, mất mạng", "An toàn, bảo vệ dữ liệu"].map(x => [x, "", ""])], { fixedHeight: .7 }),
  m3("2.7.3. Kiểm thử kĩ thuật, khả năng truy cập và chức năng AI"),
  ...L(["Chạy trọn năm bài trên máy tính và cỡ màn hình điện thoại; phóng chữ to; dùng bàn phím; kiểm tra độ tương phản.", "Giả lập mạng yếu, mất mạng giữa chừng: bài làm vẫn còn trên máy, nộp lại được hoặc gửi mã kết quả.", "Giả lập cả lớp nộp cùng lúc vào Google Sheet thử.", "Thử trợ lí với 240 câu hỏi viết theo kiểu HS nhắn tin, chấm từng câu trả lời.", "**Còn phải làm với thiết bị thật:** mạng và máy của trường, điện thoại của HS, một lớp thử nhỏ 10–15 em."]),
  m3("2.7.4. Chỉnh sửa và hoàn thiện phiên bản dùng cho thực nghiệm"),
  P("Sau thẩm định và thử nhỏ, nhóm sửa rồi **giữ nguyên một phiên bản** trong suốt đợt dạy. Trong đợt chỉ sửa khi có lỗi kiến thức hoặc lỗi kĩ thuật, và ghi lại ngày sửa, chỗ sửa, lớp nào bị ảnh hưởng."),

  m2("2.8. Kết luận Chương 2"),
  P(`Chương 2 đã cụ thể hoá khung lí luận thành sản phẩm: một trang web năm bài học theo ba giai đoạn, năm phim có câu hỏi, mười video bài giảng, các mô phỏng và bộ số liệu, kho ${soMonRieng} học liệu nhỏ mà GV chọn, sửa và viết thêm được, cùng năm giáo án cho mười tiết xếp thành ba kế hoạch bài dạy. Mỗi hoạt động chỉ ra được yêu cầu cần đạt, biểu hiện tự học và minh chứng. Nội dung đã được nhóm tự kiểm tra; việc thẩm định của chuyên gia và thử với nhóm nhỏ HS là điều kiện để sang chương 3.`),
];
