/** Bài 22. Phản ứng hạt nhân và năng lượng liên kết. Câu chuyện phá án do nhóm sáng tác; số liệu khối lượng theo CODATA. */
import { M, NEN, W, clamp, lac, mix, mo, out, pop, sang, smooth } from "../khoi.mjs";
import { ELK, NEN_LUA, canDienTu, canDon, denPha, dongDau, hoSo, khanGia, khungDoThi, matTroi, plasma, tiaSang, traiDat, voDai } from "../dung-cu.mjs";
import { ketPhim, phaoGiay } from "../chung.mjs";
const TIM = NEN.tim, TOI = NEN.toi, XAM = { mau: "#8fa3bd", mauP: "#93a9c6", mauN: "#d5deea" }, HAI = [["p", -1, -1], ["n", 1, -1], ["n", -1, 1], ["p", 1, 1]];
const viet = (x, n) => x.toFixed(n).replace(".", ",");
/** Bốn nucleon của vụ án: đứng rời thành hàng rồi nắm tay thành hạt nhân helium. */
function bonNguoi(p, x, y, r, rap, t, s, o = {}) { HAI.forEach(([kind, a, b], i) => { const X = mix((i - 1.5) * r * 2.36, a * r * .8, rap), Y = mix(0, b * r * .74 - r * .3, rap); p.nv(kind, x + X, y + Y - Math.sin(clamp(rap) * 3.14) * 40, r, t, { noi: i === 0 ? s.say("p") : 0, tay: rap < .5, dau: kind === "p" ? "+" : undefined, seed: i * 1.7, bong: .001, vui: o.vui ?? "vui", k: o.k?.(i), gio: o.gio ?? 0, yen: rap > .9 }); }); }

export const film = {
  code: "B22", muc: ["", "Bốn nghi phạm lên cân", "Độ hụt khối và E = mc²", "Năng lượng liên kết", "Ai bền vững nhất?", "Năng lượng liên kết riêng", "Uranium vỡ đôi", "Phản ứng dây chuyền", "Hai proton đẩy nhau", "Trong lòng Mặt Trời", "Khép lại vụ án"], title: "Vụ mất trộm trên bàn cân", nen: TIM, poster: [1, "om", .9],
  scenes: [
    { music: "bi-an", nen: TOI, lead: .3, tail: .4, beats: [{ cue: "ten", sfx: "mo-man", wait: 2.7 }],
      draw(p, s, c) { denPha(p, 960, -20, 600, 40, 300, "#ffe9b0", .4 * s.k("ten", .7)); canDienTu(p, 960, 470, "?,???? amu"); HAI.forEach(([k], i) => p.nv(k, 810 + i * 100, 408, 42, s.T, { seed: i, k: s.k("ten", .5, .7 + i * .12), bong: .001, dau: k === "p" ? "+" : undefined, nhin: -.6 })); p.chu("Vụ mất trộm", 70, 300, s.k("ten", .6, .3), { size: 96, color: "#ffffff", align: "left" }); p.chu("trên bàn cân", 70, 402, s.k("ten", .6, .55), { size: 96, color: "#ffd86b", align: "left" }); p.nhan_("Bài 22. Phản ứng hạt nhân và năng lượng liên kết", 344, 480, s.k("ten", .4, 1), { size: 23 }); },
    },
    { // 1. Hiện trường
      nen: TOI,
      beats: [
        ["ke", "Đêm nọ, ở phòng cân hạt nhân xảy ra một vụ mất trộm kì lạ.", { cx: "bi" }],
        ["tt", "Bốn nghi phạm: hai proton, hai neutron. Tất cả bước lên cân!", { cx: "ra" }], { cue: "len", sfx: ["len", "can"], wait: .7 },
        ["ke", "Bốn hạt rời nhau, tổng khối lượng là 4,0319 amu.", { say: "Bốn hạt rời nhau, tổng khối lượng là bốn phẩy không ba một chín a-mu." }],
        ["tt", "Giờ thì nắm tay nhau, thành hạt nhân helium. Cân lại!", { cx: "hao" }], { cue: "om", sfx: ["nay", "can"], wait: .9 },
        ["ke", "Chỉ còn 4,0015 amu.", { cx: "bi", say: "Chỉ còn bốn phẩy không không một năm a-mu." }],
        ["tt", "Thiếu mất 0,0304 amu! Ai lấy?", { cx: "sung", say: "Thiếu mất không phẩy không ba không bốn a-mu! Ai lấy?" }], { cue: "thieu", sfx: "sai", on: .1 },
        ["p", "Không phải em! Tụi em vẫn đủ bốn đứa đây mà!", { cx: "cai" }],
        ["ke", "Số hạt vẫn đủ, mà khối lượng lại nhỏ đi. Phần chênh lệch ấy gọi là gì?", { cx: "hoi" }],
        { stop: "hutkhoi", ask: "Bốn nucleon rời nhau nặng {4,0319 amu}. Hạt nhân helium ghép từ bốn nucleon ấy chỉ nặng {4,0015 amu}. [Phần khối lượng chênh lệch gọi là gì?]" },
      ],
      draw(p, s, c) {
        const len = s.since("len"), om = s.on("om", .5), so = om >= 1 ? mix(4.0319, 4.0015, clamp((s.since("om") - .5) / .5)) : len > .45 ? mix(0, 4.0319, clamp((len - .45) / .4)) : 0, X = 800, Y = 474;
        denPha(p, X, -20, 640, 46, 330, "#ffe9b0", .36); p.ban(70, 600, 1140, 60, c); canDienTu(p, X, Y, `${viet(so, 4)} amu`, { nhun: len > .4 ? 8 * lac(len - .4) : 0, bao: s.since("thieu") > 0 ? 1 : 0 });
        const roi_ = len < 0 ? 0 : clamp(len / .5), y = mix(236 + Math.sin(s.T * 2) * 8, Y - 62, roi_ ** 2); if (s.since(1) > -.1) bonNguoi(p, X, y, 48, om, s.T, s, { k: i => s.k(1, .4, i * .28), vui: s.since("thieu") > 0 ? "lo" : om > 0 ? "cuoi" : "vui", gio: s.since(6) > 0 ? 1 : 0 });
        p.nguoi("tt", 250, 380, 1.75, s.T, { vong: M.dat, noi: s.say("tt"), nhin: .7, vui: s.since("thieu") > 0 ? "sung" : "vui", k: s.k(0, .5, .8) });
        p.nhan_("– 0,0304 amu", 1086, 236, s.k("thieu", .4), { size: 42, color: "#ffffff", back: M.do }); p.nhan_("4 hạt rời: 4,0319 amu", 1086, 312, s.k("thieu", .4, .5), { size: 25 }); p.nhan_("helium-4: 4,0015 amu", 1086, 368, s.k("thieu", .4, .7), { size: 25 });
        for (const [a, b] of [[-.05, 690], [.035, 668]]) p.at(640, b, q => { q.rect(-760, -17, 1520, 34, "#ffd23f"); for (let i = 0; i < 24; i++) q.hinh(g => { g.moveTo(-760 + i * 64, 17); g.lineTo(-728 + i * 64, 17); g.lineTo(-710 + i * 64, -17); g.lineTo(-742 + i * 64, -17); g.closePath(); }, "#2b2233"); }, { turn: a, alpha: .95 * s.k(0, .5, .3) });
      },
    },
    { // 2. Độ hụt khối
      shake: ["ein"],
      beats: [
        ["ke", "Đó là độ hụt khối, kí hiệu là delta m.", { cx: "nga" }], { cue: "dm", sfx: "ding", on: .35 },
        ["ke", "Helium, sắt hay uranium cũng vậy, hạt nhân luôn nhẹ hơn tổng các nucleon rời tạo nên nó."],
        ["tt", "Nhưng phần hụt đi ấy biến đi đâu mới được?", { cx: "hoi" }],
        ["ke", "Muốn phá án, phải nhờ một chuyên gia.", { cx: "bi" }], { cue: "ein", sfx: ["thinh", "tada"], wait: .4 },
        ["ein", "E bằng m c bình phương!", { cx: "reo", say: "E bằng em xê bình phương!" }],
        ["ke", "Theo công thức của Einstein, phần khối lượng hụt đi tương ứng với điều gì?", { cx: "hoi" }],
        { stop: "emc", ask: "Theo hệ thức E = mc² của Einstein, [phần khối lượng hụt đi khi các nucleon ghép thành hạt nhân tương ứng với điều gì?]" },
      ],
      draw(p, s, c) {
        const e = s.on("ein", .4);
        if (e < 1) p.at(0, e * -900, q => {
          q.the([["Δm", M.do], [" = [", M.ink], ["Z·m_(p)", M.p], [" + ", M.ink], ["(A – Z)·m_(n)", "#5d7390"], ["] – m_(X)", M.ink]], 640, 128, s.k("dm", 1), { size: 50 }); q.nhan_("độ hụt khối", 330, 222, s.k("dm", .4, .7), { size: 27, chi: [352, 166] });
          q.nguoi("tt", 220, 470, 1.35, s.T, { vong: M.dat, noi: s.say("tt"), nhin: .6, vui: s.since(2) > 0 ? "lo" : "vui", k: s.k(0, .5, .2) });
          canDon(q, 800, 458, 1, lac(s.t - .5) * .95, (h, x, y) => [["p", -48], ["n", -16], ["p", 18], ["n", 50]].forEach(([k, d], i) => { h.cau(x + d, y - 16 - (i % 2) * 3, 19, k === "p" ? M.p : M.n); if (k === "p") h.dau(x + d, y - 16, 15, "+", mo("#ffffff", .9)); }), (h, x, y) => h.nhan(x, y - 26, 4, 2, 34, { quay: .8 }));
          q.nhan_("4 nucleon rời", 560, 640, s.k(0, .4, .9), { size: 26 }); q.nhan_("hạt nhân helium", 1048, 640, s.k(0, .4, 1.1), { size: 26 });
        });
        if (e > 0) { p.at(0, (1 - e) * 720, q => { q.fill(c.bg); tiaSang(q, 420, 400, s.T, c.light, 1); q.nguoi("ein", 380, 420, 2.05, s.T, { vong: "#ff8a7a", noi: s.say("ein"), vui: s.since(4) > 0 && s.since(5) < 0 ? "sung" : "vui", nhin: .5 }); q.nhan_("Albert Einstein", 380, 660, s.k("ein", .4, .4), { size: 28 }); q.the([["E", M.do], [" = ", M.ink], ["m", M.xanh], ["c^(2)", M.ink]], 900, 420, s.k(4, .8), { size: 132, pad: 44 }); }); }
      },
    },
    { // 3. Năng lượng liên kết
      music: "vui", nen: TOI, shake: ["ghep"],
      beats: [
        ["ke", "Tương ứng với năng lượng đã toả ra, khi các nucleon ghép lại với nhau.", { cx: "nga" }],
        ["ke", "Khi tới thật sát, lực hạt nhân kéo chúng vào nhau. Bốn nucleon này toả ra khoảng 28,3 mega electronvolt."], { cue: "ghep", sfx: ["thinh", "bang"], on: .42 },
        ["ke", "Muốn tách chúng ra, bạn phải trả lại đúng ngần ấy năng lượng. Vì thế nó có tên là năng lượng liên kết.", { cx: "cham" }], { cue: "lk", sfx: "ding", on: .8 },
        ["tt", "Ra vậy. Chẳng có ai ăn trộm cả!", { cx: "phao" }],
      ],
      draw(p, s, c) {
        const g = s.since("ghep"), rap = clamp(1 + g / 1.7), e = rap <= 0 ? 0 : rap ** 5, x = 640, y = 400, keo = s.since(2) > .6 && s.since("lk") < 0 ? .5 + .5 * Math.sin(s.since(2) * 4 - 1.5) : 0;
        if (g > 0) { p.quang(x, y, 300, "#ffd23f", clamp(1.3 - g * .35)); for (let i = 0; i < 10; i++) { const a = i * .6283 + .3, d0 = 90 + g * 330, d1 = d0 + 110; if (d0 < 900) p.wave(x + Math.cos(a) * d0, y + Math.sin(a) * d0, x + Math.cos(a) * d1, y + Math.sin(a) * d1, mo("#ffd23f", clamp(1.6 - g * .7)), { amp: 9, width: 6, phase: s.T * -20 }); } }
        HAI.forEach(([k, a, b], i) => { const d = 1 + keo * .55, X = mix((i < 2 ? -1 : 1) * (i % 2 ? 210 : 400) + Math.sin(s.T * 1.4 + i * 2) * 12, a * 52 * d, e), Y = mix((i % 2 ? 150 : -120) + Math.cos(s.T * 1.2 + i) * 12, b * 50 * d, e); p.nv(k, x + X, y + Y, 66, s.T, { tay: e < .5, dau: k === "p" ? "+" : undefined, vui: g > 0 ? keo > .4 ? "lo" : "cuoi" : "vui", seed: i, bong: .001, nhin: -a * .6 }); });
        if (keo > 0) { p.mui(x - 170, y, x - 170 - 110 * keo - 20, y, 1, { color: "#ffffff", w: 14 }); p.mui(x + 170, y, x + 190 + 110 * keo, y, 1, { color: "#ffffff", w: 14 }); }
        p.the([["28,3 MeV", M.do]], 640, 132, s.k("ghep", .6, .35) * (1 - s.on("lk", .2)), { size: 76 }); p.nhan_("năng lượng toả ra", 1030, 132, s.k("ghep", .4, .9) * (1 - s.on(2, .3)), { size: 28 }); p.nhan_("muốn tách, phải cấp 28,3 MeV", 640, 622, s.k(2, .4, .9) * (1 - s.on("lk", .2)), { size: 30 });
        p.chu("Năng lượng liên kết", 640, 142, s.k("lk", .6), { size: 100, color: "#ffffff" }); if (s.since(3) > -.2) p.nguoi("tt", 1070, 480, 1.35, s.T, { vong: M.dat, noi: s.say("tt"), nhin: -.7, k: s.k(3, .45, -.2) });
      },
    },
    { // 4. Đấu trường
      music: "hanh-dong", nen: NEN.troi,
      beats: [
        ["ke", "Vậy hạt nhân nào bền nhất? Mời ba đấu sĩ lên đài!", { cx: "mc" }], { cue: "dai", sfx: ["coi", "trong"], wait: .6 },
        ["u", "Ta là uranium 235! Năng lượng liên kết của ta tới 1 784 mega electronvolt. Ta bền nhất!", { cx: "khoe" }],
        ["fe", "Khoan đã. Anh có tới 235 nucleon cơ mà.", { cx: "diem" }],
        ["ke", "Sắt nói đúng. Muốn so độ bền vững cho công bằng, ta phải so đại lượng nào?", { cx: "hoi" }],
        { stop: "rieng", ask: "Helium-4, sắt-56 và uranium-235 có số nucleon khác nhau. [Muốn so độ bền vững của ba hạt nhân ấy, ta phải so đại lượng nào?]" },
      ],
      draw(p, s, c) {
        khanGia(p, 232, s.T, c.deep, s.since("dai") > 0 && s.since(2) < 0 ? 1 : .15); for (const [x, d] of [[300, .1], [980, -.1]]) p.at(x, -20, q => denPha(q, 0, 0, 640, 26, 240, "#ffffff", .3), { turn: d + Math.sin(s.T * .9) * .05 });
        const D = [["an", 300, 474, 62, "helium-4", "28,3 MeV"], ["fe", 566, 452, 88, "sắt-56", "492 MeV"], ["u", 926, 402, 142, "uranium-235", "1 784 MeV"]];
        voDai(p, 640, 508, 1.02); p.chu("Ai bền nhất?", 640, 392, s.k(0, .5, .35) * (1 - s.on("dai", .2, -.1)), { size: 132, color: "#ffffff", bong: M.do });
        D.forEach(([k, x, y, r, ten, nl], i) => { const a = s.k("dai", .5, i * .28); if (a <= 0) return; const roi_ = (1 - out(a)) * -300, o = { bong: .24, k: Math.min(1, a * 1.4), noi: k === "an" ? 0 : s.say(k), seed: i }; if (k === "an") p.nv("an", x, y + roi_, r, s.T, { ...o, vui: "vui", nhin: .6 }); else if (k === "fe") p.nv("nn", x, y + roi_, r, s.T, { ...o, A: 56, Z: 26, ...XAM, vui: s.since(2) > 0 ? "cuoi" : "vui", nhin: s.since(2) > 0 ? .7 : 0, gio: s.who === "fe" ? [0, 1] : 0 }); else p.nv("nn", x, y + roi_, r, s.T, { ...o, A: 235, Z: 92, vui: s.since(2) > 0 ? "lo" : "gian", gio: s.who === "u" ? 1 : .1, nhin: -.4 }); p.nhan_(ten, x, 646, s.k("dai", .4, .5 + i * .28), { size: 27 }); p.nhan_(nl, x, y - r * 1.02 - 34, s.k(1, .4, [.2, .5, 2.4][i]), { size: 26, color: k === "u" ? "#c8283a" : M.ink }); });
      },
    },
    { // 5. Chia đều cho từng nucleon
      music: "vui",
      beats: [
        ["ke", "So năng lượng liên kết riêng, tức là năng lượng liên kết chia đều cho từng nucleon.", { cx: "nga" }],
        ["ke", "Helium 4 khoảng 7,1. Uranium 235 khoảng 7,6. Còn sắt 56 khoảng 8,8 mega electronvolt cho mỗi nucleon."], { cue: "c0", sfx: "cham", on: .12 }, { cue: "c1", sfx: "cham", on: .4 }, { cue: "c2", sfx: "tada", on: .72 },
        ["fe", "Cảm ơn, cảm ơn!", { cx: "am" }],
        ["ke", "Vẽ cho mọi hạt nhân, ta được một ngọn đồi. Càng gần đỉnh thì càng bền."], { cue: "doi", sfx: "vut", on: .1 },
        ["ke", "Muốn leo về phía đỉnh, hạt nhân nặng thì vỡ ra, còn hạt nhân nhẹ thì nhập lại. Cả hai đều toả năng lượng."], { cue: "nang", sfx: "vut", on: .28 }, { cue: "nhe", sfx: "vut", on: .52 },
      ],
      draw(p, s, c) {
        const d = s.on("doi", .5);
        if (d < 1) p.at(-d * 1350, 0, q => {
          q.the([["E_(lkr)", M.do], [" = ", M.ink], ["E_(lk)", M.xanh], [" / ", M.ink], ["A", "#5d7390"]], 640, 112, s.k(0, .9, .5), { size: 66 }); q.ban(200, 588, 880, 62, c);
          const chia = s.k(0, 1, 2.1) * (1 - s.on(1, .35)); if (chia > 0) { q.nhan(420, 380, 56, 26, 104, { quay: s.T * .4, tach: .55 * out(chia), mauP: XAM.mauP, mauN: XAM.mauN, a: 1 }); q.nhan_("chia đều cho 56 nucleon", 860, 380, chia, { size: 34 }); }
          [["helium-4", 7.07, "#ff9f8f", 360], ["uranium-235", 7.59, M.p, 640], ["sắt-56", 8.79, "#7d92ad", 920]].forEach(([ten, v, mau, x], i) => { const k = s.since(`c${i}`); if (k < 0 && s.since(1) < 0) return; const h = v * 40 * smooth(k / .7), hien = s.k(1, .35, .1 + i * .1); q.nhan_(ten, x, 636, hien, { size: 26 }); if (k <= 0) return; q.hop(x - 60, 588 - h, 120, h, 20, mau, { r: 10 }); q.text(viet(v * smooth(k / .7), 1), x + 6, 588 - h - 18, { size: 52, weight: 700, color: c.ink }); });
          if (s.since(2) > -.1) { q.nv("nn", 1128, 330, 74, s.T, { A: 56, Z: 26, ...XAM, vui: "cuoi", noi: s.say("fe"), gio: 1, k: s.k(2, .4, -.1), bong: .001 }); phaoGiay(q, clamp((s.since("c2") - .1) / 2.4), 3); }
        });
        if (d > 0) p.at((1 - d) * 1350, 0, q => {
          const [X, Y] = khungDoThi(q, { x: 250, y: 150, w: 800, h: 380, xMax: 245, yMax: 10, xs: [[0, "0"], [56, "56"], [120, "120"], [180, "180"], [235, "235"]], ys: [[2, "2"], [4, "4"], [6, "6"], [8, "8"]], xTen: "số khối A", yTen: "MeV/nucleon" });
          const k = clamp((s.since("doi") - .5) / 2.1), pts = ELK.map(([a, e]) => [X(a), Y(e)]), n = k * (pts.length - 1), da = pts.slice(0, Math.floor(n) + 1); if (k > 0) { q.hinh(g => { g.moveTo(X(1), Y(0)); da.forEach(P => g.lineTo(...P)); g.lineTo(da.at(-1)[0], Y(0)); g.closePath(); }, q.doc(0, Y(9), 0, Y(0), [mo("#b9a7ff", .75), mo("#b9a7ff", .08)])); q.duong(pts, k, "#6a48e0", 7); }
          const diem = (a, e, kk, ve) => { if (kk > 0) ve(X(a), Y(e), pop(kk)); }; diem(4, 7.07, clamp(k * 6), (x, y, z) => { q.cau(x, y, 11 * z, "#ff9f8f"); q.nhan_("He-4", x + 62, y + 34, z * (1 - s.on("nhe", .2)), { size: 21 }); }); diem(56, 8.79, clamp(k * 2.4 - .9), (x, y, z) => { q.nv("nn", x, y - 40, 34 * z, s.T, { A: 56, Z: 26, ...XAM, tay: false, vui: "cuoi", bong: .001 }); q.nhan_("sắt-56, bền nhất", x + 150, y - 48, z, { size: 24 }); }); diem(235, 7.59, clamp(k * 8 - 7), (x, y, z) => { q.cau(x, y, 13 * z, M.p); q.nhan_("U-235", x - 6, y - 40, z, { size: 21 }); });
          const na = s.k("nang", .8), nh = s.k("nhe", .8); q.mui(X(214), Y(6.6), X(128), Y(7.1), na, { color: M.do, w: 13 }); q.nhan_("nặng: vỡ ra", X(178), Y(5.4), s.k("nang", .4, .3), { size: 28, color: "#c8283a" }); q.mui(X(12), Y(4.1), X(40), Y(6.9), nh, { color: "#0f7dc2", w: 13 }); q.nhan_("nhẹ: nhập lại", X(58), Y(3.2), s.k("nhe", .4, .3), { size: 28, color: "#0f7dc2" });
        });
      },
    },
    { // 6. Phân hạch
      music: "bi-an", nen: NEN.bacha, shake: ["vo"],
      beats: [
        ["no", "Mình chỉ ghé uranium 235 chơi một chút thôi mà.", { cx: "treu" }], { cue: "vao", sfx: ["vut", "nay"], wait: .8 },
        ["u", "Ơ, sao bụng ta lạ quá. Á!", { cx: "hoang", gap: .1 }], { cue: "vo", sfx: "bup", wait: 1.1 },
        ["ke", "Uranium 235 nhận một neutron, rồi vỡ thành hai mảnh, kèm theo vài neutron mới. Quá trình ấy gọi là gì?", { cx: "hoi" }],
        { stop: "phanhach", ask: "Hạt nhân uranium-235 nhận một neutron, rồi vỡ thành hai mảnh, kèm theo vài neutron mới. [Quá trình ấy gọi là gì?]" },
      ],
      draw(p, s, c) {
        p.ban(110, 580, 1060, 76, c); const v = s.since("vao"), o = s.since("vo"), x0 = 720, y0 = 372, R = 150;
        if (o < 0) {
          const lay = s.since(1) > 0 ? 1 : 0, w = lay * (.05 + .13 * clamp(s.since(1) / 1.6)) * Math.sin(s.since(1) * 11), nuot = clamp((v - .3) / .3), phong = 1 + .05 * smooth(nuot);
          p.nv("nn", x0, y0, R, s.T, { A: 235, Z: 92, noi: s.say("u"), vui: v > .4 ? "sung" : "vui", nhin: v > .4 ? 0 : -.8, sx: phong + w, sy: phong - w * .8, rung: lay * 1.4, gio: lay ? .5 : 0 }); p.nhan_("uranium-235", x0, 622, s.k(0, .4, .4) * (1 - s.on("vao", .3)), { size: 28 }); p.nhan_("uranium-236, không bền", x0, 622, s.k("vao", .4, .6), { size: 28 });
          if (v < .34) { const f = v > 0 ? smooth(v / .32) : 0; p.nv("n", mix(240, x0 - 96, f), mix(400, y0, f), mix(66, 36, f), s.T, { noi: s.say("no"), gio: v > 0 ? 0 : [0, .9], nhin: .8, k: s.k(0, .4, -.3), sx: v > 0 ? 1.2 : 1 }); p.nhan_("neutron", 240, 622, s.k(0, .4, .2) * (1 - s.on("vao", .2)), { size: 28, dot: M.n }); } else if (v < .9) p.loe(x0 - 110, y0, (v - .34) / .5, "#ffffff", 90);
        } else {
          const e = out(clamp(o / 1.1)), d = 60 + 290 * e, y = y0 + 14 * e; p.quang(x0 - 60, y0, 460, "#ffd23f", clamp(1.2 - o * .7)); p.no(x0 - 60, y0, o / 1.1, "#ff9b2e", { n: 18, r: 330 });
          if (o < .3) for (let i = 0; i < 7; i++) p.cau(mix(x0 - 60 - d * .5, x0 - 60 + d * .5, i / 6), y0 + (i % 2 ? 8 : -8), 13 * (1 - o / .3), i % 2 ? M.p : M.n);
          p.nv("nn", x0 - 60 - d, y, 124, s.T, { A: 141, Z: 56, mau: M.tim, mauP: "#a77cf0", mauN: "#d9c8ff", vui: o < 1.6 ? "sung" : "vui", seed: 1 }); p.nv("nn", x0 - 60 + d, y + 12, 104, s.T, { A: 92, Z: 36, mau: "#28a89a", mauP: "#35bfae", mauN: "#b8efe6", vui: o < 1.6 ? "sung" : "vui", seed: 4 });
          [[-150, -92], [10, -138], [168, -104]].forEach(([a, b], i) => p.nv("n", x0 - 60 + a * e, y0 + b * e, 34, s.T, { tay: false, vui: "cuoi", seed: i, bong: .001 })); p.nhan_("hai mảnh nhẹ hơn", x0 - 60, 622, s.k("vo", .4, 1.2), { size: 28 }); p.nhan_("neutron mới", x0 - 50, 330, s.k("vo", .4, 1.4), { size: 26, dot: M.n });
        }
      },
    },
    { // 7. Dây chuyền
      music: "hanh-dong", nen: TOI,
      beats: [
        ["ke", "Đó là phân hạch. Mỗi lần như thế toả ra khoảng 200 mega electronvolt.", { cx: "nga" }], { cue: "ph", sfx: "ding", on: .1 },
        ["ke", "Những neutron mới lại đi gặp uranium khác. Một thành hai, hai thành bốn, bốn thành tám. Đó là phản ứng dây chuyền.", { cx: "gap" }], { cue: "day", sfx: "len", on: .1 }, { cue: "d1", sfx: "thinh", on: .38, gain: .6 }, { cue: "d2", sfx: "thinh", on: .5, gain: .7 }, { cue: "d3", sfx: "thinh", on: .6, gain: .8 },
      ],
      draw(p, s, c) {
        const a = 1 - s.on("day", .3); p.chu("Phân hạch", 640, 340, s.k("ph", .6) * (a > .02 ? 1 : 0), { size: 176, color: mix(0, 1, a) > .5 ? "#ffffff" : c.bg }); p.nhan_("khoảng 200 MeV mỗi lần", 640, 440, s.k("ph", .4, 1) * a, { size: 38 }); if (a > 0) return;
        const DOT = ["day", "d1", "d2", "d3"].map(k => s.since(k)), Y = (g, i) => 366 + (i - (2 ** g - 1) / 2) * [0, 270, 138, 68][g], X = g => 190 + g * 290;
        for (let g = 0; g < 4; g++) for (let i = 0; i < 2 ** g; i++) {
          const t = DOT[g], x = X(g), y = Y(g, i), R = [58, 46, 34, 22][g], xuat = clamp((DOT[Math.max(0, g - 1)] - .1) / .4);
          if (g < 3) for (const j of [0, 1]) { const u = clamp((t - .12) / Math.max(.3, (g === 0 ? DOT[0] - DOT[1] : DOT[g] - DOT[g + 1]) - .12)); if (u > 0 && t > 0) { const x2 = X(g + 1) - 30, y2 = Y(g + 1, i * 2 + j); p.net(q => { q.moveTo(x, y); q.lineTo(mix(x, x2, u), mix(y, y2, u)); }, mo("#c9bbff", .5), 3, { dash: [8, 10] }); if (u < 1) p.cau(mix(x, x2, u), mix(y, y2, u), 11, sang(M.n, .3)); } }
          if (t <= 0) { p.nhan(x, y, 60, 23, R * pop(xuat), { quay: s.T * .5 + i, nghieng: .3 }); continue; }
          const e = out(clamp(t / .5)), d = R * (.3 + .55 * e); p.quang(x, y, R * 3, "#ffb52e", clamp(1.1 - t * .5) * .9 + .12); p.nhan(x - d * .5, y - d, 34, 14, R * .72, { quay: i, mauP: "#a77cf0", mauN: "#d9c8ff" }); p.nhan(x - d * .5, y + d, 28, 11, R * .64, { quay: i + 1, mauP: "#35bfae", mauN: "#b8efe6" }); p.loe(x, y, t / .5, "#ffd23f", R * 2);
        }
        ["1", "2", "4", "8"].forEach((v, g) => p.chu(v, X(g), 706, clamp(DOT[g] / .4), { size: 66, color: "#ffd86b" })); p.chu("Phản ứng dây chuyền", 640, 74, s.k("d3", .5, .5), { size: 58, color: "#ffffff" });
      },
    },
    { // 8. Trong lòng Mặt Trời
      music: "am-ap", nen: NEN_LUA,
      beats: [
        ["ke", "Còn các hạt nhân nhẹ thì làm ngược lại: tìm nhau để nhập vào. Chuyện ấy đang xảy ra trong lòng Mặt Trời.", { cx: "kinh" }],
        ["p", "Lại đây nào, bạn ơi!", { cx: "goi" }], { cue: "gan", sfx: "vut", wait: .6 }, { cue: "bat", sfx: "nay", wait: .4 },
        ["p2", "Không được đâu! Tụi mình cùng điện dương, đẩy nhau mà!", { cx: "lo" }],
        ["ke", "Vì sao phải có nhiệt độ rất cao thì chúng mới nhập được vào nhau?", { cx: "hoi" }],
        { stop: "mattroi", ask: "[Vì sao phải có nhiệt độ rất cao thì các hạt nhân nhẹ mới tổng hợp được với nhau thành hạt nhân nặng hơn?]" },
      ],
      draw(p, s, c) {
        plasma(p, s.T, c); const v = s.since("bat"), g = s.since("gan"), gan = v > 0 ? 1 - out(clamp(v / .5)) : smooth(clamp(g / .6)), d = mix(250, 92, gan), day = clamp(1 - Math.abs((g > 0 && v < 0 ? g / .6 : 1 + v / .7) - 1) * 1.3);
        p.nv("p", 640 - d, 420, 88, s.T, { noi: s.say("p"), dau: "+", gio: s.who === "p" ? [0, 1] : .2, nhin: .8, vui: v > 0 ? "lo" : "vui" }); p.nv("p", 640 + d, 420, 88, s.T, { noi: s.say("p2"), dau: "+", nhin: -.8, vui: v > 0 ? "lo" : "vui", seed: 2, gio: s.who === "p2" ? 1 : 0 });
        const m = Math.max(day * (g > 0 ? 1 : 0), s.since(2) > 0 ? .8 : 0); if (m > 0) { p.mui(640 - d - 116, 420, 640 - d - 116 - 120 * m, 420, m, { color: M.do, w: 16 }); p.mui(640 + d + 116, 420, 640 + d + 116 + 120 * m, 420, m, { color: M.do, w: 16 }); }
        p.nhan_("trong lòng Mặt Trời", 640, 622, s.k(0, .4, 3.4), { size: 32 }); p.nhan_("lực đẩy điện", 640, 250, s.k(2, .4, .8) * (1 - s.on(3, .2)), { size: 30, color: "#c8283a" });
      },
    },
    { // 9. Nhập lại
      nen: NEN_LUA, shake: ["nhap"],
      beats: [
        ["ke", "Vì nóng nghĩa là chạy nhanh. Chạy đủ nhanh, hai hạt nhân mới thắng được lực đẩy điện, tới sát nhau cho lực hạt nhân giữ lại."], { cue: "lao", sfx: "vut", on: .72 }, { cue: "nhap", sfx: ["thinh", "tada"], on: .86 },
        ["ke", "Một proton hoá thành neutron, phóng ra một positron và một neutrino. Hai hạt nhân đã thành một, và toả năng lượng."], { cue: "pos", sfx: "ding", on: .22 },
        ["ke", "Lõi Mặt Trời nóng khoảng mười lăm triệu độ. Mỗi giây, Mặt Trời nhẹ đi khoảng bốn triệu tấn, và toả ra thành ánh sáng bạn đang thấy.", { cx: "kinh" }], { cue: "sang", sfx: "bang", on: .4 },
      ],
      draw(p, s, c) {
        if (s.since(2) < 0) {
          plasma(p, s.T * 2.4, c); const n = s.since("nhap"), l = s.since("lao"), g = clamp(l / Math.max(.2, l - n)), d = n > 0 ? 0 : mix(440, 62, smooth(g) ** 1.6), rung = n < 0 ? 7 : 0, X = u => 640 + u * d + Math.sin(s.T * 23 + u) * rung;
          if (l > 0 && n < 0) for (const u of [-1, 1]) p.vet(Array.from({ length: 8 }, (_, i) => [X(u) + u * (7 - i) * 34, 400]), "#fff0c4", 60);
          if (n < 0) { p.nv("p", X(-1), 400 + Math.cos(s.T * 19) * rung, 84, s.T, { dau: "+", vui: "gian", nhin: 1, tay: false }); p.nv("p", X(1), 400 + Math.cos(s.T * 21) * rung, 84, s.T, { dau: "+", vui: "gian", nhin: -1, tay: false, seed: 3 }); p.nhan_("nóng = chạy nhanh", 640, 160, s.k(0, .4, .5), { size: 36 }); }
          else { const h = s.on("pos", .4), e = s.since("pos"); p.quang(640, 400, 420, "#fff3b0", clamp(1.4 - n * .3)); p.no(640, 400, n / 1.1, "#ffe27a", { n: 16, r: 340 }); p.nv("p", 584, 400, 84, s.T, { dau: "+", vui: "cuoi", tay: false }); if (h < 1) p.nv("p", 696, 400, 84, s.T, { dau: "+", vui: "cuoi", tay: false, a: 1 - h }); if (h > 0) p.nv("n", 696, 400, 84, s.T, { vui: "cuoi", tay: false, a: h });
            if (e > 0) { const u = out(clamp(e / 1.3)); p.cau(mix(700, 1010, u), mix(400, 236, u), 26, M.pos); p.dau(mix(700, 1010, u), mix(400, 236, u), 20, "+"); p.nhan_("positron", 1130, 236, s.k("pos", .35, .9), { size: 26, dot: M.pos }); p.cau(mix(700, 1040, u), mix(400, 540, u), 11, "#ffffff"); p.nhan_("neutrino", 1150, 540, s.k("pos", .35, 1.2), { size: 26, dot: "#dfe5ef" }); } p.the([["^(1)_(1)H", M.p], [" + ", M.ink], ["^(1)_(1)H", M.p], [" → ", M.ink], ["^(2)_(1)H", M.tim], [" + ", M.ink], ["e^(+)", "#e0508f"], [" + ν", M.ink]], 560, 628, s.k("pos", 1, .5), { size: 44 }); }
        } else { p.fill("#151a44"); const r = Array.from({ length: 70 }, (_, i) => [(i * 197) % W, (i * 131) % 720, 1 + (i % 3) * .7]); r.forEach(([x, y, q], i) => p.circle(x, y, q, mo("#ffffff", .5 + .5 * Math.sin(s.T * 2 + i)))); matTroi(p, 380, 380, 190, s.T); const k = s.since("sang"); if (k > 0) for (let i = 0; i < 5; i++) { const y = 300 + i * 40; p.wave(600, y, mix(600, 960, clamp(k / .6)), mix(y, 380 + (i - 2) * 22, clamp(k / .6)), "#ffd257", { amp: 9, width: 6, phase: s.T * -16 }); } traiDat(p, 1050, 380, 78, s.T); p.nhan_("lõi: khoảng 15 triệu độ", 380, 640, s.k(2, .4, .8), { size: 30 }); p.nhan_("nhẹ đi khoảng 4 triệu tấn mỗi giây", 860, 130, s.k(2, .4, 3), { size: 30 }); }
      },
    },
    { // 10. Kết
      music: "vui", tail: 4.2,
      beats: [
        ["tt", "Vụ án khép lại. Chẳng có tên trộm nào, chỉ có một công thức.", { cx: "khoe" }], { cue: "dong", sfx: "thinh", wait: .2 },
        ["ke", "Ở lớp, bạn sẽ tự cân hạt nhân, tính độ hụt khối, rồi xem hạt nhân nào bền nhất.", { cx: "moi" }], { cue: "ket", sfx: "tada", wait: .2 },
      ],
      draw(p, s, c) {
        p.ban(100, 590, 1080, 62, c); p.nguoi("tt", 300, 390, 1.85, s.T, { vong: M.dat, noi: s.say("tt"), nhin: .5 }); hoSo(p, 850, 380, 1, s.k(0, .5, .6), q => q.text("E_(lk) = Δm·c^(2)", 0, 10, { size: 62, weight: 700, color: M.ink })); dongDau(p, "ĐÃ PHÁ ÁN", 960, 470, s.k("dong", .4));
        phaoGiay(p, s.k("ket", 2.6)); ketPhim(p, s.on("ket", .6, 1), c, "Vụ mất trộm trên bàn cân", ["Bài 22. Phản ứng hạt nhân và năng lượng liên kết", "Hình phóng to, không theo tỉ lệ. Khối lượng hạt nhân lấy theo CODATA; câu chuyện phá án do nhóm sáng tác.", "Giọng đọc tổng hợp VoxCPM2 (giấy phép Apache-2.0). Nhạc và tiếng động do nhóm tạo bằng mã."]);
      },
    },
  ],
};
