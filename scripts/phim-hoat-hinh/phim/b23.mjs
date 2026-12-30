/** Bài 23. Hiện tượng phóng xạ. Sự kiện năm 1896 và 1898 có thật, lời thoại do nhóm sáng tác. Độ dài 7 đến 9 phút theo Bảng 3 của giảng viên hướng dẫn. */
import { M, NEN, W, clamp, mix, mo, out, pop, rng, sang, smooth } from "../khoi.mjs";
import { de, deBai } from "../de-bai.mjs";
import { DUA, bang, bangHat, chuoiQua, dongHoTron, duongDua, haiBan, hinhNguoi, khanGia, khungDoThi, kinhAnh, loMau, lua, manHinh, mayDem, mayEp, muoiUran, phongBec, tiaSang, trumKhan, xucXac } from "../dung-cu.mjs";
import { ketPhim, phaoGiay, theLat } from "../chung.mjs";
const HA = NEN.bacha, TOI = NEN.toi, DEM = NEN.dem, BI = { A: 90, Z: 38 }, CON = { A: 86, Z: 36, mau: "#2f9fc4", mauP: "#45b9dd", mauN: "#c9ecf7" };
/** Đời sống của 800 hạt nhân, tính bằng chu kì. Chọn lượt chạy có số còn lại gần quy luật để số hiện trên phim dễ theo dõi. */
const LUOT = (() => { for (let seed = 1; ; seed++) { const r = rng(seed), L = Array.from({ length: 800 }, () => -Math.log2(1 - r())), n = t => L.filter(x => x > t).length; if (Math.abs(n(1) - 400) < 12 && Math.abs(n(2) - 200) < 8 && Math.abs(n(3) - 100) < 6 && Math.abs(n(4) - 50) < 5) return L; } })();
const BANG = { x: 74, y: 156, w: 800, h: 440 };
const bi = (p, s, x, y, r, o = {}) => p.nv("nn", x, y, r, s.T, { ...BI, noi: s.say("bi"), ...o });

/** Hai ví dụ tìm hạt nhân con, ghi trọn đề. */
const VI_DU = [
  de("Hạt nhân uranium-238 phóng xạ α. [Hạt nhân con có số khối và số proton bằng bao nhiêu? Đó là hạt nhân nào?] Cho biết {Z = 88} là radium~(Ra), {Z = 90} là thorium~(Th)."),
  de("Hạt nhân strontium-90 phóng xạ β⁻. [Hạt nhân con có số khối và số proton bằng bao nhiêu? Đó là hạt nhân nào?] Cho biết {Z = 37} là rubidium~(Rb), {Z = 39} là yttrium~(Y)."),
], KHUNG = { x: 60, y: 22, w: 1160, size: 34 };
export const film = {
  code: "B23", muc: ["", "Trời âm u ở Paris", "Tấm kính ảnh bị đen", "Gặp Bi, hạt nhân phóng xạ", "Nung nóng, làm lạnh, ép", "Phân rã là gì?", "Gieo xúc xắc mỗi giây", "Tám trăm hạt", "Mỗi chu kì còn một nửa", "Mỗi đồng vị một nhịp", "Đường cong phân rã", "Đếm phân rã", "Độ phóng xạ", "Chuối cũng phóng xạ", "Ba tia chạy đua", "Ba tia lộ mặt", "Tách ba tia bằng điện trường", "Khi tia α lọt vào cơ thể", "Hạt nhân con là ai?", "Biển báo và ba nguyên tắc", "Gom lại"], title: "Bí mật trong ngăn kéo", nen: HA, poster: [7, "chay", 2.4],
  scenes: [
    { music: "bi-an", nen: TOI, lead: .3, tail: .4, beats: [{ cue: "ten", sfx: "mo-man", wait: 2.9 }],
      draw(p, s) { const k = s.k("ten", .7, .1); p.quang(930, 380, 360, "#ff8f7d", .55 * k); for (let i = 0; i < 3; i++) { const u = (s.T * .3 + i / 3) % 1; p.net(g => g.arc(930, 380, 150 + u * 240, 0, 7), mo("#ff9f8c", .6 * (1 - u) * k), 4); } bi(p, s, 930, 380, 132, { k, nhin: -.6, gio: [0, .9] }); p.chu("Bí mật", 80, 320, s.k("ten", .6, .4), { size: 124, color: "#ffffff", align: "left" }); p.chu("trong ngăn kéo", 80, 432, s.k("ten", .6, .6), { size: 92, color: "#ffd86b", align: "left" }); p.nhan_("Bài 23. Hiện tượng phóng xạ", 300, 512, s.k("ten", .4, 1), { size: 30 }); },
    },
    { // 1. Paris 1896
      tuNen: true, nen: { ...HA, bg: "#a9cfc3" }, lead: .5, shake: ["dong"],
      beats: [
        { cue: "ten", sfx: "mua", gain: .8, wait: .4 },
        ["ke", "Paris, tháng hai năm 1896. Trời âm u suốt mấy ngày liền.", { cx: "mo" }],
        ["bec", "Lại không có nắng! Thí nghiệm của tôi thế là hỏng rồi.", { cx: "buc" }],
        ["ke", "Đây là nhà vật lí Henri Becquerel. Ông nghi rằng muối uranium phơi nắng xong sẽ phát ra một loại tia lạ."],
        ["ke", "Ông bọc kín một tấm kính ảnh trong giấy đen, rồi đặt muối uranium lên trên."], { cue: "boc", sfx: "pop", on: .16 }, { cue: "muoi", sfx: "can", on: .72 },
        ["bec", "Không có nắng thì cất tạm vào ngăn kéo vậy.", { cx: "buon" }], { cue: "keo", wait: .55 }, { cue: "dong", sfx: "cua", wait: .8 },
      ],
      draw(p, s) {
        const d = s.since("dong"), keo = s.on("keo", .4) * (1 - clamp(d / .16)); phongBec(p, s.T, { keo }); const vao = s.on("keo", .45, .12); if (vao < 1) p.at(980, mix(462, 590, vao), q => { const b = s.k("boc", .5); if (b > 0) kinhAnh(q, 0, 0, .42 * pop(b), { boc: s.on("boc", .4, .7) }); muoiUran(q, 0, -44, .7, s.k("muoi", .4)); }, { scale: 1 - .3 * vao, alpha: 1 - clamp(vao * 1.6 - .6) });
        p.nguoi("bec", 250, 400, 1.95, s.T, { vong: M.tim, noi: s.say("bec"), vui: s.since(1) > 0 && s.since(2) < 0 ? "lo" : "vui", nhin: s.since(3) > 0 ? .9 : .4 }); p.chu("Paris, 1896", 250, 142, s.k(0, .5, .3) * (1 - s.on(1, .3)), { size: 74, color: "#17463c" }); p.nhan_("Henri Becquerel", 250, 632, s.k(2, .4, .5), { size: 28 });
        p.nhan_("tấm kính ảnh bọc giấy đen", 1000, 372, s.k("boc", .4, 1.2) * (1 - s.on("keo", .2)), { size: 24 }); p.nhan_("muối uranium", 1160, 424, s.k("muoi", .4, .4) * (1 - s.on("keo", .2)), { size: 24, chi: [1010, 418] });
      },
    },
    { // 2. Rửa ảnh
      nen: { bg: "#4a2430", deep: "#36161f", light: "#6b3440", pale: "#e8b9b9", ink: "#ffe9e4" }, shake: ["hien"],
      beats: [
        ["ke", "Vài ngày sau, ông vẫn đem tấm kính đi rửa. Ông đoán chắc chỉ hiện ra một vệt mờ."], { cue: "trong", sfx: "trong", wait: 1.5 }, { cue: "hien", sfx: "thinh", wait: .35 },
        ["bec", "Cái gì thế này? Đậm như vậy ư?", { cx: "sung" }],
        ["ke", "Khoan đã. Trong ngăn kéo tối om. Không có nắng, cũng không có đèn.", { cx: "bi" }],
        ["ke", "Vậy cái gì đã làm đen tấm kính ảnh?", { cx: "hoi" }],
        { stop: "tuphat", ask: "Tấm kính ảnh bọc kín trong giấy đen, nằm cùng muối uranium trong ngăn kéo tối, không có nắng, không có đèn. [Cái gì đã làm đen tấm kính ảnh?]", tu: -2 },
      ],
      draw(p, s, c) {
        p.quang(860, 80, 460, "#ff5a4a", .4 + .05 * Math.sin(s.T * 9)); p.net(g => { g.moveTo(860, 0); g.lineTo(860, 52); }, "#2a1016", 6); p.cau(860, 72, 24, "#ff6a5a"); p.ban(110, 612, 1060, 62, c); const h = s.since("hien"); p.at(840, 402, q => kinhAnh(q, 0, 0, 1.28, { den: h > 0 ? clamp(h / .5) : .1 * s.on("trong", 1.4) }), { turn: h > 0 && h < .6 ? Math.sin(h * 40) * .02 : 0 });
        p.nguoi("bec", 270, 410, 1.85, s.T, { vong: "#c8566a", noi: s.say("bec"), vui: h > 0 ? "sung" : "vui", nhin: .8 }); p.nhan_("không có nắng", 1120, 244, s.k(2, .35, 1.4), { size: 26 }); p.nhan_("không có đèn", 1126, 306, s.k(2, .35, 2.2), { size: 26 });
      },
    },
    { // 3. Chui vào hạt nhân
      nen: DEM, music: "vui",
      beats: [
        ["ke", "Chính là muối uranium. Nó tự phát ra bức xạ mà mắt không nhìn thấy, không cần ai chiếu sáng, không cần ai kích thích.", { cx: "nga" }],
        ["ke", "Hai năm sau, vợ chồng Marie và Pierre Curie tìm thêm hai nguyên tố như thế, polonium và radium. Họ gọi hiện tượng này là phóng xạ."], { cue: "curie", sfx: "pop", on: .08 }, { cue: "px", sfx: "ding", on: .84 },
        ["ke", "Muốn biết vì sao, ta phải chui thật sâu vào trong, vào tận hạt nhân.", { cx: "bi" }], { cue: "zoom", sfx: "vut", on: .55 }, { cue: "bi", sfx: ["nay", "pop"], wait: .35 },
        ["bi", "Chào các bạn! Mình là Bi, một hạt nhân phóng xạ.", { cx: "hao" }],
        ["bi", "Nhìn tròn trịa vậy thôi, chứ bên trong mình chật chội lắm. Nên mình không bền.", { cx: "treu" }],
        ["ke", "Hạt nhân nào quá nặng, hoặc thừa proton, thừa neutron thì dễ mất cân bằng. Sớm muộn gì nó cũng phải biến đổi."], { cue: "lech", sfx: "tich", on: .2 },
      ],
      draw(p, s, c) {
        const z = s.since("zoom"), b = s.since("bi"), cu = s.on("curie", .45) * (1 - s.on(2, .4));
        if (b < 0) { const v = z > 0 ? 1 + 16 * smooth(clamp(z / .9)) ** 2 : 1; p.may(mix(640, 640, 0), mix(360, 372, clamp(z)), v, q => { const x = mix(640, 300, cu), k = s.k(0, .6); for (let i = 0; i < 14; i++) { const a = i * .449 + .2, d = 120 + ((s.T * 130 + i * 47) % 240); q.at(0, 0, h => h.net(g => { g.moveTo(x + Math.cos(a) * d, 350 + Math.sin(a) * d * .8); g.lineTo(x + Math.cos(a) * (d + 42), 350 + Math.sin(a) * (d + 42) * .8); }, "#c9d6ff", 4.5, { dash: [9, 10] }), { alpha: k * (1 - (d - 120) / 240) }); } muoiUran(q, x, 410, 2.1, k); }); p.nhan_("bức xạ: mắt không nhìn thấy", 640, 610, s.k(0, .4, 2) * (1 - s.on("curie", .2)), { size: 30 }); if (cu > 0) { p.nguoi("mari", 860, 340, 1.75, s.T, { vong: M.la, k: cu, nhin: -.6 }); p.nhan_("Marie Curie, 1898", 860, 556, cu, { size: 28 }); p.chu("Phóng xạ", 640, 680, s.k("px", .5) * cu, { size: 92, color: "#ffd86b" }); } if (z > .55) { p.g.globalAlpha = clamp((z - .55) / .35); p.fill("#101a44"); p.g.globalAlpha = 1; } return; }
        p.quang(640, 370, 380, "#ff8f7d", .5); const l = s.since("lech"); bi(p, s, 640, 370, 146, { k: s.k("bi", .5), gio: s.since(3) > 0 && s.since(4) < 0 ? [0, 1] : .1, rung: s.since(4) > 0 ? 1.4 : .4, vui: s.since(4) > 0 ? "lo" : "vui", nghieng: l > 0 ? Math.sin(l * 2.6) * .1 : 0 }); p.nhan_("Bi, hạt nhân phóng xạ", 640, 612, s.k(3, .4, .8), { size: 30 }); p.nhan_("quá nặng", 250, 260, s.k("lech", .35), { size: 30 }); p.nhan_("thừa proton", 240, 370, s.k("lech", .35, .7), { size: 30, dot: M.p }); p.nhan_("thừa neutron", 1050, 310, s.k("lech", .35, 1.3), { size: 30, dot: M.n });
      },
    },
    { // 4. Thử thách
      beats: [
        ["ke", "Thử làm khó Bi xem sao. Đun thật nóng nhé!", { cx: "treu" }], { cue: "lua", sfx: "lua", wait: .55 }, ["bi", "Mặc kệ!", { cx: "thach", gap: .4 }],
        ["ke", "Hay là cho vào tủ đông?", { cx: "treu" }], { cue: "bang", sfx: "bang", wait: .6 }, ["bi", "Cũng mặc kệ luôn!", { cx: "thach", gap: .4 }],
        ["ke", "Ép thật mạnh thì sao?", { cx: "treu" }], { cue: "ep", sfx: "ep", wait: .95 }, ["bi", "Vẫn mặc kệ nha!", { cx: "thach", gap: .4 }],
        { cue: "het", sfx: "pop", wait: .1 },
        ["ke", "Nhiệt độ, áp suất, ánh sáng đều không làm Bi phân rã nhanh hơn hay chậm hơn."],
        ["ke", "Tính chất ấy gọi là tự phát.", { cx: "nga" }], { cue: "chu", sfx: "ding", on: .55, wait: .8 },
      ],
      draw(p, s, c) {
        const L = s.since("lua") > 0 && s.since(2) < .3 ? 1 : 0, B = s.since("bang") > 0 && s.since(4) < .3 ? 1 : 0, E = s.since("ep") > 0 && s.since("het") < 0 ? 1 : 0, het = s.on("het", .4), x = mix(640, 360, het);
        if (L) p.g.globalAlpha = s.k("lua", .4), p.fill("#ffb98a"), p.g.globalAlpha = 1; if (B) p.g.globalAlpha = s.k("bang", .4), p.fill("#bfe6ff"), p.g.globalAlpha = 1; p.ban(200, 590, 880, 66, c);
        if (L) lua(p, 640, 600, 420, s.T, s.k("lua", .4) * 1.5); const nen_ = E ? .14 * s.on("ep", .7) : 0; bi(p, s, x, 410, 128, { vui: s.who === "bi" ? "cuoi" : L || B || E ? "gian" : "vui", gio: s.who === "bi" ? 1 : .1, sx: 1 + nen_ * .8, sy: 1 - nen_, nhin: het > 0 ? .5 : 0 }); if (L) lua(p, 640, 640, 460, s.T + 3, s.k("lua", .4)); if (B) bang(p, 640, 410, 150, s.k("bang", .5), s.T); if (E) mayEp(p, 640, 410, 112, s.k("ep", .8));
        [["nhiệt độ", 0], ["áp suất", .55], ["ánh sáng", 1.1]].forEach(([w, d], i) => { const k = s.k(6, .35, d) * (1 - s.on("chu", .2)); if (k <= 0) return; p.nhan_(w, 830, 250 + i * 96, k, { size: 38 }); p.at(1010, 250 + i * 96, q => { q.net(g => { g.moveTo(-20, -20); g.lineTo(20, 20); g.moveTo(20, -20); g.lineTo(-20, 20); }, M.do, 13); }, { scale: pop(s.k(6, .3, d + .4)) }); }); p.chu("Tự phát", 860, 400, s.k("chu", .5), { size: 150, color: c.ink });
      },
    },
    { // 5. Mẹ và con
      shake: ["bung"],
      beats: [
        ["ke", "Nhưng phân rã là gì? Nhìn bạn đứng cạnh Bi nhé."], { cue: "rung", sfx: "ep", gain: .5, wait: .9 }, { cue: "bung", sfx: "bup", wait: .9 },
        ["ke", "Hạt nhân mẹ vừa phóng ra một hạt, rồi biến thành một hạt nhân khác. Ta gọi đó là hạt nhân con."],
        ["bi", "Ơ, bạn mình đổi tên luôn rồi hả?", { cx: "sung" }],
        ["ke", "Đúng vậy. Số proton đã thay đổi, nên nó thành nguyên tố khác."],
        ["bi", "Thế bao giờ thì tới lượt mình?", { cx: "lo" }],
        ["ke", "Câu này hay đấy. Về riêng Bi, ta nói trước được điều gì?", { cx: "hoi" }],
        { stop: "mothat", ask: "Bi là một hạt nhân phóng xạ chưa phân rã. [Về riêng hạt nhân Bi, ta nói trước được điều gì?]" },
      ],
      draw(p, s, c) {
        p.ban(150, 590, 980, 70, c); const b = s.since("bung"), g = s.since("rung"); bi(p, s, 390, 410, 118, { nhin: .8, vui: b > 0 && b < 2.2 ? "sung" : s.who === "bi" ? "lo" : "vui", gio: b > 0 && b < 1.4 ? 1 : .1 });
        if (b < 0) p.nv("nn", 850, 410, 118, s.T, { ...BI, seed: 5, vui: g > 0 ? "lo" : "vui", rung: g > 0 ? 5 : .4, nhin: -.4 }); else { const e = out(clamp(b / .9)); if (b < 1) p.vet(Array.from({ length: 10 }, (_, i) => { const u = Math.max(0, e - (9 - i) * .05); return [mix(870, 1330, u), mix(380, 120, u)]; }), M.p, 26); if (b < 1) p.nhan(mix(870, 1330, e), mix(380, 120, e), 4, 2, 34, { quay: s.T * 5 }); p.no(850, 410, b / .8, "#ff9b2e", { r: 220 }); p.nv("nn", 850 - 26 * Math.sin(clamp(b / .5) * 3.14), 410, 112, s.T, { ...CON, seed: 5, vui: b < 1.4 ? "sung" : "vui", nhin: -.5 }); }
        p.nhan_("hạt nhân mẹ", 850, 626, s.k(0, .4, .7) * (1 - s.on("bung", .15)), { size: 28 }); p.nhan_("hạt nhân con", 850, 626, s.k(1, .4, 1.9), { size: 28, color: "#0f6f94" }); p.nhan_("Bi", 390, 626, s.k(0, .4, .3), { size: 28 });
      },
    },
    { // 6. Xúc xắc
      nen: TOI, shake: ["g1", "g2", "g3"],
      beats: [
        ["ke", "Không ai biết trước cả. Bi không biết, mà máy tính mạnh nhất cũng không biết.", { cx: "bi" }],
        ["ke", "Hãy tưởng tượng mỗi giây, Bi lại gieo một con xúc xắc có rất nhiều mặt. Trúng mặt đỏ thì phân rã.", { cx: "hao" }], { cue: "g1", sfx: "thinh", gain: .5, wait: .62 }, ["bi", "Hên quá, chưa trúng!", { cx: "phao" }],
        { cue: "g2", sfx: "thinh", gain: .5, wait: .62 }, ["bi", "Lại chưa trúng!", { cx: "phao" }], { cue: "g3", sfx: "thinh", gain: .5, wait: .62 }, ["bi", "Vẫn chưa trúng nè!", { cx: "reo" }],
        ["ke", "Xúc xắc không nhớ những lần gieo trước. Bi đã sống một phút hay một nghìn năm, thì giây tiếp theo, khả năng phân rã vẫn y như nhau.", { cx: "cham" }],
        ["ke", "Khả năng phân rã trong mỗi giây ấy gọi là hằng số phóng xạ, kí hiệu là lambda.", { cx: "cham" }], { cue: "lam", sfx: "ding", on: .82 },
        ["ke", "Thời điểm phân rã của từng hạt là ngẫu nhiên. Ta chỉ nói được xác suất.", { cx: "nga" }], { cue: "chu", sfx: "ding", on: .45, wait: .6 },
      ],
      draw(p, s, c) {
        p.ban(110, 600, 1060, 62, c); const G = ["g1", "g2", "g3"].map(k => s.since(k)).filter(v => v >= 0), g = G.length ? Math.min(...G) : -1, con = s.on("lam", .4); bi(p, s, 340, 410, 126, { vui: s.who === "bi" ? "cuoi" : g >= 0 && g < .6 ? "lo" : "vui", gio: g >= 0 && g < .3 ? [0, 1] : s.who === "bi" ? 1 : .1, nhin: .7 });
        manHinh(p, 860, 360, q => { for (let i = 0; i < 5; i++) q.rect(-112, -66 + i * 30, 60 + 110 * Math.abs(Math.sin(s.T * 2.3 + i * 1.7)), 10, mo("#7ad8ff", .3), { r: 5 }); q.text("?", 0, 46, { size: 140, weight: 700, color: "#ffd86b" }); }, s.k(0, .45, 1.9) * (1 - s.on(1, .3, 1.1)));
        const k = s.k(1, .5, 1.6) * (1 - con); if (k > 0) { const u = g >= 0 ? clamp(g / .6) : 1, y = 390 - Math.abs(Math.sin(u * 6.28)) * 150 * (1 - u); p.at(860, 0, q => xucXac(q, 0, y, 138, g >= 0 && g < .6 ? u * 12 : .2, g < 0 || g < .55 ? "?" : "không"), { scale: 1, alpha: clamp(k * 2) }); }
        p.nhan_("không nhớ lần gieo trước", 860, 610, s.k(5, .4, .6) * (1 - s.on("lam", .2)), { size: 28 }); if (con > 0) { p.chu("λ", 850, 340, s.k("lam", .5) * (1 - s.on("chu", .25)), { size: 250, color: "#ffd86b", font: "BVP" }); p.nhan_("khả năng phân rã trong mỗi giây", 850, 440, s.k("lam", .4, .3) * (1 - s.on("chu", .25)), { size: 30 }); } p.chu("Ngẫu nhiên", 850, 400, s.k("chu", .5), { size: 140, color: "#ffffff" });
      },
    },
    { // 7. 800 hạt
      nen: DEM,
      beats: [
        ["ke", "Một hạt thì chịu. Nhưng nếu có tám trăm hạt thì sao?", { cx: "hoi" }], { cue: "dong", sfx: "len", wait: .5 }, ["bi", "Ôi chao, đông vui quá!", { cx: "reo" }],
        ["ke", "Mỗi chấm sáng là một hạt chưa phân rã. Bấm giờ!", { cx: "gap" }], { cue: "chay", sfx: "ran", wait: 5 }, { cue: "dung", sfx: "ding", wait: .2 },
        ["ke", "Dừng lại! Còn khoảng bốn trăm hạt.", { cx: "ra" }],
        ["ke", "Khoảng thời gian để số hạt còn lại một nửa gọi là chu kì bán rã, kí hiệu là T.", { cx: "cham" }],
        ["ke", "Bây giờ ta sẽ chạy thêm đúng một chu kì nữa. Nhưng đoán trước đã: còn khoảng bao nhiêu hạt?", { cx: "hoi" }],
        { stop: "nuaconlai", ask: "Ban đầu có {800 hạt} nhân phóng xạ. Sau một chu~kì bán~rã còn khoảng {400 hạt}. [Sau thêm đúng một chu~kì bán~rã nữa, còn khoảng bao nhiêu hạt?]", thu: .84 },
      ],
      draw(p, s) {
        if (s.since("dong") < 0) { bi(p, s, 640, 390, 150, { vui: "lo" }); return; } const t = clamp(s.since("chay") / 5), con = bangHat(p, LUOT, t, { ...BANG, k: s.k("dong", .5), nhay: s.since("chay") < 5 ? 1 : 0 }); phuDem(p, s, con, t); p.nhan_("mỗi chấm sáng là một hạt chưa phân rã", 474, 92, s.k(2, .4) * (1 - s.on("dung", .2)), { size: 27 }); p.the([["T", M.do], [": thời gian để còn một nửa", M.ink]], 474, 92, s.k(4, 1, .6) * (1 - s.on(5, .2)), { size: 34, pad: 26 });
      },
    },
    { // 8. Chu kì thứ hai
      nen: DEM, lead: .3,
      beats: [
        { cue: "chay", sfx: "ran", gain: .8, wait: 4.4 }, { cue: "dung", sfx: "tada", wait: .3 },
        ["ke", "Khoảng hai trăm, chứ không phải số không!", { cx: "reo" }],
        ["ke", "Vì mỗi chu kì chỉ mất một nửa của số đang có, không phải một nửa của số ban đầu.", { cx: "cham" }],
        ["ke", "Cứ thế: một trăm, năm mươi, rồi hai mươi lăm.", { rate: 1.2 }], { cue: "nua", sfx: "ran", gain: .4, on: .1 },
      ],
      draw(p, s) { const n = s.since("nua"), t = n > 0 ? 2 + 3 * clamp(n / 3.6) : 1 + clamp(s.since("chay") / 4.4), con = bangHat(p, LUOT, t, { ...BANG, nhay: s.since("chay") < 4.4 || (n > 0 && n < 3.6) ? 1 : 0 }); phuDem(p, s, con, t); [800, 400, 200, 100, 50, 25].forEach((v, i) => { const k = i < 3 ? s.k(1, .3, .2 + i * .5) : s.k("nua", .3, (i - 3) * 1.2 + .5); if (k <= 0) return; const x = 120 + i * 142; p.nhan_(String(v), x, 88, k, { size: 34, color: "#ffffff", back: i < 3 ? M.do : "#c8485a" }); if (i) p.mui(x - 98, 88, x - 52, 88, k, { color: "#ffffff", w: 7 }); }); },
    },
    { // 9. Mỗi đồng vị một chu kì
      beats: [
        ["ke", "Mỗi đồng vị phóng xạ có chu kì bán rã riêng. Iodine 131 khoảng tám ngày. Carbon 14 khoảng năm nghìn bảy trăm ba mươi năm."], { cue: "c0", sfx: "cham", on: .42 }, { cue: "c1", sfx: "cham", on: .66 },
        ["ke", "Còn uranium 238 thì khoảng bốn phẩy năm tỉ năm, xấp xỉ tuổi của Trái Đất.", { cx: "kinh" }], { cue: "c2", sfx: "cham", on: .2 },
        ["bi", "Trời, vậy có bạn còn già hơn cả khủng long!", { cx: "sung" }],
        ["ke", "Lấy cả một tảng hay chỉ một hạt bụi, chu kì bán rã vẫn không đổi. Nó là dấu vân tay của đồng vị ấy."], { cue: "to", sfx: "can", on: .1 },
      ],
      draw(p, s, c) {
        const e = s.on(3, .45); [["iodine-131", "8 ngày", M.tim, 53, 131], ["carbon-14", "5 730 năm", "#4a6a7a", 6, 14], ["uranium-238", "4,5 tỉ năm", M.la, 92, 238]].forEach(([ten, T, mau, Z, A], i) => { theLat(p, 236 + i * 404, mix(301, 215, e), 352, 330, { hien: s.k(0, .4, .15 + i * .2), lat: clamp(s.since(`c${i}`) / .5), mau, scale: mix(1, .72, e) }, q => { q.rect(-176, -165, 352, 92, mau, { r: 30 }); q.rect(-176, -111, 352, 38, mau); q.text(ten, 0, -106, { size: 36, weight: 700, color: "#ffffff" }); q.nhan(0, -4, A, Z, 52, { quay: s.T * .6 + i }); q.text(T, 0, 112, { size: 48, weight: 700, color: M.ink }); q.text("chu kì bán rã", 0, 146, { size: 22, weight: 600, color: "#6b7890" }); }); });
        if (e < 1) bi(p, s, 1090, 610, 74, { k: s.k(2, .4, -.1) * (1 - e), vui: "sung", gio: 1 }); if (e > 0) { p.ban(180, 600, 920, 62, c, e); const da = (x, y, u, chu) => { p.at(x, y, q => { q.bong(0, 6, 120, .24); q.hinh(g => { g.moveTo(-120, 0); g.lineTo(-96, -92); g.lineTo(-20, -140); g.lineTo(76, -112); g.lineTo(122, -30); g.lineTo(104, 0); g.closePath(); }, q.doc(-120, -140, 120, 0, ["#e6d25e", "#b89f2c"])); q.hinh(g => { g.moveTo(-20, -140); g.lineTo(76, -112); g.lineTo(122, -30); g.lineTo(104, 0); g.lineTo(20, -36); g.closePath(); }, mo("#6f5d14", .35)); }, { scale: u * pop(s.k("to", .5)) }); p.nhan_(chu, x, 654, s.k("to", .4, 1.1), { size: 28, color: "#c8283a" }); }; da(440, 604, 1.15, "T như nhau"); p.text("=", 640, 566, { size: 90, weight: 700, color: c.ink, alpha: s.k("to", .3, 1) }); da(840, 604, .22, "T như nhau"); }
      },
    },
    { // 10. Đường cong
      nen: NEN.troi,
      beats: [
        ["ke", "Xếp các con số ấy theo thời gian, ta được một đường cong. Lúc đầu dốc, về sau thoải dần."],
        ["ke", "Toán học viết gọn thế này.", { cx: "am" }], { cue: "ct", sfx: "ding", wait: .5 }, ["bi", "Công thức gì nhìn ghê vậy!", { cx: "lo" }],
        ["ke", "Nó chỉ kể lại đúng chuyện vừa rồi thôi. Lambda càng lớn thì đường cong xuống càng nhanh, và chu kì bán rã càng ngắn.", { cx: "am" }], { cue: "hai", sfx: "vut", on: .38 },
        ["ke", "Hai đại lượng ấy luôn gắn với nhau: lambda nhân T bằng ln 2, tức khoảng 0,693.", { cx: "cham", say: "Hai đại lượng ấy luôn gắn với nhau: lambda nhân tê bằng lốc-nê-pe của hai, tức khoảng không phẩy sáu chín ba." }], { cue: "ln", sfx: "ding", on: .45 },
        ["ke", "Nhớ nhé, mình luôn nói là khoảng. Chạy lại lần nữa, các con số sẽ lệch đi một chút. Càng ít hạt thì càng dễ lệch.", { cx: "am" }], { cue: "lech", sfx: "ran", gain: .4, on: .32 },
      ],
      draw(p, s, c) {
        const [X, Y] = khungDoThi(p, { x: 170, y: 120, w: 610, h: 440, xMax: 4.3, yMax: 860, xs: [[1, "T"], [2, "2T"], [3, "3T"], [4, "4T"]], ys: [[200, "200"], [400, "400"], [800, "800"]], xTen: "thời gian", yTen: "số hạt còn lại", k: s.k(0, .5) }), ve = (T, k, mau, w, dash) => k > 0 && p.duong(Array.from({ length: 90 }, (_, i) => [X(i / 89 * 4.2), Y(800 * 2 ** (-(i / 89 * 4.2) / T))]), k, mau, w, dash ? { dash } : {}), k = s.on(0, 2.4, .5);
        if (s.since("lech") > 0) LECH.forEach((L, i) => p.duong(L.map(([a, b]) => [X(a), Y(b)]), clamp(s.since("lech") / 1.4 - i * .15), mo("#8fa3c8", .75), 3)); ve(1, k, M.do, 8); ve(.5, s.on("hai", 1), M.tim, 7); for (let i = 0; i < 5; i++) if (k > i * .235) { p.cau(X(i), Y(800 / 2 ** i), 11, M.do); if (i && i < 3) p.net(g => { g.moveTo(X(0), Y(800 / 2 ** i)); g.lineTo(X(i), Y(800 / 2 ** i)); g.lineTo(X(i), Y(0)); }, mo(M.do, .45), 3, { dash: [9, 9] }); }
        p.nhan_("λ nhỏ", 612, 392, s.k("hai", .35, .8), { size: 26, dot: M.do }); p.nhan_("λ lớn", 400, 470, s.k("hai", .35, 1.1), { size: 26, dot: M.tim }); p.the([["N", M.do], [" = N_(0)·", M.ink], ["e^(–λt)", M.tim]], 1040, 170, s.k("ct", .9), { size: 56 }); p.the([["λ·T", M.tim], [" = ln 2 ≈ 0,693", M.ink]], 1040, 282, s.k("ln", .9), { size: 38, pad: 26 }); bi(p, s, 1040, 500, 92, { vui: s.since(2) > 0 && s.since(3) < 0 ? "sung" : "vui", nhin: -.7, gio: s.who === "bi" ? 1 : .1, k: s.k(0, .5, .4) });
      },
    },
    { // 11. Máy đếm
      music: "am-ap", nen: NEN.cat,
      beats: [
        ["ke", "Nhưng hạt nhân nhỏ xíu, ai mà ngồi đếm được?", { cx: "hoi" }],
        ["ke", "Người ta không đếm từng hạt. Người ta dùng máy đếm để nghe chúng phân rã.", { cx: "bi" }], { cue: "may", sfx: "geiger", wait: 2.2 },
        ["ke", "Máy chỉ bắt được một phần số tia bay ra. Nhưng phân rã càng nhiều thì máy kêu càng dày."],
        ["ke", "Số phân rã trong một giây gọi là độ phóng xạ, kí hiệu là H. Đơn vị là becquerel.", { cx: "cham" }], { cue: "h", sfx: "ding", on: .5 }, { cue: "bec", sfx: "nay", wait: .15 }, ["bec", "Ồ, tên của tôi đấy!", { cx: "khoe" }],
        ["ke", "Trên chiếc lọ này ghi năm trăm becquerel. Con số ấy nghĩa là gì?", { cx: "hoi" }],
        { stop: "hoatdo", ask: "Trên lọ đựng mẫu phóng xạ có ghi độ phóng xạ {500 Bq}. [Con số ấy cho biết điều gì?]" },
      ],
      draw(p, s, c) {
        p.ban(70, 566, 1140, 76, c); const m = s.since("may"), keu = m > 0 ? .35 + .3 * Math.abs(Math.sin(s.T * 5.3)) * Math.abs(Math.sin(s.T * 8.9)) : 0; loMau(p, 270, 440, 1.25, s.since(5) > 0 ? "500 Bq" : "mẫu", s.k(0, .5, .3)); if (m > 0) { mayDem(p, 900, 462, 1.05, keu, Math.sin(s.T * 23) > .2); for (let i = 0; i < 7; i++) { const u = (s.T * 1.4 + i / 7) % 1, a = [-.5, -.25, .02, .06, -.04, .3, .52][i]; p.at(0, 0, q => q.vet([[352 + u * 200 - 30, 470 + Math.tan(a) * (u * 200 - 30)], [352 + u * 200, 470 + Math.tan(a) * u * 200]], "#ff7a3c", 7), { alpha: 1 - u * (Math.abs(a) > .1 ? 1 : .2) }); } }
        const soi = s.k(0, .5, .8) * (1 - s.on("may", .3)); if (soi > 0) {
          p.hinh(g => { g.moveTo(292, 486); g.lineTo(mix(292, 742, soi), mix(486, 146, soi)); g.lineTo(mix(292, 742, soi), mix(486, 494, soi)); g.closePath(); }, mo("#ffffff", .34 * soi));
          p.at(800, 320, q => { q.circle(6, 12, 212, "rgba(40,20,60,.16)"); q.circle(0, 0, 212, "#ffffff"); q.g.save(); q.g.beginPath(); q.g.arc(0, 0, 194, 0, 7); q.g.clip(); q.rect(-200, -200, 400, 400, "#22316b"); const r = rng(5); for (let i = 0; i < 196; i++) q.cau(-195 + (i % 14) * 30 + r() * 10 + 2 * Math.sin(s.T * 5 + i), -195 + Math.floor(i / 14) * 30 + r() * 10, 11.5, i % 9 ? M.p : "#ffc533"); q.g.restore(); if (s.since(1) > 0) { const x = s.on(1, .4, .5); q.net(g => { g.moveTo(-104, -104); g.lineTo(-104 + 208 * x, -104 + 208 * x); g.moveTo(104, -104); g.lineTo(104 - 208 * x, -104 + 208 * x); }, "#ffffff", x > 0 ? 34 : 0); q.net(g => { g.moveTo(-104, -104); g.lineTo(-104 + 208 * x, -104 + 208 * x); g.moveTo(104, -104); g.lineTo(104 - 208 * x, -104 + 208 * x); }, M.do, x > 0 ? 20 : 0); } }, { scale: pop(soi) });
          p.nhan_("1, 2, 3… đếm sao nổi?", 800, 566, s.k(0, .4, 1.5) * (1 - s.on("may", .3)), { size: 32 });
        }
        p.nhan_("máy chỉ bắt được một phần", 560, 330, s.k(2, .4, .4) * (1 - s.on(3, .2)), { size: 28 }); p.the([["H", M.do], [": số phân rã trong 1 giây", M.ink]], 560, 222, s.k("h", .9), { size: 40, pad: 28 }); p.nhan_("1 Bq = 1 phân rã mỗi giây", 560, 306, s.k("h", .4, 1.6), { size: 30 }); if (s.since("bec") > 0) p.nguoi("bec", 1130, 176, .98, s.T, { vong: M.tim, noi: s.say("bec"), vui: "vui", k: s.k("bec", .4) * (1 - s.on(5, .3) + .001) }); if (s.since(5) > 0) p.net(g => g.ellipse(270, 412, 84 + 5 * Math.sin(s.T * 6), 56, 0, 0, 6.283 * clamp(s.since(5) / .6)), M.do, 8);
      },
    },
    { // 12. H = λN
      nen: NEN.cat,
      beats: [
        ["ke", "Nghĩa là trung bình mỗi giây có năm trăm hạt nhân phân rã. Không phải mẫu còn năm trăm hạt!", { cx: "nga" }],
        ["ke", "Độ phóng xạ bằng lambda nhân với N. Càng nhiều hạt, hoặc hạt càng dễ phân rã, thì độ phóng xạ càng lớn."], { cue: "ct", sfx: "ding", on: .22 },
        ["ke", "N giảm một nửa thì H cũng giảm một nửa. Hai đại lượng đi cùng một nhịp."], { cue: "nhip", sfx: "cham", on: .15 }, { cue: "n2", sfx: "cham", on: .75, wait: .5 },
      ],
      draw(p, s, c) {
        const a = 1 - s.on(1, .4); if (a > 0) p.at(0, (1 - a) * -700, q => { dongHoTron(q, 330, 350, 120, (s.t * .5) % 1); q.text("1 giây", 330, 530, { size: 42, weight: 700, color: c.ink }); q.mui(490, 350, 590, 350, s.k(0, .4, .8), { color: c.ink, w: 14 }); const r = rng(8); for (let i = 0; i < 40; i++) { const x = 660 + (i % 8) * 64, y = 220 + Math.floor(i / 8) * 64, u = (s.T * .9 + r() * 3) % 3; q.cau(x, y, 21, u < 1 ? "#ffd23f" : M.p, { a: s.k(0, .4, 1) }); if (u < .4) q.loe(x, y, u / .4, "#ff7a2e", 44); } q.chu("500 phân rã", 884, 610, s.k(0, .5, 1.5), { size: 86, color: "#c8283a" }); });
        if (a < 1) { const k = 1 - a; p.at(0, k < 1 ? (1 - k) * 700 : 0, q => { q.ban(170, 606, 940, 60, c); q.the([["H", M.do], [" = ", M.ink], ["λ", M.tim], ["·", M.ink], ["N", M.xanh]], 640, 150, s.k("ct", 1), { size: 112, pad: 50 }); const nua = v => mix(mix(1, .5, s.on("nhip", .5)), .25, s.on("n2", .4)) * v; for (const [x, t, mau] of [[440, "N", M.xanh], [840, "H", M.do]]) { const h = nua(300), kk = s.k(1, .5, 1.4); if (kk <= 0) continue; q.rect(x - 74, 300, 148, 306, mo("#ffffff", .5), { r: 12 }); q.hop(x - 74, 606 - h * out(kk), 148, h * out(kk), 20, mau, { r: 10 }); q.text(t, x, 656, { size: 44, weight: 700, color: c.ink }); } const v = s.since("n2") > 0 ? "còn một phần tư" : s.since("nhip") > 0 ? "còn một nửa" : ""; if (v) q.nhan_(v, 640, 440, 1, { size: 32 }); }); }
      },
    },
    { // 13. Phông phóng xạ tự nhiên
      nen: NEN.troi,
      beats: [
        ["ke", "Thật ra bức xạ có sẵn quanh ta. Trong đất, trong không khí, và cả trong quả chuối.", { cx: "bi" }], { cue: "chuoi", sfx: "nay", on: .78 },
        ["bi", "Hả? Chuối cũng phóng xạ luôn?", { cx: "sung" }],
        ["ke", "Ừ, chuối có kali, trong đó một phần rất nhỏ là kali phóng xạ, chỉ khoảng mười lăm becquerel. Cứ ăn bình thường nhé.", { cx: "treu" }],
      ],
      draw(p, s, c) {
        p.hinh(g => { g.moveTo(0, 580); g.bezierCurveTo(320, 520, 760, 620, 1280, 556); g.lineTo(1280, 720); g.lineTo(0, 720); g.closePath(); }, p.doc(0, 540, 0, 720, ["#79d183", "#4aa863"])); p.quang(180, 130, 160, "#fff3b0", .9); p.cau(180, 130, 48, "#ffd23f", { dark: .1 }); for (const [x, y, k] of [[430, 120, 1], [820, 96, .8], [1130, 150, .9]]) p.at(x + Math.sin(s.T * .3 + x) * 14, y, q => { q.circle(0, 0, 34, "#ffffff"); q.circle(38, -14, 42, "#ffffff"); q.circle(84, 0, 32, "#ffffff"); q.rect(-30, 0, 144, 34, "#ffffff", { r: 17 }); }, { scale: k });
        for (let i = 0; i < 22; i++) { const x = (i * 181 + s.T * 20) % W, u = (s.T * .5 + i * .31) % 1, y = i % 2 ? 640 - u * 120 : 200 + (i * 47) % 260; p.at(0, 0, q => q.net(g => { g.moveTo(x, y); g.lineTo(x + 16, y - 20); }, "#ff8a3c", 4.5), { alpha: Math.sin(u * 3.14) * .8 }); } p.nhan_("từ không khí", 300, 270, s.k(0, .4, 2.1) * (1 - s.on(1, .2)), { size: 28 }); p.nhan_("từ đất", 300, 650, s.k(0, .4, 1.4) * (1 - s.on(1, .2)), { size: 28 });
        bi(p, s, 330, 440, 108, { vui: s.since(1) > 0 && s.since(2) < .8 ? "sung" : "vui", nhin: .8, gio: s.who === "bi" ? 1 : .1, k: s.k(0, .5, 2.8) }); chuoiQua(p, 860, 430, 1.35, s.T, { k: s.k("chuoi", .5), vui: "vui", nhin: -.5, gio: .1 }); p.nhan_("khoảng 15 Bq", 880, 270, s.k(2, .4, 3.2), { size: 36, color: "#c8283a" }); p.nhan_("cứ ăn bình thường", 880, 632, s.k(2, .4, 5), { size: 30, color: "#ffffff", back: M.la });
      },
    },
    { // 14. Cuộc đua
      nen: NEN.cat, music: "hanh-dong", shake: ["cham"],
      beats: [
        ["ke", "Giờ tới phần thể thao! Ba loại tia cùng vào đường đua, bạn nào cũng trùm kín mặt.", { cx: "mc" }],
        ["ke", "Chướng ngại vật gồm một tờ giấy, một tấm nhôm dày vài milimét, và một khối chì dày vài centimét.", { cx: "mc" }], { cue: "vat", sfx: "can", on: .2 },
        ["ke", "Sẵn sàng. Ba, hai, một, chạy!", { cx: "mc", gap: .05 }], { cue: "chay", sfx: ["coi", "chay"], wait: .95 }, { cue: "cham", sfx: "thinh", wait: .5 },
        ["ke", "Ôi! Một bạn vừa gặp tờ giấy đã phải dừng.", { cx: "gap" }],
        ["ke", "Đố bạn, đó là tia nào?", { cx: "hoi" }],
        { stop: "batia", ask: "Một nguồn phóng xạ phát ra một loại tia. Tia ấy bị một tờ giấy chặn lại. [Đó là tia nào: α, β hay γ?]", som: 2 },
      ],
      draw(p, s, c) {
        khanGia(p, 60, s.T, c.deep, s.since("chay") > 0 ? 1 : .3); duongDua(p, s.T, s.since("vat") > 0 ? clamp(s.since("vat") / 2.6) : 0); const u = s.since("chay"), v = u > 0 ? clamp(u / .95) : 0; DUA.y.forEach((y, i) => { const x = i === 0 ? mix(196, DUA.giay - 50, v) : mix(196, [0, DUA.nhom - 96, DUA.nhom - 70][i], clamp(v * .92 + Math.max(0, u - .95) * .02)), nay = u > 0 && v < 1 ? Math.abs(Math.sin(u * 16 + i)) * 14 : 0; p.bong(x, y + 54, 46, .24); trumKhan(p, x, y - nay, 44, s.T + i); });
        p.nhan_("giấy", DUA.giay + 4, 656, s.k("vat", .35, .3), { size: 26 }); p.nhan_("nhôm, vài mm", DUA.nhom + 12, 656, s.k("vat", .35, 1.2), { size: 26 }); p.nhan_("chì, vài cm", DUA.chi + 56, 656, s.k("vat", .35, 2.1), { size: 26 }); if (s.since("cham") > 0) p.net(g => g.arc(DUA.giay - 50, DUA.y[0], 74 + 4 * Math.sin(s.T * 7), 0, 6.283 * clamp(s.since("cham") / .5)), "#ffffff", 9);
      },
    },
    { // 15. Lộ diện
      nen: NEN.cat,
      beats: [
        { cue: "mo", sfx: "tada", wait: .5 }, ["an", "Là mình, alpha! Mình gồm hai proton và hai neutron, mang hai điện tích dương. Đi tới đâu mình ion hoá không khí tới đó, nên hết năng lượng rất sớm.", { cx: "khoe" }],
        { cue: "b", sfx: "vut", wait: .5 }, ["be", "Mình là beta, nhỏ xíu mà chạy rất nhanh. Qua giấy thì dễ, gặp tấm nhôm mới chịu dừng.", { cx: "khoe" }],
        { cue: "g", sfx: "vut", wait: .5 }, ["ga", "Còn mình là gamma, một loại sóng điện từ. Khối chì dày cũng chỉ làm mình yếu đi nhiều thôi.", { cx: "diem" }],
        ["ke", "Vậy đâm xuyên kém nhất là alpha, rồi tới beta, mạnh nhất là gamma.", { cx: "cham" }],
      ],
      draw(p, s, c) {
        khanGia(p, 60, s.T, c.deep, .4); duongDua(p, s.T, 1); const g = s.since("g"), xb = mix(DUA.nhom - 96, DUA.nhom - 44, s.on("b", .4)), xg = g > 0 ? mix(DUA.nhom - 70, 1180, smooth(clamp(g / .8))) : DUA.nhom - 70;
        if (g > 0) { p.wave(DUA.nhom - 60, DUA.y[2], Math.min(xg - 50, DUA.chi), DUA.y[2], "#f59a1e", { amp: 13, width: 9, phase: s.T * -22 }); if (xg > DUA.chi + 150) p.wave(DUA.chi + 124, DUA.y[2], xg - 50, DUA.y[2], mo("#f59a1e", .55), { amp: 6, width: 4, phase: s.T * -22 }); }
        p.nv("an", DUA.giay - 58, DUA.y[0], 50, s.T, { noi: s.say("an"), k: s.k("mo", .4), gio: s.who === "an" ? 1 : .1, seed: 1 }); trumKhan(p, DUA.giay - 50, DUA.y[0], 44, s.T, s.on("mo", .5)); if (s.since("b") > 0) p.nv("e", xb, DUA.y[1], 34, s.T, { noi: s.say("be"), k: s.k("b", .4), gio: s.who === "be" ? 1 : .1, dau: "–" }); trumKhan(p, DUA.nhom - 96, DUA.y[1], 44, s.T + 1, s.on("b", .5)); if (g > 0) p.at(xg, DUA.y[2], q => { q.quang(0, 0, 80, M.g, .7); q.hinh(h => { for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.283, r = 42 * (1 + .11 * Math.sin(a * 9 + s.T * 9)); h.lineTo(Math.cos(a) * r, Math.sin(a) * r); } h.closePath(); }, q.toa(0, 0, 50, ["#fff3b0", "#ffcf3a", "#f0a01e"], -14, -18)); q.mat(0, 0, 41, s.T, { noi: s.say("ga"), nhin: -.5 }); }, { scale: pop(s.k("g", .4)) }); trumKhan(p, DUA.nhom - 70, DUA.y[2], 44, s.T + 2, s.on("g", .5));
        p.nhan_("α: 2 proton + 2 neutron", 226, 100, s.k("mo", .4, .5), { size: 27, dot: M.p }); p.nhan_("β: electron hoặc positron", 640, 100, s.k("b", .4, .5), { size: 27, dot: M.e }); p.nhan_("γ: sóng điện từ", 1022, 100, s.k("g", .4, .5), { size: 27, dot: M.g }); p.nhan_("giấy", DUA.giay + 4, 656, 1, { size: 26 }); p.nhan_("nhôm, vài mm", DUA.nhom + 12, 656, 1, { size: 26 }); p.nhan_("chì, vài cm", DUA.chi + 56, 656, 1, { size: 26 });
      },
    },
    { // 16. Hai bản tích điện
      nen: NEN.tim, music: "vui",
      beats: [
        ["ke", "Muốn tách riêng ba tia ấy, ta cho chúng đi qua giữa hai bản tích điện.", { cx: "hao" }], { cue: "ban", sfx: "can", on: .5 }, { cue: "bat", sfx: "vut", wait: .9 },
        ["ke", "Alpha mang điện dương nên lệch về phía bản âm. Beta trừ mang điện âm nên lệch về phía bản dương."], { cue: "la", sfx: "cham", on: .2 }, { cue: "lb", sfx: "cham", on: .62 },
        ["ke", "Beta nhẹ hơn alpha hơn bảy nghìn lần nên bị kéo lệch nhiều hơn hẳn. Còn gamma không mang điện, cứ thẳng mà đi."], { cue: "lg", sfx: "cham", on: .68, wait: .5 },
      ],
      draw(p, s, c) {
        const T = haiBan(p, s.T, s.since("bat") > 0 ? clamp(s.since("bat") / 1.1) : 0, s.k("ban", .6)); if (s.since("bat") > 1) { p.nv("an", T.a[0] + 40, T.a[1] + 6, 32, s.T, { tay: false, bong: .001, k: s.k("la", .35) }); p.nv("e", Math.min(T.b[0] + 26, 1180), T.b[1] - 4, 20, s.T, { tay: false, bong: .001, k: s.k("lb", .35) }); }
        p.nhan_("α lệch về bản âm", 1080, 520, s.k("la", .4), { size: 27, dot: M.p }); p.nhan_("β⁻ lệch nhiều, về bản dương", 960, 92, s.k("lb", .4), { size: 27, dot: M.e }); p.nhan_("γ đi thẳng", 1170, 300, s.k("lg", .4), { size: 27, dot: M.g }); p.nhan_("ba tia đi chung", 230, 520, s.k("bat", .4, .2), { size: 25, chi: [330, 376] });
      },
    },
    { // 17. Alpha trong cơ thể
      nen: HA,
      beats: [["ke", "Alpha bị da chặn lại, nhưng đừng coi thường. Nếu chất phóng xạ lọt vào trong cơ thể, tia alpha gây hại rất mạnh cho những tế bào ở gần.", { cx: "nghiem" }], { cue: "ngoai", sfx: "tich", on: .16 }, { cue: "trong", sfx: "sai", on: .55, wait: .6 }],
      draw(p, s, c) {
        p.ban(380, 640, 520, 46, c); hinhNguoi(p, 640, 396, 1); const u = (s.T * 1.1) % 1, n = s.since("ngoai"), t = s.since("trong"); if (n > 0 && t < .2) for (let i = 0; i < 3; i++) { const v = (u + i / 3) % 1, x = mix(300, 504, v), y = 330 + i * 60; p.vet([[x - 40, y], [x, y]], M.p, 9); p.nhan(x, y, 4, 2, 15, { quay: s.T * 3 }); if (v > .9) p.loe(508, y, (v - .9) / .1, "#ffffff", 30); } p.nhan_("bên ngoài: da chặn được", 250, 230, s.k("ngoai", .4), { size: 28, color: "#ffffff", back: M.la });
        if (t > 0) { p.quang(640, 372, 110, M.do, .5 + .3 * Math.sin(s.T * 6)); p.cau(640, 372, 13 * pop(clamp(t / .4)), "#e2cf4b"); for (let i = 0; i < 9; i++) { const a = i * .698 + s.T * .4, v = (s.T * 1.3 + i * .23) % 1; p.nhan(640 + Math.cos(a) * 58 * v, 372 + Math.sin(a) * 58 * v, 4, 2, 9, { quay: i, a: 1 - v * .6 }); } } p.nhan_("bên trong: hại tế bào ở gần", 1020, 372, s.k("trong", .4, .3), { size: 28, color: "#ffffff", back: M.do, chi: [704, 372] });
      },
    },
    { // 18. Mẹo bảo toàn
      music: "vui", nen: NEN.troi,
      beats: [
        ["ke", "Vậy sau khi phóng xạ, hạt nhân con là ai? Có một mẹo rất hay: số khối và điện tích đều được bảo toàn.", { cx: "hao" }], { cue: "can", sfx: "can", on: .7 },
        ["ke", "Ví dụ uranium 238 phóng ra hạt alpha. Bên phải đã có bốn nucleon và hai proton. Phần còn lại chính là hạt nhân con."], { cue: "u", sfx: "pop", on: .05 }, { cue: "he", sfx: "vut", on: .28 },
        ["ke", "Hai trăm ba mươi tám trừ bốn. Chín mươi hai trừ hai. Đó là thorium 234."], { cue: "ra", sfx: "ding", on: .68, wait: .4 },
        ["ke", "Thêm một ví dụ nữa: strontium 90 phóng ra beta trừ. Số khối vẫn là chín mươi, còn số proton tăng thêm một, thành ba mươi chín. Đó là yttrium 90.", { say: "Thêm một ví dụ nữa: stron-ti-um chín mươi phóng ra beta trừ. Số khối vẫn là chín mươi, còn số proton tăng thêm một, thành ba mươi chín. Đó là y-tri-um chín mươi." }], { cue: "sr", sfx: "pop", on: .12 }, { cue: "yt", sfx: "ding", on: .84, wait: .4 },
        ["ke", "Lát nữa, bạn sẽ dùng mẹo này để đoán hạt nhân con trước, rồi mới bấm chạy mô phỏng.", { cx: "moi" }],
      ],
      draw(p, s, c) {
        const hat = (x, y, r, A, Z, kh, mau, k, an) => { if (k <= 0) return; p.at(x, y, q => { q.bong(0, r * 1.15, r, .2); q.nhan(0, 0, A, Z, r, { quay: s.T * .3 + x, ...mau }); q.circle(0, 0, r * .74, mo("#ffffff", .9)); if (an) q.text("?", 0, r * .3, { size: r * .95, weight: 700, color: M.do }); else { const hai = kh.length > 1; q.text(kh, r * (hai ? .3 : .24), r * .22, { size: r * (hai ? .52 : .68), weight: 700, color: M.ink }); q.text(String(A), -r * (hai ? .02 : .08), -r * .08, { size: r * .28, weight: 700, color: "#0f7dc2", align: "right" }); q.text(String(Z), -r * (hai ? .02 : .08), r * .36, { size: r * .28, weight: 700, color: "#c8283a", align: "right" }); } }, { scale: pop(k) }); }, lan2 = s.on(3, .45), H2 = 1 - lan2;
        const hoi = s.k(0, .45, .35) * (1 - s.on("u", .3)); if (hoi > 0) { hat(640, 380, 134, 234, 90, "Th", CON, hoi, true); p.nhan_("Sau khi phóng xạ, hạt nhân con là hạt nhân nào?", 640, 590, hoi, { size: 34 }); }
        p.the([["Số khối", "#0f7dc2"], [" và ", M.ink], ["điện tích", "#c8283a"], [" bằng nhau ở hai vế", M.ink]], 640, mix(88, 662, s.on("u", .5, -.3)), s.k("can", .9), { size: mix(38, 34, s.on("u", .5, -.3)), pad: 30 });
        deBai(p, VI_DU[0], s.k("u", .45, -.2) * H2, { ...KHUNG, nhan: "Ví dụ 1" }); deBai(p, VI_DU[1], s.k("sr", .45, -.3), { ...KHUNG, nhan: "Ví dụ 2" });
        if (H2 > 0) p.at(-lan2 * 1300, 0, () => { hat(210, 330, 112, 238, 92, "U", {}, s.k("u", .45)); p.mui(350, 330, 450, 330, s.k("he", .4), { color: c.ink, w: 14 }); hat(590, 330, 108, 234, 90, "Th", CON, s.k("he", .45, .3), s.since("ra") < 0); p.text("+", 770, 350, { size: 72, weight: 700, color: c.ink, alpha: s.k("he", .3, .4) }); const k = s.k("he", .45, .5); if (k > 0) p.at(900, 330, q => { q.nhan(0, 0, 4, 2, 62, { quay: s.T }); }, { scale: pop(k) }); p.nhan_("⁴₂He", 1030, 330, s.k("he", .4, .7), { size: 40 }); p.the([["238", "#0f7dc2"], [" – 4 = ", M.ink], ["234", "#0f7dc2"]], 440, 560, s.k(2, .8, .2), { size: 50 }); p.the([["92", "#c8283a"], [" – 2 = ", M.ink], ["90", "#c8283a"]], 850, 560, s.k(2, .8, 1.1), { size: 50 }); });
        if (lan2 > 0) p.at(H2 * 1300, 0, () => { hat(210, 330, 104, 90, 38, "Sr", { mauP: "#a77cf0", mauN: "#d9c8ff" }, s.k("sr", .45)); p.mui(340, 330, 440, 330, s.k("sr", .4, .5), { color: c.ink, w: 14 }); hat(580, 330, 104, 90, 39, "Y", { mauP: "#35bfae", mauN: "#b8efe6" }, s.k("sr", .45, .8), s.since("yt") < 0); p.text("+", 760, 350, { size: 72, weight: 700, color: c.ink, alpha: s.k("sr", .3, .9) }); const u = (s.T * .8) % 1, k = s.k("sr", .4, 1); if (k > 0) { p.vet([[840, 330], [880 + 8 * Math.sin(u * 6.28), 330]], M.e, 14); p.cau(894, 330, 27 * pop(k), M.e); p.dau(894, 330, 24, "-"); } p.nhan_("β⁻", 1000, 330, s.k("sr", .4, 1.2), { size: 40 }); p.the([["A", "#0f7dc2"], [": 90 = ", M.ink], ["90", "#0f7dc2"], [" + 0", M.ink]], 420, 560, s.k(3, .8, 2.6), { size: 44 }); p.the([["Z", "#c8283a"], [": 38 = ", M.ink], ["39", "#c8283a"], [" – 1", M.ink]], 860, 560, s.k(3, .8, 4), { size: 44 }); });
      },
    },
    { // 19. An toàn
      music: "am-ap",
      beats: [
        ["ke", "Vì bức xạ có thể gây hại nên mới có tấm biển này. Ba cánh quạt đen trên nền vàng nghĩa là: coi chừng, có phóng xạ.", { cx: "nghiem" }], { cue: "bien", sfx: "pop", on: .05 },
        ["ke", "Muốn an toàn, hãy nhớ ba điều. Ở gần càng ít thời gian càng tốt. Đứng càng xa càng tốt. Và có vật che chắn phù hợp.", { cx: "cham" }], { cue: "b0", sfx: "cham", on: .3 }, { cue: "b1", sfx: "cham", on: .57 }, { cue: "b2", sfx: "cham", on: .8 },
        ["ke", "Thấy vật lạ gắn biển này thì đừng chạm vào. Lùi ra xa, rồi báo ngay cho người có trách nhiệm.", { cx: "nghiem" }],
      ],
      draw(p, s, c) {
        const a = s.on(1, .45), b = s.on(2, .45); if (a < 1) { tiaSang(p, 640, 350, s.T, c.light, s.k("bien", .4) * (1 - a)); p.bienPX(640, mix(350, -200, a), 2.6, s.k("bien", .5)); }
        if (a > 0 && b < 1) p.at(-b * 1300, 0, q => [["thời gian", "ít hơn"], ["khoảng cách", "xa hơn"], ["che chắn", "phù hợp"]].forEach(([t1, t2], i) => { theLat(q, 236 + i * 404, 354, 344, 460, { hien: s.k(1, .4, .3 + i * .2), lat: clamp(s.since(`b${i}`) / .5), mau: [M.xanh, M.dat, M.tim][i], mat: String(i + 1) }, h => { h.circle(0, -70, 108, [sang(M.xanh, .72), sang(M.dat, .72), sang(M.tim, .72)][i]); if (i === 0) dongHoTron(h, 0, -70, 72, .16 + .04 * Math.sin(s.T * 2)); if (i === 1) { h.nguoi("hs", -58, -54, .56, s.T, {}); h.bienPX(66, -58, .42); h.mui(-14, 12, 38, 12, 1, { w: 7, color: M.ink }); h.mui(38, 12, -22, 12, 1, { w: 7, color: M.ink }); } if (i === 2) { h.bienPX(-60, -66, .4); for (let j = 0; j < 3; j++) h.wave(-28, -94 + j * 28, 12, -94 + j * 28, "#f59a1e", { amp: 5, width: 5, phase: s.T * -20, length: 14 }); h.hop(16, -132, 28, 124, 12, "#5d6a80", { r: 5 }); h.nguoi("hs", 76, -52, .44, s.T, {}); } h.text(t1, 0, 112, { size: 44, weight: 700, color: M.ink }); h.text(t2, 0, 166, { size: 32, weight: 600, color: "#6b7890" }); }); }));
        if (b > 0) p.at((1 - b) * 1300, 0, q => { q.ban(130, 590, 1020, 70, c); const lui = s.on(2, 1.2, 1.4); q.hop(820, 430, 170, 160, 28, "#8a97a8", { r: 14 }); q.bienPX(905, 510, .8); q.nguoi("hs", mix(600, 330, lui), 420, 1.6, s.T, { vong: M.dat, vui: lui > .3 ? "vui" : "sung", nhin: .8 }); q.mui(700, 660, 540, 660, s.k(2, .5, 1.4), { color: M.do, w: 14 }); q.nhan_("không chạm", 905, 370, s.k(2, .4, .8), { size: 30, color: "#ffffff", back: M.do }); q.nhan_("lùi xa, rồi báo người có trách nhiệm", 480, 160, s.k(2, .4, 2.6), { size: 32 }); });
      },
    },
    { // 20. Kết
      music: "vui", shake: ["no"], tail: 4.4,
      beats: [
        ["ke", "Gom lại nào. Phóng xạ là tự phát và ngẫu nhiên. Một hạt thì không đoán được.", { cx: "am" }], { cue: "g0", sfx: "cham", on: .4 }, { cue: "g1", sfx: "cham", on: .55 },
        ["ke", "Nhưng rất nhiều hạt lại tuân theo quy luật: cứ sau mỗi chu kì, còn lại một nửa.", { cx: "nga" }], { cue: "cot", sfx: "len", on: .5 },
        ["bi", "Còn mình, nãy giờ vẫn khoẻ re nha! Chắc mình sẽ ở đây với các bạn tới tận", { cx: "khoe", cut: .12 }], { cue: "no", sfx: "bup", wait: 1.3 },
        ["ke", "Đó. Có ai báo trước đâu.", { cx: "bi" }], ["con", "Ủa, mình là ai vậy?", { cx: "ngo" }],
        ["ke", "Hẹn gặp bạn ở lớp. Nhớ mang theo phiếu dự đoán. Ta sẽ cho tám trăm hạt chạy lại thật nhiều lần.", { cx: "moi" }], { cue: "ket", sfx: "tada", wait: .2 },
      ],
      draw(p, s, c) {
        p.ban(120, 600, 1040, 62, c); const n = s.since("no"), x = mix(320, 640, s.on(2, .5)); if (n < 0) bi(p, s, x, 420, 120, { vui: s.since(2) > 0 ? "cuoi" : "vui", gio: s.since(2) > 0 ? 1 : .1 }); else { const e = out(clamp(n / .8)); p.nhan(mix(680, 1360, e), mix(380, 90, e), 4, 2, 36, { quay: s.T * 6 }); p.no(x, 420, n / .9, "#ff9b2e", { r: 260, n: 16 }); p.nv("nn", x, 420, 114, s.T, { ...CON, noi: s.say("con"), vui: n < 2 ? "sung" : s.since(5) > 0 ? "vui" : "lo", gio: s.since(5) > 0 ? [0, 1] : .1 }); p.chu("Bụp!", x + 220, 230, s.k("no", .3) * (1 - s.on(3, .3)), { size: 130, color: c.ink, bong: "#ffffff" }); p.nhan_("hạt nhân con", x, 632, s.k(4, .4, .3), { size: 28, color: "#0f6f94" }); }
        const a = 1 - s.on(2, .3); if (a > 0) p.at(0, 0, q => { q.chu("Tự phát", 760, 190, s.k("g0", .5), { size: 92, color: c.ink }); q.chu("Ngẫu nhiên", 760, 290, s.k("g1", .5), { size: 92, color: c.ink }); [1, .5, .25, .125, .0625].forEach((v, i) => { const k = s.k("cot", .4, i * .28); if (k > 0) q.hop(610 + i * 108, 600 - 240 * v * out(k), 72, 240 * v * out(k), 14, i % 2 ? "#ff8f7d" : M.do, { r: 8 }); }); }, { alpha: a });
        phaoGiay(p, s.k("ket", 2.8)); ketPhim(p, s.on("ket", .6, 1), c, "Bí mật trong ngăn kéo", ["Bài 23. Hiện tượng phóng xạ", "Hình phóng to, không theo tỉ lệ. Sự kiện năm 1896 và 1898 có thật, lời thoại do nhóm sáng tác.", "Giọng đọc tổng hợp VoxCPM2 (giấy phép Apache-2.0). Nhạc và tiếng động do nhóm tạo bằng mã."]);
      },
    },
  ],
};
/** Các lượt chạy khác lệch chút ít quanh đường quy luật. */
const LECH = [3, 17, 29].map(seed => { const r = rng(seed), L = Array.from({ length: 160 }, () => -Math.log2(1 - r())); return Array.from({ length: 43 }, (_, i) => [i / 10, L.filter(x => x > i / 10).length * 5]); });
function phuDem(p, s, con, t) { p.chu(String(con), 1070, 300, 1, { size: 132, color: "#ffffff" }); p.text("hạt chưa phân rã", 1070, 344, { size: 27, weight: 600, color: "#b9c8ff" }); dongHoTron(p, 1000, 470, 62, t, `t = ${t.toFixed(1).replace(".", ",")} T`); bi(p, s, 1160, 468, 54, { vui: s.who === "bi" ? "cuoi" : "vui", gio: s.who === "bi" ? 1 : .1, nhin: -.6, bong: .001 }); }
