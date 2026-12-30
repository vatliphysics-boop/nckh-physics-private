/** Bài 25. Bài tập về vật lí hạt nhân. Mẩu gỗ và số đếm trong phim là ví dụ do nhóm đặt ra. */
import { M, NEN, W, clamp, lac, mix, mo, out, pop, smooth } from "../khoi.mjs";
import { de, deBai } from "../de-bai.mjs";
import { cay, denPha, dongDau, dongHoTron, hoKhaoCo, hoSo, hopDa, khucGo, kinhLup, ma, mayDem, nuiLua, ongMuc } from "../dung-cu.mjs";
import { ketPhim, phaoGiay, theLat } from "../chung.mjs";
const CAT = NEN.cat, C14 = { A: 14, Z: 6, mau: "#2f8f9f", mauP: "#ff7a5c", mauN: "#6fc4cf" }, MAU = "#2f8f9f";
const c14 = (p, s, x, y, r, o = {}) => p.nv("nn", x, y, r, s.T, { ...C14, noi: s.say("c14"), ...o });
const tt = (p, s, x, y, k, o = {}) => p.nguoi("tt", x, y, k, s.T, { vong: M.xanh, noi: s.say("tt"), ...o });
const nam = v => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");

/** Câu hỏi mở vụ án và ví dụ trừ phông, ghi trọn câu. */
const HOI = de("[Mẩu gỗ cháy dở tìm thấy trong hố khảo cổ này bao nhiêu tuổi?]"), VI_DU = de("Đặt mẫu cạnh máy đếm, máy ghi được {36 xung} mỗi phút. Cất mẫu đi, máy vẫn ghi {4 xung} mỗi phút do phông phóng xạ. [Riêng mẫu gây ra bao nhiêu xung mỗi phút?]");
export const film = {
  code: "B25", muc: ["", "Mẩu gỗ dưới hố khảo cổ", "Carbon-14 trong cây", "Chiếc đồng hồ bắt đầu chạy", "Tính tuổi mẩu gỗ", "Máy đếm vẫn kêu", "Trừ phông", "Tuổi của đá núi lửa", "Ba bước phá án"], title: "Vụ án mẩu gỗ cổ", nen: CAT, poster: [1, "nc", 1.2],
  scenes: [
    { music: "bi-an", nen: NEN.toi, lead: .3, tail: .4, beats: [{ cue: "ten", sfx: "mo-man", wait: 2.7 }],
      draw(p, s) { denPha(p, 930, -20, 560, 40, 290, "#ffe9b0", .4 * s.k("ten", .7)); khucGo(p, 930, 480, 1.3, { k: s.k("ten", .6, .3) }); p.chu("Vụ án", 80, 300, s.k("ten", .6, .4), { size: 116, color: "#ffffff", align: "left" }); p.chu("mẩu gỗ cổ", 80, 414, s.k("ten", .6, .6), { size: 116, color: "#ffd86b", align: "left" }); p.nhan_("Bài 25. Bài tập về vật lí hạt nhân", 306, 494, s.k("ten", .4, 1), { size: 28 }); },
    },
    { // 1. Hiện trường khai quật
      tuNen: true,
      beats: [
        ["ke", "Trong một hố khảo cổ, người ta tìm thấy một mẩu gỗ cháy dở.", { cx: "mo" }], { cue: "go", sfx: "pop", on: .7 },
        ["tt", "Câu hỏi của vụ án này: mẩu gỗ bao nhiêu tuổi?", { cx: "bi" }],
        ["tt", "May quá, ta có một nhân chứng.", { cx: "hao" }], { cue: "nc", sfx: "nay", wait: .4 },
        ["c14", "Chào thám tử. Tôi là carbon 14. Tôi sống trong mẩu gỗ này từ hồi nó còn là cây.", { cx: "am" }],
      ],
      draw(p, s) { hoKhaoCo(p, s.T); khucGo(p, 820, 606, .92, { k: s.k("go", .5) }); tt(p, s, 220, 400, 1.7, { nhin: .7, k: s.k(1, .45, -.2) }); p.chu("?", 820, 480, s.k(1, .4, 1) * (1 - s.on("nc", .2)), { size: 170, color: "#ffffff", bong: "#a06a38" }); if (s.since("nc") > 0) { const e = out(s.k("nc", .5)); c14(p, s, 830, mix(560, 372, e), 96, { k: s.k("nc", .5), gio: s.who === "c14" ? [0, 1] : .1, nhin: -.6, bong: .001 }); p.nhan_("carbon-14", 1040, 360, s.k("nc", .4, .5), { size: 30 }); } deBai(p, HOI, s.k(1, .45, .6) * (1 - s.on("nc", .25)), { x: 190, y: 22, w: 900, size: 36, nhan: "Câu hỏi" }); },
    },
    { // 2. Cây còn sống
      nen: NEN.troi, music: "am-ap", shake: ["chat"],
      beats: [
        ["c14", "Bọn tôi sinh ra trên khí quyển, rồi theo khí carbonic chui vào lá cây."],
        ["ke", "Mỗi ngày, một ít carbon 14 phân rã, nhưng cây lại hấp thụ thêm. Nhờ vậy tỉ lệ trong cây gần như không đổi."], { cue: "ra", sfx: "tich", on: .12 }, { cue: "vao", sfx: "tich", on: .45 },
        ["c14", "Rồi một hôm, cây bị chặt.", { cx: "buon" }], { cue: "chat", sfx: "thinh", wait: 1 },
        ["ke", "Từ lúc đó, lượng carbon 14 trong gỗ mới bắt đầu giảm. Vì sao vậy?", { cx: "hoi" }],
        { stop: "ngunglay", ask: "Khi cây còn sống, tỉ lệ carbon-14 trong cây gần như không đổi. [Vì sao từ lúc cây bị chặt, lượng carbon-14 trong gỗ mới bắt đầu giảm?]" },
      ],
      draw(p, s, c) {
        p.cau(1140, 110, 48, "#ffd23f", { dark: .1 }); p.quang(1140, 110, 150, "#fff3b0", .8); p.hinh(g => { g.moveTo(0, 590); g.bezierCurveTo(320, 540, 760, 640, 1280, 574); g.lineTo(1280, 720); g.lineTo(0, 720); g.closePath(); }, p.doc(0, 560, 0, 720, ["#79d183", "#4aa863"])); const n = s.since("chat"), nga = n > 0 ? clamp(n / .8) ** 2 : 0; cay(p, 470, 610, 1.12, s.T, nga);
        if (n < 0) for (let i = 0; i < 9; i++) { const u = (s.T * .16 + i / 9) % 1, x = mix(820 + (i * 71) % 260, 520 + (i % 3) * 30, u), y = mix(60 + (i * 37) % 90, 300 + (i % 4) * 26, u) + Math.sin(s.T * 2 + i) * 8, a = clamp(u * 6) * clamp((1 - u) * 5); p.cau(x - 24, y + 5, 13, M.do, { a }); p.cau(x + 24, y + 5, 13, M.do, { a }); p.cau(x, y, 17, i % 3 === 0 ? MAU : "#3c4a66", { a }); }
        if (s.since("ra") > 0 && n < 0) for (let i = 0; i < 4; i++) { const u = (s.T * .7 + i / 4) % 1, a = i * 1.7 + .6; p.at(0, 0, q => q.net(g => { g.moveTo(470 + Math.cos(a) * (70 + u * 130), 330 + Math.sin(a) * (60 + u * 90)); g.lineTo(470 + Math.cos(a) * (92 + u * 130), 330 + Math.sin(a) * (76 + u * 90)); }, "#ff7a3c", 7), { alpha: 1 - u }); }
        p.nhan_("khí carbonic trong không khí", 960, 226, s.k(0, .4, 1.6) * (1 - s.on("chat", .2)), { size: 26 }); p.nhan_("phân rã bớt", 190, 420, s.k("ra", .4) * (1 - s.on("chat", .2)), { size: 30, color: "#ffffff", back: M.do }); p.nhan_("hấp thụ thêm", 780, 420, s.k("vao", .4) * (1 - s.on("chat", .2)), { size: 30, color: "#ffffff", back: M.la }); c14(p, s, 1060, 460, 92, { nhin: -.6, vui: n > 0 ? "lo" : "vui", gio: s.who === "c14" ? [1, 0] : .1 });
      },
    },
    { // 3. Đồng hồ
      beats: [
        ["ke", "Vì cây không còn lấy thêm carbon từ không khí nữa. Cửa vào đã đóng, chỉ còn phân rã."], { cue: "dong", sfx: "cua", on: .62 },
        ["ke", "Một chiếc đồng hồ bắt đầu chạy. Cứ 5 730 năm, lượng carbon 14 lại còn một nửa.", { cx: "kinh" }], { cue: "chay", sfx: "ding", on: .2 },
      ],
      draw(p, s, c) {
        p.ban(80, 594, 1120, 66, c); khucGo(p, 330, 500, 1.1); const d = s.since("dong"), k = s.since("chay"), u = k > 0 ? clamp(k / 3.5) * 2 : 0;
        if (k < 0) { p.mui(330, 180, 330, 372, s.k(0, .5, .4) * (1 - s.on("dong", .15)), { color: M.la, w: 18 }); p.nhan_("carbon mới từ không khí", 330, 138, s.k(0, .4, .6), { size: 27 }); if (d > 0) p.at(330, 290, q => { q.net(g => { g.moveTo(-44, -44); g.lineTo(44, 44); g.moveTo(44, -44); g.lineTo(-44, 44); }, M.do, 20); }, { scale: pop(clamp(d / .3)) }); for (let i = 0; i < 5; i++) { const w = (s.T * .8 + i / 5) % 1; if (d > 0) p.at(0, 0, q => q.net(g => { g.moveTo(510 + w * 130, 470 + (i - 2) * 26); g.lineTo(540 + w * 130, 470 + (i - 2) * 30); }, "#ff7a3c", 7), { alpha: 1 - w }); } p.nhan_("chỉ còn phân rã", 860, 470, s.k("dong", .4, .4), { size: 36, color: "#ffffff", back: M.do }); }
        else { dongHoTron(p, 330, 250, 110, u); p.the([[nam(5730 * u), M.do], [" năm", M.ink]], 330, 408, 1, { size: 40, pad: 26 }); [0, 1, 2].forEach(i => { const v = i === 0 ? 1 : clamp((u - i + .35) / .35); if (v > 0) p.at(0, 0, q => { ongMuc(q, 720 + i * 180, 560, 104, 330, i === 0 ? 1 : mix(2 ** -(i - 1), 2 ** -i, v), MAU, ["lúc cây chết", "5 730 năm", "11 460 năm"][i]); }, { alpha: clamp(v * 3) }); }); p.text("1", 720, 200, { size: 44, weight: 700, color: c.ink }); [["1/2", 1], ["1/4", 2]].forEach(([w, i]) => p.text(w, 720 + i * 180, 200, { size: 44, weight: 700, color: c.ink, alpha: clamp((u - i + .1) / .1) })); }
      },
    },
    { // 4. Kết quả đo
      nen: NEN.tim, music: "bi-an",
      beats: [
        ["tt", "Kết quả đo đây: mẩu gỗ chỉ còn một phần tư so với lúc cây còn sống.", { cx: "hao" }], { cue: "kq", sfx: "bip", on: .5 }, ["tt", "Vậy là bao nhiêu năm nhỉ?", { cx: "ngo" }],
        { stop: "motnua", ask: "Mẩu gỗ chỉ còn {1/4} lượng carbon-14 so với lúc cây còn sống. Chu~kì bán~rã của carbon-14 là {5 730 năm}. [Mẩu gỗ khoảng bao nhiêu tuổi?]", tu: -2 },
        ["ke", "Một phần tư nghĩa là đã qua hai chu kì. Hai lần 5 730 là 11 460 năm.", { cx: "nga" }], { cue: "tinh", sfx: "tada", on: .7 }, ["tt", "Phá án thành công!", { cx: "reo" }],
      ],
      draw(p, s, c) {
        const e = s.on(2, .45); p.ban(80, 604, 1120, 60, c); tt(p, s, 230, 420, 1.6, { nhin: .6, vui: s.since(1) > 0 && s.since(2) < 0 ? "lo" : "vui" });
        if (e < 1) p.at(0, e * 700, q => { q.rect(500 + 6, 206 + 12, 620, 400, "rgba(40,20,60,.16)", { r: 30 }); q.rect(500, 206, 620, 400, "#ffffff", { r: 30 }); ongMuc(q, 660, 540, 116, 290, 1, MAU, "lúc còn sống"); q.rect(596, 246, 128, 298, null, { r: 18, line: "#dbe2f0", width: 4 }); ongMuc(q, 940, 540, 116, 290, mix(1, .25, s.on("kq", 1)), MAU, "bây giờ"); q.rect(876, 246, 128, 298, null, { r: 18, line: "#dbe2f0", width: 4 }); q.the([["còn 1/4", M.do]], 940, 330, s.k("kq", .5, .8), { size: 40, pad: 20 }); });
        if (e > 0) p.at(0, (1 - e) * 700, q => { ["1", "1/2", "1/4"].forEach((v, i) => { const k = s.k(2, .4, .3 + i * .8); if (k <= 0) return; const x = 540 + i * 270; q.at(x, 330, h => { h.circle(4, 10, 74, "rgba(40,20,60,.16)"); h.circle(0, 0, 74, "#ffffff"); h.text(v, 0, 20, { size: 58, weight: 700, color: i === 2 ? M.do : M.ink }); }, { scale: pop(k) }); if (i) { q.mui(x - 186, 330, x - 88, 330, k, { color: c.ink, w: 14 }); q.text("5 730 năm", x - 137, 292, { size: 23, weight: 700, color: c.ink, alpha: k }); } }); q.the([["2 × 5 730 = ", M.ink], ["11 460 năm", M.do]], 800, 510, s.k("tinh", .8), { size: 58 }); }); dongDau(p, "PHÁ ÁN", 1060, 610, s.k(3, .4)); phaoGiay(p, clamp(s.since(3) / 2.4), 5);
      },
    },
    { // 5. Phông nền
      beats: [
        ["ke", "Khoan đã, thám tử. Máy đếm của ông vẫn kêu, dù bên cạnh chẳng có mẫu nào.", { cx: "gap" }], { cue: "keu", sfx: "geiger-it", on: .4, wait: 1 },
        ["tt", "Trời, vậy là có ma hả?", { cx: "lo" }], { cue: "ma", sfx: "nay", on: .5 },
        ["ke", "Không phải ma. Đó là phông phóng xạ tự nhiên. Vậy trước khi tính, ta phải làm gì?", { cx: "hoi" }], { cue: "phong", sfx: "tich", on: .3 },
        { stop: "phong", ask: "Máy đếm vẫn kêu dù bên cạnh không có mẫu nào, vì có phông phóng xạ tự nhiên. [Trước khi dùng số đếm để tính, ta phải làm gì?]" },
      ],
      draw(p, s, c) {
        p.ban(70, 594, 1140, 66, c); const n = s.since("keu"), g = n > 0 && Math.sin(s.T * 7.3) * Math.sin(s.T * 3.1) > .35 ? 1 : 0; mayDem(p, 900, 470, 1.12, .12 + .14 * g + .03 * Math.sin(s.T * 9), g); p.net(q => q.ellipse(500, 570, 74, 16, 0, 0, 7), "#ffffff", 5, { dash: [12, 12] }); p.nhan_("không có mẫu", 500, 640, s.k(0, .4, 1.4), { size: 27 }); if (g) p.nhan_("tạch", 1090, 300, 1, { size: 30, color: "#c8283a" });
        tt(p, s, 220, 380, 1.6, { nhin: .7, vui: s.since(1) > 0 && s.since(2) < 1 ? "sung" : "vui" }); ma(p, 640, 330, 72, s.T, s.k("ma", .4) * (1 - s.on(2, .4))); if (s.since("phong") > 0) for (let i = 0; i < 16; i++) { const u = (s.T * .45 + i * .37) % 1, x = (i * 177) % W, y = i % 2 ? 690 - u * 160 : 130 + (i * 53) % 300; p.at(0, 0, q => q.net(h => { h.moveTo(x, y); h.lineTo(x + 18, y - 20); }, "#ff7a3c", 5), { alpha: Math.sin(u * 3.14) }); } p.nhan_("phông phóng xạ tự nhiên", 640, 290, s.k("phong", .4), { size: 34 });
      },
    },
    { // 6. Trừ phông
      music: "vui",
      beats: [
        ["ke", "Đo riêng phông, rồi trừ nó ra khỏi số đếm.", { cx: "cham" }], { cue: "tru", sfx: "ding", on: .55 },
        ["ke", "Ví dụ, đo được 36 xung mỗi phút, phông là 4, thì mẫu chỉ ứng với 32."], { cue: "c0", sfx: "cham", on: .2 }, { cue: "c1", sfx: "cham", on: .56 }, { cue: "c2", sfx: "tada", on: .84, wait: .6 },
      ],
      draw(p, s, c) {
        p.ban(150, 596, 980, 66, c); const do_ = s.on("c0", .35, -.25); if (do_ < 1) p.at(0, do_ * 60, q => { const g = Math.sin(s.T * 7.3) * Math.sin(s.T * 3.1) > .3 ? 1 : 0; mayDem(q, 760, 470, 1.12, .12 + .12 * g, g); q.net(h => h.ellipse(360, 570, 74, 16, 0, 0, 7), "#ffffff", 5, { dash: [12, 12] }); q.nhan_("không có mẫu", 360, 640, s.k(0, .4, .2), { size: 27 }); q.the([["phông: ", M.ink], ["4", "#ff8a3c"], [" xung mỗi phút", M.ink]], 640, 254, s.k(0, .7, .5), { size: 38 }); }, { alpha: 1 - do_ });
        const vd = s.k(1, .45); p.chu("Trừ phông nền", 640, 130, s.k("tru", .5) * (1 - clamp(vd * 2)), { size: 104, color: c.ink }); deBai(p, VI_DU, vd, { x: 60, y: 22, w: 1160, size: 34, nhan: "Ví dụ" }); [["đo được", 36, MAU, 330], ["phông nền", 4, "#ff8a3c", 640], ["do mẫu", 32, M.la, 950]].forEach(([w, v, mau, x], i) => { const k = s.k(`c${i}`, .5); if (k <= 0) return; const h = v * 8.6 * out(k); p.hop(x - 66, 596 - h, 132, h, 20, mau, { r: 10 }); p.text(String(v), x + 6, 596 - h - 18, { size: 62, weight: 700, color: c.ink }); p.nhan_(w, x, 648, k, { size: 28 }); }); p.text("–", 485, 500, { size: 100, weight: 700, color: c.ink, alpha: s.k("c1", .3) }); p.text("=", 795, 500, { size: 100, weight: 700, color: c.ink, alpha: s.k("c2", .3) });
      },
    },
    { // 7. Viên đá
      nen: { bg: "#ffb7a0", deep: "#f58f74", light: "#ffd6c6", pale: "#ffe9e0", ink: "#5a1f1a" },
      beats: [
        ["da", "Thám tử ơi, tính tuổi cho tôi với! Tôi là đá núi lửa.", { cx: "goi" }], ["tt", "Được thôi! Để tôi lấy carbon 14 ra đo.", { cx: "khoe" }],
        ["ke", "Khoan. Dùng carbon 14 cho đá núi lửa có được không?", { cx: "hoi" }],
        { stop: "gioihan", ask: "[Có thể đo lượng carbon-14 để tính tuổi của một viên đá núi lửa được không? Vì sao?]" },
        ["ke", "Không được. Đá chưa từng sống, nên không lấy carbon từ không khí. Muốn tính tuổi đá, phải dùng đồng vị khác có chu kì dài hơn nhiều."], { cue: "khong", sfx: "sai", on: .06 },
        ["da", "Buồn ghê. Thôi, để tôi đi tìm bạn uranium vậy.", { cx: "buon" }],
      ],
      draw(p, s, c) { nuiLua(p, s.T); p.ban(60, 594, 1160, 66, c); tt(p, s, 220, 410, 1.6, { nhin: .7 }); const di = s.on(4, 1.4, 1.6); hopDa(p, 680 + di * 760, 470, 112, s.T, { noi: s.say("da"), vui: s.since("khong") > 0 ? "lo" : "vui", gio: s.who === "da" && s.since(3) < 0 ? 1 : .1, nhin: di > 0 ? .8 : -.7 }); if (s.since(1) > .4 && s.since("khong") < .3) c14(p, s, 430, 300, 46, { k: s.k(1, .4, .5) * (1 - clamp(s.since("khong") / .3)), bong: .001, tay: false }); p.chu("Không!", 560, 190, s.k("khong", .5) * (1 - s.on(4, .3)), { size: 130, color: "#c8283a", bong: "#ffffff" }); p.nhan_("đá chưa từng sống", 700, 280, s.k("khong", .4, 1.2) * (1 - s.on(4, .3)), { size: 30 }); },
    },
    { // 8. Ba bước phá án
      music: "vui", nen: NEN.bacha, tail: 4.2,
      beats: [
        ["ke", "Vật quá già, trên khoảng năm mươi nghìn năm, thì carbon 14 cũng còn quá ít để đo."],
        ["ke", "Bài tập nào của chương này cũng có thể phá án theo ba bước.", { cx: "hao" }],
        ["ke", "Một, đề hỏi số còn lại hay số đã phân rã? Hai, thời gian bằng mấy chu kì? Ba, đổi đơn vị xong mới thay số.", { cx: "cham" }], { cue: "b0", sfx: "cham", on: .04 }, { cue: "b1", sfx: "cham", on: .4 }, { cue: "b2", sfx: "cham", on: .7 },
        ["tt", "Vụ tiếp theo, tới lượt bạn làm thám tử!", { cx: "moi" }], { cue: "ket", sfx: "tada", wait: .2 },
      ],
      draw(p, s, c) {
        const e = s.on(1, .45), t = s.on(3, .45); if (e < 1) p.at(-e * 1300, 0, q => { q.ban(90, 594, 1100, 66, c); khucGo(q, 290, 500, .98); [0, 10000, 30000, 50000].forEach((v, i) => ongMuc(q, 600 + i * 160, 560, 96, 330, 2 ** (-v / 5730) * s.on(0, .6, i * .4), MAU, i === 3 ? "50 000 năm" : nam(v))); q.nhan_("gần như không còn gì", 1080, 178, s.k(0, .4, 2.4), { size: 27, color: "#c8283a" }); });
        if (e > 0) p.at((1 - e) * 1300, 0, q => { q.chu("Ba bước phá án", 640, 128, s.k(1, .6, .6) * (1 - t), { size: 96, color: c.ink }); [["1", "Còn lại hay", "đã phân rã?", M.do], ["2", "Bằng mấy", "chu kì?", M.xanh], ["3", "Đổi đơn vị", "rồi thay số", M.dat]].forEach(([n, a, b, mau], i) => { theLat(q, mix(240 + i * 400, 760 + i * 180, t), mix(390, 300, t), 336, 372, { hien: s.k(1, .4, .7 + i * .22), lat: clamp(s.since(`b${i}`) / .5), mau, mat: n, scale: mix(1, .5, t) }, h => { h.circle(0, -70, 78, mau); h.text(n, 0, -34, { size: 104, weight: 700, color: "#ffffff" }); h.text(a, 0, 74, { size: 38, weight: 700, color: M.ink }); h.text(b, 0, 126, { size: 38, weight: 700, color: M.ink }); }); }); });
        if (t > 0) tt(p, s, 330, 400, 2 * pop(t), { nhin: .5, vui: "vui" }); phaoGiay(p, s.k("ket", 2.6)); ketPhim(p, s.on("ket", .6, 1), c, "Vụ án mẩu gỗ cổ", ["Bài 25. Bài tập về vật lí hạt nhân", "Mẩu gỗ và số đếm trong phim là ví dụ do nhóm đặt ra, không phải số đo thật.", "Giọng đọc tổng hợp VoxCPM2 (giấy phép Apache-2.0). Nhạc và tiếng động do nhóm tạo bằng mã."]);
      },
    },
  ],
};
void lac; void smooth; void hoSo; void kinhLup;
