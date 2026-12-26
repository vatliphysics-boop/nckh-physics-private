/** Phiếu phát cho học sinh của năm bài. Câu hỏi của phiếu học tập lấy nguyên văn từ giáo án, nên số câu luôn khớp với rubric. */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LESSONS } from "@/data/lessons/all";
import { GOAL_SIGN, MISTAKE_WHY } from "@/lib/lesson/class-view";
import { box, caption, gap, h3, image, lines, list, p, pageBreak, sheet, table, WIDTH } from "./khung.mjs";
import { pisa } from "./mau.mjs";
import { block, branchPaper, cardsPaper, exercisePaper, predictPaper, quizPaper, reflectPaper, sampleTable, sortPaper } from "./tu-bai-hoc.mjs";
import * as b21 from "./bai-21.mjs";
import * as b22 from "./bai-22.mjs";
import * as b23 from "./bai-23.mjs";
import * as b24 from "./bai-24.mjs";
import * as b25 from "./bai-25.mjs";

export const hinh = name => path.join(path.dirname(fileURLToPath(import.meta.url)), "hinh", name);
const cut = "In trên giấy dày, cắt theo đường kẻ, mỗi nhóm một bộ. Xáo thẻ trước khi phát.";
const cards = (name, table_) => [h3(name), table_, gap(200)];
/* ---------- Bài tập tình huống, soạn theo quy trình 5 bước tiếp cận PISA ---------- */
export const PISA = {
  B22: {
    ten: "Mặt Trời nhẹ đi mỗi giây",
    dan: ["Mặt Trời phát ra năng lượng khoảng 3,8·10²⁶ J mỗi giây. Năng lượng ấy đến từ phản ứng ghép các hạt nhân hydrogen thành helium ở vùng lõi. Khối lượng Mặt Trời khoảng 2,0·10³⁰ kg. Lấy c = 3,0·10⁸ m/s, một năm bằng 3,16·10⁷ s.", "Một bạn đăng lên mạng: “Mỗi giây Mặt Trời mất mấy triệu tấn. Các hạt proton, neutron của nó biến mất dần, nên Mặt Trời sắp cạn rồi!”"],
    cau: [
      { hoi: "Viết hệ thức liên hệ giữa khối lượng và năng lượng. Nêu tên, đơn vị của từng đại lượng.", nl: "N1", muc: "Nhận biết", du: "E = mc²; E là năng lượng (J), m là khối lượng (kg), c là tốc độ ánh sáng trong chân không (m/s).", thieu: "Viết đúng hệ thức nhưng thiếu tên hoặc đơn vị." },
      { hoi: "Mỗi giây khối lượng Mặt Trời giảm bao nhiêu kilôgam? Con số “mấy triệu tấn” trong bài đăng có đúng không?", nl: "V1", muc: "Vận dụng", dong: 3, du: "m = E/c² = 3,8·10²⁶ : 9,0·10¹⁶ ≈ 4,2·10⁹ kg, tức 4,2 triệu tấn. Con số trong bài đăng đúng.", thieu: "Lập đúng phép tính nhưng sai luỹ thừa hoặc sai đổi đơn vị." },
      { hoi: "Coi công suất phát không đổi. Sau 1 tỉ năm Mặt Trời mất bao nhiêu phần trăm khối lượng?", nl: "V1", muc: "Vận dụng", dong: 3, du: "4,2·10⁹ × 3,16·10¹⁶ ≈ 1,3·10²⁶ kg, chia cho 2,0·10³⁰ được khoảng 0,007%.", thieu: "Tính đúng khối lượng mất đi nhưng chưa đổi ra phần trăm." },
      { hoi: "Câu “các hạt proton, neutron của nó biến mất dần” sai ở chỗ nào?", nl: "N3", muc: "Thông hiểu", du: "Tổng số nucleon được bảo toàn. Khối lượng nghỉ của hệ giảm vì hệ toả năng lượng, không phải vì hạt mất đi.", thieu: "Nói “hạt không mất” nhưng không giải thích khối lượng giảm do đâu." },
      { hoi: "Em viết lại bài đăng thành 2–3 câu cho đúng, rồi ghi em kiểm tra các con số bằng nguồn nào.", nl: "V3", muc: "Vận dụng, câu hỏi mở", dong: 3, du: "Sửa được cả hai chỗ sai (số hạt không giảm; Mặt Trời chưa cạn) và ghi một nguồn kiểm tra được.", thieu: "Chỉ sửa một chỗ, hoặc không ghi nguồn." },
    ],
  },
  B23: {
    ten: "Bà nội về nhà",
    dan: ["Bà nội của An vừa uống một liều iodine-131 để điều trị bệnh tuyến giáp. ¹³¹I phát tia β⁻ và tia γ, chu kì bán rã 8,0 ngày. Ngày bà xuất viện, độ phóng xạ của thuốc trong người bà là 400 MBq. Tờ dặn của bệnh viện ghi: “Trong thời gian đầu, người nhà ngồi cách xa, không ngồi lâu cạnh người bệnh. Người bệnh dùng riêng khăn, cốc và dội nước kĩ sau khi đi vệ sinh.”", "An lập bảng theo dõi, chỉ xét sự phân rã của thuốc:",
      table([4.6, 2.8, 2.8, 2.8, 2.8], [["Thời gian (ngày)", "0", "8", "16", "24"], ["Độ phóng xạ (MBq)", "400", "200", "?", "?"]], { size: 12, center: [1, 2, 3, 4] }), "//Số liệu trong bài là ví dụ để tính toán, không phải hồ sơ bệnh án.//"],
    cau: [
      { hoi: "“Chu kì bán rã 8,0 ngày” nghĩa là gì?", nl: "N1", muc: "Nhận biết", du: "Cứ sau 8,0 ngày, số hạt nhân ¹³¹I chưa phân rã (hoặc độ phóng xạ) còn lại một nửa so với đầu khoảng đó.", thieu: "Nói “giảm một nửa” nhưng không nêu đại lượng nào hoặc sau bao lâu." },
      { hoi: "Điền hai số còn thiếu trong bảng.", nl: "N2", muc: "Thông hiểu", dong: 1, du: "100 MBq và 50 MBq.", thieu: "Đúng một trong hai số." },
      { hoi: "Theo bảng của An, sau bao nhiêu ngày thì độ phóng xạ chỉ còn 10% so với lúc xuất viện?", nl: "V1", muc: "Vận dụng", dong: 3, du: "Lập 0,10 = 2^(–t/8), được t ≈ 26,6 ngày (chấp nhận 26–27 ngày).", thieu: "Lập đúng biểu thức nhưng tính sai, hoặc ước lượng “hơn 3 chu kì”." },
      { hoi: "Thực tế độ phóng xạ trong người bà giảm nhanh hơn kết quả câu 3. Nêu một lí do.", nl: "N4", muc: "Thông hiểu", du: "Ngoài phân rã, thuốc còn được đào thải ra khỏi cơ thể, chủ yếu qua nước tiểu.", thieu: "Nói “thuốc bị mất đi” nhưng không nói mất bằng cách nào." },
      { hoi: "Lời dặn “ngồi cách xa, không ngồi lâu” dùng những nguyên tắc an toàn nào? Vì sao với người ngồi gần bà, tia γ đáng chú ý hơn tia β?", nl: "V5", muc: "Vận dụng", dong: 3, du: "Khoảng cách và thời gian. Tia γ xuyên qua cơ thể bà ra ngoài, còn tia β phần lớn bị mô cơ thể chặn lại.", thieu: "Chỉ nêu đúng nguyên tắc hoặc chỉ giải thích đúng về tia." },
      { hoi: "Em của An nói: “Bà bị nhiễm xạ mãi mãi, đừng lại gần bà nữa.” Em viết 3–4 câu để em ấy hiểu đúng và biết vẫn cần giữ gì.", nl: "V3", muc: "Vận dụng, câu hỏi mở", dong: 3, du: "Nêu đủ hai ý: thuốc giảm dần nên không phải mãi mãi; những ngày đầu vẫn cần giữ khoảng cách và vệ sinh vì thuốc còn trong người, trong nước tiểu, mồ hôi.", thieu: "Chỉ trấn an hoặc chỉ dặn dò." },
    ],
  },
  B24: {
    ten: "Một bài đăng về điện hạt nhân",
    dan: ["Trên mạng có bài đăng kèm ảnh một nhà máy điện hạt nhân: “Nhìn kìa, khói phóng xạ trắng xoá bốc lên suốt ngày đêm! Mỗi năm nhà máy này còn ngốn cả tấn uranium-235, tốn nhiên liệu khủng khiếp.”", "Nhà máy trong ảnh có công suất điện 1 000 MW, hiệu suất 35%, chạy suốt 365 ngày (3,15·10⁷ s). Phân hạch hết 1 kg ²³⁵U toả 8,21·10¹³ J. Đốt 1 kg than toả 3,0·10⁷ J. //Các số liệu nhà máy là ví dụ để tính toán.//"],
    cau: [
      { hoi: "Cột trắng bốc lên từ tháp làm mát là gì? Vì sao nó không phải khói phóng xạ?", nl: "N1", muc: "Nhận biết", du: "Hơi nước ngưng tụ. Nước làm mát đi vòng riêng, không chạy qua lõi lò.", thieu: "Nói “hơi nước” nhưng không giải thích." },
      { hoi: "Viết chuỗi chuyển hoá năng lượng từ hạt nhân tới bóng đèn.", nl: "N2", muc: "Thông hiểu", du: "Hạt nhân → nhiệt → cơ (tua-bin) → điện (máy phát) → ánh sáng.", thieu: "Thiếu một khâu hoặc đảo thứ tự hai khâu." },
      { hoi: "Tính khối lượng ²³⁵U nhà máy phân hạch hết trong một năm.", nl: "V1", muc: "Vận dụng", dong: 3, du: "P nhiệt = 1 000 : 0,35 ≈ 2 857 MW. E ≈ 9,0·10¹⁶ J. m ≈ 1 100 kg, khoảng 1,1 tấn.", thieu: "Quên chia hiệu suất (ra khoảng 384 kg) hoặc sai luỹ thừa." },
      { hoi: "Một nhà máy nhiệt điện than cùng công suất, cùng hiệu suất cần bao nhiêu tấn than mỗi năm? Câu “tốn nhiên liệu khủng khiếp” đúng hay sai?", nl: "V3", muc: "Vận dụng", dong: 3, du: "m ≈ 9,0·10¹⁶ : 3,0·10⁷ = 3,0·10⁹ kg, tức 3 triệu tấn. Câu trong bài đăng sai: than cần gấp khoảng 2,7 triệu lần.", thieu: "Tính đúng khối lượng than nhưng chưa so sánh." },
      { hoi: "Em viết bình luận 4–5 câu dưới bài đăng: sửa chỗ sai, nêu một vấn đề thật của điện hạt nhân mà bài đăng bỏ sót, và ghi nguồn em dùng.", nl: "V3, V5", muc: "Vận dụng, câu hỏi mở", dong: 4, du: "Sửa cả hai chỗ sai; nêu một vấn đề thật (chất thải phóng xạ cần cất giữ lâu, chi phí, ứng phó sự cố); có nguồn.", thieu: "Thiếu một trong ba ý trên." },
    ],
  },
};

const BAI = { 21: { ten: "Cấu trúc hạt nhân", trang: "91–95", ...b21 }, 22: { ten: "Phản ứng hạt nhân và năng lượng liên kết", trang: "96–103", ...b22 }, 23: { ten: "Hiện tượng phóng xạ", trang: "104–109", ...b23 }, 24: { ten: "Công nghiệp hạt nhân", trang: "114–118", ...b24 }, 25: { ten: "Bài tập về vật lí hạt nhân", trang: "119–122", ...b25 } };
const nho = (text, opt = {}) => p(text, { size: 12.5, ...opt });
const hoi = (text, n = 2) => [nho(text, { keep: true, after: 0, before: 50 }), ...lines(n)];

/** Phiếu tự học bản giấy: đủ các việc trong Phiếu dặn dò, dành cho học sinh không dùng được máy. */
const tuHoc = (bai, them) => [...sheet("TỰ HỌC", `Bài ${bai}. ${BAI[bai].ten} (bản giấy)`), nho(`Đọc SGK trang ${BAI[bai].trang}, sau đó làm lần lượt các mục dưới đây. Kết quả trên giấy có giá trị như làm trên web.`, { size: 12, after: 80 }),
  h3("1. Đặt mục tiêu và dự đoán"), nho("Học xong bài này, em muốn chắc nhất điều nào? Đánh dấu một ô.", { keep: true, after: 20 }), ...[...LESSONS[`B${bai}`].goals, "Điều khác: ……………………………………………………………………………"].map(g => nho(`☐ ${g}`, { indent: .7, after: 10, keep: true })), ...hoi(GOAL_SIGN, 1), ...(bai === 25 ? [nho(block("B25", "dudoan").lead)] : []), ...predictPaper(`B${bai}`), ...(them ? [h3(`2. ${them[0]}`), ...them[1]] : []), h3(`${them ? 3 : 2}. Quiz 6 câu`), ...(bai === 25 ? [nho("Câu nào sai, ghi lại tên bài để ôn.")] : []), ...quizPaper(`B${bai}`),
  h3(`${them ? 4 : 3}. Câu hỏi và đề xuất gửi thầy cô`), ...block(`B${bai}`, "hoi").prompts.flatMap(q => hoi(q.label, bai === 25 ? 1 : 2))];
/** Phiếu tự đánh giá, làm trong một phút đầu tiết. Hai phiếu một trang, cắt đôi. */
const tuDanhGiaIn = bai => { const mot = () => [p("**PHIẾU TỰ ĐÁNH GIÁ KẾT QUẢ TỰ HỌC**", { align: "center", after: 20, keep: true }), nho(`Bài ${bai}. ${BAI[bai].ten}`, { align: "center", after: 40, keep: true }), nho("Mã số: ………   Lớp: ………", { align: "center", keep: true }),
  table([11.7, 1.2, 1.2, 1.2, 1.2], [["Khoanh một số ở mỗi dòng", "1", "2", "3", "4"], ...BAI[bai].TU_DANH_GIA.map(c => [c, "1", "2", "3", "4"])], { size: 12.5, center: [1, 2, 3, 4], together: true }), p("//1: chưa tự thực hiện được; 2: thực hiện được nhưng còn nhiều thiếu sót; 3: thực hiện được nhờ thảo luận hoặc GV hỗ trợ; 4: tự thực hiện được đầy đủ.//", { size: 11.5, before: 40 }), ...hoi("Điều em còn thắc mắc nhất:", 2)];
  return [...mot(), p("- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -  cắt đôi  - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -", { align: "center", size: 11, before: 260, after: 260, color: "808080" }), ...mot()]; };
/** Phiếu học tập để in. ghi: số câu → số dòng trống hoặc các khối để ghi kết quả. matSau: phần bắt đầu ở mặt sau, để bảng số liệu và lưới đồ thị nằm cùng một mặt. */
const phieuHT = (bai, so, ghi, matSau) => {
  const { ten, cau } = BAI[bai].PHT[so], out = [...sheet(`HỌC TẬP SỐ ${so}`, `Bài ${bai}. ${ten}`, "nhom")]; let dang;
  const xong = () => { const x = ghi[dang]; dang = undefined; return x === undefined ? [] : typeof x === "number" ? lines(x) : x; };
  for (const dong of cau) {
    if (/^\*\*[A-Z]\. /.test(dong)) out.push(...xong(), ...(matSau && dong.startsWith(`**${matSau}. `) ? [pageBreak()] : []), h3(dong.replaceAll("**", "")));
    else { const m = /^\*\*Câu (\d+)/.exec(dong); if (m) { out.push(...xong()); dang = m[1]; } out.push(...(dong.startsWith("- ") ? list([dong.slice(2)], { size: 12.5 }) : [nho(dong, { keep: !!dang, after: 40, before: m ? 50 : 0 })])); }
  }
  return [...out, ...xong()];
};
/** Hai mặt giấy: mặt trước là quiz và câu vận dụng, mặt sau là sổ lỗi, phản tư và tự đánh giá. */
const sauGio = (bai, { dau = [], dong = 3 } = {}) => {
  const vanDung = LESSONS[`B${bai}`].blocks.find(b => b.type === "infographic")?.ask.replace(/^Vận dụng: /, ""), phan = [];
  if (dau.length) phan.push(["Bài tập (V2)", dau]);
  phan.push(["Quiz phân nhánh", branchPaper(`B${bai}`)]);
  if (vanDung) phan.push(["Vận dụng", hoi(vanDung[0].toUpperCase() + vanDung.slice(1), 2)]);
  phan.push(["Sổ lỗi", hoi(`Xem lại quiz và các phiếu đã chữa, chọn một câu em từng sai. ${MISTAKE_WHY}`, dong)]);
  phan.push(["Phản tư", [nho("Đọc lại mục tiêu và dự đoán của em trước giờ học rồi viết.", { keep: true }), nho("Em đã đạt mục tiêu chưa?     ☐ Đạt rồi     ☐ Đạt một phần     ☐ Chưa đạt", { keep: true }), ...reflectPaper(`B${bai}`, dong)]]);
  return [...sheet("SAU GIỜ HỌC", `Bài ${bai}. ${BAI[bai].ten} (bản giấy)`), ...phan.flatMap(([ten, noidung], i) => [...(ten === "Sổ lỗi" ? [pageBreak()] : []), h3(`${i + 1}. ${ten}`), ...noidung])];
};
const tinhHuong = bai => [...sheet("BÀI TẬP", `Bài ${bai}. Bài tập tình huống tiếp cận PISA`), ...pisa(PISA[`B${bai}`])];
const the = (bai, ...bo) => [table([3.4, 13.1], [[`**THẺ BÀI ${bai}**`, ["**Thẻ để cắt**", cut]]], { head: false, size: 13, center: [0], shade: { 0: "DDE5E2" } }), gap(100), ...bo.flatMap(([ten, t]) => cards(ten, t))];
const doThi = w => image(hinh("lien-ket-rieng.png"), w, 860 / 1500, { alt: "Đồ thị năng lượng liên kết riêng theo số khối" });
const BANG_H = () => table([2.5, ...Array(8).fill(1.75)], [["t (s)", "0", "30", "60", "120", "180", "240", "300", "360"], ["H (Bq)", "151", "85", "55", "31", "22", "15", "11", "9"]], { size: 12.5, center: [0, 1, 2, 3, 4, 5, 6, 7, 8] });

/* ---------- Từng phiếu, xếp theo thứ tự dùng ---------- */
const S = {
  21: [
    ["Phiếu tự học bản giấy", "HS không dùng được máy", () => tuHoc(21, ["Hai đường bay của hạt α (N4)", hoi("Xem hình thí nghiệm lá vàng trong SGK trang 91–92. Hai hạt α cùng bay tới một hạt nhân vàng, một hạt đi sát tâm, một hạt đi xa tâm. Hạt nào lệch nhiều hơn? Vì sao?")])],
    ["Phiếu tự đánh giá kết quả tự học", "Mỗi HS nửa trang, đầu tiết 1", () => tuDanhGiaIn(21)],
    ["Phiếu học tập số 1", "Mỗi nhóm một bản, tiết 1", () => phieuHT(21, 1, { 1: 3, 2: 4, 3: 3, 4: 2, 5: 3, 6: 4 })],
    ["Phiếu học tập số 2", "Mỗi nhóm một bản, tiết 2", () => phieuHT(21, 2, { 1: [table([3.3, 3.3, 3.3, 3.3, 3.3], [["Số proton Z", "Số neutron N", "Số khối A", "Tên nguyên tố", "Kí hiệu"], ["8", "10", "18", "oxygen (mẫu)", "¹⁸₈O"], ...Array.from({ length: 3 }, () => ["", "", "", "", ""])], { size: 12.5, center: [0, 1, 2, 3, 4], fixedHeight: .8 }), gap(80)], 2: 3, 3: [sortPaper("B21", "the", 2.6), gap(80)], 4: 2, 5: 2, 6: 3 })],
    ["Phiếu sau giờ học bản giấy", "HS không dùng được máy", () => sauGio(21)],
    ["Thẻ bài 21", "Mỗi nhóm một bộ, cắt sẵn", () => the(21, ["Phân loại đồng vị (hoạt động 2.5)", cardsPaper("B21", "the")])],
  ],
  22: [
    ["Phiếu tự học bản giấy", "HS không dùng được máy", () => tuHoc(22, ["Đọc đồ thị năng lượng liên kết riêng (N2)", [doThi(11.5), ...hoi("Chọn ba hạt nhân, ghi năng lượng liên kết riêng đọc được. Vùng số khối nào nằm cao nhất?")]])],
    ["Phiếu tự đánh giá kết quả tự học", "Mỗi HS nửa trang, đầu tiết 1", () => tuDanhGiaIn(22)],
    ["Phiếu học tập số 1", "Mỗi nhóm một bản, tiết 1", () => phieuHT(22, 1, { 1: 3, 2: 2, 3: 2, 4: 4, 5: 4 })],
    ["Phiếu học tập số 2", "Mỗi nhóm một bản, tiết 2", () => phieuHT(22, 2, { 1: 2, 2: 3, 3: [table([4.5, 3, 3, 3, 3], [["Hạt nhân", "He-4", "O-16", "Fe-56", "U-238"], ["E_(lk)/A (MeV/nucleon)", "", "", "", ""], ["Thứ tự độ bền vững", "", "", "", ""]], { size: 12.5, center: [1, 2, 3, 4], fixedHeight: .8 }), ...lines(2)], 4: [doThi(9), sortPaper("B22", "vungbe", 1.6), gap(80)], 5: 2 })],
    ["Phiếu học tập số 3", "Mỗi nhóm một bản, tiết 3", () => phieuHT(22, 3, { 1: [table([7.2, 4.6, 4.7], [["Phương trình", "Số khối: trái = phải", "Điện tích: trái = phải"], ["a) ⁴₂He + ¹⁴₇N → … + ¹₁H", "", ""], ["b) ¹₀n + ²³⁵₉₂U → ⁹⁵₃₉Y + ¹³⁸₅₃I + k ¹₀n;  k = …", "", ""], ["c) ²₁H + ³₁H → ⁴₂He + …", "", ""], ["d) ²³⁸₉₂U → ²³⁴₉₀Th + …", "", ""]], { size: 12.5, fixedHeight: 1.1 }), gap(80)], 2: [sortPaper("B22", "phanhach", 3.2), gap(80)], 3: 3, 4: 2, 5: 5 })],
    ["Phiếu sau giờ học bản giấy", "HS không dùng được máy", () => sauGio(22)],
    ["Bài tập tình huống", "Mỗi HS một bản, bài về nhà hoặc kiểm tra 15 phút", () => tinhHuong(22)],
    ["Thẻ bài 22", "Mỗi nhóm một bộ, cắt sẵn", () => the(22, ["Vị trí hạt nhân trên đồ thị (hoạt động 2.5)", cardsPaper("B22", "vungbe", 4)], ["Phân hạch và tổng hợp hạt nhân (hoạt động 2.7)", cardsPaper("B22", "phanhach", 2)])],
  ],
  23: [
    ["Phiếu tự học bản giấy", "HS không dùng được máy", () => tuHoc(23, ["Xác định hạt nhân con (N3)", [nho("Tổng số khối và tổng điện tích hai vế bằng nhau. Điền A và Z của hạt nhân con.", { keep: true }), table([7.5, 4.5, 4.5], [["Phân rã", "A = ?", "Z = ?"], ["²³⁵₉₂U phóng hạt α (⁴₂He)", "", ""], ["⁹⁰₃₈Sr phóng hạt β⁻ (A = 0, Z = –1)", "", ""], ["¹⁸₉F phóng hạt β⁺ (A = 0, Z = +1)", "", ""]], { size: 12.5, fixedHeight: .8 }), ...hoi("Viết phương trình của một phân rã α và một phân rã β. Phân rã β⁻ kèm phản neutrino, phân rã β⁺ kèm neutrino.", 2)]])],
    ["Phiếu tự đánh giá kết quả tự học", "Mỗi HS nửa trang, đầu tiết 1", () => tuDanhGiaIn(23)],
    ["Phiếu học tập số 1", "Mỗi nhóm một bản, tiết 1", () => phieuHT(23, 1, { 1: [table([3.7, 3.2, 3.2, 3.2, 3.2], [["Mẫu, lượt", "Dự đoán sau 1T", "Còn lại sau 1T", "Sau 2T", "Sau 3T"], ...["1 hạt, lượt 1", "1 hạt, lượt 2", "1 hạt, lượt 3", "10 hạt, lượt 1", "10 hạt, lượt 2", "10 hạt, lượt 3", "800 hạt, lượt 1", "800 hạt, lượt 2", "800 hạt, lượt 3"].map(x => [x, "", "", "", ""])], { size: 12, fixedHeight: .8 }), gap(60)], 2: 7, 3: [nho("Số liệu của nhóm số ………", { keep: true }), table([2.4, ...Array(9).fill(1.566)], [["t (s)", "0", "30", "60", "90", "120", "150", "180", "210", "240"], ["N (hạt)", "800", "", "", "", "", "", "", "", ""]], { size: 12, center: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], fixedHeight: .8 }), image(hinh("luoi-n.png"), 16, .6, { alt: "Lưới trống để vẽ đồ thị số hạt còn lại theo thời gian" }), nho("Chu kì bán rã đọc được: T = ………… s.   Hằng số phóng xạ: λ = ln2/T = ………… s⁻¹.")], 4: 5 }, "B")],
    ["Số liệu dự phòng cho hoạt động 2.2 và 2.3", "Dùng khi thiếu máy hoặc mất mạng", () => [...sheet("DỰ PHÒNG", "Bài 23. Tung đồng xu và bảng số liệu của mười nhóm", "nhom"), box("TUNG ĐỒNG XU THAY MÔ PHỎNG (HOẠT ĐỘNG 2.2)", ["Mỗi HS chuẩn bị 20 miếng bìa hai mặt khác màu, hoặc đồng xu. Mặt sấp là chưa phân rã, mặt ngửa là đã phân rã. Mỗi lần tung ứng với một chu kì bán rã.", "- **Mẫu nhỏ:** mỗi nhóm lấy 10 miếng, tung một lần, bỏ các miếng ngửa, đếm số còn lại. Làm 3 lượt.", "- **Mẫu lớn:** cả lớp 40 HS, mỗi HS 20 miếng, tất cả là 800 “hạt”. Cùng tung, cùng bỏ miếng ngửa, cộng số còn lại của cả lớp. Tung tiếp lần 2, 3, 4.", "- Lớp không đủ 40 HS thì ghi số hạt ban đầu thực có, rồi tính phần trăm còn lại.", "- Khác hạt nhân thật: chỉ đếm được ở cuối mỗi chu kì, không theo dõi được từng giây."], { size: 12.5 }), gap(120), h3("Số hạt còn lại của mười nhóm (hoạt động 2.3, trùng với số liệu trên web)"), sampleTable(), nho("//Số liệu do mô hình tạo ra, không phải số đo từ nguồn phóng xạ thật.//", { before: 60 })]],
    ["Phiếu học tập số 2", "Mỗi nhóm một bản, tiết 2", () => phieuHT(23, 2, { 1: 4, 2: 4, 3: 5, 4: 5 })],
    ["Phiếu học tập số 3", "Mỗi nhóm một bản, tiết 2", () => phieuHT(23, 3, { 1: [sortPaper("B23", "the", 3.2), gap(80)], 2: [image(hinh("bien.png"), 2.2, 1, { alt: "Biển cảnh báo phóng xạ: ba cánh đen trên nền vàng" }), nho("Tình huống nhóm bốc được: ……………………………………………   Nguyên tắc đã dùng: ☐ thời gian  ☐ khoảng cách  ☐ che chắn"), ...lines(5)] })],
    ["Phiếu sau giờ học bản giấy", "HS không dùng được máy", () => sauGio(23)],
    ["Bài tập tình huống", "Mỗi HS một bản, bài về nhà hoặc kiểm tra 15 phút", () => tinhHuong(23)],
    ["Thẻ bài 23", "Mỗi nhóm một bộ, cắt sẵn", () => the(23, ["Phân biệt tia α, β, γ (hoạt động 2.5)", cardsPaper("B23", "the")])],
  ],
  24: [
    ["Phiếu tự học bản giấy", "HS không dùng được máy", () => tuHoc(24, ["Dòng năng lượng trong nhà máy điện hạt nhân (N2, N4)", [...hoi("Đọc SGK trang 114–115. Viết chuỗi chuyển hoá năng lượng từ hạt nhân tới điện.", 1), ...hoi("Vì sao nước chạy sát nhiên liệu (chu trình thứ nhất) và nước làm quay tua-bin (chu trình thứ hai) phải tách rời nhau?")]])],
    ["Phiếu tự đánh giá kết quả tự học", "Mỗi HS nửa trang, đầu tiết 1", () => tuDanhGiaIn(24)],
    ["Phiếu học tập số 1", "Mỗi nhóm một bản, tiết 1", () => phieuHT(24, 1, { 1: [image(hinh("nha-may.png"), 8.6, 720 / 1280, { alt: "Sơ đồ nhà máy điện hạt nhân kiểu lò nước áp lực" }), sortPaper("B24", "bavong", 2.4), gap(80)], 2: 3, 3: 2, 4: 4, 5: 4 })],
    ["Phiếu học tập số 2", "Mỗi nhóm một bản, tiết 2", () => phieuHT(24, 2, { 1: [table([2.4, 2.8, 3.6, 2.5, 2.9, 2.3], [["Nhánh", "Ứng dụng", "Cơ chế: tia nào, tác dụng gì", "Ưu điểm", "Hạn chế, yêu cầu an toàn", "Nghề liên quan"], ["Y học", "", "", "", "", ""], ["Nông nghiệp, thực phẩm", "", "", "", "", ""], ["Công nghiệp", "", "", "", "", ""]], { size: 12, fixedHeight: 1.5 }), gap(60)], 2: [table([5.2, 11.3], [["Nội dung", "Ghi của nhóm"], ["Vai của nhóm", ""], ["Quan điểm (một câu)", ""], ["Căn cứ về năng lượng liên kết", ""], ["Căn cứ về an toàn hạt nhân", ""], ["Câu hỏi phản biện và câu trả lời", ""], ["Nguồn thông tin", ""]], { size: 12.5, fixedHeight: 1 }), gap(60)], 3: 6 })],
    ["Phiếu sau giờ học bản giấy", "HS không dùng được máy", () => sauGio(24)],
    ["Bài tập tình huống", "Mỗi HS một bản, bài về nhà hoặc kiểm tra 15 phút", () => tinhHuong(24)],
    ["Thẻ bài 24", "Mỗi nhóm một bộ thẻ và một thẻ vai, cắt sẵn", () => the(24, ["Ba dòng nước trong nhà máy điện hạt nhân (hoạt động 2.2)", cardsPaper("B24", "bavong", 2)], ["Thẻ vai cho Hội đồng (hoạt động 2.5)", roleCards()])],
  ],
  25: [
    ["Phiếu tự học bản giấy", "HS không dùng được máy", () => tuHoc(25)],
    ["Phiếu tự đánh giá kết quả tự học", "Mỗi HS nửa trang, đầu tiết", () => tuDanhGiaIn(25)],
    ["Phiếu học tập số 1", "Mỗi nhóm một bản", () => phieuHT(25, 1, { 1: [BANG_H(), nho("//Nguồn: Bảng 25.1, SGK trang 121.//", { size: 11.5, before: 40 }), image(hinh("luoi-h.png"), 13, .6, { alt: "Lưới trống để vẽ đồ thị độ phóng xạ theo thời gian" }), nho("Một nửa của 151 Bq là ………… Bq.   Chu kì bán rã đọc được: T = ………… s.")], 2: 3, 3: 5, 4: 4 })],
    ["Phiếu sau giờ học bản giấy", "HS không dùng được máy", () => sauGio(25, { dau: exercisePaper("B25", "vandung", 2) })],
  ],
};
/** Bốn vai trong hội đồng, đúng theo yêu cầu đóng vai của hd.docx. */
export const ROLES = [["Nhà khoa học", "Giải thích phản ứng phân hạch toả năng lượng vì sao, và nhà máy giữ phản ứng ổn định bằng cách nào.", "So 1 kg uranium-235 với khoảng 2 740 tấn than (bài 22). Nói rõ con số này tính cho phân hạch hoàn toàn."], ["Người dân địa phương", "Nêu điều khiến gia đình lo nhất, và thông tin nào cần được công khai để yên tâm.", "Phân biệt chiếu xạ với nhiễm xạ. Hỏi về phương án sơ tán, trạm đo phóng xạ, nguồn nước."], ["Chuyên gia kinh tế", "Cân nhắc chi phí xây dựng, thời gian xây, giá nhiên liệu và độ ổn định của nguồn điện.", "Số liệu chi phí phải ghi nguồn và năm. Không có nguồn thì ghi “cần kiểm chứng”."], ["Nhà môi trường", "So phát thải khi vận hành với điện than, và nêu vấn đề nước làm mát, chất thải phóng xạ.", "Dùng chu kì bán rã để nói vì sao có chất thải phải cất giữ rất lâu."]];
const roleCards = () => table([WIDTH / 2, WIDTH / 2], [0, 2].map(i => [i, i + 1].map(k => [`**${ROLES[k][0].toUpperCase()}**`, `**Nhiệm vụ:** ${ROLES[k][1]}`, `**Cần kiểm tra:** ${ROLES[k][2]}`])), { head: false, size: 12.5, together: true });


/** Các phiếu của một bài, mỗi phiếu sang trang mới. */
export const phieuBai = bai => S[bai].flatMap(([, , lam], i) => [...(i ? [pageBreak()] : []), ...lam()]);
/** Danh mục phiếu: tên, dùng cho ai, khi nào. */
export const danhMucPhieu = bai => S[bai].map(([ten, dung]) => [ten, dung]);
export { caption };
