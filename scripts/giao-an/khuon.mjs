/**
 * Khuôn kế hoạch bài dạy theo Phụ lục IV Công văn 5512 và cách trình bày của giảng viên hướng dẫn:
 *  - mỗi bài một kế hoạch, không gộp bài;
 *  - trước phần hoạt động chỉ có một bảng tóm tắt: hoạt động, phương pháp, kĩ thuật dạy học, sản phẩm dự kiến, đánh giá;
 *  - ba pha của lớp học đảo ngược, mỗi hoạt động đủ mục tiêu, nội dung, sản phẩm và bốn bước tổ chức;
 *  - bước 4 của hoạt động trên lớp mở đầu bằng câu giáo viên nhận xét, đánh giá, sau đó chốt kiến thức. Phần chốt lấy từ src/data/lessons/chot.ts,
 *    cũng là phần web chiếu cho lớp ghi vở; ketluan trong tệp bài chỉ ghi thêm việc GV làm;
 *  - cuối bài là rubric bốn mức, các dòng chấm xếp dưới tên từng hoạt động, mỗi dòng một biểu hiện năng lực của học sinh.
 * Tệp bai-2x.mjs chỉ khai báo dữ liệu `bai`. Bảng tóm tắt, phần hoạt động và rubric cùng dựng từ dữ liệu đó nên luôn khớp nhau.
 */
import { CHOT } from "@/data/lessons/chot";
import films from "@/data/lessons/films.json" with { type: "json" };
import lectures from "@/data/lessons/lectures.json" with { type: "json" };
import lectures3d from "@/data/lessons/lectures-3d.json" with { type: "json" };
import mucLuc from "@/data/kho/muc-luc.json" with { type: "json" };
import { readIndex } from "@/lib/library/kinds";
import { OUTCOMES } from "@/lib/lesson/outcomes";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { box, gap, h1, h2, h3, image, list, p, pageBreak, table, title } from "./khung.mjs";
import { TH } from "./mau.mjs";

/** Độ dài phim, bài giảng lấy từ dữ liệu web, dựng lại thì giáo án tự đúng theo. */
const phutGiay = giayLe => { const s = Math.round(giayLe), phut = Math.floor(s / 60), giay = s % 60; return giay ? `${phut} phút ${giay} giây` : `${phut} phút`; };
export const daiPhim = code => phutGiay(films[code].seconds), daiGiang = code => phutGiay(lectures[code].seconds);
/** Hai video bài giảng của mỗi bài, thầy cô chọn bản hợp với lớp. */
export const haiGiang = code => `video bài giảng, chọn bản hoạt hình 3D “${lectures3d[code].title.replace(/^[^:]*: /, "")}” (${phutGiay(lectures3d[code].seconds)}) hoặc bản viết bảng (${daiGiang(code)}), để ôn lại, không bắt buộc`;
/** Số phút ghi trong phiếu dặn dò, trùng với số phút ghi trên web, đã kể lúc phim dừng hỏi. */
export const phutPhim = code => Math.max(4, Math.round(films[code].seconds / 60) + 1);
export const soDiemDung = code => Object.keys(films[code].checkpoints).length;
const nhieu = text => Array.isArray(text) ? text : [text];

/* ---------- Mục I, II ---------- */
const VAT_LI = { N: "Nhận thức vật lí", T: "Tìm hiểu thế giới tự nhiên dưới góc độ vật lí", V: "Vận dụng kiến thức, kĩ năng đã học" };
const dau = ({ so, ten, trang, thoigian }) => [
  table([8.6, 7.9], [[["**Trường:** ……………………………", "**Tổ:** …………………………………"], ["**Họ và tên giáo viên:** …………………", "**Lớp:** ………   **Ngày dạy:** …………"]]], { head: false, borders: false, size: 12.5 }),
  gap(140), title("KẾ HOẠCH BÀI DẠY", 15), title(`BÀI ${so}. ${ten.toUpperCase()}`, 16),
  p(`Môn học: Vật lí; lớp 12. SGK Kết nối tri thức với cuộc sống, trang ${trang}`, { align: "center", after: 30 }), p("Mô hình tổ chức: lớp học đảo ngược", { align: "center", after: 30 }), p(`Thời gian thực hiện: ${thoigian}`, { align: "center", after: 140 }),
];
const mucTieu = ({ yc, vatLi, tuHoc, hopTac, phamChat }) => [
  h1("I. MỤC TIÊU"), h2("1. Về kiến thức"), p("Theo yêu cầu cần đạt của Chương trình môn Vật lí (Thông tư 32/2018/TT-BGDĐT), HS:", { after: 60, keep: true }), ...list(yc.map(id => OUTCOMES[id])),
  h2("2. Về năng lực"), p("**a) Năng lực vật lí**", { after: 40, keep: true }),
  ...Object.entries(VAT_LI).flatMap(([chu, ten]) => { const ma = Object.keys(vatLi).filter(m => m[0] === chu); return ma.length ? [p(`//${ten}//`, { after: 30, before: 30, keep: true }), ...list(ma.map(m => `(${m}) ${vatLi[m]}`))] : []; }),
  p("**b) Năng lực chung**", { after: 40, before: 80, keep: true }), p("//Tự chủ và tự học, năng lực trọng tâm của đề tài//", { after: 30, keep: true }), ...list(Object.entries(tuHoc).map(([m, text]) => `(${m}) ${text}`)),
  p("//Giao tiếp và hợp tác//", { after: 30, before: 30, keep: true }), ...list([`(HT) ${hopTac}`]),
  p("//Mã N, T, V là chỉ số hành vi của năng lực vật lí trong luận án Trần Thị Hương Xuân (2026). Mã TH là chỉ báo năng lực tự học của đề tài.//", { size: 11.5, before: 50 }),
  h2("3. Về phẩm chất"), ...list(phamChat),
];
/** Ba hình chụp từ phim và từ web, do chup-web.mjs tạo. */
const baHinh = ({ so, hinh }) => [gap(60), table([5.5, 5.5, 5.5], [hinh.map((ten, i) => [image(path.join(path.dirname(fileURLToPath(import.meta.url)), `hinh/web/b${so}-${i + 1}.jpg`), 5.2, .5625, { alt: ten }), `//Hình ${i + 1}. ${ten}//`])], { head: false, borders: false, size: 11, center: [0, 1, 2] }), gap(40)];
/** Số món của bài trong Kho học liệu, làm tròn xuống hàng chục; không kể hoạt động đã có sẵn trong bài. */
const soMon = so => Math.floor(readIndex(mucLuc).filter(e => e.lesson === Number(so) && e.kind !== "e" && !e.href).length / 10) * 10;
const thayMon = so => `Học liệu thay thế: Kho học liệu trên web có hơn ${soMon(so)} món riêng cho bài này (câu hỏi, tình huống, bộ số liệu, trò chơi, mô phỏng, thí nghiệm dễ làm). GV đổi món cho hợp với lớp mình, giữ nguyên mục tiêu của hoạt động.`;
const thietBi = bai => [h1("II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU"), h2("1. Giáo viên"), ...list([...bai.gv, thayMon(bai.so)]), ...baHinh(bai), h2("2. Học sinh"), ...list(bai.hs)];

/* ---------- Mục III ---------- */
const PHA = { 1: "Trước khi đến lớp", 2: "Trong giờ học", 3: "Sau giờ học" };
const TU_HOC_ONLINE = "Tự học có hướng dẫn (trực tuyến)";
const tenRubric = (bai, h) => bai.rubric.flatMap((r, i) => r.hd.includes(h.so) ? [`Rubric ${i + 1}`] : []).join(", ");
/** Bảng duy nhất trước phần hoạt động. Mỗi hàng là một hoạt động, chữ nghiêng ghi loại hoạt động theo Công văn 5512. */
function bangTomTat(bai) {
  /* Bài nhiều hoạt động thì ghi loại hoạt động ngay sau tên để bảng vẫn nằm trọn một trang. */
  const gon = bai.hoatDong.length > 11, rows = [], phut = list => list.reduce((s, h) => s + h.phut, 0); let nhom = "";
  for (const h of bai.hoatDong) {
    const ten = `${h.pha}.${h.tiet ?? ""}`;
    if (ten !== nhom) { nhom = ten; const cung = bai.hoatDong.filter(x => x.pha === h.pha && x.tiet === h.tiet); rows.push([{ span: 5, text: `Pha ${h.pha}. ${PHA[h.pha]}${h.tiet ? `, tiết ${h.tiet}` : ""} (${phut(cung) + (h.pha === 1 ? bai.themPhut ?? 0 : 0)} phút)`, fill: "EEF2F0", bold: true }]); }
    rows.push([gon ? `**${h.so}.** ${h.ten} (${h.phut} phút). //${h.loai}//` : [`**${h.so}.** ${h.ten} (${h.phut} phút)`, `//${h.loai}//`], h.pp ?? TU_HOC_ONLINE, h.kt, h.sp, tenRubric(bai, h)]);
  }
  return [h2("1. Bảng tóm tắt tiến trình dạy học"), table([5.1, 3.2, 3.1, 3.4, 1.7], [["Hoạt động (thời gian)", "Phương pháp dạy học", "Kĩ thuật dạy học", "Sản phẩm dự kiến", "Đánh giá"], ...rows], { size: gon ? 10.5 : 11, center: [4], pad: gon ? [18, 0] : [30, 10] })];
}
const BUOC = [["giao", "Chuyển giao nhiệm vụ"], ["lam", "Thực hiện nhiệm vụ"], ["baocao", "Báo cáo, thảo luận"], ["ketluan", "Kết luận, nhận định"]];
/** Nhiều câu trả lời thì nhãn đứng riêng một dòng, các câu thụt vào bên dưới. */
const muc = (nhan, text) => { const dong = nhieu(text), rieng = /^\*\*/.test(dong[0]), [first, ...rest] = rieng ? ["", ...dong] : dong; return [p(`**${nhan}:** ${first}`.trim(), { after: 50, before: 40, keep: rieng }), ...rest.map(x => typeof x === "string" ? p(x, { indent: .8, after: 50 }) : [x, gap(80)])]; };
/** Một hoạt động. phieu nằm trong mục nội dung. Pha 2 trình bày bốn bước thành bảng cho dễ nhìn khi đứng lớp.
 *  hotro: khó khăn dự kiến và cách giúp, nối vào bước 2. nhanxet: câu GV đánh giá kết quả của HS, mở đầu bước 4, bắt buộc với hoạt động trên lớp. */
function hoatDong(bai, goc) {
  if (goc.pha === 2 && !goc.nhanxet) throw new Error(`Bài ${bai.so}: hoạt động ${goc.so} thiếu câu GV nhận xét, đánh giá ở bước 4`);
  const chot = goc.pha === 2 ? CHOT[`B${bai.so}`][goc.so] ?? [] : [];
  if (!chot.length && !goc.ketluan) throw new Error(`Bài ${bai.so}: hoạt động ${goc.so} chưa có phần kết luận`);
  const h = { ...goc, lam: [...nhieu(goc.lam), ...nhieu(goc.hotro ?? [])], ketluan: [...(goc.nhanxet ? [`${goc.nhanxet} (${tenRubric(bai, goc)}).`] : []), ...(chot.length ? ["**GV chốt kiến thức, HS ghi vở:**", ...chot.map(x => `– ${x}`)] : []), ...nhieu(goc.ketluan ?? [])] };
  return [h3(`Hoạt động ${h.so}. ${h.ten} (${h.phut} phút)`), p(`**a) Mục tiêu:** ${nhieu(h.muctieu).join(" ")}`, { after: 50, keep: true }), ...muc("b) Nội dung", h.noidung), ...(h.phieu ? [h.phieu, gap(90)] : []), ...muc("c) Sản phẩm", h.sanpham),
    p("**d) Tổ chức thực hiện**", { after: 50, before: 40, keep: true }),
    ...(h.pha === 2 ? [table([4, 12.5], [["Bước thực hiện", "Nội dung các bước"], ...BUOC.map(([k, ten], i) => [`**Bước ${i + 1}. ${ten}**`, h[k]])], { size: 12 }), gap(90)]
      : BUOC.flatMap(([k, ten], i) => [...list([`**Bước ${i + 1}. ${ten}:** ${nhieu(h[k])[0]}`]), ...nhieu(h[k]).slice(1).map(x => p(x, { indent: .8, after: 60 }))]))];
}
function chiTiet(bai) {
  let nhom = "";
  return [h2("2. Các hoạt động dạy học cụ thể"), ...bai.hoatDong.flatMap(h => {
    const moi = [];
    if (nhom[0] !== String(h.pha)) moi.push(p(`**PHA ${h.pha}. ${PHA[h.pha].toUpperCase()}**`, { before: 160, after: 60, keep: true }));
    if (h.tiet && nhom !== `${h.pha}.${h.tiet}`) moi.push(p(`**${bai.hoatDong.some(x => x.tiet > 1) ? `Tiết ${h.tiet}. ` : ""}${bai.tiet[h.tiet - 1]}**`, { align: "center", before: 100, after: 60, keep: true }));
    nhom = `${h.pha}.${h.tiet ?? ""}`; return [...moi, ...hoatDong(bai, h)];
  })];
}
export const phieuDanDo = (bai, ten, muc) => box(`PHIẾU DẶN DÒ NHIỆM VỤ TRƯỚC KHI ĐẾN LỚP. BÀI ${bai}: ${ten.toUpperCase().replace(/ (?=\S+$)/, "\u00A0")}`, muc, { size: 12, split: false });
/** Phiếu luôn nằm trọn trên một trang để chụp lại hoặc in riêng được. */
export const phieuHocTap = (so, { ten, cau }) => box(`PHIẾU HỌC TẬP SỐ ${so}. ${ten.toUpperCase()}`, cau, { size: 12, split: false });
/** Phiếu tự đánh giá kết quả tự học, thang 1 đến 4 theo mẫu trong luận án. */
export const tuDanhGia = cau => table([12.1, 1.1, 1.1, 1.1, 1.1], [["PHIẾU TỰ ĐÁNH GIÁ KẾT QUẢ TỰ HỌC", "1", "2", "3", "4"], ...cau.map(c => [c, "", "", "", ""]), [{ span: 5, text: "//1: chưa tự thực hiện được; 2: thực hiện được nhưng còn nhiều thiếu sót; 3: thực hiện được nhờ thảo luận hoặc GV hỗ trợ; 4: tự thực hiện được đầy đủ.//" }]], { size: 11.5, center: [1, 2, 3, 4], together: true });

/* ---------- Mục IV ---------- */
const NANG_LUC = { N: "Nhận thức vật lí", T: "Tìm hiểu thế giới tự nhiên", V: "Vận dụng kiến thức, kĩ năng", TH: "Tự chủ và tự học", HT: "Giao tiếp và hợp tác" };
const tenNangLuc = ma => `**${NANG_LUC[/^(TH|HT)/.exec(ma)?.[0] ?? ma[0]]}** (${ma})`;
/** Các bộ bốn mức dùng chung cho năm bài. */
export const mucDuDoan = canCu => ["Chỉ chọn phương án, không nêu lí do.", "Nêu lí do theo cảm tính, chưa có căn cứ.", `Nêu lí do hợp lí, dựa vào ${canCu}.`, "Nêu lí do chặt chẽ, liên kết từ hai kiến thức trở lên."];
export const mucQuiz = ["Đúng dưới 3 câu ở lần đầu, hoặc không làm lại câu sai.", "Đúng 3–4 câu ở lần đầu, sửa được sau khi đọc gợi ý.", "Đúng 5 câu ở lần đầu, sửa đúng câu còn lại.", "Đúng cả 6 câu ngay lần đầu."];
export const mucNhanh = n => { const nua = Math.ceil(n / 2); return [`Vững dưới ${nua} nội dung, kể cả sau khi xem học liệu bù.`, `Vững ${nua === n - 1 ? nua : `${nua}–${n - 1}`} nội dung sau khi xem học liệu bù.`, `Vững cả ${n} nội dung, có phần phải nhờ học liệu bù.`, `Vững cả ${n} nội dung ngay ở câu thứ nhất.`]; };
/** rows: [mã, biểu hiện, bốn mức]. Mã TH để trống bốn mức thì lấy từ bộ mười chỉ báo của đề tài; các mã khác phải ghi mức riêng theo việc HS làm ở hoạt động đó. */
const maTrong = text => [...new Set(nhieu(text).join(" ").match(/\b(?:TH|HT|N|T|V)\d{0,2}(?=\. )/g) ?? [])];
/** Xếp các dòng của một rubric dưới tên hoạt động mà dòng ấy chấm, như phụ lục rubric trong luận án. Dòng chấm hai hoạt động thì nằm ở phần chung. */
function theoHoatDong(bai, r) {
  const hd = r.hd.map(so => bai.hoatDong.find(h => h.so === so)), nhom = new Map(r.hd.map(so => [so, []]));
  for (const dong of r.dong) {
    const rieng = dong.find(x => x?.o)?.o, noi = rieng ? [rieng] : hd.filter(h => maTrong(h.muctieu).includes(dong[0])).map(h => h.so);
    if (!noi.length) throw new Error(`Bài ${bai.so}: dòng rubric ${dong[0]} "${dong[1]}" không thuộc hoạt động nào`);
    const khoa = noi.join(" và "); nhom.set(khoa, [...(nhom.get(khoa) ?? []), dong]);
  }
  for (const h of hd) if (![...nhom].some(([khoa, dong]) => dong.length && khoa.split(" và ").includes(h.so))) throw new Error(`Bài ${bai.so}: hoạt động ${h.so} chưa có dòng rubric`);
  return [...nhom].filter(([, dong]) => dong.length).flatMap(([khoa, dong]) => {
    const h = hd.find(x => x.so === khoa);
    return [[{ span: 6, text: h ? `Hoạt động ${h.so}. ${h.ten}` : `Chung cho hoạt động ${khoa}`, fill: "EEF2F0", bold: true }], ...dong.map(d => d.filter(x => !x?.o)).map(([ma, bieuhien, ...bon]) => [tenNangLuc(ma), bieuhien, ...(bon.length ? bon.flat() : TH[ma].slice(2).map(x => `${x}.`))])];
  });
}
const rubrics = bai => [h1("IV. RUBRIC ĐÁNH GIÁ CÁC HOẠT ĐỘNG"),
  p("Trong mỗi rubric, các dòng chấm được xếp theo từng hoạt động; mỗi dòng là một biểu hiện năng lực của HS, ghi kèm mã chỉ số và câu hỏi trong phiếu. Mức 1, 2, 3, 4 ứng với 1, 2, 3, 4 điểm; điểm quy về thang 10 = tổng điểm : (4 × số dòng) × 10. GV công bố tiêu chí trước khi giao nhiệm vụ. Mỗi tiết GV quan sát kĩ 6–8 HS theo vòng, các HS khác chấm qua phiếu và dữ liệu trên web."),
  ...(bai.ghiChuRubric ? [p(bai.ghiChuRubric)] : []),
  ...bai.rubric.flatMap((r, i) => [p(`**Rubric ${i + 1}. ${r.ten}**`, { before: 60, after: 50, keep: true }), table([2.6, 3.1, 2.6, 2.6, 2.7, 2.9], [["Năng lực", "Biểu hiện", "Mức 1", "Mức 2", "Mức 3", "Mức 4"], ...theoHoatDong(bai, r)], { size: 11 }), gap(60)])];

export const giaoAn = bai => [...dau(bai), ...mucTieu(bai), ...thietBi(bai), pageBreak(), h1("III. TIẾN TRÌNH DẠY HỌC"), ...bangTomTat(bai), ...chiTiet(bai), ...rubrics(bai)];
export const TRO_LI = "Trợ lí trên web (nút Hỏi gợi ý): tìm trong phần gợi ý và phần chốt kiến thức do nhóm đề tài soạn, hỏi lại từng bước, không đưa đáp án bài tập. HS muốn hỏi AI thì chép lời nhắc có sẵn sang Gemini hoặc ChatGPT. HS ghi đã thử gì trước khi hỏi và tự kiểm chứng câu trả lời; GV xem số lần hỏi trên bảng tổng hợp.";
export { list, p, table };
