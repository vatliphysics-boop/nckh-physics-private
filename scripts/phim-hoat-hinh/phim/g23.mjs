/** Bài giảng bài 23. Hiện tượng phóng xạ. Nội dung theo sách giáo khoa Vật lí 12 (Kết nối tri thức), trang 104–113. */
import { M, NEN, clamp, mix, mo, pop, rng, smooth } from "../khoi.mjs";
import { baiGiang, moDau } from "../bang.mjs";
import { de } from "../de-bai.mjs";
import { mayDem } from "../dung-cu.mjs";
/* Thời điểm phân rã của 100 hạt, chu kì 3 giây trên màn hình, lấy ngẫu nhiên theo đúng quy luật mũ. */
const DOI = (() => { const r = rng(2303); return Array.from({ length: 100 }, () => -Math.log(1 - r() * .9999) * 3 / Math.LN2); })();
function luoiHat(p, u) { p.rect(24, 22, 344, 316, "#17204a", { r: 22 }); DOI.forEach((d, i) => { const x = 54 + (i % 10) * 31.6, y = 50 + Math.floor(i / 10) * 28.6, da = u - d; if (da < 0) p.cau(x, y, 10.5, "#ff8f7d"); else { p.circle(x, y, 6, null, { line: "rgba(150,170,230,.5)", width: 2 }); if (da < .4) p.loe(x, y, da / .4, M.g, 26); } }); return DOI.filter(d => d > u).length; }
/** Đường phân rã cho khung 392 × 360; n: số chu kì đã chạy tới. */
function duongRa(p, n, { muc = [] } = {}) { const X = v => 62 + v / 4.2 * 300, Y = v => 300 - v * 240; p.rect(14, 18, 364, 326, "#ffffff", { r: 20 }); p.net(g => { g.moveTo(62, 40); g.lineTo(62, 300); g.lineTo(372, 300); }, M.ink, 5); for (const i of [1, 2, 3, 4]) { p.net(g => { g.moveTo(X(i), 292); g.lineTo(X(i), 308); }, M.ink, 4); p.text(i === 1 ? "T" : `${i}T`, X(i), 332, { size: 24, weight: 700, color: "#51607a" }); } p.duong(Array.from({ length: 80 }, (_, i) => { const v = i / 79 * 4.2; return [X(v), Y(2 ** -v)]; }), clamp(n / 4.2), M.xanh, 7); for (const [i, ten] of muc) if (n >= i) { p.net(g => { g.moveTo(62, Y(2 ** -i)); g.lineTo(X(i), Y(2 ** -i)); g.lineTo(X(i), 300); }, mo(M.do, .7), 3, { dash: [8, 7] }); p.cau(X(i), Y(2 ** -i), 10, M.do); const sat = i > 2.5 && ten.length > 4; p.text(ten, X(i) + (sat ? 6 : 14), Y(2 ** -i) - (sat ? 28 : 10), { size: 26, weight: 700, color: M.do, align: sat ? "center" : "left" }); } }
const BA = [["α", M.p, 0], ["β", M.e, 1], ["γ", "#e8a400", 2]];
function chan(p, T, k) { p.rect(150, 40, 9, 280, "#ffffff", { r: 4 }); p.hop(226, 40, 16, 280, 8, "#b9c4d8", { r: 4 }); p.hop(310, 40, 34, 280, 12, "#5b6780", { r: 5 }); for (const [t, x] of [["giấy", 154], ["nhôm", 236], ["chì", 326]]) p.text(t, x, 350, { size: 25, weight: 700, color: M.ink }); BA.forEach(([ten, mau, i]) => { const y = 88 + i * 92, het = [146, 222, 384][i], e = k(i); if (e <= 0) return; const x1 = mix(52, het, e); if (i === 2) { p.wave(52, y, Math.min(x1, 306), y, mau, { amp: 8, width: 6, phase: -T * 12, length: 24 }); if (x1 > 346) p.wave(348, y, x1, y, mo(mau, .4), { amp: 6, width: 4, phase: -T * 12, length: 24 }); } else { p.net(g => { g.moveTo(52, y); g.lineTo(x1, y); }, mau, i ? 5 : 9); if (e >= 1) p.loe(het, y, (T * 1.1) % 1, mau, 30); } p.cau(34, y, 21, mau); p.text(ten, 34, y + 10, { size: 28, weight: 700, color: "#ffffff" }); }); }
export const film = baiGiang({
  code: "G23", bai: "Bài 23", ten: "Hiện tượng phóng xạ", nen: NEN.bacha,
  muc: [
    { beats: [["Chào các em. Bài hôm nay trả lời ba câu.", "am"], ["Phóng xạ là gì?", "hoi"], ["Còn lại bao nhiêu, tính thế nào?", "hoi"], ["Và làm sao giữ an toàn?", "hoi"]],
      ve: moDau("Bài 23", "Hiện tượng phóng xạ", [[1, "Phóng xạ là gì?"], [2, "Tính phần còn lại thế nào?"], [3, "Giữ an toàn ra sao?"]]) },
    { ten: "Tự phát và ngẫu nhiên", nen: NEN.tim,
      beats: [["Phóng xạ là khi hạt nhân không bền tự biến thành hạt nhân khác và phát ra tia.", "ke"], ["Tự phát nghĩa là không cần tác động từ ngoài. Nung nóng hay làm lạnh cũng không đổi được.", "cham"], ["Ngẫu nhiên nghĩa là không ai đoán được hạt nào phân rã, vào lúc nào.", "ke"], ["Nhưng với rất nhiều hạt thì lại có quy luật.", "nga"]],
      bang: [[.4, "y", "Hạt nhân không bền tự biến đổi và phát ra tia", { mau: M.do }], [1.1, "b", "Tự phát: không cần tác động từ ngoài", { so: "1" }], [2.1, "b", "Ngẫu nhiên: không đoán được từng hạt", { so: "2" }], [3.3, "kq", ["Số đông thì có quy luật"], { size: 46 }]],
      hinh: (p, s) => { const con = luoiHat(p, Math.max(0, s.t - 1.5) * .55); void con; } },
    { ten: "Ba loại tia", nen: NEN.troi,
      beats: [["Tia α là hạt nhân helium. Đâm xuyên kém nhất, một tờ giấy cũng chặn được.", "ke"], ["Tia β là electron hoặc positron, bay gần bằng tốc độ ánh sáng. Vài milimét nhôm thì chặn được.", "ke"], ["Tia γ là sóng điện từ, đâm xuyên mạnh nhất. Chì dày cũng chỉ làm nó yếu đi nhiều.", "ke"]],
      bang: [[.2, "y", "α: hạt nhân helium, giấy chặn được", { mau: M.p }], [1.1, "y", "β: electron hoặc positron, vài mm nhôm chặn được", { mau: M.e }], [2.1, "y", "γ: sóng điện từ, chì dày làm yếu đi", { mau: "#e8a400" }], [2.7, "nho", "Cả ba đều ion hoá không khí, đều làm hại tế bào"]],
      hinh: (p, s, T) => chan(p, T, i => s.k(i, 1.1, .5)) },
    { ten: "Chu kì bán rã", nen: NEN.cat,
      beats: [["Chu kì bán rã T là thời gian để một nửa số hạt nhân phân rã.", "cham"], ["Sau một chu kì còn một nửa. Sau hai chu kì còn một phần tư. Sau ba chu kì còn một phần tám.", "ke"], ["Viết thành công thức: N bằng N không, nhân hai mũ trừ t chia T.", "chi", { say: "Viết thành công thức: en-nờ bằng en-nờ không, nhân hai mũ trừ tê nhỏ chia tê lớn." }], ["Cũng viết được bằng hằng số phóng xạ λ. Chu kì càng ngắn thì λ càng lớn.", "chi"]],
      bang: [[.3, "y", "T: thời gian để một nửa số hạt phân rã", { mau: M.do }], [1.05, "ct", ["T", ": 1/2     ", "2T", ": 1/4     ", "3T", ": 1/8"], { size: 42 }], [2, "kq", ["N = N_(0)·2", ["^(–t/T)", M.do]]], [3, "ct", ["N = N_(0)·e", ["^(–λt)", M.tim], ",  λ = ln2 / T"], { size: 44 }]],
      hinh: (p, s) => duongRa(p, s.since(1) < 0 ? s.k(0, 3) * .02 : clamp(s.since(1) / 6.5) * 4.2, { muc: [[1, "1/2"], [2, "1/4"], [3, "1/8"]] }) },
    { ten: "Độ phóng xạ", nen: NEN.troi,
      beats: [["Độ phóng xạ H cho biết mỗi giây có bao nhiêu hạt nhân phân rã.", "ke"], ["Đơn vị là becquerel: 1 becquerel là một phân rã trong một giây.", "chi"], ["H bằng λ nhân N. Số hạt càng nhiều thì máy đếm kêu càng dồn.", "chi"], ["N giảm một nửa thì H cũng giảm một nửa.", "cham"]],
      bang: [[.3, "y", "H: số phân rã trong một giây", { mau: M.do }], [1.2, "y", "1 Bq = 1 phân rã mỗi giây", { mau: M.dat }], [2, "kq", [["H", M.do], " = ", ["λ", M.tim], "·N"]], [3.2, "ct", ["H = H_(0)·2", ["^(–t/T)", M.do]]]],
      hinh: (p, s, T) => { const nua = s.k(3, .8), nhip = mix(9, 4.5, nua), kk = Math.sin(T * nhip * 2.1) > .55; mayDem(p, 236, 170, .84, mix(.8, .42, nua) + .03 * Math.sin(T * 13), kk); if (kk) p.loe(60, 218, (T * nhip) % 1, M.g, 34); p.nhan_(nua > .5 ? "còn một nửa" : "nhiều hạt", 200, 322, 1, { size: 28 }); } },
    { ten: "Làm mẫu: phosphorus-32", nen: NEN.tim,
      beats: [["Cô làm mẫu. Mẫu phosphorus-32 có độ phóng xạ 640 becquerel, chu kì khoảng 14 ngày. Sau 42 ngày còn bao nhiêu?", "am"], ["Bước một: 42 chia 14, được ba chu kì.", "chi"], ["Bước hai: chia đôi ba lần. 640, 320, 160, rồi 80 becquerel.", "chi"]],
      de: de("Một mẫu phosphorus-32 có độ phóng xạ ban đầu là {640 Bq}. Chu~kì bán~rã của phosphorus-32 khoảng {14 ngày}. [Tính độ phóng xạ của mẫu] sau {42 ngày}."),
      bang: [[1, "b", "42 : 14 = 3 chu kì"], [2, "b", "640 → 320 → 160 → 80"], [2.7, "kq", ["Còn ", ["80 Bq", M.la]]]],
      hinh: (p, s, T) => { const n = s.since(2) < 0 ? 0 : clamp(s.since(2) / 4.2) * 3, H = [1, .5, .25, .125]; H.forEach((h, i) => { const k = i === 0 ? s.k(0, .5, .4) : clamp((n - i + 1) * 2 - .8); if (k > 0) { p.hop(48 + i * 82, 296 - 220 * h * k, 52, 220 * h * k, 12, i === 3 ? M.la : M.tim, { r: 8 }); p.text(String(640 * h), 78 + i * 82, 282 - 220 * h * k, { size: 28, weight: 700, color: M.ink }); p.text(i ? (i === 1 ? "T" : `${i}T`) : "0", 76 + i * 82, 340, { size: 26, weight: 700, color: M.ink }); } }); void T; } },
    { ten: "Giữ an toàn", nen: NEN.vang,
      beats: [["Gặp biển ba cánh này thì dừng lại, không tự ý bước vào.", "nghiem"], ["Ba nguyên tắc: đứng xa nguồn hơn.", "cham"], ["Ở gần ít thời gian hơn.", "cham"], ["Và có tấm chắn phù hợp.", "cham"]],
      bang: [[.2, "sai", "Thấy biển này: không tự ý vào"], [1.4, "b", "Đứng xa nguồn", { so: "1" }], [2, "b", "Ở gần ít thời gian", { so: "2" }], [3, "b", "Có tấm chắn phù hợp", { so: "3" }]],
      hinh: (p, s, T) => { const k = s.since(1) > 0 ? smooth(clamp(s.since(1) / .8)) : 0; p.bienPX(mix(196, 70, k), 176, mix(2, .9, k)); if (k > .6) { const xa = s.since(1) < 0 ? 0 : smooth(clamp((s.since(1) - .6) / 1)), x = mix(170, 330, xa); if (s.since(3) > 0) p.hop(196, 90, 26, 180, 10, "#5b6780", { r: 5 }); p.circle(x, 118, 24, "#ffd2b0"); p.rect(x - 26, 146, 52, 92, M.xanh, { r: 20 }); p.rect(x - 21, 232, 17, 54, "#33507a", { r: 8 }); p.rect(x + 4, 232, 17, 54, "#33507a", { r: 8 }); for (let i = 0; i < 3; i++) { const u = (T * .8 + i / 3) % 1, het = s.since(3) > 0 ? 190 : x - 40; p.wave(112 + u * (het - 130), 160 + i * 34, 136 + u * (het - 130), 160 + i * 34, mo("#e8a400", 1 - u * .6), { amp: 6, width: 5, phase: T * -20, length: 18 }); } if (s.since(2) > 0) { const u = clamp(s.since(2) / 2); p.circle(252, 56, 36, "#ffffff"); p.net(g => g.arc(252, 56, 27, -1.571, -1.571 + 6.283 * (1 - u * .75)), M.do, 8); } } } },
    { ten: "Đến lượt em", nen: NEN.cat, hoi: "nghi",
      beats: [["Đến lượt em. Một nguồn phóng xạ có chu kì 5 giờ. Sau 15 giờ, bao nhiêu phần trăm đã phân rã?", "hoi"], ["Dừng video, tự tính rồi hãy xem tiếp nhé.", "chi"], { cue: "nghi", wait: 5.3 }, ["15 giờ là ba chu kì, nên chỉ còn một phần tám.", "chi"], ["Đề hỏi phần đã phân rã: bảy phần tám, tức 87,5%.", "nga"]],
      de: de("Một nguồn phóng xạ có chu~kì bán~rã là {5 giờ}. Hỏi sau {15 giờ}, [bao nhiêu phần trăm số hạt nhân ban đầu đã phân rã?]"),
      bang: [[2, "b", "15 : 5 = 3 chu kì, còn 1/8"], [3, "b", "Đã phân rã: 1 – 1/8 = 7/8"], [3.5, "kq", [["87,5%", M.la], " đã phân rã"]]],
      hinh: (p, s) => duongRa(p, s.since(2) < 0 ? 0 : clamp(s.since(2) / 3) * 3, { muc: [[3, "còn 1/8"]] }) },
    { ten: "Chốt lại", nen: NEN.bacha,
      beats: [["Chốt lại. Phóng xạ là tự phát và ngẫu nhiên, nhưng số đông thì có quy luật.", "cham"], ["Cứ một chu kì, số hạt và độ phóng xạ giảm còn một nửa.", "cham"], ["Giữ an toàn: xa hơn, nhanh hơn, có tấm chắn.", "cham"], ["Chỗ hay nhầm: sau hai chu kì chưa hết, vẫn còn một phần tư.", "nghiem"], ["Giờ em sang phần tiếp theo trên web, thử sức nhé!", "moi"]],
      bang: [[.5, "b", "Tự phát, ngẫu nhiên, số đông có quy luật"], [1.3, "b", "Mỗi chu kì: N và H còn một nửa"], [2.2, "b", "Xa hơn, nhanh hơn, có tấm chắn"], [3.1, "sai", "Sau hai chu kì chưa hết, còn 1/4"]],
      hinh: (p, s) => duongRa(p, 4.2, { muc: s.since(3) > 0 ? [[2, "còn 1/4"]] : [[1, "1/2"]] }) },
  ],
});
void pop;
