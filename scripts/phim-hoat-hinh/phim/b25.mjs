/** Bài 25. Bài tập về vật lí hạt nhân, kể thành một vụ án định tuổi bằng carbon-14. Mẩu gỗ là hư cấu, chu kì 5 730 năm lấy theo SGK. */
import { C, H, W, clamp, mix, out, pop, smooth } from "../hinh.mjs";
import { WOOD, WOOD2, arrow, clock, confetti, counter, cross, endCard, glow, ground, room, stars, tag, tick } from "../do-vat.mjs";

const TT = { coat: "#a5835a", hair: "#3a2f29", hat: "tham tu" }, C14 = { base: "#56666e", proton: "#8b9aa1", neutron: "#b9c7c6", face: "#6d7d85" };
function log(p, x, y, s, t, o = {}) { p.at(x, y, q => { q.path([[-150, -46], [120, -58], [150, -20], [138, 40], [-128, 52], [-160, 10]], "#8a5d3b", { line: C.ink, close: true, width: 6 }); q.path([[-96, -34], [90, -42]], null, { line: "#6b4429", width: 5 }); q.path([[-110, 28], [60, 22]], null, { line: "#6b4429", width: 5 }); q.ellipse(138, -8, 24, 36, "#c49a6c", { line: C.ink, width: 5 }); q.ellipse(138, -8, 11, 17, null, { line: "#8a5d3b", width: 3 }); q.path([[-160, 10], [-126, -48], [-100, -30], [-118, 6], [-96, 40], [-128, 52]], "#2f2520", { close: true }); if (o.face) q.at(0, 0, r => r.face(58, t, o)); }, { scale: s, turn: o.turn ?? 0 }); }
function tree(p, x, y, s, t, fall = 0) { p.at(x, y, q => { q.path([[-26, 0], [-20, -190], [20, -190], [28, 0]], WOOD2, { line: C.ink, close: true, width: 6 }); for (const [a, b, r] of [[-84, -230, 72], [84, -236, 74], [0, -300, 92], [0, -210, 80]]) q.circle(a + Math.sin(t * 1.4 + a) * 4, b, r, "#7fae6c", { line: C.ink, width: 6 }); for (const [a, b, r] of [[-60, -240, 58], [60, -246, 58], [0, -270, 76]]) q.circle(a, b, r, "#7fae6c"); }, { scale: s, turn: fall }); }
function dots(p, t, n, from, to, alpha = 1) { for (let i = 0; i < n; i++) { const k = (t * .28 + i / n) % 1, x = mix(from[0] + (i % 3) * 60, to[0], k), y = mix(from[1] + (i % 4) * 34, to[1], k * k); p.at(0, 0, q => q.circle(x, y, i % 4 ? 8 : 11, i % 4 ? "#dfe5e2" : C14.base, { line: C.ink, width: 3 }), { alpha: alpha * (k < .1 ? k * 10 : k > .9 ? (1 - k) * 10 : 1) }); } }
function rock(p, x, y, r, t, o = {}) { p.at(x, y, q => { q.ellipse(0, r * 1.02, r * 1.2, r * .13, "rgba(0,0,0,.2)"); q.limbs(r * .92, t, { arms: o.arms ?? .1 }); q.path([[-r * 1.1, r * .8], [-r * 1.2, -r * .1], [-r * .6, -r * .92], [r * .3, -r], [r * 1.05, -r * .4], [r * 1.18, r * .5], [r * .8, r * .92]], "#77777f", { line: C.ink, close: true, width: 7 }); for (const [a, b] of [[-.7, .3], [.75, .1], [.1, .72], [-.35, -.7]]) q.ellipse(a * r, b * r, r * .1, r * .07, "#5d5d66"); q.face(r * .8, t, o); }, { turn: o.turn ?? 0 }); }
const bar = (p, x, y, h, v, label, k = 1) => { p.rect(x - 46, y - h, 92, h, "rgba(21,33,31,.08)", { r: 8, line: C.ink, width: 5 }); p.rect(x - 40, y - h * v * k + 3, 80, Math.max(0, h * v * k - 6), "#56666e", { r: 5 }); p.text(label, x, y + 38, { size: 28, weight: 700 }); };

export const film = {
  code: "B25", title: "Vụ án mẩu gỗ cổ", poster: [1, "nc", 1.2],
  scenes: [
    { music: "bi-an", bg: C.plate, lead: .3, tail: .5, beats: [{ cue: "ten", sfx: "mo-man", wait: 3 }],
      draw(p, s) { stars(p, s.T, 60); glow(p, 640, 380, 520, "#e0c08a", .22); p.shout("Vụ án", 640, 280, s.k("ten", .45, .2), { size: 130, color: C.paper }); p.shout("mẩu gỗ cổ", 640, 420, s.k("ten", .45, .6), { size: 150, color: C.paper }); p.text("Bài 25. Bài tập về vật lí hạt nhân", 640, 500, { size: 32, color: C.muted, alpha: s.k("ten", .5, 1.1) }); },
    },
    { // 1. Hiện trường khai quật
      beats: [
        ["ke", "Trong một hố khảo cổ, người ta tìm thấy một mẩu gỗ cháy dở."], { cue: "go", sfx: "pop", on: .7 },
        ["tt", "Câu hỏi của vụ án này: mẩu gỗ bao nhiêu tuổi?"],
        ["tt", "May quá, ta có một nhân chứng."], { cue: "nc", sfx: "nay", wait: .4 },
        ["c14", "Chào thám tử. Tôi là carbon 14. Tôi sống trong mẩu gỗ này từ hồi nó còn là cây."],
      ],
      draw(p, s) {
        p.fill("#e9dcc0"); [["#d3b98f", 150], ["#bf9d70", 300], ["#a98357", 450], ["#8f6b45", 590]].forEach(([c, y], i) => p.path([[0, y], [260, y + 16], [560, y - 8], [900, y + 14], [W, y], [W, H], [0, H]], c, { close: true })); for (let i = 0; i < 26; i++) p.ellipse((i * 197) % W, 190 + (i * 83) % 400, 9 + (i % 4) * 5, 6 + (i % 3) * 3, "rgba(21,33,31,.16)");
        p.path([[380, 640], [430, 500], [900, 500], [950, 640]], "#6d4f33", { line: C.ink, close: true, width: 6 }); log(p, 670, 545, pop(s.k("go", .4)), s.t); p.human(230, 330, 1.2, s.t, { ...TT, talk: s.say("tt"), look: .8, arms: s.who === "tt" ? .8 : .1, mood: s.since(1) > 0 && s.since(2) < 0 ? "sung" : "ranh" });
        const k = s.k("nc", .45); p.hero("bi", 960, 350, 92, s.t, { tint: C14, scale: pop(k), talk: s.say("c14"), arms: .8, look: -.7, shadow: false, jump: Math.abs(Math.sin(s.t * 5)) * 10 }); tag(p, "carbon-14", 960, 520, s.k(3, .35, 1), { size: 30 }); if (s.since(1) > 0 && s.since("nc") < 0) p.shout("Bao nhiêu tuổi?", 760, 250, s.k(1, .4, 1.4), { size: 88, back: C.white });
      },
    },
    { // 2. Cây còn sống
      music: "am-ap", shake: ["chat"],
      beats: [
        ["c14", "Bọn tôi sinh ra trên khí quyển, rồi theo khí carbonic chui vào lá cây."],
        ["ke", "Mỗi ngày, một ít carbon 14 phân rã, nhưng cây lại hấp thụ thêm. Nhờ vậy tỉ lệ trong cây gần như không đổi."],
        ["c14", "Rồi một hôm, cây bị chặt."], { cue: "chat", sfx: "thinh", wait: 1 },
        ["ke", "Từ lúc đó, lượng carbon 14 trong gỗ mới bắt đầu giảm. Vì sao vậy?"],
        { stop: "ngunglay", ask: "Vì sao cây chết rồi, carbon-14\ntrong gỗ mới bắt đầu giảm?" },
      ],
      draw(p, s) {
        p.fill("#cfe0e6"); p.circle(1130, 130, 62, "#f1e6c8", { line: C.ink, width: 5 }); ground(p, 590, "#a8b48c"); const c = s.since("chat"), f = c < 0 ? 0 : smooth(c / .8) * -1.45; tree(p, 470, 594, 1.12, s.t, f); if (c < 0) dots(p, s.t, 12, [830, 60], [500, 330], s.k(0, .6, .8)); if (c > 0) p.path([[420, 594], [440, 576], [500, 576], [524, 594]], "#c49a6c", { line: C.ink, close: true, width: 5 });
        p.hero("bi", 1010, 420, 86, s.t, { tint: C14, talk: s.say("c14"), arms: s.who === "c14" ? .8 : .1, look: -.8, mood: c > 0 ? "lo" : "vui" }); if (s.since(1) > 0 && c < 0) { arrow(p, 820, 210, 690, 250, C.ink, 9, s.k(1, .4, 2.6)); tag(p, "hấp thụ thêm", 850, 170, s.k(1, .35, 2.6), { size: 28 }); tag(p, "phân rã bớt", 200, 520, s.k(1, .35, 1.1), { size: 28 }); } if (c > 0 && c < .9) p.shout("Rắc!", 640, 230, s.k("chat", .2), { size: 120, turn: -.08, back: C.white });
      },
    },
    { // 3. Đồng hồ
      bg: "#e6ebe4",
      beats: [
        ["ke", "Vì cây không còn lấy thêm carbon từ không khí nữa. Cửa vào đã đóng, chỉ còn phân rã."], { cue: "dong", sfx: "cua", on: .62 },
        ["ke", "Một chiếc đồng hồ bắt đầu chạy. Cứ 5 730 năm, lượng carbon 14 lại còn một nửa."], { cue: "chay", sfx: "ding", on: .2 },
      ],
      draw(p, s) {
        ground(p, 600, "#c5cfc4"); log(p, 340, 470, 1.25, s.t, { face: true, mood: "ngu" }); const d = s.k("dong", .3), y = 210; if (s.since(1) < 0) { arrow(p, 340, y - 60, 340, y + 90, "#8b9aa1", 14, 1 - d); cross(p, 340, y + 10, 46, d); tag(p, "carbon mới từ không khí", 340, 100, 1, { size: 28 }); }
        const L = s.since("chay"); if (L > 0) { const k = clamp(L / 4.2) * 2; clock(p, 340, 200, 96, (k * .999) % 1); p.text(`${Math.round(k * 5730).toLocaleString("vi-VN").replace(/\./g, " ")} năm`, 340, 350, { size: 40, weight: 700 }); [["lúc chết", 1, 0], ["5 730 năm", .5, 1], ["11 460 năm", .25, 2]].forEach(([w, v, at], i) => { const q = clamp((k - at + .02) / .15); if (q > 0) p.at(0, 0, r => bar(r, 740 + i * 190, 526, 350, v, w, out(q)), { alpha: q }); }); }
        else tag(p, "chỉ còn phân rã", 860, 340, s.k(0, .4, 4.4), { size: 40 });
      },
    },
    { // 4. Kết quả đo
      music: "bi-an",
      beats: [
        ["tt", "Kết quả đo đây: mẩu gỗ chỉ còn một phần tư so với lúc cây còn sống."], { cue: "kq", sfx: "bip", on: .5 },
        ["tt", "Vậy là bao nhiêu năm nhỉ?"],
        { stop: "motnua", ask: "Còn một phần tư carbon-14, T = 5 730 năm.\nMẩu gỗ khoảng bao nhiêu tuổi?" },
        ["ke", "Một phần tư nghĩa là đã qua hai chu kì. Hai lần 5 730 là 11 460 năm."], { cue: "tinh", sfx: "tada", on: .7 },
        ["tt", "Phá án!"],
      ],
      draw(p, s) {
        room(p, { wall: "#dde5e3", floor: "#b7a58f", y: 590 }); p.human(230, 345, 1.22, s.t, { ...TT, talk: s.say("tt"), look: .8, arms: s.who === "tt" ? .8 : .1, mood: s.since(3) > 0 ? "vui" : "ranh" }); const ans = s.since(2) > 0;
        if (!ans) { p.board(820, 400, 620, 360, s.k(0, .4, .6)); bar(p, 680, 530, 260, 1, "lúc sống", s.k(0, .5, 1)); bar(p, 940, 530, 260, .25, "bây giờ", s.k("kq", .5)); p.text("còn 1/4", 940, 256, { size: 40, weight: 700, alpha: s.k("kq", .4) }); }
        else { const L = s.since(2); [["1", 500], ["1/2", 790], ["1/4", 1080]].forEach(([w, x], i) => { const k = clamp((L - .3 - i * .8) / .35); if (k) { p.at(x, 330, q => { q.circle(0, 0, 72, C.white, { line: C.ink, width: 6 }); q.text(w, 0, 20, { size: 56, weight: 700 }); }, { scale: pop(k) }); if (i) { arrow(p, x - 206, 330, x - 84, 330, C.ink, 9, k); p.text("5 730 năm", x - 145, 298, { size: 23, weight: 700, alpha: k }); } } }); p.formula("2 × 5 730 = 11 460 năm", 780, 520, s.k("tinh", .4), { size: 62, back: C.white }); }
      },
    },
    { // 5. Phông nền
      beats: [
        ["ke", "Khoan đã, thám tử. Máy đếm của ông vẫn kêu, dù bên cạnh chẳng có mẫu nào."], { cue: "keu", sfx: "geiger-it", on: .4, wait: 1 },
        ["tt", "Trời, vậy là có ma hả?"], { cue: "ma", sfx: "nay", on: .5 },
        ["ke", "Không phải ma. Đó là phông phóng xạ tự nhiên. Vậy trước khi tính, ta phải làm gì?"],
        { stop: "phong", ask: "Máy đếm kêu cả khi không có mẫu.\nTrước khi tính, phải làm gì?" },
      ],
      draw(p, s) { room(p, { wall: "#c9d3d2", floor: "#9c8a74", y: 560 }); p.rect(520, 540, 660, 40, WOOD2, { r: 8, line: C.ink, width: 5 }); const on = s.since("keu") > 0; counter(p, 940, 430, 1.1, s.t, on ? .14 : .03); if (on && Math.floor(s.t * 3.1) % 3 === 0) p.text("tạch", 1120, 330, { size: 40, weight: 700, color: C.alphaDark }); for (let i = 0; i < 14; i++) { const k = (s.t * .4 + i * .618) % 1; p.circle((i * 211) % W, 560 - k * 420, 5, `rgba(90,107,116,${.6 * (1 - k)})`); } p.human(250, 335, 1.22, s.t, { ...TT, talk: s.say("tt"), mood: s.since(1) > 0 ? "lo" : "sung", look: .8, arms: s.since(1) > 0 ? 1 : .1 }); const m = s.k("ma", .4) * (1 - s.on(2, .4)); if (m > 0) p.hero("kin", 640, 300 + Math.sin(s.t * 3) * 12, 62, s.t, { scale: pop(m), alpha: .8 * m, limbs: false, shadow: false, mood: "gian", look: -.8 }); tag(p, "không có mẫu", 625, 640, s.k(0, .35, 2.4), { size: 30 }); tag(p, "phông tự nhiên", 940, 230, s.k(2, .35, 1.4), { size: 32 }); },
    },
    { // 6. Trừ phông
      music: "vui", bg: "#e6ebe4",
      beats: [
        ["ke", "Đo riêng phông, rồi trừ nó ra khỏi số đếm."], { cue: "tru", sfx: "ding", on: .55 },
        ["ke", "Ví dụ, đo được 36 xung mỗi phút, phông là 4, thì mẫu chỉ ứng với 32."], { sfx: "cham", on: .3 }, { sfx: "cham", on: .6 }, { sfx: "tada", on: .86, wait: .5 },
      ],
      draw(p, s) { ground(p, 600, "#c5cfc4"); const L = s.since(1), d = L - s.after(1), k = f => clamp((L - d * f) / .35); [["36", "đo được", 260, .24, "#56666e"], ["4", "phông", 620, .52, "#a9b9b8"], ["32", "do mẫu", 1000, .8, C.green]].forEach(([n, w, x, f, c]) => { const q = k(f); if (L < 0 || !q) return; const h = Number(n) * 8.6; p.rect(x - 80, 590 - h * pop(q), 160, h * pop(q), c, { r: 8, line: C.ink, width: 6 }); p.text(n, x, 570 - h, { size: 74, weight: 700, alpha: q }); p.text(w, x, 650, { size: 34, weight: 700, alpha: q }); }); if (L > 0) { p.text("–", 440, 470, { size: 110, weight: 700, alpha: k(.5) }); p.text("=", 812, 470, { size: 110, weight: 700, alpha: k(.78) }); } p.shout("Trừ phông nền", 640, 150, s.k("tru", .4), { size: 110, back: C.white }); },
    },
    { // 7. Viên đá
      beats: [
        ["da", "Thám tử ơi, tính tuổi cho tôi với! Tôi là đá núi lửa."],
        ["tt", "Được thôi! Để tôi lấy carbon 14 ra đo."],
        ["ke", "Khoan. Dùng carbon 14 cho đá núi lửa có được không?"],
        { stop: "gioihan", ask: "Dùng carbon-14 để tính tuổi\nđá núi lửa có được không?" },
        ["ke", "Không được. Đá chưa từng sống, nên không lấy carbon từ không khí. Muốn tính tuổi đá, phải dùng đồng vị khác có chu kì dài hơn nhiều."], { cue: "khong", sfx: "sai", on: .06 },
        ["da", "Buồn ghê. Thôi, để tôi đi tìm bạn uranium vậy."],
      ],
      draw(p, s) { p.fill("#ead9cf"); p.path([[700, 600], [930, 190], [1010, 214], [1070, 190], [1320, 600]], "#8b6f63", { line: C.ink, close: true, width: 6 }); p.path([[930, 190], [952, 236], [980, 212], [1010, 252], [1040, 210], [1070, 190]], "#d9713c", { line: C.ink, width: 5 }); for (let i = 0; i < 6; i++) { const k = (s.t * .3 + i / 6) % 1; p.circle(1000 + Math.sin(i + s.t) * 14 + k * 40, 180 - k * 150, 18 + k * 34, `rgba(120,110,108,${.6 * (1 - k)})`); } ground(p, 600, "#b59a86"); rock(p, 720, 470, 100, s.t, { talk: s.say("da"), arms: s.who === "da" ? .9 : .1, look: -.7, mood: s.since("khong") > 0 ? "lo" : "vui" }); p.human(250, 345, 1.2, s.t, { ...TT, talk: s.say("tt"), look: .8, arms: s.who === "tt" ? .9 : .1, mood: s.since("khong") > 0 ? "sung" : "vui" }); p.shout("Không!", 640, 190, s.k("khong", .3) * (1 - s.on(4, .3)), { size: 130, back: C.white }); },
    },
    { // 8. Ba bước phá án
      music: "vui", bg: "#e6ebe4", tail: 4.2,
      beats: [
        ["ke", "Vật quá già, trên khoảng năm mươi nghìn năm, thì carbon 14 cũng còn quá ít để đo."],
        ["ke", "Bài tập nào của chương này cũng có thể phá án theo ba bước."],
        ["ke", "Một, đề hỏi số còn lại hay số đã phân rã? Hai, thời gian bằng mấy chu kì? Ba, đổi đơn vị xong mới thay số."], { sfx: "cham", on: .04 }, { sfx: "cham", on: .4 }, { sfx: "cham", on: .7 },
        ["tt", "Vụ tiếp theo, tới lượt bạn làm thám tử!"], { cue: "ket", sfx: "tada", wait: .2 },
      ],
      draw(p, s) {
        ground(p, 610, "#c5cfc4"); if (s.since(1) < 0) { log(p, 330, 420, 1.2, s.t, { face: true, mood: "ngu" }); [["0", 1], ["10 000", .3], ["30 000", .027], ["50 000 năm", .0024]].forEach(([w, v], i) => bar(p, 640 + i * 150, 560, 340, v, w, s.k(0, .5, .5 + i * .5))); return; }
        p.shout("Ba bước phá án", 640, 330, s.k(1, .4, .5) * (1 - s.on(2, .25)), { size: 124, back: C.white }); const L = s.since(2), d = L - s.after(2), k = f => clamp((L - d * f) / .35); [["1", "Còn lại hay", "đã phân rã?", .02], ["2", "Bằng mấy", "chu kì?", .38], ["3", "Đổi đơn vị", "rồi thay số", .68]].forEach(([n, a, b, f], i) => { const q = L > 0 ? k(f) : 0; if (q) p.at(250 + i * 390, 330, r => { r.rect(-170, -170, 340, 340, C.white, { r: 20, line: C.ink, width: 6 }); r.text(n, 0, -36, { size: 130, weight: 800, font: "Phudu" }); r.text(a, 0, 50, { size: 38, weight: 700 }); r.text(b, 0, 102, { size: 38, weight: 700 }); }, { scale: pop(q), turn: (i - 1) * .02 }); }); if (s.since(3) > -.2) { p.g.globalAlpha = .82; p.rect(0, 0, W, H, "#e6ebe4"); p.g.globalAlpha = 1; p.human(640, 340, 1.4, s.t, { ...TT, talk: s.say("tt"), arms: .9 }); }
        confetti(p, s.k("ket", 2.4)); endCard(p, s.on("ket", .5, 1), "Vụ án mẩu gỗ cổ", ["Bài 25. Bài tập về vật lí hạt nhân", "Mẩu gỗ và số đếm trong phim là ví dụ do nhóm đặt ra, không phải số đo thật.", "Giọng đọc tổng hợp VieNeu-TTS v3 Turbo (Apache 2.0). Nhạc và tiếng động do nhóm tạo bằng mã."]);
      },
    },
  ],
};
void WOOD; void tick;
/** Đạo cụ của phim, dùng lại cho hình minh hoạ trên web (minh-hoa.mjs). */
export { log, tree, rock, dots, bar, C14 };
