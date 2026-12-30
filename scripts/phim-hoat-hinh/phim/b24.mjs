/** Bài 24. Công nghiệp hạt nhân. Nhà máy vẽ theo sơ đồ lò nước áp lực; phân hạch xảy ra trong thanh nhiên liệu, nước chảy quanh thanh mang nhiệt đi. */
import { M, NEN, clamp, mix, mo, out, pop, sang, smooth } from "../khoi.mjs";
import { LOI, bangChuyen, banHoc, buongChieu, denPha, dongHoCongSuat, giuongBenh, khuan, loiLo, manHinh, mayDo, neutronTrongLoi, nhaMay, phongCanh, phongHoc, thanhNhienLieu, xoai } from "../dung-cu.mjs";
import { ketPhim, phaoGiay } from "../chung.mjs";
const TROI = NEN.troi, CHUOI = [["hạt nhân", M.do], ["nhiệt", "#ff7a2e"], ["cơ", "#5a6d93"], ["điện", "#e09a00"]];

export const film = {
  code: "B24", muc: ["", "Mất điện!", "Trong lõi lò", "Từ nhiệt tới điện", "Neutron đông dần", "Thanh điều khiển", "Trong bệnh viện", "Chụp hình và xạ trị", "Xoài qua phòng chiếu", "Xoài có phóng xạ không?", "Được gì, phải lo gì?"], title: "Chuyến đi của Nơ", nen: TROI, poster: [3, "sang", 1],
  scenes: [
    { music: "vui", lead: .3, tail: .4, beats: [{ cue: "ten", sfx: "mo-man", wait: 2.7 }],
      draw(p, s, c) { const k = s.since("ten"), x = mix(-160, 930, out(clamp(k / 1.5))), y = 380 + Math.sin(s.T * 2.4) * 16; p.vet(Array.from({ length: 14 }, (_, i) => [x - (13 - i) * 34, y + Math.sin(s.T * 2.4 - i * .3) * 10]), "#ffffff", 60); p.nv("n", x, y, 122, s.T, { vui: "vui", gio: [.2, 1], nhin: -.3, bong: .001 }); p.chu("Chuyến đi", 90, 320, s.k("ten", .6, .4), { size: 128, color: c.ink, align: "left" }); p.chu("của Nơ", 90, 446, s.k("ten", .6, .6), { size: 128, color: c.ink, align: "left" }); p.nhan_("Bài 24. Công nghiệp hạt nhân", 296, 526, s.k("ten", .4, 1), { size: 30 }); },
    },
    { // 1. Mất điện
      tuNen: true, nen: NEN.cat,
      beats: [
        { cue: "dau", wait: .9 }, { cue: "tat", sfx: "sai", wait: .4 },
        ["hs", "Ôi không, mất điện rồi! Mai kiểm tra mà.", { cx: "hoang" }], { cue: "no", sfx: "nay", wait: .3 },
        ["no", "Để mình lo! Mình là Nơ, một neutron.", { cx: "khoe" }],
        ["hs", "Bé xíu như bạn mà thắp được đèn á?", { cx: "ngo" }],
        ["no", "Đi theo mình rồi biết!", { cx: "treu" }], { cue: "di", sfx: "vut", wait: .5 },
      ],
      draw(p, s) {
        const toi_ = s.since("tat") > 0 ? 1 : 0, n = s.since("no"), d = s.since("di"); phongHoc(p, s.T); p.nguoi("hs", 420, 380, 1.7, s.T, { noi: s.say("hs"), vui: toi_ && n < 0 ? "lo" : n > 0 && s.since(1) < 1 ? "sung" : "vui", nhin: n > 0 ? .9 : 0 }); banHoc(p, s.T, toi_ ? 0 : 1);
        if (toi_) { p.fill("rgba(16,18,54,.72)"); if (n > 0) { const x = 1010 + (d > 0 ? smooth(d / .5) * 500 : 0), y = 410 + Math.sin(s.T * 2.6) * 10 - (d > 0 ? smooth(d / .5) * 200 : 0); p.quang(x, y, 420, "#dff0ff", .55); p.g.save(); p.g.globalAlpha *= .5 * s.k("no", .4); p.nguoi("hs", 420, 380, 1.7, s.T, { noi: s.say("hs"), vui: "vui", nhin: .9 }); banHoc(p, s.T, 0); p.g.restore(); p.nv("n", x, y, 82, s.T, { noi: s.say("no"), gio: s.who === "no" ? [0, 1] : .1, nhin: -.7, k: s.k("no", .45), bong: .001 }); p.nhan_("Nơ, một neutron", 1010, 548, s.k(1, .4, .8) * (1 - s.on("di", .15)), { size: 27, dot: M.n }); } }
      },
    },
    { // 2. Trong thanh nhiên liệu
      music: "hanh-dong", shake: ["vo"],
      beats: [
        ["ke", "Nơ chui vào lõi lò phản ứng. Nước trong lò làm Nơ chậm lại, rồi Nơ gặp một hạt nhân uranium 235 trong thanh nhiên liệu."], { cue: "lo", sfx: "nuoc", on: .22 }, { cue: "vo", sfx: "bup", wait: .7 },
        ["ke", "Hạt nhân vỡ ra. Các mảnh văng đi làm thanh nhiên liệu nóng rực, và thanh đun nóng nước chảy quanh nó.", { cx: "hao" }], { cue: "nong", sfx: "lua", on: .42 },
        ["no", "Nước nóng chạy đi kìa! Đuổi theo!", { cx: "goi" }], { cue: "xem", sfx: "nuoc", wait: 1.2 },
        ["ke", "Đố bạn: từ lõi lò tới bóng đèn, năng lượng đi theo thứ tự nào?", { cx: "hoi" }],
        { stop: "chuoi", ask: "[Trong nhà máy điện hạt nhân, từ lõi lò tới bóng đèn, năng lượng chuyển hoá theo thứ tự nào?]", rong: 780 },
      ],
      draw(p, s, c) {
        const x = s.on("xem", .45);
        if (x < 1) p.at(0, x * 760, q => {
          const nong = s.on("nong", 1.4), v = s.since("vo"), { g } = q; q.fill(sang("#4db4f5", 0)); q.rect(0, 0, 1280, 720, q.doc(0, 0, 0, 720, nong > 0 ? [mixMau("#8fd9ff", "#ffd3a1", nong), mixMau("#3fa8f0", "#ff9a5a", nong)] : ["#8fd9ff", "#3fa8f0"]));
          for (let i = 0; i < 34; i++) { const X = (i * 173) % 1280, Y = 760 - ((s.T * (50 + (i % 5) * 24) * (1 + nong) + i * 71) % 820); if (X < 560 || X > 900) q.circle(X + Math.sin(s.T * 2 + i) * 8, Y, 5 + (i % 4) * 3, mo("#ffffff", .34)); }
          if (nong > 0) for (let i = 0; i < 6; i++) { const X = i < 3 ? 450 - i * 130 : 1000 + (i - 3) * 110, u = (s.T * .5 + i * .2) % 1; q.at(0, 0, h => h.mui(X, 640 - u * 260, X, 520 - u * 260, 1, { color: "#ff5a2e", w: 15 }), { alpha: nong * Math.sin(u * 3.14) }); }
          thanhNhienLieu(q, 570, -40, 320, 800, .28 + .72 * nong); g.save(); g.beginPath(); g.rect(622, -40, 216, 800); g.clip();
          if (v < 0) { q.nhan(730, 372, 235, 92, 92, { quay: s.T * .5, t: s.T }); } else { const e = out(clamp(v / .8)); q.quang(730, 372, 330, "#fff0a0", clamp(1.3 - v * .5)); q.nhan(730 - 22 * e, 372 - 150 * e, 92, 36, 66, { quay: 1 + v, mauP: "#35bfae", mauN: "#b8efe6", rung: 2 * clamp(1 - v) }); q.nhan(730 + 22 * e, 372 + 168 * e, 141, 56, 78, { quay: 2 + v, mauP: "#a77cf0", mauN: "#d9c8ff", rung: 2 * clamp(1 - v) }); q.no(730, 372, v / 1.1, "#ff9b2e", { r: 160 }); } g.restore();
          const lo = s.since("lo"), T0 = s.since(0), dich = s.since(0) - s.since("vo"), u = clamp(T0 / Math.max(.5, dich)), nhanh = clamp(T0 / Math.max(.3, T0 - lo)), X = v < 0 ? (lo < 0 ? mix(-160, 150, nhanh) : mix(150, 632, clamp(lo / Math.max(.5, dich - (T0 - lo))))) : mix(700, 330, out(clamp((v - .2) / .8))), Y = v < 0 ? 372 + (lo > 0 ? Math.sin(s.T * 7) * 12 * (1 - u) : 0) : mix(372, 250, out(clamp((v - .2) / .8))); if (lo < 0) q.vet(Array.from({ length: 8 }, (_, i) => [X - (7 - i) * 40, Y]), "#ffffff", 50);
          q.nv("n", X, Y, 62, s.T, { noi: s.say("no"), vui: v > 0 && v < 2 ? "sung" : "vui", nhin: v > 0 ? .6 : .8, gio: s.since(2) > 0 ? 1 : .2, bong: .001 }); if (v > 0) [[1040, 210], [1090, 520]].forEach(([a, b], i) => { const e = out(clamp(v / 1.1)); q.nv("n", mix(730, a, e), mix(372, b, e), 38, s.T, { tay: false, seed: i + 2, bong: .001, vui: "cuoi" }); });
          q.nhan_("nước", 200, 110, s.k(0, .4, .8), { size: 28 }); q.nhan_("thanh nhiên liệu", 1070, 110, s.k(0, .4, 1.4), { size: 28, chi: [880, 150] }); q.nhan_("uranium-235", 1080, 372, s.k(0, .4, 3) * (1 - s.on("vo", .15)), { size: 28, chi: [812, 372], dot: M.p }); q.nhan_("thanh nóng lên, đun nóng nước", 640, 654, s.k("nong", .4, .3), { size: 32, color: "#c8380f" });
        });
        if (x > 0) p.at(0, (x - 1) * 760, q => { q.nen(c, s.T, 3); q.ban(40, 610, 1200, 60, c); nhaMay(q, s.T, { den: 0 }); [[184, 420], [430, 380], [708, 309], [918, 308]].forEach(([a, b], i) => q.at(a, b, h => { h.circle(3, 6, 36, "rgba(40,20,60,.2)"); h.circle(0, 0, 36, "#ffffff"); h.text("?", 0, 18, { size: 50, weight: 700, color: M.do }); }, { scale: pop(s.k(3, .35, .3 + i * .25)) })); });
      },
    },
    { // 3. Chuỗi năng lượng
      music: "vui",
      beats: [
        ["ke", "Năng lượng hạt nhân biến thành nhiệt. Nhiệt tạo ra hơi nước. Hơi nước làm quay tua-bin. Tua-bin kéo máy phát, và ta có điện.", { cx: "hao" }], { cue: "e0", sfx: "cham", on: .03 }, { cue: "e1", sfx: "cham", on: .2 }, { cue: "e2", sfx: "cham", on: .56 }, { cue: "sang", sfx: ["dien", "ding"], on: .88, wait: .3 },
        ["ke", "Để ý hai vòng nước nhé. Chúng truyền nhiệt cho nhau, nhưng không trộn vào nhau."], { cue: "v1", sfx: "tich", on: .1 }, { cue: "v2", sfx: "tich", on: .5 },
        ["ke", "Còn đám trắng bay ra từ tháp làm mát chỉ là hơi nước ngưng tụ, không phải khói."], { cue: "hoi", sfx: "pop", on: .3 },
      ],
      draw(p, s, c) {
        p.ban(40, 610, 1200, 60, c); const vong = s.since("v1") > 0 && s.since(2) < 0 ? s.since("v2") > 0 ? 2 : 1 : 0; nhaMay(p, s.T, { den: s.on("sang", .3), vong });
        CHUOI.forEach(([w, mau], i) => { const k = s.k(["e0", "e1", "e2", "sang"][i], .4); p.nhan_(w, [160, 378, 572, 770][i], 684, k, { size: 32, color: "#ffffff", back: mau }); if (i) { const x = [0, 308, 522, 705][i]; p.mui(x - 46, 684, x, 684, clamp(k * 1.4), { color: c.ink, w: 9 }); } });
        p.nhan_("vòng 1: nước chạy qua lò", 300, 76, s.k("v1", .35) * (1 - s.on(2, .25)), { size: 27, color: "#c8380f" }); p.nhan_("vòng 2: hơi làm quay tua-bin", 720, 76, s.k("v2", .35) * (1 - s.on(2, .25)), { size: 27, color: "#0f6fc2" }); p.nhan_("hơi nước ngưng tụ, không phải khói", 880, 62, s.k("hoi", .4), { size: 28, chi: [1100, 250] });
      },
    },
    { // 4. Đông quá
      music: "hanh-dong",
      beats: [
        ["no", "Ơ, sao càng lúc càng đông bạn mình thế này?", { cx: "lo" }],
        ["ke", "Mỗi phân hạch lại sinh ra hai, ba neutron mới. Nếu để mặc, phản ứng sẽ tăng lên rất nhanh.", { cx: "nghiem" }], { cue: "bao", sfx: "bao-dong", on: .7, wait: .2 },
        ["ks", "Hạ thanh điều khiển xuống!", { cx: "ra" }], { cue: "ha", sfx: "can", wait: .8 },
        ["ke", "Thanh điều khiển làm gì với các neutron?", { cx: "hoi" }],
        { stop: "thanh", ask: "Muốn giảm công suất của lò, người ta hạ các thanh điều khiển xuống sâu hơn trong lõi lò. [Các thanh ấy làm gì với neutron?]", som: 2 },
      ],
      draw(p, s, c) {
        const q = clamp(s.t / 9), n = 10 + 46 * q ** 1.6, bao = s.since("bao") > 0 ? 1 : 0; if (bao && s.since("ha") < 0) p.fill(mo(M.do, .16 + .12 * Math.sin(s.T * 12)));
        p.at(20, 40, h => { loiLo(h, s.T, { sau: .04 + .12 * s.on("ha", .6), nong: .15 + .75 * q }); const D = neutronTrongLoi(h, s.T, n); D.forEach(([x, y], i) => { const u = (s.T * .7 + i * .37) % 1; if (i % 6 === 0 && u < .2) h.loe(x, y, u / .2, "#ffd23f", 40); }); });
        if (s.since(1) < .4) p.nv("n", 500, 420, 76, s.T, { noi: s.say("no"), vui: "sung", gio: .8, nhin: Math.sin(s.T * 3), bong: .001, k: 1 - s.on(1, .35) + .001 });
        dongHoCongSuat(p, 980, 400, .3 + .66 * q, bao); p.nguoi("ks", 1146, 420, 1.12, s.T, { vong: M.la, noi: s.say("ks"), vui: bao ? "sung" : "vui", k: s.k(1, .4, 2.2), nhin: -.7 }); p.nhan_("thanh điều khiển", 640, 40, s.k("ha", .4, .2) * (1 - s.on(3, .3)), { size: 28 });
      },
    },
    { // 5. Thanh điều khiển
      music: "vui",
      beats: [
        { cue: "xuong", sfx: "ep", gain: .6, wait: .5 },
        ["no", "Úi, nó nuốt mất mấy bạn mình rồi!", { cx: "hoang" }],
        ["ke", "Thanh điều khiển hấp thụ bớt neutron. Ít neutron hơn thì ít phân hạch hơn, và công suất giảm xuống."],
        ["ke", "Lò chạy ổn định khi mỗi phân hạch, tính trung bình, chỉ gây ra đúng một phân hạch tiếp theo.", { cx: "cham" }], { cue: "on", sfx: "ding", on: .86, wait: .4 }, { cue: "den", sfx: "dien", wait: .3 },
        ["hs", "Có điện rồi! Cảm ơn Nơ nha!", { cx: "reo" }],
      ],
      draw(p, s, c) {
        const d = s.on("den", .45), x = s.on("xuong", 1.6), q = 1 - .72 * smooth(clamp(s.since("xuong") / 6));
        if (d < 1) p.at(-d * 1300, 0, h => {
          h.at(20, 40, g => { loiLo(g, s.T, { sau: mix(.16, .66, x), nong: .15 + .72 * q }); const D = neutronTrongLoi(g, s.T, 10 + 46 * q); if (s.since("on") < 0) for (let i = 0; i < 4; i++) { const u = (s.T * 1.1 + i * .25) % 1, k = LOI.dk[i], y = LOI.y + 150 + ((i * 97 + Math.floor(s.T * 1.1 + i * .25) * 61) % 190) * x, x0 = k - 90; g.cau(mix(x0, k + 10, u), y, 11 * (1 - clamp((u - .8) / .2)), M.n); if (u > .82) g.loe(k + 17, y, (u - .82) / .18, "#9fd0ff", 30); } void D; });
          if (s.since(1) < .3) h.nv("n", 500, 440, 76, s.T, { noi: s.say("no"), vui: "lo", gio: .6, bong: .001, k: 1 - s.on(1, .3) + .001 }); dongHoCongSuat(h, 1010, 400, .24 + .72 * q); h.nhan_("hấp thụ neutron", 522, 676, s.k(1, .4, .8) * (1 - s.on(2, .3)), { size: 30 }); if (s.since(2) > 0) { h.nhan_("1 phân hạch → 1 phân hạch tiếp theo", 522, 676, s.k(2, .4, 2), { size: 30 }); h.nhan_("ổn định", 1010, 148, s.k("on", .4), { size: 30, color: "#ffffff", back: M.la }); }
        });
        if (d > 0) p.at((1 - d) * 1300, 0, h => { phongHoc(h, s.T); h.nguoi("hs", 420, 380, 1.7, s.T, { noi: s.say("hs"), vui: s.since(3) > .4 ? "vui" : "sung", nhin: .9 }); banHoc(h, s.T, 1); h.nv("n", 1010, 400, 82, s.T, { vui: "cuoi", gio: 1, nhin: -.6 }); });
      },
    },
    { // 6. Bệnh viện
      nen: NEN.bacha, music: "am-ap",
      beats: [
        ["ke", "Nhưng hạt nhân không chỉ làm ra điện. Mình ghé bệnh viện nhé.", { cx: "am" }],
        ["bs", "Tôi cần xem tim của bệnh nhân hoạt động ra sao, mà không phải mổ.", { cx: "diem" }],
        ["ke", "Bác sĩ tiêm một lượng rất nhỏ dược chất phóng xạ. Nó theo máu tới đúng chỗ cần xem, rồi phát ra tia gamma."], { cue: "tiem", sfx: "cham", on: .25 }, { cue: "toi", sfx: "ding", on: .72 },
        ["ke", "Máy dò đặt ở bên ngoài. Vì sao nó thấy được bên trong?", { cx: "hoi" }], { cue: "may", sfx: "can", on: .05 },
        { stop: "danhdau", ask: "Bác sĩ tiêm một lượng rất nhỏ dược chất phóng xạ vào người bệnh. Máy dò đặt bên ngoài cơ thể. [Vì sao máy thấy được bên trong?]", som: 2.5 },
      ],
      draw(p, s, c) {
        const chay = s.since("tiem") > 0 ? clamp(s.since("tiem") / Math.max(.5, s.since("tiem") - s.since("toi"))) : 0; giuongBenh(p, s.T, { tim: s.on("toi", .5), chay }); mayDo(p, 610, 338, s.k("may", .7));
        p.nguoi("bs", 166, 330, 1.35, s.T, { vong: M.xanh, noi: s.say("bs"), nhin: .8, k: s.k(0, .5, 1.4) }); const t = s.k("tiem", .4, -.7) * (1 - s.on("toi", .3)); if (t > 0) p.at(884, 396 - 10 * Math.sin(clamp(s.since("tiem") / .5) * 3.14), q => { q.rect(-11, -84, 22, 66, "#eaf5ff", { r: 6, line: "#8fb0cc", width: 3 }); q.rect(-8, -56 + 24 * clamp(s.since("tiem") / 1), 16, 36 - 24 * clamp(s.since("tiem") / 1), M.g, { r: 4 }); q.rect(-18, -92, 36, 9, "#5d6f94", { r: 4 }); q.rect(-4, -122 + 24 * clamp(s.since("tiem") / 1), 8, 40, "#8a97a8", { r: 3 }); q.rect(-1.6, -18, 3.2, 44, "#8a97a8"); }, { scale: pop(t), turn: .16 });
        p.nhan_("dược chất phóng xạ", 1060, 300, s.k("tiem", .4) * (1 - s.on("may", .3)), { size: 27, dot: M.g }); p.nhan_("tim", 760, 330, s.k("toi", .4) * (1 - s.on("may", .3)), { size: 27, chi: [612, 446] }); p.nhan_("máy dò tia γ", 930, 250, s.k("may", .4, .6) * (1 - s.on(3, .1, 3)), { size: 27, chi: [762, 318] });
      },
    },
    { // 7. Vì tia gamma xuyên được
      nen: NEN.bacha,
      beats: [
        ["ga", "Vì mình xuyên qua cơ thể, bay ra tới tận máy dò!", { cx: "khoe" }], { cue: "bay", sfx: "vut", on: .3 },
        ["ke", "Máy ghi lại rồi dựng thành hình. Chất hay dùng là technetium 99m. Chu kì bán rã của nó khoảng sáu giờ, nên giảm nhanh sau khi chụp."], { cue: "hinh", sfx: "ding", on: .12 },
        ["ke", "Còn khi chiếu những chùm tia mạnh và tập trung, người ta dùng chính bức xạ để tiêu diệt tế bào ung thư. Đó là xạ trị.", { cx: "am" }], { cue: "xt", sfx: "thinh", on: .82, gain: .6 },
      ],
      draw(p, s, c) {
        const e = s.on(2, .45, -.1);
        if (e < 1) p.at(-e * 1300, 0, q => {
          giuongBenh(q, s.T, { tim: 1 }); const b = s.since("bay"); if (b > 0) for (let i = 0; i < 5; i++) { const x = 548 + i * 22, u = clamp(b / .5 - i * .1); q.wave(588, 440, mix(588, 510 + i * 50, u), mix(440, 356, u), M.g, { amp: 7, width: 6, phase: s.T * -24 + i, length: 18 }); void x; } mayDo(q, 610, 338);
          q.at(180, 330 + Math.sin(s.T * 3) * 8, h => { h.quang(0, 0, 160, M.g, .8); h.hinh(g => { for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.283, r = 84 * (1 + .1 * Math.sin(a * 9 + s.T * 9)); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }, h.toa(0, 0, 96, ["#fff3b0", "#ffcf3a", "#f0a01e"], -26, -34)); h.tay(0, 0, 84, s.T, { gio: s.who === "ga" ? [0, 1] : .1 }); h.mat(0, 0, 82, s.T, { noi: s.say("ga"), nhin: .6 }); }); q.nhan_("tia γ", 180, 470, 1, { size: 28 });
          manHinh(q, 1092, 208, h => { h.quang(0, 4, 90, M.g, .9); h.hinh(g => { g.moveTo(0, 52); g.bezierCurveTo(-80, 0, -48, -60, 0, -22); g.bezierCurveTo(48, -60, 80, 0, 0, 52); }, h.toa(0, 0, 70, ["#ffffff", "#ffd23f", "#ff7a2e"])); }, s.k("hinh", .5)); q.nhan_("technetium-99m", 1096, 414, s.k(1, .4, 1.9), { size: 28 }); q.nhan_("T khoảng 6 giờ", 1096, 474, s.k(1, .4, 3.4), { size: 28, color: "#c8283a" });
        });
        if (e > 0) p.at((1 - e) * 1300, 0, q => { const k = s.k(2, .8, .6), chet = s.on("xt", .7); q.at(640, 380, h => { h.bong(0, 236, 230, .2); h.cau(0, 0, 220, "#ffc9ac", { dark: .12 }); for (let i = 0; i < 9; i++) { const a = i * .698 + s.T * .16, x = Math.cos(a), y = Math.sin(a); h.g.save(); h.g.globalAlpha *= k; h.hinh(g => { g.moveTo(x * 560 - y * 26, y * 560 + x * 26); g.lineTo(x * 560 + y * 26, y * 560 - x * 26); g.lineTo(y * 13, -x * 13); g.lineTo(-y * 13, x * 13); g.closePath(); }, mo(M.g, .5)); h.wave(x * 540, y * 540, x * 40, y * 40, "#f59a1e", { amp: 6, width: 5, phase: s.T * 20 }); h.g.restore(); } h.quang(0, 0, 90, "#ffffff", .8 * k); khuan(h, 0, 0, 50 * (1 - .55 * chet), s.T, { vui: "lo", a: 1 - .6 * chet }); }); q.nhan_("khối u", 900, 560, s.k(2, .4, .8), { size: 30, chi: [676, 412] }); q.nhan_("xạ trị", 640, 78, s.k("xt", .5), { size: 58 }); });
      },
    },
    { // 8. Quả xoài
      nen: NEN.cat, music: "vui",
      beats: [
        ["xoai", "Tôi là Xoài. Tôi sắp được xuất khẩu!", { cx: "khoe" }],
        ["vk", "Cho tụi này đi ké với!", { cx: "goi" }],
        ["ke", "Trên vỏ xoài có nấm mốc và vi khuẩn. Người ta cho xoài đi qua phòng chiếu tia gamma."], { cue: "chay", sfx: "nuoc", on: .55, wait: 1 }, { cue: "chieu", sfx: ["bip", "dien"], wait: .7 },
        ["vk", "Á á á!", { cx: "hoang" }], { cue: "ra", sfx: "pop", wait: .7 },
        ["xoai", "Khoan. Vậy tôi có thành chất phóng xạ luôn không?", { cx: "lo" }],
        { stop: "chieuxa", ask: "Quả xoài vừa đi qua phòng chiếu tia γ để diệt nấm mốc và vi khuẩn. [Quả xoài có trở thành chất phóng xạ không?]", som: 1 },
      ],
      draw(p, s, c) {
        const a = s.on("chay", Math.max(.8, s.since("chay") - s.since("chieu") > 0 ? s.since("chay") - s.since("chieu") : 1.4)), b = s.on("ra", .9), X = mix(mix(280, 640, a), 1010, b), chieu = s.since("chieu"), dong = (a > 0 && a < 1) || (b > 0 && b < 1); bangChuyen(p, 556, s.T, dong ? s.T * 170 : 0);
        const veXoai = q => { xoai(q, X, 456, 84, s.T, { noi: s.say("xoai"), gio: s.who === "xoai" ? .9 : .1, vui: chieu > 0 && b < 1 ? "sung" : s.since(4) > 0 ? "lo" : "vui", k: s.k(0, .45, -.3) }); [[-62, -54, 25], [66, -26, 22], [-70, 34, 21], [52, 52, 24], [4, -92, 20]].forEach(([x, y, r], i) => { const d = clamp((chieu - .15 - i * .1) / .5); if (d < 1) khuan(q, X + x + (d > 0 ? Math.sin(s.T * 50) * 4 : 0), 456 + y - d * 40, r * (1 - .5 * d), s.T + i, { noi: s.say("vk"), a: 1 - d, vui: d > 0 ? "sung" : "gian", k: s.k(1, .35, i * .1) }); }); };
        buongChieu(p, 640, 556, s.T, chieu > 0 && b < .2 ? 1 : 0, a > .25 && b < .3 ? veXoai : undefined); if (!(a > .25 && b < .3)) veXoai(p); p.nhan_("nguồn cobalt-60, tia γ", 640, 132, s.k(2, .4, 2.6) * (1 - s.on(4, .2)), { size: 28 }); p.nhan_("nấm mốc, vi khuẩn", 270, 262, s.k(2, .4, .3) * (1 - s.on("chay", .2)), { size: 28, chi: [236, 396] });
      },
    },
    { // 9. Bị chiếu khác với nhiễm
      nen: NEN.cat,
      beats: [
        ["ke", "Không đâu. Xoài chỉ bị tia đi xuyên qua, chứ không nhận thêm chất phóng xạ nào.", { cx: "am" }], { cue: "khong", sfx: "ding", on: .06 },
        ["ke", "Cũng như bạn chụp X-quang xong, bạn đâu có phát ra tia X.", { cx: "treu", say: "Cũng như bạn chụp ích-quang xong, bạn đâu có phát ra tia ích." }],
        ["xoai", "Hú hồn!", { cx: "phao" }],
      ],
      draw(p, s, c) {
        p.ban(100, 580, 1080, 74, c); xoai(p, 290, 440, 118, s.T, { noi: s.say("xoai"), vui: s.since(2) > 0 ? "cuoi" : "vui", gio: s.since(2) > 0 ? 1 : .1 }); p.chu("Không!", 290, 190, s.k("khong", .5), { size: 116, color: "#c8283a" });
        [["bị chiếu xạ", "tia đi xuyên qua rồi hết", 760, M.la, 1.2], ["nhiễm phóng xạ", "chất phóng xạ bám vào, ở lại", 1050, M.do, 2.6]].forEach(([t1, t2, x, mau, d], i) => { const k = s.k(0, .45, d); if (k <= 0) return; p.at(x - 40, 352, q => { q.rect(-128 + 5, -168 + 10, 256, 340, "rgba(40,20,60,.16)", { r: 24 }); q.rect(-128, -168, 256, 340, "#ffffff", { r: 24 }); q.rect(-128, -168, 256, 64, mau, { r: 24 }); q.rect(-128, -128, 256, 24, mau); q.text(t1, 0, -124, { size: 29, weight: 700, color: "#ffffff" }); q.cau(0, -10, 50, "#ffb53a"); if (i) for (let j = 0; j < 9; j++) { const a = j * .7 + 0.3, r = 32 + (j % 3) * 9; q.cau(Math.cos(a) * r, -10 + Math.sin(a) * r, 8, "#7dd63f"); } else { const u = (s.T * .9) % 1; for (const y of [-34, -10, 14]) q.wave(-112, y, 112, y, M.g, { amp: 5, width: 5, phase: s.T * -22, length: 18 }); void u; q.cau(0, -10, 50, "#ffb53a", { a: .55 }); } q.text(t2.split(", ")[0].length > 24 ? t2 : t2.split(", ")[0], 0, 100, { size: 22, weight: 700, color: M.ink, max: 232 }); if (t2.includes(", ")) q.text(t2.split(", ")[1], 0, 130, { size: 22, weight: 700, color: M.ink }); q.text(i ? "xoài không bị" : "xoài chỉ bị thế này", 0, 158, { size: 19, weight: 600, color: "#6b7890" }); }, { scale: pop(k) }); }); p.chu("≠", 866, 380, s.k(0, .4, 2.4), { size: 90, color: c.ink });
      },
    },
    { // 10. Hai mặt
      tuNen: true, music: "am-ap", tail: 4.2,
      beats: [
        ["ke", "Hạt nhân giúp ta nhiều việc. Nhà máy điện hạt nhân thải rất ít khí nhà kính khi vận hành."], { cue: "loi", sfx: "cham", on: .62 },
        ["ke", "Nhưng nó đòi hỏi an toàn rất nghiêm ngặt, và chất thải phóng xạ phải được cất giữ rất lâu.", { cx: "nghiem" }], { cue: "at", sfx: "cham", on: .3 }, { cue: "ct", sfx: "cham", on: .72 },
        ["ke", "Có nên xây một nhà máy như thế ở gần nơi bạn sống? Ở lớp, bạn sẽ ngồi vào ghế hội đồng và bảo vệ ý kiến của mình.", { cx: "hoi" }],
        ["no", "Xong việc rồi! Nhớ tắt đèn khi ra khỏi phòng nha!", { cx: "treu" }], { cue: "ket", sfx: "tada", wait: .2 },
      ],
      draw(p, s, c) {
        phongCanh(p, s.T, { nhamay: s.k(0, .8, .5) }); p.nhan_("ít khí nhà kính khi vận hành", 380, 236, s.k("loi", .4), { size: 30, color: "#ffffff", back: M.la }); p.nhan_("an toàn nghiêm ngặt", 380, 312, s.k("at", .4), { size: 30, color: "#ffffff", back: M.dat }); p.nhan_("cất giữ chất thải rất lâu", 380, 388, s.k("ct", .4), { size: 30, color: "#ffffff", back: M.do }); p.chu("Có nên xây không?", 640, 130, s.k(2, .6, .3), { size: 96, color: "#0e2f57" });
        if (s.since(3) > -.2) p.nv("n", 640, 560, 88, s.T, { noi: s.say("no"), gio: [.1, 1], k: s.k(3, .45, -.2) }); phaoGiay(p, s.k("ket", 2.6)); ketPhim(p, s.on("ket", .6, 1), c, "Chuyến đi của Nơ", ["Bài 24. Công nghiệp hạt nhân", "Hình đã giản lược, không theo tỉ lệ. Nhà máy vẽ theo sơ đồ lò nước áp lực.", "Giọng đọc tổng hợp VoxCPM2 (giấy phép Apache-2.0). Nhạc và tiếng động do nhóm tạo bằng mã."]);
      },
    },
  ],
};
function mixMau(a, b, k) { const x = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), y = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return `#${x.map((v, i) => Math.round(mix(v, y[i], clamp(k))).toString(16).padStart(2, "0")).join("")}`; }
void denPha;
