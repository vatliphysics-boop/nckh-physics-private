/** Bài 21. Cấu trúc hạt nhân. Thí nghiệm năm 1909 và câu ví đạn pháo của Rutherford có thật; lời thoại khác do nhóm sáng tác. */
import { M, NEN, clamp, lac, mix, mo, out, pop, sang, smooth } from "../khoi.mjs";
import { TX, banhNho, buongTanXa, diemMan, duongBay, kinhLup, laVang, mangVang, muaHat, nguyenTuThomson, quyDao, sanVanDong, veMua, nhaManchester } from "../dung-cu.mjs";
import { ketPhim, phaoGiay } from "../chung.mjs";

/** Đường bay của hạt α quanh một hạt nhân vàng, tính bằng lực đẩy tĩnh điện. Điểm cách đều theo thời gian nên thấy được lúc hạt chậm lại rồi bật ra. */
const HN = [800, 384], RN = 34, D0 = 52, quanh = b => quyDao(HN[1] + b, { x0: -60, q: D0 * 27.4, nut: [HN], tam: 1e4 });
export const QD = { xa: [-300, 292].map(quanh), gan: [-92, 74].map(quanh), thang: quanh(0) };
const MO_DAU = [-250, -170, -96, -40, 34, 90, 165, 240].map(b => quyDao(360 + b, { x0: -60, q: 150 * 27.4, nut: [[930, 360]], tam: 1e4 }));
const MUA = muaHat(130, 9, 5), MUA2 = muaHat(150, 9, 11, .14);
const den = (pts, u) => { const n = clamp(u) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(n)), f = n - i; return [mix(pts[i][0], pts[i + 1][0], f), mix(pts[i][1], pts[i + 1][1], f)]; };
const bay = (p, pts, u, color, w = 7) => { if (u <= 0) return den(pts, 0); p.duong(pts.slice(0, Math.max(2, Math.round(clamp(u) * pts.length))), 1, mo(color, .5), w * .8); const [x, y] = den(pts, u); if (u < 1) p.cau(x, y, w * 1.9, color); return [x, y]; };
const VANG = NEN.vang, DEM = NEN.dem;

export const film = {
  code: "B21", muc: ["", "Nguyên tử như bánh mận?", "Buồng tán xạ", "Bắn hạt α qua lá vàng", "Hạt bật ngược", "Vì sao bật ngược?", "Hạt đậu giữa sân vận động", "Proton và neutron", "Viết kí hiệu hạt nhân", "Đồng vị", "Bán kính hạt nhân", "Nhìn lại"], title: "Cú bật ngược", nen: VANG, poster: [4, "bat", .55],
  scenes: [
    { music: "vui", lead: .3, tail: .4, beats: [{ cue: "ten", sfx: "mo-man", wait: 2.6 }],
      draw(p, s, c) { const k = s.k("ten", 2.4, .15); p.quang(930, 360, 330, "#fff6d0", .9 * s.on("ten", .8)); MO_DAU.forEach((o, i) => bay(p, o, k * 1.5 - i * .06, M.p, 6)); p.nhan(930, 360, 197, 79, 118 * pop(s.k("ten", .6, .1)), { quay: s.T * .5, t: s.T }); p.chu("Cú bật", 90, 330, s.k("ten", .6, .35), { size: 132, color: c.ink, align: "left" }); p.chu("ngược", 90, 460, s.k("ten", .6, .55), { size: 132, color: c.ink, align: "left" }); p.nhan_("Bài 21. Cấu trúc hạt nhân", 282, 540, s.k("ten", .4, 1), { size: 30 }); },
    },
    { // 1. Chiếc bánh
      beats: [
        ["ke", "Manchester, nước Anh, năm 1909. Ngày ấy, nhiều người tin nguyên tử giống một chiếc bánh.", { cx: "mo" }], { cue: "banh", sfx: "pop", on: .62 },
        ["ke", "Phần tích điện dương trải đều khắp bánh. Còn electron lấm tấm bên trong, như mận khô.", { cx: "treu" }], { cue: "nt", sfx: "len", on: .1 },
        ["ruth", "Muốn biết trong bánh có gì, cứ bắn thứ gì đó vào là biết!", { cx: "hao" }],
        ["ke", "Đó là Ernest Rutherford. Ông chọn bắn hạt alpha vào một lá vàng cực mỏng.", { cx: "hao" }], { cue: "la", sfx: "pop", on: .68 },
        ["ke", "Người ngồi đếm là Geiger và Marsden. Marsden khi ấy mới hai mươi tuổi, còn đang là sinh viên.", { cx: "am" }],
      ],
      draw(p, s, c) {
        const m = s.on("nt", .7), r = s.on(2, .5), l = s.on("la", .5), e = s.on(4, .45); p.ban(120, 590, 1040, 64, c, s.k(0, .7, .1));
        const nha = s.on("banh", .4, -.15); if (nha < 1) p.at(0, nha * 60, q => nhaManchester(q, 640, 592, 1.02, s.T, s.k(0, .55, .05)), { alpha: 1 - nha });
        p.chu("Manchester, 1909", 640, 128, s.k(0, .5, .35) * (1 - s.on("nt", .3)), { size: 92, color: c.ink });
        banhNho(p, mix(640, 300, m) - r * 700, mix(452, 470, m), mix(1.05, .74, m), s.k("banh", .5));
        nguyenTuThomson(p, mix(860, 960, r) + l * 520, 380, mix(176, 150, r), s.T, s.k("nt", .6, .25)); if (m > .9 && r < .1) p.text("≈", 548, 420, { size: 110, weight: 700, color: c.ink });
        if (r < .05) { p.nhan_("điện dương trải đều", 1080, 176, s.k("nt", .35, .9), { chi: [930, 300], dot: M.p }); p.nhan_("electron", 1130, 500, s.k("nt", .35, 3.2), { chi: [975, 440], dot: M.e }); }
        const gx = mix(300, 250, e); if (s.since(2) > -.1) { p.nguoi("ruth", gx, 400, mix(1.75, 1.45, e), s.T, { vong: M.xanh, noi: s.say("ruth"), k: s.k(2, .5, -.1), nhin: .5, vui: "vui" }); p.nhan_("Ernest Rutherford", gx, mix(610, 590, e), s.k(3, .35, .3)); }
        if (s.since("la") > 0 && e < 1) { laVang(p, 860 + e * 700, 380, 1.05, s.k("la", .5)); p.nhan_("lá vàng", 1080, 250, s.k("la", .35, .35) * (1 - e), { chi: [905, 330], dot: M.vang }); }
        if (s.since(4) > 0) { p.nguoi("gei", 650, 400, 1.45, s.T, { vong: M.la, k: s.k(4, .5, .7), nhin: .4 }); p.nguoi("mar", 1040, 400, 1.45, s.T, { vong: M.dat, k: s.k(4, .5, 1.3), nhin: -.4, vui: s.since(4) > 2 ? "sung" : "vui" }); p.nhan_("Geiger", 650, 590, s.k(4, .35, .9)); p.nhan_("Marsden, 20 tuổi", 1040, 590, s.k(4, .35, 2)); }
      },
    },
    { // 2. Dựng thí nghiệm
      music: "hanh-dong", tail: 0,
      beats: [
        ["ke", "Đây là nguồn phát hạt alpha, đặt trong hộp chì, chỉ chừa một khe nhỏ cho hạt bay ra thành chùm hẹp."], { cue: "hop", sfx: "thinh", on: .04 },
        ["ke", "Lá vàng dựng ở giữa. Màn huỳnh quang vòng quanh, hạt alpha đập vào đâu thì chỗ đó loé sáng."], { cue: "la", sfx: "pop", on: .04 }, { cue: "man", sfx: "len", on: .3 }, { cue: "thu", sfx: "ding", on: .86 },
        ["ke", "Tất cả đặt trong buồng chân không, để không khí khỏi cản đường."], { cue: "chuong", sfx: "vut", on: .1 },
        { cue: "an", sfx: "nay", wait: .25 },
        ["an", "Mình là An, hạt alpha. Mình mang điện dương, và nặng gấp hơn bảy nghìn lần electron.", { cx: "khoe" }],
        ["an", "Sẵn sàng rồi. Bắn mình đi!", { cx: "hao" }], { cue: "ban", sfx: ["thinh", "vut"], wait: 1.35 },
      ],
      draw(p, s, c) {
        const b = s.since("ban"), z = b > .35 ? 1 + 9 * smooth((b - .35) / 1) ** 2 : 1, dich = [mix(640, TX.x, smooth((b - .3) / .5)), mix(360, TX.y - 50, smooth((b - .3) / .5))];
        p.may(dich[0], dich[1], z, q => {
          q.ban(40, 430, 1200, 112, c, s.k(0, .7)); const thu = clamp(s.since("thu") / .9);
          buongTanXa(q, c, s.T, { hop: s.k("hop", .8), la: s.k("la", .8), man: s.k("man", 1), chuong: s.k("chuong", .8) }, { chum: b > 0 ? clamp(b / .3) : 0, dem: s.since("thu") > 0 && s.since("thu") < 2.2 ? [[24, thu, 0]] : [], giua: g => { if (b > 0) { const u = clamp(b / .55); const [x, y] = duongBay(0, u); g.vet(Array.from({ length: 9 }, (_, i) => duongBay(0, Math.max(0, u - (8 - i) * .045))), M.p, 12); g.nhan(x, y, 4, 2, 11, { quay: s.T * 3 }); } } });
          q.nhan_("nguồn α trong hộp chì", 186, 578, s.k("hop", .35, .9) * (1 - s.on("an", .2)), { chi: [150, 424] }); q.nhan_("khe hẹp", 300, 250, s.k(0, .35, 3.4) * (1 - s.on("an", .2)), { chi: [250, 340] });
          q.nhan_("lá vàng", 640, 168, s.k("la", .35, .7) * (1 - s.on("chuong", .2)), { chi: [752, 296], dot: M.vang }); q.nhan_("màn huỳnh quang", 1060, 612, s.k("man", .35, .9) * (1 - s.on("an", .2)), { chi: [1000, 462] }); q.nhan_("buồng chân không", 1080, 46, s.k("chuong", .35, .6) * (1 - s.on("an", .2)), { chi: [930, 94] });
          if (s.since("an") > 0 && b < .3) { const fly = b > 0 ? smooth(b / .28) : 0; q.nv("an", mix(520, 240, fly), mix(218, 345, fly), mix(74, 10, fly), s.T, { noi: s.say("an"), k: s.k("an", .5), gio: s.since(4) > 0 ? 1 : .35, vui: b > 0 ? "sung" : "vui", nhin: s.since(4) > 0 ? -.8 : 0, bong: .001 }); q.nhan_("An, hạt α", 346, 196, s.k("an", .35, .4) * (1 - s.on("ban", .15)), { dot: M.p }); }
        });
        if (b > .9) { p.g.globalAlpha = clamp((b - .9) / .4); p.fill(sang(VANG.light, .25)); p.g.globalAlpha = 1; }
      },
    },
    { // 3. Trống trơn
      tuNen: true,
      beats: [
        ["an", "Ủa? Trống trơn à! Mình có đụng trúng cái gì đâu.", { cx: "ngo" }],
        ["ke", "Hàng nghìn hạt alpha bay qua lá vàng, và hầu hết đi gần như thẳng tắp.", { cx: "kinh" }], { cue: "mua", sfx: "vut", on: .1 }, { sfx: "vut", on: .45 }, { sfx: "vut", on: .75 },
        ["ke", "Cứ như trước mặt chúng chẳng có gì. Điều đó cho biết gì về nguyên tử?", { cx: "hoi" }],
        { stop: "dithang", ask: "Hàng nghìn hạt α bay qua lá vàng, hầu hết đi gần như thẳng. [Điều đó cho biết gì về cấu tạo của nguyên tử?]", tu: -2 },
      ],
      draw(p, s) {
        p.fill("#ffdf78"); const go = s.on("mua", .9), troi = (s.t * 190 * (1 - go * .75)) % 236; p.at(-troi, 0, q => mangVang(q, s.T, { hien: 0 }));
        if (s.since("mua") > 0) for (let i = 0; i < 24; i++) { const u = ((s.t * .95 + i * .137) % 1.25) * 1600 - 160, y = 214 + (i * 97) % 470; p.vet(Array.from({ length: 7 }, (_, j) => [u - (6 - j) * 26, y]), M.p, 10); p.nhan(u, y, 4, 2, 12, { quay: i + s.T * 3 }); }
        if (go < 1) p.nv("an", 520 + Math.sin(s.t * 2) * 24 + smooth(go) * 1100, 390 + Math.sin(s.t * 3) * 16, 104, s.T, { noi: s.say("an"), vui: "sung", nhin: Math.sin(s.t * 3), gio: .8, bong: .001 });
      },
    },
    { // 4. Cú bật ngược
      music: "bi-an", shake: ["bat"],
      beats: [
        ["ke", "Nguyên tử không hề đặc. Phần lớn không gian bên trong nó là khoảng trống.", { cx: "nga" }],
        ["ke", "Nhưng khoan! Cứ khoảng mười nghìn hạt, lại có một hạt", { cx: "gap" }], { cue: "bat", sfx: ["bup", "vut"], wait: .7 },
        ["an", "Á! Bật ngược lại rồi!", { cx: "hoang" }],
        ["ruth", "Không thể tin nổi! Y như bắn đạn pháo vào tờ giấy lụa, mà viên đạn bật ngược lại trúng mình!", { cx: "sung" }],
        ["ke", "Cái gì bên trong nguyên tử đủ sức hất ngược một hạt alpha?", { cx: "hoi" }],
        { stop: "batnguoc", ask: "Cứ khoảng {10 000 hạt α} bắn vào lá vàng thì có {1 hạt} bật ngược trở lại. [Bên trong nguyên tử phải có gì mới hất ngược được hạt α?]" },
      ],
      draw(p, s, c) {
        const r = s.on(3, .45, -.1);
        if (r < 1) p.at(-r * 1300, 0, q => {
          q.ban(40, 430, 1200, 112, c); let dem = []; const b = s.since("bat"), u = s.since(1) > .4 ? clamp((s.since(1) - .4) / 2.1) : 0;
          buongTanXa(q, c, s.T, { hop: 1, la: 1, man: 1, chuong: 1 }, { chum: 1, giua: g => { dem = veMua(g, MUA, s.t + 1.2); if (b > 0) { const [X, Y] = diemMan(158), v = clamp(b / .55), x = mix(TX.x, X, v), y = mix(TX.y - 47, Y, v); g.vet(Array.from({ length: 9 }, (_, i) => { const w = Math.max(0, v - (8 - i) * .06); return [mix(TX.x, X, w), mix(TX.y - 47, Y, w)]; }), "#d92c1f", 13); g.nhan(x, y, 4, 2, 15, { quay: s.T * 6 }); } } });
          for (const [g, tuoi, cao] of dem) { const [X, Y] = diemMan(g, cao); q.loe(X, Y, clamp(tuoi), "#35e07a", 34); if (tuoi >= 1) q.circle(X, Y, 4, mo("#0fa855", .75)); }
          if (b > .5) { const [X, Y] = diemMan(158); q.quang(X, Y, 90, "#ff5a3c", clamp((b - .5) * 4) * (.7 + .3 * Math.sin(s.T * 9))); q.circle(X, Y, 8, "#ffffff"); }
          // bảng mười nghìn chấm, một chấm đỏ
          const k = s.k(1, .5, .5); if (k > 0) q.at(196, 152, h => { h.rect(-116, -116, 232, 262, "rgba(40,20,60,.16)", { r: 18 }); h.rect(-120, -124, 232, 262, "#ffffff", { r: 18 }); h.hinh(g => { const n = Math.floor(clamp((s.since(1) - .8) / 1.6) * 100); for (let i = 0; i < 100; i++) for (let j = 0; j < n; j++) g.rect(-104 + i * 2, -108 + j * 2, 1.25, 1.25); }, "#8b97ad"); if (b > 0) { h.quang(38, -14, 26, M.do, 1); h.circle(38, -14, 5 * pop(clamp(b / .3)), M.do); } h.text("1 trong 10 000", -4, 124, { size: 25, weight: 700, color: M.ink }); }, { scale: pop(k) });
          q.nhan_("Phần lớn là khoảng trống", 380, 96, s.k(0, .4, 1.6) * (1 - s.on(1, .3)), { size: 36 });
          if (b > .1) q.nv("an", 452, 186, 70, s.T, { noi: s.say("an"), vui: "sung", gio: 1, k: s.k("bat", .45, .25), nhin: .5, bong: .001 }); void u;
        });
        if (r > 0) p.at((1 - r) * 1300, 0, q => {
          q.ban(120, 560, 1040, 70, c); q.nguoi("ruth", 270, 392, 1.85, s.T, { vong: M.xanh, noi: s.say("ruth"), vui: "sung", nhin: .6 });
          const w = (s.since(3) * .72) % 1, toi_ = w < .42, x = toi_ ? mix(480, 852, smooth(w / .42) ** 1.4) : mix(852, 500, out((w - .42) / .58)), run = w > .4 && w < .62 ? Math.sin(w * 160) * 9 * (1 - (w - .4) / .22) : 0;
          q.bong(884, 560, 70, .24); q.hinh(g => { g.moveTo(868, 172); g.lineTo(906, 190); g.quadraticCurveTo(906 + run * 2.4, 370, 906, 552); g.lineTo(868, 534); g.quadraticCurveTo(868 + run * 2.4, 352, 868, 172); }, q.doc(860, 170, 920, 550, ["#ffffff", "#f3ecff", "#e0d6f5"])); q.tru(878, 548, 18, 16, "#8a97a8");
          q.at(x, 368, h => { h.bong(0, 190, 60, .16); h.hinh(g => { g.moveTo(-58, -30); g.lineTo(18, -30); g.quadraticCurveTo(62, -20, 74, 0); g.quadraticCurveTo(62, 20, 18, 30); g.lineTo(-58, 30); g.closePath(); }, h.doc(0, -30, 0, 30, ["#c9d3e2", "#7d8ba1", "#4c586c"])); h.rect(-46, -31, 11, 62, "#d98f2e", { r: 3 }); h.ellipse(-58, 0, 7, 30, "#3d4759"); }, { sx: toi_ ? 1 : -1 }); if (!toi_ && w < .6) q.no(850, 368, (w - .42) / .18, "#ff7a3c");
          q.nhan_("giấy lụa", 1060, 250, s.k(3, .4, 2.2), { chi: [908, 300] }); q.nhan_("đạn pháo", 620, 500, s.k(3, .4, 1.4));
        });
      },
    },
    { // 5. Hạt nhân lộ diện
      nen: DEM,
      beats: [
        ["ke", "Phải có một vùng cực nhỏ, mang điện dương, và chứa gần hết khối lượng của nguyên tử.", { cx: "cham" }],
        ["ke", "Hai điện tích dương thì đẩy nhau. Bay xa tâm, hạt alpha gần như không lệch. Bay gần hơn thì lệch nhiều."], { cue: "xa", sfx: "vut", on: .34 }, { cue: "gan", sfx: "vut", on: .72 },
        ["ke", "Còn lao thẳng vào tâm thì bị đẩy chậm dần, dừng lại, rồi bật ngược ra, chưa hề chạm tới.", { cx: "gap" }], { cue: "thang", sfx: "vut", on: .04 }, { cue: "bat", sfx: "nay", on: .52 },
        ["ke", "Vùng ấy chính là hạt nhân.", { cx: "nga" }], { cue: "ten", sfx: "tada", on: .55, wait: .9 },
      ],
      draw(p, s) {
        const [hx, hy] = HN, k = pop(s.k(0, .6, .7)), z = mix(mix(2.1, 1, s.on(1, .7, -.1)), 2.15, s.on("thang", .8, -.15)) - 1.15 * s.on("ten", .7, -.2), lech = mix(mix(120, 0, s.on(1, .7, -.1)), 60, s.on("thang", .8, -.15)) * (1 - s.on("ten", .7, -.2));
        p.may(mix(640, hx - lech, clamp((z - 1) / 1.1)), mix(360, hy, clamp((z - 1) / 1.1)), z, q => {
          for (let i = 0; i < 4; i++) { const u = (s.T * .32 + i / 4) % 1; q.net(g => g.arc(hx, hy, RN + 8 + u * 170, 0, 7), mo("#ff9a7d", .55 * (1 - u) * k), 2.4, { dash: [7, 10] }); }
          q.quang(hx, hy, 150, "#ff8a5c", .8 * k); q.nhan(hx, hy, 197, 79, RN * k, { quay: s.T * .45, t: s.T, rung: .2 }); if (k > .5) q.dau(hx, hy, 24, "+", mo("#ffffff", .95));
          const xa = s.since("xa") / 1.5, gan = s.since("gan") / 1.6, mo_ = 1 - .65 * s.on("thang", .5); q.at(0, 0, h => { QD.xa.forEach(o => bay(h, o, xa, "#ffc9bd", 5)); QD.gan.forEach(o => bay(h, o, gan, "#ff9b86", 6)); }, { alpha: mo_ });
          const T0 = s.since("thang"), u = T0 / (2 * Math.max(.6, T0 - s.since("bat")));
          if (T0 > 0) { const [x, y] = den(QD.thang, u); if (u < 1) { q.vet(Array.from({ length: 9 }, (_, i) => den(QD.thang, Math.max(0, u - (8 - i) * .02))), "#ff6a50", 9); q.nv("an", x, y, 15, s.T, { tay: false, vui: "sung", bong: .001, nhin: .8 }); } const sat = clamp(1 - Math.abs(u - .5) / .17); if (sat > 0) { q.mui(hx - D0 - 22, hy - 34, hx - D0 - 22 - 70 * sat, hy - 34, sat, { color: "#ffd23f", w: 7 }); q.text("lực đẩy", hx - D0 - 56, hy - 50, { size: 17, weight: 700, color: "#ffd23f", alpha: sat }); } }
        });
        ["cực nhỏ", "mang điện dương", "chứa gần hết khối lượng"].forEach((w, i) => p.nhan_(w, 280, 230 + i * 92, s.k(0, .35, [1.1, 1.9, 2.9][i]) * (1 - s.on(1, .25)), { size: 32 }));
        p.nhan_("xa: gần như không lệch", 260, 142, s.k("xa", .35, .3) * (1 - s.on("thang", .2)), { size: 27 }); p.nhan_("gần: lệch nhiều", 1090, 600, s.k("gan", .35, .9) * (1 - s.on("thang", .2)), { size: 27 });
        p.nhan_("bật ngược, chưa hề chạm tới", 330, 600, s.k("bat", .35, .4) * (1 - s.on("ten", .2)), { size: 28 }); p.chu("Hạt nhân", 330, 420, s.k("ten", .5), { size: 132, color: "#ffffff" });
      },
    },
    { // 6. Hạt đậu giữa sân
      nen: NEN.troi, music: "vui",
      beats: [
        ["ke", "Nó nhỏ tới mức nào? Nếu nguyên tử to bằng cả một sân vận động, thì hạt nhân chỉ cỡ một hạt đậu đặt giữa sân.", { cx: "kinh" }], { cue: "dau", sfx: "pop", on: .74 },
        ["an", "Hèn gì mười nghìn bạn mới có một bạn bay trúng chỗ đó!", { cx: "nga" }],
      ],
      draw(p, s) {
        const z = s.on("dau", 1.1); p.may(640, mix(360, 372, z), 1 + .2 * z, q => { sanVanDong(q, 640, 400, .96, s.T); q.cau(640, 441, 4.6 * pop(s.k("dau", .4)), "#58b947"); });
        kinhLup(p, 850, 306, 118, q => { q.rect(-130, -130, 260, 260, "#6fcb78"); q.rect(-130, -130, 86, 260, "#5cba6a"); q.net(g => { g.moveTo(-20, -140); g.lineTo(-20, 140); }, mo("#ffffff", .9), 9); q.bong(-18, 40, 58, .32); q.cau(-20, 0, 44, "#58b947"); }, s.k("dau", .5, .35), 2.35);
        p.nhan_("hạt nhân: hạt đậu", 1080, 190, s.k("dau", .4, .7), { size: 30, dot: "#58b947" }); p.nhan_("nguyên tử: cả sân vận động", 270, 84, s.k(0, .4, 1.7), { size: 30 });
        if (s.since(1) > -.2) p.nv("an", 170, 560, 82, s.T, { noi: s.say("an"), gio: .9, nhin: .8, k: clamp((s.since(1) + .2) / .45) });
      },
    },
    { // 7. Proton và neutron
      nen: NEN.bacha,
      beats: [
        ["ke", "Giờ ta chui vào trong hạt nhân.", { cx: "bi" }], { cue: "vao", sfx: "vut", wait: .35 },
        ["p", "Chào! Mình là proton, mang một điện tích dương.", { cx: "hao" }],
        ["no", "Còn mình là neutron. Mình trung hoà, không mang điện.", { cx: "treu" }],
        ["ke", "Hai loại hạt này gọi chung là nucleon. Số proton kí hiệu là Z. Tổng số proton và neutron gọi là số khối A."], { cue: "z", sfx: "ding", on: .5 }, { cue: "a", sfx: "ding", on: .78 },
        ["ke", "Đây là một hạt nhân carbon, có sáu proton và sáu neutron. Số khối của nó bằng bao nhiêu?", { cx: "hoi" }], { cue: "c", sfx: "len", on: .08 },
        { stop: "nucleon", ask: "Một hạt nhân carbon có {6 proton} và {6 neutron}. [Số khối A của hạt nhân này bằng bao nhiêu?]" },
      ],
      draw(p, s, c) {
        const v = s.since("vao"); if (v < .35) { const e = smooth((s.t - .3) / Math.max(.6, s.t - .3 - v)); p.nhan(640, 370, 60, 27, mix(120, 620, e ** 2.2), { quay: s.T * .5, t: s.T, a: 1 }); if (v < 0) return; }
        if (s.since("c") < 0) {
          p.ban(150, 560, 980, 78, c, clamp(v / .5)); p.nv("p", 400, 410, 112, s.T, { noi: s.say("p"), dau: "+", gio: s.who === "p" ? [0, 1] : .1, nhin: .4, k: clamp(v / .5) }); p.nv("n", 880, 410, 112, s.T, { noi: s.say("no"), gio: s.who === "no" ? [1, 0] : .1, nhin: -.4, seed: 3, k: clamp(v / .5 - .35) });
          p.nhan_("proton", 400, 606, s.k(1, .4, .4), { size: 32, dot: M.p }); p.nhan_("neutron", 880, 606, s.k(2, .4, .4), { size: 32, dot: M.n }); p.chu("Nucleon", 640, 116, s.k(3, .5, 1.2), { size: 98, color: c.ink });
          p.the([["Z", M.do], [" = số proton", M.ink]], 640, 186, s.k("z", .7), { size: 32, pad: 24 }); p.the([["A", M.xanh], [" = số proton + số neutron", M.ink]], 640, 252, s.k("a", .8), { size: 30, pad: 22 }); return;
        }
        p.ban(330, 560, 620, 78, c); p.bong(640, 566, 170, .24); p.nhan(640, 394, 12, 6, 158, { quay: s.T * .45, t: s.T, dau: true, hien: i => clamp((s.since("c") - i * .07) / .35) });
        p.nhan_("6 proton", 270, 390, s.k(4, .35, 1.5), { size: 36, dot: M.p }); p.nhan_("6 neutron", 1010, 390, s.k(4, .35, 2.2), { size: 36, dot: M.n });
      },
    },
    { // 8. Kí hiệu
      nen: NEN.bacha,
      beats: [
        ["ke", "Mười hai! Vì A bằng Z cộng N, tức là sáu cộng sáu.", { cx: "reo" }], { cue: "mh", sfx: "ding", on: .05 },
        ["ke", "Người ta viết thế này: số khối ở trên, số proton ở dưới, bên cạnh là kí hiệu nguyên tố."],
        ["no", "Ê, cho tụi mình vào với!", { cx: "goi" }], { cue: "vao", sfx: ["nay", "pop"], wait: .8 },
        ["ke", "Thêm hai neutron nữa. Bây giờ nó là hạt nhân gì?", { cx: "hoi" }],
        { stop: "dongvi", ask: "Hạt nhân carbon-12 có {6 proton} và {6 neutron}. Thêm {2 neutron} nữa [thì nó thành hạt nhân gì?]" },
      ],
      draw(p, s, c) {
        const v = s.since("vao"); p.ban(70, 560, 1140, 78, c); p.bong(330, 566, 160, .24); p.nhan(330, 398, 14, 6, 156, { quay: s.T * .45, t: s.T, dau: true, hien: (i, la) => !la && THEM.has(i) ? clamp((v - .45) / .25) : 1 });
        [0, 1].forEach(j => { const come = s.on(2, .5, -.15); if (come <= 0) return; const fly = smooth((v - j * .12) / .5), x = mix(mix(1420, 930 + j * 200, come), 360, fly), y = mix(440 + j * 24, 390, fly) - Math.sin(clamp(fly) * 3.14) * 210; if (fly < 1) p.nv("n", x, y, mix(72, 40, fly), s.T, { noi: v < 0 && j === 0 ? s.say("no") : 0, vui: v < 0 ? "cuoi" : "sung", gio: 1, nhin: -1, seed: j * 2, bong: v < 0 ? .2 : .001 }); });
        if (s.since(2) < 0) { p.the([["A", M.xanh], [" = ", M.ink], ["Z", M.do], [" + ", M.ink], ["N", "#5d7390"], [" = 12", M.ink]], 860, 150, s.k("mh", .9), { size: 62 }); const k = s.k(1, .5, .5); if (k) { p.at(900, 372, q => { q.rect(-146, -118, 300, 250, "rgba(40,20,60,.16)", { r: 26 }); q.rect(-150, -128, 300, 250, "#ffffff", { r: 26 }); q.text("C", 62, 62, { size: 184, weight: 700, color: M.ink }); q.text("12", -20, -30, { size: 64, weight: 700, color: M.xanh, align: "right" }); q.text("6", -20, 84, { size: 64, weight: 700, color: M.do, align: "right" }); }, { scale: pop(k) }); p.nhan_("số khối A", 630, 268, s.k(1, .35, 1.3), { size: 26, chi: [800, 316], color: "#0f7dc2" }); p.nhan_("số proton Z", 622, 470, s.k(1, .35, 2.2), { size: 26, chi: [820, 434], color: "#c8283a" }); } }
        else if (v > .9) { p.nhan_("6 proton", 860, 340, s.k("vao", .35, .9), { size: 42, dot: M.p }); p.nhan_("8 neutron", 868, 430, s.k("vao", .35, 1.2), { size: 42, dot: M.n }); }
      },
    },
    { // 9. Đồng vị
      nen: NEN.bacha,
      beats: [
        ["ke", "Vẫn là carbon, vì vẫn có sáu proton. Nhưng số khối đã là mười bốn. Đó là carbon 14.", { cx: "nga" }], { cue: "muoibon", sfx: "ding", on: .1 },
        ["ke", "Những hạt nhân cùng số proton, khác số neutron gọi là các đồng vị.", { cx: "cham" }], { cue: "dv", sfx: "ding", on: .72 },
        ["ke", "Carbon 12 thì bền, còn carbon 14 lại phóng xạ. Chỉ khác nhau hai neutron thôi đấy.", { cx: "treu" }], { cue: "px", sfx: "tich", on: .42 },
      ],
      draw(p, s, c) {
        p.ban(90, 520, 1100, 74, c); const px = s.since("px"); [[330, 12, 1], [950, 14, 2]].forEach(([x, A, n]) => { const run = n === 2 && px > 0 ? 1.6 : 0; if (run) { p.quang(x, 352, 230, "#ffd23f", .75 * clamp(px / .4)); for (let i = 0; i < 3; i++) { const u = (px * .8 + i / 3) % 1; p.net(g => g.arc(x, 352, 140 + u * 110, 0, 7), mo("#ff9b2e", 1 - u), 5 * (1 - u) + 1); } } p.bong(x, 526, 140, .22); p.nhan(x, 356, A, 6, n === 1 ? 126 : 134, { quay: s.T * .5 + n, t: s.T, dau: true, rung: run }); });
        p.nhan_("carbon-12: 6 proton, 6 neutron", 330, 562, 1, { size: 27 }); p.nhan_("carbon-14: 6 proton, 8 neutron", 950, 562, s.k(0, .4, 2.6), { size: 27 }); p.chu("Đồng vị", 640, 128, s.k("dv", .5), { size: 122, color: c.ink });
        p.nhan_("bền", 330, 648, s.k(2, .35, .7), { size: 32, color: "#ffffff", back: M.la }); p.nhan_("phóng xạ", 950, 648, s.k("px", .35), { size: 32, color: "#ffffff", back: M.do }); if (px > 0) p.bienPX(1138, 230, .62, clamp(px / .4));
      },
    },
    { // 10. Kích thước
      nen: NEN.troi,
      beats: [
        ["ke", "Thêm nucleon thì hạt nhân to ra, nhưng to rất chậm. Số nucleon gấp tám lần, mà bán kính chỉ gấp đôi."], { cue: "to", sfx: "cham", on: .5 }, { sfx: "cham", on: .85 },
        ["ke", "Vì nucleon xếp khít vào nhau thành một khối cầu, nên bán kính tỉ lệ với căn bậc ba của A."], { cue: "ct", sfx: "ding", on: .72, wait: .7 },
      ],
      draw(p, s, c) {
        p.ban(110, 584, 1060, 66, c); const R = 80, to = s.since("to"); p.bong(320, 590, 100, .22); p.nhan(320, 590 - R - 8, 8, 4, R, { quay: s.T * .4, t: s.T }); if (to > 0) { p.bong(830, 590, 190, .24); p.nhan(830, 590 - 2 * R - 8, 64, 30, 2 * R, { quay: s.T * .3, t: s.T, hien: i => clamp((to - i * .012) / .3) }); }
        const do_ = (x, y, r, chu, k) => { if (k <= 0) return; p.net(g => { g.moveTo(x, y); g.lineTo(x + r * out(k), y); }, "#ffffff", 7); p.circle(x, y, 8, "#ffffff"); p.nhan_(chu, x + r + 46, y, k, { size: 30 }); }; do_(320, 590 - R - 8, R, "R", s.k(0, .5, .9)); do_(830, 590 - 2 * R - 8, 2 * R, "2R", s.k("to", .5, 1.2));
        p.nhan_("A = 8", 320, 656, 1, { size: 32 }); p.nhan_("A = 64", 830, 656, s.k("to", .4, .3), { size: 32 }); p.the([["R", M.do], [" = 1,2·10^(–15)·", M.ink], ["A^(1/3)", M.xanh], [" (m)", M.ink]], 560, 120, s.k("ct", 1), { size: 60 });
      },
    },
    { // 11. Kết
      music: "vui", tail: 4.2,
      beats: [
        ["an", "Vậy là nhờ mình bật ngược, mà người ta tìm ra trái tim của nguyên tử!", { cx: "khoe" }],
        ["ke", "Nhưng còn một chuyện lạ. Các proton đều mang điện dương, đáng lẽ phải đẩy nhau văng ra. Cái gì giữ chúng lại?", { cx: "bi" }], { cue: "la", sfx: "sai", on: .78, gain: .6 },
        ["ke", "Hẹn bạn ở lớp. Bạn sẽ tự tay bắn hạt alpha, rồi dựng một hạt nhân của riêng mình.", { cx: "moi" }], { cue: "ket", sfx: "tada", wait: .2 },
      ],
      draw(p, s, c) {
        if (s.since(1) < 0) { p.ban(260, 560, 760, 74, c); p.quang(640, 390, 330, "#ffffff", .7); p.nv("an", 640, 400 - Math.abs(Math.sin(s.t * 5)) * 26, 128, s.T, { noi: s.say("an"), gio: 1, vui: "cuoi" }); for (let i = 0; i < 6; i++) p.at(230 + i * 164, 170 + (i % 2) * 50, q => { q.hinh(g => { for (let j = 0; j < 10; j++) { const a = j * .6283 - 1.571, r = j % 2 ? 15 : 34; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }, "#ffffff"); }, { scale: pop(s.k(0, .4, .3 + i * .12)), turn: Math.sin(s.t * 3 + i) * .2 }); }
        else { p.ban(200, 560, 880, 74, c); const w = Math.sin(s.T * 27) * 4 * (1 - s.on(2, .3)), day = s.on(1, .5, 1.8), lui = day * 34; p.nv("p", 530 - lui + w, 400, 94, s.T, { dau: "+", vui: "lo", nhin: 1, gio: .3 }); p.nv("p", 750 + lui - w, 400, 94, s.T, { dau: "+", vui: "lo", nhin: -1, seed: 2, gio: .3 }); p.mui(386 - lui, 400, 246 - lui, 400, day, { color: M.do, w: 16 }); p.mui(894 + lui, 400, 1034 + lui, 400, day, { color: M.do, w: 16 }); p.chu("?", 640, 230, s.k("la", .4), { size: 200, color: c.ink }); }
        phaoGiay(p, s.k("ket", 2.6)); ketPhim(p, s.on("ket", .6, 1), c, "Cú bật ngược", ["Bài 21. Cấu trúc hạt nhân", "Hình phóng to, không theo tỉ lệ. Thí nghiệm và câu ví đạn pháo có thật, lời thoại khác do nhóm sáng tác.", "Giọng đọc tổng hợp VoxCPM2 (giấy phép Apache-2.0). Nhạc và tiếng động do nhóm tạo bằng mã."]);
      },
    },
  ],
};
/** Hai neutron tới sau, để carbon-12 thành carbon-14 mà các nucleon cũ đứng yên. */
const THEM = (() => { const o = Array.from({ length: 14 }, (_, i) => i).sort((a, b) => Math.sin(a * 91.7) - Math.sin(b * 91.7)); return new Set(o.slice(-2)); })();
void lac;
