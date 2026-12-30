/** Bài giảng bài 22. Phản ứng hạt nhân và năng lượng liên kết. Nội dung theo sách giáo khoa Vật lí 12 (Kết nối tri thức), trang 96–103. */
import { M, NEN, clamp, lac, mix, mo, pop, smooth } from "../khoi.mjs";
import { baiGiang, moDau } from "../bang.mjs";
import { de } from "../de-bai.mjs";
import { ELK, canDon } from "../dung-cu.mjs";
const nhan = (p, x, y, r, A, Z, T, ten, k = 1, dy = 42) => { if (k <= 0) return; p.nhan(x, y, A, Z, r * pop(k), { quay: T * .4 + A, dau: A < 20 }); if (ten) p.nhan_(ten, x, y + r + dy, k, { size: 28 }); };
/** Đường năng lượng liên kết riêng thu nhỏ cho khung hình 392 × 360. */
function doiCong(p, T, k, { chi } = {}) {
  const X = a => 56 + a / 250 * 312, Y = e => 300 - e / 9.6 * 244; p.rect(14, 18, 364, 326, "#ffffff", { r: 20 }); p.net(g => { g.moveTo(56, 40); g.lineTo(56, 300); g.lineTo(374, 300); }, M.ink, 5); for (const e of [2, 4, 6, 8]) p.net(g => { g.moveTo(56, Y(e)); g.lineTo(368, Y(e)); }, "#e6eaf4", 2.5); p.text("8", 46, Y(8) + 9, { size: 24, weight: 700, align: "right", color: "#51607a" }); p.text("4", 46, Y(4) + 9, { size: 24, weight: 700, align: "right", color: "#51607a" }); p.text("số khối A", 366, 332, { size: 24, weight: 700, align: "right", color: "#51607a" });
  p.duong(ELK.map(([a, e]) => [X(a), Y(e)]), k, M.xanh, 7); for (const [a, e, ten, mau, dx, dy, luc] of chi ?? []) if (luc > 0) { p.quang(X(a), Y(e), 30, mau, .8 * luc); p.cau(X(a), Y(e), 11 * pop(luc), mau); p.nhan_(ten, X(a) + dx, Y(e) + dy, luc, { size: 24, color: "#ffffff", back: mau }); }
  return [X, Y];
}
export const film = baiGiang({
  code: "G22", bai: "Bài 22", ten: "Năng lượng liên kết", nen: NEN.tim, lang: .434,
  muc: [
    { beats: [["Chào các em. Bài này nhiều phép tính, nhưng chỉ xoay quanh ba việc.", "am"], ["Viết phương trình phản ứng hạt nhân.", "chi"], ["Tính năng lượng liên kết.", "chi"], ["Và xem hạt nhân nào bền hơn.", "chi"]],
      ve: moDau("Bài 22", "Năng lượng liên kết", [[1, "Viết phương trình phản ứng"], [2, "Tính năng lượng liên kết"], [3, "So độ bền của hạt nhân"]]) },
    { ten: "Phản ứng hạt nhân", nen: NEN.troi,
      beats: [["Phản ứng hạt nhân là quá trình hạt nhân này biến thành hạt nhân khác.", "ke"], ["Có hai tổng luôn giữ nguyên: tổng số khối, và tổng điện tích.", "cham"], ["Đây là phản ứng đầu tiên con người thực hiện được. Hạt cuối cùng là hạt gì?", "hoi"], ["Số khối: 4 cộng 14 trừ 17, còn 1. Điện tích: 2 cộng 7 trừ 8, còn 1.", "chi"], ["Hạt có số khối bằng 1, điện tích bằng 1: đó là proton.", "nga"]],
      de: { khi: 2, phan: de("Bắn hạt α vào hạt nhân nitrogen-14, người ta thu được hạt nhân oxygen-17 và một hạt X: <4,2,He>~+~<14,7,N>~→~<17,8,O>~+~X. [Hạt X là hạt gì?]") },
      bang: [[1.4, "y", "Tổng A và tổng Z không đổi", { mau: M.do }], [3, "b", "A = 4 + 14 – 17 = 1", { so: "1" }], [3.5, "b", "Z = 2 + 7 – 8 = 1", { so: "2" }], [4.4, "kq", [{ hn: ["1", "1", "H"] }, " là ", ["proton", M.la]]]],
      hinh: (p, s, T) => { const u = s.since(2) > 0 ? s.since(2) % 5 : -1; if (u < 0) { nhan(p, 100, 176, 40, 4, 2, T, "He-4"); nhan(p, 274, 170, 72, 14, 7, T, "N-14"); return; } const v = clamp(u / 1); if (v < 1) { nhan(p, mix(56, 170, v * v), 176, 34, 4, 2, T); nhan(p, 250, 176, 66, 14, 7, T); } else { const e = smooth(clamp((u - 1) / 1.6)); p.loe(240, 176, (u - 1) / .8, M.g, 150); nhan(p, mix(250, 230, e), mix(176, 206, e), 72, 17, 8, T, "O-17", clamp(e * 2 + .4)); const x = mix(260, 340, e), y = mix(170, 58, e); p.cau(x, y, 20, M.p); p.dau(x, y, 18, "+"); } } },
    { ten: "Độ hụt khối", nen: NEN.tim,
      beats: [["Cân bốn nucleon rời, rồi cân hạt nhân helium ghép từ chính bốn hạt ấy.", "ke"], ["Hạt nhân nhẹ hơn!", "nga"], ["Phần nhẹ đi gọi là độ hụt khối, kí hiệu Δm.", "chi"], ["Lấy khối lượng các proton và neutron rời, trừ đi khối lượng hạt nhân.", "chi"], ["Hạt nhân nào có từ hai nucleon trở lên cũng vậy, không riêng gì helium.", "ke"]],
      bang: [[1, "y", "Hạt nhân nhẹ hơn các nucleon rời", { mau: M.do }], [2, "y", "Phần nhẹ đi: độ hụt khối Δm", { mau: M.tim }], [3, "ct", [["Δm", M.do], " = [Z·m_(p) + (A – Z)·m_(n)] – m_(X)"], { size: 42 }], [3.7, "nho", "m_(p) = 1,00728 amu; m_(n) = 1,00866 amu"]],
      hinh: (p, s, T) => canDon(p, 196, 200, .55, lac(s.since(1) + .2, 1), (z, X, Y) => [["p", -34, -20], ["n", 34, -20], ["n", -34, -80], ["p", 34, -80]].forEach(([k, a, b]) => z.cau(X + a, Y + b + 6, 29, k === "p" ? M.p : M.n)), (z, X, Y) => z.nhan(X, Y - 40, 4, 2, 52, { quay: T * .5 })) },
    { ten: "Năng lượng liên kết", nen: NEN.cat,
      beats: [["Theo Einstein, khối lượng và năng lượng gắn với nhau: E bằng m nhân c bình phương.", "ke"], ["Vậy phần khối lượng hụt đi ứng với một năng lượng, gọi là năng lượng liên kết.", "cham"], ["Muốn tách hạt nhân ra thành từng nucleon, phải tốn ít nhất chừng ấy năng lượng.", "ke"], ["Mẹo tính nhanh: cứ 1 amu thì ứng với 931,5 MeV.", "nga"]],
      bang: [[.55, "ct", [["E", M.do], " = m·c²"]], [1.4, "kq", [["E_(lk)", M.la], " = Δm·c²"]], [2.1, "y", "Là năng lượng tối thiểu để tách hạt nhân thành các nucleon rời", { mau: M.dat }], [3.3, "ct", ["1 amu·c² = ", ["931,5 MeV", M.do]]]],
      hinh: (p, s, T) => { const u = s.since(2) < 0 ? 0 : (Math.sin(clamp((s.since(2) % 4) / 4) * 3.14) ** .7), d = 20 + u * 70; p.quang(196, 152, 150, "#ffd23f", .25 + .5 * u); [["p", -1, -1], ["n", 1, -1], ["n", -1, 1], ["p", 1, 1]].forEach(([k, a, b]) => { p.cau(196 + a * d, 152 + b * d, 34, k === "p" ? M.p : M.n); if (k === "p") p.dau(196 + a * d, 152 + b * d, 30, "+"); }); if (u > .5) p.nhan_("tốn năng lượng", 196, 314, clamp((u - .5) * 4), { size: 26 }); } },
    { ten: "Làm mẫu: helium-4", nen: NEN.bacha,
      beats: [["Cô làm mẫu: tính năng lượng liên kết của helium-4, theo ba bước.", "am"], ["Bước một, cộng khối lượng hai proton và hai neutron rời, được 4,0319 amu.", "chi"], ["Bước hai, trừ khối lượng hạt nhân 4,0015 amu, còn 0,0304 amu.", "chi"], ["Bước ba, nhân với 931,5, được khoảng 28,3 MeV.", "chi"]],
      de: { size: 35, phan: de("[Tính năng lượng liên kết] của hạt nhân helium-4. Biết khối lượng của proton là {1,00728 amu}, của neutron là {1,00866 amu}, của hạt nhân helium-4 là {4,0015 amu}. Lấy {1 amu·c² = 931,5 MeV}.") },
      bang: [[1, "b", "2·m_(p) + 2·m_(n) = 4,0319 amu"], [2, "b", "Δm = 4,0319 – 4,0015 = 0,0304 amu"], [3, "b", "E_(lk) = 0,0304·931,5"], [3.6, "kq", ["E_(lk) ≈ ", ["28,3 MeV", M.la]]]],
      hinh: (p, s, T) => { p.quang(196, 176, 170, "#ffffff", .5); nhan(p, 196, 168, 92, 4, 2, T, "helium-4", 1, 48); } },
    { ten: "Hạt nhân nào bền hơn?", nen: NEN.troi,
      beats: [["So độ bền thì đừng so tổng. Hãy chia đều cho từng nucleon.", "cham"], ["Đó là năng lượng liên kết riêng. Helium-4: lấy 28,3 chia 4, khoảng 7,1.", "chi"], ["Cao nhất là vùng sắt và niken, khoảng 8,8. Càng cao thì càng bền.", "nga"], ["Vì vậy hạt nhân rất nặng vỡ ra, hay hạt nhân rất nhẹ nhập lại, đều toả năng lượng.", "cham"], ["Vỡ ra là phân hạch. Nhập lại là tổng hợp hạt nhân.", "chi"]],
      bang: [[.4, "ct", [["E_(lkr)", M.la], " = ", "E_(lk)", " / ", ["A", M.do]]], [1.4, "y", "Ví dụ: helium-4 có\nE_(lkr) = 28,3 : 4 ≈ 7,1 MeV/nucleon", { mau: M.do }], [2, "y", "Sắt, niken: 8,8, bền nhất", { mau: M.la }], [3.1, "y", "Nặng vỡ ra: phân hạch", { mau: M.tim }], [3.6, "y", "Nhẹ nhập lại: tổng hợp hạt nhân", { mau: M.dat }]],
      hinh: (p, s, T) => { const [X, Y] = doiCong(p, T, s.k(0, 1.4, .4), { chi: [[4, 7.07, "He-4", M.do, 58, 34, s.k(1, .4, 1.2) * (1 - s.k(3, .5, .3))], [56, 8.79, "Fe-56", M.la, 24, -34, s.k(2, .4)], [235, 7.59, "U-235", M.tim, -34, 92, s.k(3, .2)]] }), u = s.k(3, .8, .5); if (u > 0) { p.mui(X(212), Y(6.75), X(122), Y(7.55), u, { w: 9, color: M.tim }); p.mui(X(20), Y(3), X(44), Y(6.6), u, { w: 9, color: M.dat }); } } },
    { ten: "Đến lượt em", nen: NEN.cat, hoi: "nghi",
      beats: [["Đến lượt em. Hạt nhân tritium có ba nucleon, độ hụt khối 0,0091 amu. Năng lượng liên kết riêng khoảng bao nhiêu?", "hoi"], ["Dừng video, tự tính rồi hãy xem tiếp nhé.", "chi"], { cue: "nghi", wait: 5.3 }, ["Lấy 0,0091 nhân 931,5, được khoảng 8,5 MeV.", "chi"], ["Chia cho 3, còn khoảng 2,8. Thấp hơn helium nhiều, nên tritium kém bền hơn.", "nga"]],
      de: de("Hạt nhân tritium <3,1,H> có độ hụt khối {0,0091 amu}. [Tính năng lượng liên kết riêng] của hạt nhân này. Lấy {1 amu·c² = 931,5 MeV}."),
      bang: [[2, "b", "E_(lk) = 0,0091·931,5 ≈ 8,5 MeV"], [3, "b", "E_(lkr) = 8,5 : 3"], [3.3, "kq", ["E_(lkr) ≈ ", ["2,8 MeV/nucleon", M.la]]]],
      hinh: (p, s, T) => nhan(p, 196, 172, 84, 3, 1, T, "tritium", 1, 48) },
    { ten: "Chốt lại", nen: NEN.tim,
      beats: [["Chốt lại. Phản ứng hạt nhân bảo toàn số khối và điện tích.", "cham"], ["Năng lượng liên kết bằng độ hụt khối nhân c bình phương.", "cham"], ["Năng lượng liên kết riêng càng lớn, hạt nhân càng bền.", "cham"], ["Chỗ hay nhầm: uranium có năng lượng liên kết rất lớn, nhưng không bền nhất.", "nghiem"], ["Giờ em sang phần tiếp theo trên web, thử sức nhé!", "moi"]],
      bang: [[.4, "b", "Bảo toàn A, bảo toàn Z"], [1.1, "b", "E_(lk) = Δm·c²"], [2.1, "b", "E_(lkr) càng lớn, hạt nhân càng bền"], [3.1, "sai", "Đừng so độ bền bằng E_(lk)"]],
      hinh: (p, s, T) => { doiCong(p, T, 1, { chi: [[56, 8.79, "bền nhất", M.la, 34, -34, s.k(2, .4)], [235, 7.59, "U-235", M.tim, -40, 40, s.k(3, .4)]] }); } },
  ],
});
void mo;
