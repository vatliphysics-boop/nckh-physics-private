/** Bài giảng bài 21. Cấu trúc hạt nhân. Nội dung theo sách giáo khoa Vật lí 12 (Kết nối tri thức), trang 91–95. */
import { M, NEN, clamp, mix, mo, pop } from "../khoi.mjs";
import { baiGiang, moDau } from "../bang.mjs";
import { de } from "../de-bai.mjs";
import { sanVanDong } from "../dung-cu.mjs";
import { THI_NGHIEM } from "../thi-nghiem.mjs";
const ruth = THI_NGHIEM.rutherford.ve, vong = (p, x, y, a, b, turn, t, n = 1) => { p.at(x, y, q => { q.net(g => g.ellipse(0, 0, a, b, 0, 0, 7), mo("#33507a", .5), 3, { dash: [9, 8] }); for (let i = 0; i < n; i++) { const u = t + i * 6.283 / n; q.cau(Math.cos(u) * a, Math.sin(u) * b, 12, M.e); q.dau(Math.cos(u) * a, Math.sin(u) * b, 11, "-"); } }, { turn }); };

export const film = baiGiang({
  code: "G21", bai: "Bài 21", ten: "Cấu trúc hạt nhân", nen: NEN.troi, lang: .308,
  muc: [
    { beats: [["Chào các em. Trong ba phút, cô trò mình trả lời ba câu.", "am"], ["Vì sao biết nguyên tử có hạt nhân?", "hoi"], ["Hạt nhân gồm những gì, và lớn cỡ nào?", "hoi"], ["Rồi đọc kí hiệu hạt nhân ra sao?", "hoi"]],
      ve: moDau("Bài 21", "Cấu trúc hạt nhân", [[1, "Vì sao biết có hạt nhân?"], [2, "Hạt nhân gồm gì, lớn cỡ nào?"], [3, "Đọc kí hiệu hạt nhân"]]) },
    { ten: "Thí nghiệm nói gì?", lon: true, nen: NEN.dem,
      beats: [["Rutherford cho bắn hạt alpha vào lá vàng rất mỏng, rồi đếm từng đốm sáng trên màn.", "ke"], ["Hầu hết hạt đi thẳng. Vậy nguyên tử phần lớn là khoảng trống.", "cham"], ["Một số ít bị lệch. Bên trong phải có điện tích dương đẩy chúng ra.", "ke"], ["Và khoảng một phần mười nghìn hạt bật ngược trở lại!", "nga"], ["Muốn vậy, điện tích dương và gần hết khối lượng phải dồn vào một chỗ rất nhỏ. Đó là hạt nhân.", "cham"]],
      hinh: (p, s, T) => ruth(p, s.since(4) > -.3 ? 6 + clamp((s.since(4) + .3) / 6) * 6 : s.since(3) > -.6 ? 2.6 + clamp((s.since(3) + .6) / 3.2) * 3.1 : (s.t * .55) % 2.6, T),
      bang: [[1.35, "y", "Đi thẳng: nguyên tử rỗng"], [2.3, "y", "Lệch: có điện tích dương"], [3.2, "y", "Bật ngược: hạt nhân rất nhỏ, rất nặng"]],
      duoi: [[0, "Bắn hạt α, đếm đốm sáng", 1], [1, "Hầu hết đi thẳng", 2], [2, "Một số ít bị lệch", 3], [3, "Khoảng 1 trong 10 000 hạt bật ngược", 4], [4.4, "Hạt nhân: nhỏ, nặng, mang điện dương"]] },
    { ten: "Hạt nhân gồm gì?", nen: NEN.bacha,
      beats: [["Hạt nhân gồm hai loại hạt, gọi chung là nucleon.", "ke"], ["Proton mang điện dương. Neutron không mang điện.", "chi"], ["Hai loại nặng gần bằng nhau, xấp xỉ một amu.", "chi"], ["Quanh hạt nhân có electron. Nguyên tử trung hoà nên có bao nhiêu proton thì có bấy nhiêu electron.", "ke"]],
      bang: [[.4, "y", "Hạt nhân gồm các nucleon", { mau: M.tim }], [1, "y", "Proton: điện tích +e", { mau: M.p }], [1.5, "y", "Neutron: không mang điện", { mau: M.n }], [2.3, "y", "Mỗi hạt nặng khoảng 1 amu", { mau: M.dat }], [2.75, "nho", "1 amu ≈ 1,66054·10⁻²⁷ kg"], [3.45, "y", "Nguyên tử: số electron = số proton", { mau: M.e }]],
      hinh: (p, s, T) => { const k = s.k(3, .6); if (k > 0) for (const [a, b, r, n] of [[170, 62, .35, 1], [170, 62, -.35, 1], [150, 56, 1.57, 2]]) p.at(0, 0, q => vong(q, 196, 180, a, b, r, T * 1.5 + r, n), { alpha: k }); p.nhan(196, 180, 12, 6, mix(118, 66, k), { quay: T * .5, dau: true, hien: (i, proton) => clamp((s.since(proton ? 1 : 1) - (proton ? 0 : 1.6)) * 3 - i * .06 + 1) }); } },
    { ten: "Đọc kí hiệu hạt nhân", nen: NEN.cat,
      beats: [["Kí hiệu hạt nhân viết thế này: X ở giữa, A ở trên, Z ở dưới.", "chi"], ["A là số khối, tức là tổng số nucleon.", "chi"], ["Z là số proton. Biết Z là biết nguyên tố.", "chi"], ["Nhớ nhé: số neutron bằng A trừ Z.", "cham"]],
      bang: [[.2, "ct", [{ hn: ["A", "Z", "X"] }], { size: 82 }], [1, "y", "A: số khối, bằng số proton cộng số neutron", { mau: M.do }], [2, "y", "Z: số proton", { mau: M.xanh }], [2.5, "nho", "Cùng Z thì cùng một nguyên tố"], [3.2, "kq", ["Số neutron = ", ["A", M.do], " – ", ["Z", M.xanh]]]],
      hinh: (p, s, T) => { const k = s.k(1, .5), z = s.k(2, .5); p.nhan(196, 164, 7, 3, 100, { quay: T * .4, dau: true, mauP: z > .5 ? M.p : k > .5 ? "#e58a3c" : M.p, mauN: z > .5 ? "#cfd8e6" : k > .5 ? "#e58a3c" : M.n }); p.nhan_(z > .5 ? "đếm hạt đỏ: Z = 3" : "đếm hết: A = 7", 196, 310, Math.max(k, z), { size: 28 }); } },
    { ten: "Làm mẫu: uranium-235", nen: NEN.tim,
      beats: [["Cô làm mẫu nhé. Tìm số proton, neutron và electron của uranium-235.", "am"], ["Z bằng 92: có 92 proton, và 92 electron.", "chi"], ["Lấy 235 trừ 92, còn 143 neutron.", "chi"]],
      de: de("Hạt nhân uranium-235 có kí hiệu <235,92,U>. [Tìm số proton, số neutron của hạt nhân này và số electron của nguyên tử uranium trung hoà.]"),
      bang: [[1, "b", "Z = 92: có 92 proton"], [1.55, "b", "Nguyên tử trung hoà: 92 electron"], [2, "b", "235 – 92 = 143 neutron"], [2.6, "kq", ["92 proton, 143 neutron, 92 electron"]]],
      hinh: (p, s, T) => { p.quang(196, 180, 190, "#ffffff", .5); p.nhan(196, 180, 235, 92, 132, { quay: T * .15 }); } },
    { ten: "Hạt nhân lớn cỡ nào?", nen: NEN.vang,
      beats: [["Bán kính hạt nhân tính gần đúng theo công thức này. A càng lớn thì hạt nhân càng to.", "ke"], ["Nhưng chỉ to thêm theo căn bậc ba: số nucleon gấp 8 thì bán kính mới gấp đôi.", "cham"], ["Hạt nhân vàng có bán kính khoảng bảy phần triệu tỉ mét.", "chi"], ["Còn nguyên tử thì to gấp cỡ mười nghìn tới một trăm nghìn lần. Nếu nguyên tử là sân vận động, hạt nhân chỉ như hạt đậu.", "kinh"]],
      bang: [[.4, "ct", ["r = 1,2·10⁻¹⁵·", ["A^(1/3)", M.do], " (m)"]], [1.45, "y", "A gấp 8 lần thì r gấp 2 lần", { mau: M.do }], [2, "y", "Ví dụ: hạt nhân vàng có A = 197 thì r ≈ 7·10⁻¹⁵ m", { mau: M.dat }], [3.05, "kq", ["Nguyên tử lớn gấp 10⁴ – 10⁵ lần"], { size: 42 }], [3.6, "nho", "Nguyên tử là sân vận động, hạt nhân là hạt đậu"]],
      hinh: (p, s, T) => { const k = s.since(3) > -.2 ? 1 : 0; if (k) { p.at(196, 200, q => sanVanDong(q, 0, 0, .3, T)); return; } const e = s.k(1, .5, 1.6); p.nhan(104, 190, 8, 4, 52, { quay: T * .4 }); p.nhan_("A = 8", 104, 300, 1, { size: 28 }); if (e > 0) { p.nhan(270, 176, 64, 30, 104 * pop(e), { quay: T * .3 }); p.nhan_("A = 64", 270, 318, e, { size: 28 }); } } },
    { ten: "Đồng vị", nen: NEN.bacha,
      beats: [["Hai hạt nhân cùng số proton mà khác số neutron gọi là đồng vị.", "chi"], ["Carbon-12 và carbon-14 đều có 6 proton.", "ke"], ["Một loại có 6 neutron, loại kia có 8.", "ke"]],
      bang: [[.3, "y", "Cùng số proton", { mau: M.p }], [.6, "y", "Khác số neutron", { mau: M.n }], [1.1, "ct", [{ hn: ["12", "6", "C"] }, "  và  ", { hn: ["14", "6", "C"] }], { size: 64 }], [2.1, "y", "Carbon-12: 12 – 6 = 6 neutron", { mau: M.xanh }], [2.6, "y", "Carbon-14: 14 – 6 = 8 neutron", { mau: M.xanh }]],
      hinh: (p, s, T) => { p.nhan(108, 178, 12, 6, 78, { quay: T * .4, dau: true }); p.nhan(284, 178, 14, 6, 83 * pop(s.k(1, .4)), { quay: T * .4 + 1, dau: true }); p.nhan_("C-12", 108, 306, 1, { size: 28 }); p.nhan_("C-14", 284, 306, s.k(1, .4), { size: 28 }); } },
    { ten: "Đến lượt em", nen: NEN.cat, hoi: "nghi",
      beats: [["Đến lượt em. Hạt nhân nhôm này có bao nhiêu proton, bao nhiêu neutron?", "hoi"], ["Dừng video, tự làm rồi hãy xem tiếp nhé.", "chi"], { cue: "nghi", wait: 5.3 }, ["13 proton. Lấy 27 trừ 13, bằng 14 neutron. Em làm đúng chưa?", "am"]],
      de: de("Hạt nhân nhôm có kí hiệu <27,13,Al>. [Hạt nhân này có bao nhiêu proton, bao nhiêu neutron?]"),
      bang: [[2, "b", "Z = 13: có 13 proton"], [2.35, "b", "27 – 13 = 14 neutron"], [2.6, "kq", ["13 proton, ", ["14 neutron", M.la]]]],
      hinh: (p, s, T) => p.nhan(196, 180, 27, 13, 112, { quay: T * .4, dau: true }) },
    { ten: "Chốt lại", tail: .5, nen: NEN.troi,
      beats: [["Chốt lại ba ý. Hạt nhân rất nhỏ, mang điện dương, chứa gần hết khối lượng nguyên tử.", "cham"], ["Hạt nhân gồm proton và neutron. Số neutron bằng A trừ Z.", "cham"], ["Đồng vị là cùng Z, khác A.", "cham"], ["Chỗ hay nhầm: A là số khối, không phải số neutron.", "nghiem"], ["Giờ em sang phần tiếp theo trên web, thử sức nhé!", "moi"]],
      bang: [[.4, "b", "Hạt nhân: rất nhỏ, mang điện dương, chứa gần hết khối lượng"], [1.2, "b", "Số neutron = A – Z"], [2.1, "b", "Đồng vị: cùng Z, khác A"], [3.1, "sai", "A là số khối, không phải số neutron"]],
      hinh: (p, s, T) => { vong(p, 196, 180, 172, 60, .4, T * 1.6); vong(p, 196, 180, 172, 60, -.5, T * 1.4 + 2); p.nhan(196, 180, 14, 7, 58, { quay: T * .5, dau: true }); } },
  ],
});

