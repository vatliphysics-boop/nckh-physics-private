/** Bài 22. Phản ứng hạt nhân và năng lượng liên kết. Vụ án là hư cấu; số liệu khối lượng và năng lượng liên kết theo NIST, IAEA. */
import { C, H, W, clamp, mix, out, pop, smooth } from "../hinh.mjs";
import { WOOD2, arrow, axes, confetti, endCard, glow, ground, stars, tag } from "../do-vat.mjs";

const LIMB = "#cfd8d6", TT = { coat: "#a5835a", hair: "#3a2f29", hat: "tham tu" };
const FE = { base: "#8d9aa1", proton: "#c1cacf", neutron: "#dfe6e8", face: "#a3b0b7" }, F1 = { base: "#b48ac9", proton: "#d3b5e0", neutron: "#e8dbee", face: "#c29bd4" }, F2 = { base: "#5ea58c", proton: "#9accb9", neutron: "#d6eae2", face: "#74b69e" };
const NIGHT = "#23323a";
const CURVE = [[1, 0], [2, 1.11], [3, 2.83], [4, 7.07], [6, 5.33], [9, 6.46], [12, 7.68], [16, 7.98], [20, 8.03], [28, 8.45], [40, 8.55], [56, 8.79], [75, 8.7], [90, 8.71], [120, 8.5], [150, 8.26], [180, 8.03], [208, 7.87], [235, 7.59]];
const HOME = [[-150, 0, "p"], [-50, 0, "no"], [50, 0, "p"], [150, 0, "no"]], TIGHT = [[-36, -34, "p"], [36, -34, "no"], [36, 34, "p"], [-36, 34, "no"]];
function scale(p, x, y, value, color = "#9fe0b4") { p.rect(x - 250, y, 500, 26, C.grey, { r: 10, line: C.ink, width: 6 }); p.rect(x - 24, y + 26, 48, 30, "#7d8a8b", { line: C.ink, width: 5 }); p.rect(x - 190, y + 54, 380, 112, "#3b4a51", { r: 16, line: C.ink, width: 6 }); p.rect(x - 160, y + 72, 320, 76, "#0f1a1d", { r: 8 }); p.text(value, x, y + 128, { size: 56, weight: 700, color }); }
function four(p, x, y, t, k, { talk = {}, r = 44, mood = "vui", arms = 0 } = {}) { HOME.forEach(([dx, dy, kind], i) => { const [tx, ty] = TIGHT[i], q = smooth(k); p.hero(kind, x + mix(dx, tx, q), y - r * 1.3 * (1 - q) - 40 * q + mix(dy, ty, q) - Math.sin(q * 3.14) * 60, r, t, { seed: i, talk: talk[kind] ?? 0, mood, arms, limbs: q < .5, shadow: false, sign: kind === "p" ? "+" : undefined }); }); }

export const film = {
  code: "B22", title: "Vụ mất trộm trên bàn cân", poster: [1, "om", .9],
  scenes: [
    { music: "bi-an", bg: C.plate, lead: .3, tail: .5, beats: [{ cue: "ten", sfx: "mo-man", wait: 3 }],
      draw(p, s) { stars(p, s.T, 60); glow(p, 640, 150, 520, "#e0c08a", .28); p.shout("Vụ mất trộm", 640, 310, s.k("ten", .45, .2), { size: 140, color: C.paper }); p.shout("trên bàn cân", 640, 440, s.k("ten", .45, .6), { size: 120, color: C.paper }); p.text("Bài 22. Phản ứng hạt nhân và năng lượng liên kết", 640, 520, { size: 32, color: C.muted, alpha: s.k("ten", .5, 1.1) }); },
    },
    { // 1. Hiện trường
      bg: NIGHT,
      beats: [
        ["ke", "Đêm nọ, ở phòng cân hạt nhân xảy ra một vụ mất trộm kì lạ."],
        ["tt", "Bốn nghi phạm: hai proton, hai neutron. Tất cả bước lên cân!"], { cue: "len", sfx: ["len", "can"], wait: .7 },
        ["ke", "Bốn hạt rời nhau, tổng khối lượng là 4,0319 u."],
        ["tt", "Giờ thì nắm tay nhau, thành hạt nhân helium. Cân lại!"], { cue: "om", sfx: ["nay", "can"], wait: .9 },
        ["ke", "Chỉ còn 4,0015 u."],
        ["tt", "Thiếu mất 0,0304 u! Ai lấy?"], { cue: "thieu", sfx: "sai", on: .1 },
        ["p", "Không phải em! Tụi em vẫn đủ bốn đứa đây mà!"],
        ["ke", "Số hạt vẫn đủ, mà khối lượng lại nhỏ đi. Phần chênh lệch ấy gọi là gì?"],
        { stop: "hutkhoi", ask: "Bốn nucleon rời nặng hơn hạt nhân helium.\nPhần chênh lệch ấy gọi là gì?" },
      ],
      draw(p, s) {
        p.path([[560, 0], [900, 0], [1150, 600], [420, 600]], "rgba(255,240,205,.13)", { close: true }); ground(p, 600, "#33444c"); p.rect(690, 0, 90, 34, "#7d8a8b", { r: 6, line: C.ink, width: 5 });
        const om = clamp(s.since("om") / .8), up = s.k("len", .5), value = s.since("om") > .8 ? "4,0015 u" : up >= 1 ? "4,0319 u" : "0,0000 u"; scale(p, 780, 430, value, s.since("thieu") > 0 && Math.floor(s.t * 4) % 2 ? "#ffb59f" : "#9fe0b4");
        if (up > 0 || s.since(1) > 0) four(p, 780, mix(300, 430, out(up)), s.t, om, { talk: { p: s.say("p") }, mood: s.since("thieu") > 0 ? "lo" : "vui", arms: s.who === "p" ? .9 : .1 });
        p.human(250, 345, 1.24, s.t, { ...TT, talk: s.say("tt"), look: .8, arms: s.who === "tt" ? .8 : .15, mood: s.since("thieu") > 0 ? "sung" : "ranh", alpha: s.k(0, .5, 1.6) }); p.at(392, 520, q => { q.circle(0, 0, 38, "rgba(223,238,242,.5)", { line: C.ink, width: 8 }); q.path([[26, 28], [62, 66]], null, { line: C.ink, width: 13 }); }, { alpha: s.k(0, .5, 1.6) });
        p.shout("– 0,0304 u", 1070, 300, s.k("thieu", .35) * (1 - s.on(7, .3)), { size: 58, color: "#ffb59f", turn: -.06, font: "BVP" });
      },
    },
    { // 2. Độ hụt khối
      bg: "#e6ebe4", shake: ["ein"],
      beats: [
        ["ke", "Đó là độ hụt khối, kí hiệu là delta m."], { cue: "dm", sfx: "ding", on: .35 },
        ["ke", "Helium, sắt hay uranium cũng vậy, hạt nhân luôn nhẹ hơn tổng các nucleon rời tạo nên nó."],
        ["tt", "Nhưng phần hụt đi ấy biến đi đâu mới được?"],
        ["ke", "Muốn phá án, phải nhờ một chuyên gia."], { cue: "ein", sfx: ["thinh", "tada"], wait: .4 },
        ["ein", "E bằng m c bình phương!", { say: "E bằng em xê bình phương!" }],
        ["ke", "Theo công thức của Einstein, phần khối lượng hụt đi tương ứng với điều gì?"],
        { stop: "emc", ask: "E = mc². Phần khối lượng hụt đi\ntương ứng với điều gì?" },
      ],
      draw(p, s) {
        ground(p, 600, "#c5cfc4"); const e = s.since("ein");
        if (e < 0) { p.formula("Δm", 760, 190, s.k("dm", .4), { size: 130, back: C.white }); p.formula("Δm = [Zm_(p) + (A – Z)m_(n)] – m_(X)", 760, 300, s.k("dm", .4, .8), { size: 54, back: C.white, max: 860 });
          const k = s.k(1, .5, .2); if (k) { const x = 760, y = 480; p.path([[x, 590], [x, y - 40]], null, { line: C.ink, width: 10 }); p.at(x, y - 40, q => { q.path([[-260, 0], [260, 0]], null, { line: C.ink, width: 10 }); q.rect(-330, 0, 140, 14, C.grey, { r: 6, line: C.ink, width: 4 }); q.rect(190, 0, 140, 14, C.grey, { r: 6, line: C.ink, width: 4 }); [[-300, "p"], [-272, "no"], [-246, "p"], [-220, "no"]].forEach(([a, n], i) => q.hero(n, a, -20, 18, s.t, { limbs: false, shadow: false, seed: i })); TIGHT.forEach(([a, b, n], i) => q.hero(n, 260 + a * .42, -34 + b * .42, 18, s.t, { limbs: false, shadow: false, seed: i })); }, { turn: -.1 * smooth(k), alpha: k }); }
          p.human(230, 360, 1.18, s.t, { ...TT, talk: s.say("tt"), look: .8, mood: s.since(2) > 0 ? "lo" : "ranh", arms: s.who === "tt" ? .8 : .1 }); return; }
        for (let i = 0; i < 16; i++) { const a = i * .3927 + s.t * .15; p.path([[640, 380], [640 + Math.cos(a) * 900, 380 + Math.sin(a) * 900], [640 + Math.cos(a + .19) * 900, 380 + Math.sin(a + .19) * 900]], "rgba(201,161,232,.24)", { close: true }); }
        ground(p, 600, "#c5cfc4"); p.human(330, mix(820, 345, pop(clamp(e / .45))), 1.3, s.t, { coat: "#7a6a86", hair: "#eceae3", wild: true, talk: s.say("ein"), mood: "sung", arms: 1, look: .6 }); p.formula("E = mc^(2)", 850, 400, s.k("ein", .4, .15), { size: 190, back: C.white }); if (s.since(5) > 0) tag(p, "Albert Einstein", 330, 655, s.k(5, .3), { size: 28 });
      },
    },
    { // 3. Năng lượng liên kết
      music: "vui", bg: C.plate, shake: ["ghep"],
      beats: [
        ["ke", "Tương ứng với năng lượng đã toả ra, khi các nucleon ghép lại với nhau."],
        ["ke", "Khi tới thật sát, lực hạt nhân kéo chúng vào nhau. Bốn nucleon này toả ra khoảng 28,3 mega electronvolt."], { cue: "ghep", sfx: ["thinh", "bang"], on: .42 },
        ["ke", "Muốn tách chúng ra, bạn phải trả lại đúng ngần ấy năng lượng. Vì thế nó có tên là năng lượng liên kết."], { cue: "lk", sfx: "ding", on: .8 },
        ["tt", "Ra vậy. Chẳng có ai ăn trộm cả!"],
      ],
      draw(p, s) {
        stars(p, s.T); const g = s.since("ghep"), k = clamp((s.since(1) - .3) / 2.2) * .55 + .45 * clamp(g / .25); four(p, 640, 400, s.t, clamp(k), { r: 58, mood: g > 0 ? "vui" : "sung" });
        if (g > 0) { for (let i = 0; i < 10; i++) { const a = i * .628, r = 130 + ((g * 260 + i * 9) % 420); p.at(640, 372, q => q.wave(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * (r + 90), Math.sin(a) * (r + 90), C.gamma, { amp: 8, phase: -s.t * 14, length: 24 }), { alpha: clamp(1.5 - r / 420) * clamp(3.4 - g) }); } p.formula("28,3 MeV", 640, 150, s.k("ghep", .4), { size: 96, color: C.paper }); }
        p.shout("Năng lượng liên kết", 640, 620, s.k("lk", .4), { size: 92, color: C.paper }); if (s.since(2) > .6 && s.since(3) < 0) { const pull = Math.sin(s.t * 5) * 8; arrow(p, 500, 372, 330 - pull, 372, C.muted, 10); arrow(p, 780, 372, 950 + pull, 372, C.muted, 10); }
        if (s.since(3) > -.1) p.human(1100, 330, .92, s.t, { ...TT, talk: s.say("tt"), arms: .9, look: -.7 });
      },
    },
    { // 4. Đấu trường
      music: "hanh-dong", bg: "#dfe3d6",
      beats: [
        ["ke", "Vậy hạt nhân nào bền nhất? Mời ba đấu sĩ lên đài!"], { cue: "dai", sfx: ["coi", "trong"], wait: .6 },
        ["u", "Ta là uranium 235! Năng lượng liên kết của ta tới 1 784 mega electronvolt. Ta bền nhất!"],
        ["fe", "Khoan đã. Anh có tới 235 nucleon cơ mà."],
        ["ke", "Sắt nói đúng. Muốn so độ bền vững cho công bằng, ta phải so đại lượng nào?"],
        { stop: "rieng", ask: "Muốn so độ bền vững của các hạt nhân,\nta phải so đại lượng nào?" },
      ],
      draw(p, s) {
        for (let i = 0; i < 32; i++) p.circle(20 + (i % 16) * 82 + (i > 15 ? 40 : 0), 190 + (i > 15 ? 52 : 0) + Math.sin(s.t * 6 + i) * 5, 28, ["#9fb8a8", "#b7c7bd", "#8aa596"][i % 3], { line: "rgba(21,33,31,.3)", width: 3 });
        p.path([[90, 560], [1190, 560], [1260, 660], [20, 660]], "#c9b99a", { line: C.ink, close: true, width: 6 }); for (const y of [330, 400, 470]) p.path([[110, y], [1170, y]], null, { line: "#7f9fae", width: 9 }); for (const x of [110, 1170]) p.rect(x - 14, 290, 28, 280, C.ink, { r: 6 });
        const k = i => pop(clamp((s.since("dai") - i * .22) / .4)); p.hero("an", 290, 508, 48, s.t, { scale: k(0), mood: "ranh", arms: .3 }); p.hero("bi", 590, 470, 78, s.t, { scale: k(1), tint: FE, talk: s.say("fe"), arms: s.who === "fe" ? .9 : .2, look: .8, seed: 2 }); p.hero("bi", 950, 418, 118, s.t, { scale: k(2), talk: s.say("u"), arms: s.since(1) > 0 && s.since(2) < 0 ? 1 : .2, mood: s.since(2) > .5 ? "lo" : "gian", look: -.6, seed: 1 });
        [["helium-4", 290, "28,3 MeV"], ["sắt-56", 590, "492 MeV"], ["uranium-235", 950, "1 784 MeV"]].forEach(([n, x, v], i) => { tag(p, n, x, 640, clamp((s.since("dai") - .5 - i * .2) / .35), { size: 31 }); tag(p, v, x, [420, 350, 252][i], s.k(1, .35, .3 + i * .2), { size: 28 }); });
      },
    },
    { // 5. Chia đều cho từng nucleon
      music: "vui", bg: "#e6ebe4",
      beats: [
        ["ke", "So năng lượng liên kết riêng, tức là năng lượng liên kết chia đều cho từng nucleon."],
        ["ke", "Helium 4 khoảng 7,1. Uranium 235 khoảng 7,6. Còn sắt 56 khoảng 8,8 mega electronvolt cho mỗi nucleon."], { sfx: "cham", on: .12 }, { sfx: "cham", on: .4 }, { sfx: "tada", on: .72 },
        ["fe", "Cảm ơn, cảm ơn!"],
        ["ke", "Vẽ cho mọi hạt nhân, ta được một ngọn đồi. Càng gần đỉnh thì càng bền."], { cue: "doi", sfx: "vut", on: .1 },
        ["ke", "Muốn leo về phía đỉnh, hạt nhân nặng thì vỡ ra, còn hạt nhân nhẹ thì nhập lại. Cả hai đều toả năng lượng."],
      ],
      draw(p, s) {
        if (s.since("doi") < 0) {
          ground(p, 600, "#c5cfc4"); p.formula("ε = E_(lk) / A", 640, 130, s.k(0, .4, 1.4), { size: 84, back: C.white }); const d = s.since(1) - s.after(1), L = s.since(1);
          if (L < -.15) { const z = s.since(0), D = z - s.after(0), a = out(clamp((z - D * .42) / .7)), at = [[-46, -46], [46, -46], [-46, 46], [46, 46]]; tag(p, a > .5 ? "28,3 MeV chia cho 4 nucleon" : "helium-4: 28,3 MeV", 640, 250, clamp((z - .5) / .35), { size: 36 }); at.forEach(([x, y], i) => { const X = mix(640 + x * 1.3, 280 + i * 240, a), Y = mix(440 + y * 1.3, 410, a); p.hero(i === 0 || i === 3 ? "p" : "no", X, Y, 66, s.t, { limbs: false, shadow: false, seed: i, sign: i === 0 || i === 3 ? "+" : undefined, mood: "vui" }); tag(p, "7,1 MeV", 280 + i * 240, 530, clamp((z - D * .62 - i * .16) / .3), { size: 34, back: C.gamma }); }); }
          [["helium-4", 7.07, "7,1", 340, .1, "#ff9a80"], ["uranium-235", 7.59, "7,6", 640, .38, C.alpha], ["sắt-56", 8.79, "8,8", 940, .7, FE.base]].forEach(([n, v, w, x, f, c]) => { const k = out(clamp((L - d * f) / .6)); if (L < 0 || k <= 0) return; const h = v * 40 * k; p.rect(x - 75, 600 - h, 150, h, c, { r: 6, line: C.ink, width: 6 }); p.text(w, x, 580 - h, { size: 56, weight: 700 }); p.text(n, x, 650, { size: 32, weight: 700 }); });
          if (s.since(2) > -.1) p.hero("bi", 1140, 470, 70, s.t, { tint: FE, talk: s.say("fe"), arms: 1, jump: Math.abs(Math.sin(s.t * 7)) * 30 }); return;
        }
        p.board(640, 345, 1150, 560); const X = 170, Y = 540, w = 980, h = 390, pt = ([a, e]) => [X + a / 240 * w, Y - e / 9.4 * h], k = s.on("doi", 2.4, .2); axes(p, X, Y, w, h, { xs: [[0, "0"], [56 / 240, "56"], [.5, "120"], [235 / 240, "235"]], ys: [[7.07 / 9.4, "7,1"], [8.79 / 9.4, "8,8"]], xLabel: "số khối A", yLabel: "MeV/nucleon" });
        const n = k * (CURVE.length - 1), i = Math.floor(n), pts = CURVE.slice(0, i + 1).map(pt); if (i < CURVE.length - 1) { const a = pt(CURVE[i]), b = pt(CURVE[i + 1]); pts.push([mix(a[0], b[0], n - i), mix(a[1], b[1], n - i)]); } p.path(pts, null, { line: C.alphaDark, width: 9 });
        if (k > .5) { const [x, y] = pt([56, 8.79]); p.hero("bi", x, y - 46, 30, s.t, { tint: FE, limbs: false, shadow: false }); } if (k > .15) { const [x, y] = pt([4, 7.07]); p.circle(x, y, 13, "#ff9a80", { line: C.ink, width: 4 }); } if (k > .97) { const [x, y] = pt([235, 7.59]); p.circle(x, y, 17, C.alpha, { line: C.ink, width: 4 }); }
        const L = s.since(4); if (L > 0) { const a = clamp((L - 1.4) / .8), b = clamp((L - 3.2) / .8); arrow(p, 1090, 300, 760, 262, C.ink, 11, a); tag(p, "nặng thì vỡ ra", 930, 356, a, { size: 30 }); arrow(p, 225, 440, 330, 300, C.ink, 11, b); tag(p, "nhẹ thì nhập lại", 420, 440, b, { size: 30 }); }
      },
    },
    { // 6. Phân hạch
      music: "bi-an", bg: "#dfe8ea", shake: ["vo"],
      beats: [
        ["no", "Mình chỉ ghé uranium 235 chơi một chút thôi mà."], { cue: "vao", sfx: ["vut", "nay"], wait: .8 },
        ["u", "Ơ, sao bụng ta lạ quá. Á!", { gap: .1 }], { cue: "vo", sfx: "bup", wait: 1.1 },
        ["ke", "Uranium 235 nhận một neutron, rồi vỡ thành hai mảnh, kèm theo vài neutron mới. Quá trình ấy gọi là gì?"],
        { stop: "phanhach", ask: "Uranium-235 nhận một neutron rồi vỡ\nthành hai mảnh. Quá trình ấy gọi là gì?" },
      ],
      draw(p, s) {
        ground(p, 590, "#b9c8c6"); const v = s.since("vao"), b = s.since("vo"), k = clamp(v / .45);
        if (b < 0) { const w = v > .4 ? Math.sin(s.t * 22) * (.05 + .05 * clamp((v - .4) / 1.6)) : 0; p.hero("bi", 740, 400, 145, s.t, { talk: s.say("u"), sx: 1 + w, sy: 1 - w, mood: v > .4 ? "lo" : "ranh", look: v < .4 ? -.8 : 0, arms: v > .4 ? .8 : .1 }); if (k < 1) p.hero("no", mix(270, 640, k), 420 - Math.sin(k * 3.14) * 70, 52, s.t, { talk: s.say("no"), arms: .7, look: 1, limbs: v < 0, shadow: v < 0, scale: 1 - .5 * k }); }
        else { const q = out(b / .8); p.hero("bi", 740 - 260 * q, 420, 96, s.t, { tint: F1, mood: b < 1 ? "sung" : "vui", arms: .4 }); p.hero("bi", 740 + 270 * q, 430, 86, s.t, { tint: F2, mood: b < 1 ? "sung" : "vui", seed: 3, arms: .4 }); [[-1.98, .92], [-1.12, .87], [-1.55, .95]].forEach(([a, f], i) => p.hero("no", 740 + Math.cos(a) * 250 * f * q + Math.sin(s.t * 3 + i) * 6, 410 + Math.sin(a) * 210 * f * q, 30, s.t, { limbs: false, shadow: false, seed: i, mood: "vui" })); if (b < .5) for (let i = 0; i < 14; i++) { const a = i * .449, r = b / .5; p.path([[740 + Math.cos(a) * (150 + 90 * r), 400 + Math.sin(a) * (150 + 90 * r)], [740 + Math.cos(a) * (180 + 190 * r), 400 + Math.sin(a) * (180 + 190 * r)]], null, { line: C.alphaDark, width: 11 * (1 - r) + 1 }); } }
      },
    },
    { // 7. Dây chuyền
      music: "hanh-dong", bg: C.plate,
      beats: [
        ["ke", "Đó là phân hạch. Mỗi lần như thế toả ra khoảng 200 mega electronvolt."], { cue: "ph", sfx: "ding", on: .1 },
        ["ke", "Những neutron mới lại đi gặp uranium khác. Một thành hai, hai thành bốn, bốn thành tám. Đó là phản ứng dây chuyền."], { cue: "day", sfx: "len", on: .1 }, { sfx: "thinh", on: .38, gain: .6 }, { sfx: "thinh", on: .5, gain: .7 }, { sfx: "thinh", on: .6, gain: .8 },
      ],
      draw(p, s) {
        stars(p, s.T, 40); const L = s.since("day"), d = s.since(1) - s.after(1);
        if (L < 0) { p.shout("Phân hạch", 640, 330, s.k("ph", .4), { size: 170, color: C.paper }); p.formula("≈ 200 MeV mỗi lần", 640, 440, s.k(0, .4, 2.4), { size: 60, color: C.muted }); return; }
        const pos = (g, i) => [180 + g * 290, 90 + 530 * (i + .5) / 2 ** g], when = [0, d * .28, d * .42, d * .52];
        for (let g = 0; g < 4; g++) for (let i = 0; i < 2 ** g; i++) { const a = L - when[g], [x, y] = pos(g, i); if (g) { const [X, Y] = pos(g - 1, i >> 1), f = clamp((a + .45) / .45); if (f > 0) p.path([[X, Y], [mix(X, x, f), mix(Y, y, f)]], null, { line: C.neutron, width: 4, dash: [10, 9] }); if (f > 0 && f < 1) p.circle(mix(X, x, f), mix(Y, y, f), 11, C.neutron, { line: C.ink, width: 3 }); } if (a > 0) { const r = [44, 38, 32, 24][g]; if (a < .4) p.circle(x, y, r + a * 110, null, { line: `rgba(246,198,82,${1 - a / .4})`, width: 9 }); p.circle(x - r * .5, y, r * .72, F1.base, { line: C.ink, width: 4 }); p.circle(x + r * .5, y, r * .66, F2.base, { line: C.ink, width: 4 }); } else if (a > -.45 || !g) p.circle(x, y, [44, 38, 32, 24][g], C.alpha, { line: C.ink, width: 4 }); }
        ["1", "2", "4", "8"].forEach((w, g) => { if (L > when[g]) p.text(w, 180 + g * 290, 680, { size: 54, weight: 700, color: C.paper }); });
      },
    },
    { // 8. Trong lòng Mặt Trời
      music: "am-ap", bg: "#e58a3a",
      beats: [
        ["ke", "Còn các hạt nhân nhẹ thì làm ngược lại: tìm nhau để nhập vào. Chuyện ấy đang xảy ra trong lòng Mặt Trời."],
        ["p", "Lại đây nào, bạn ơi!"], { cue: "gan", sfx: "vut", wait: .6 }, { cue: "bat", sfx: "nay", wait: .4 },
        ["p2", "Không được đâu! Tụi mình cùng điện dương, đẩy nhau mà!"],
        ["ke", "Vì sao phải có nhiệt độ rất cao thì chúng mới nhập được vào nhau?"],
        { stop: "mattroi", ask: "Vì sao tổng hợp hạt nhân\ncần nhiệt độ rất cao?" },
      ],
      draw(p, s) { sun(p, s.t); const g = s.since("gan"), b = s.since("bat"), x = g < 0 ? 300 : b < 0 ? mix(300, 110, out(g / .6)) : mix(110, 260, pop(clamp(b / .5))); p.hero("p", 640 - x, 400, 92, s.t, { sign: "+", talk: s.say("p"), arms: 1, look: 1, mood: b > 0 ? "sung" : "vui" }); p.hero("p", 640 + x, 400, 92, s.t, { sign: "+", talk: s.say("p2"), look: -1, mood: "lo", arms: .4, seed: 2 }); if (g > .3) { const a = b > 0 ? 1 : (g - .3) / .3; arrow(p, 640 - x - 110, 400, 640 - x - 230, 400, C.ink, 11, a); arrow(p, 640 + x + 110, 400, 640 + x + 230, 400, C.ink, 11, a); } if (s.since(0) > 0 && s.since(1) < 0) tag(p, "trong lòng Mặt Trời", 640, 640, s.k(0, .4, 3.4), { size: 32 }); },
    },
    { // 9. Nhập lại
      bg: "#e58a3a", shake: ["nhap"],
      beats: [
        ["ke", "Vì nóng nghĩa là chạy nhanh. Chạy đủ nhanh, hai hạt nhân mới thắng được lực đẩy điện, tới sát nhau cho lực hạt nhân giữ lại."], { cue: "lao", sfx: "vut", on: .72 }, { cue: "nhap", sfx: ["thinh", "tada"], on: .86 },
        ["ke", "Lõi Mặt Trời nóng khoảng mười lăm triệu độ. Mỗi giây, Mặt Trời nhẹ đi khoảng bốn triệu tấn, và toả ra thành ánh sáng bạn đang thấy."], { cue: "sang", sfx: "bang", on: .4 },
      ],
      draw(p, s) {
        if (s.since(1) < 0) { sun(p, s.t, 2.4); const n = s.since("nhap"), l = clamp(s.since("lao") / Math.max(.2, s.since("lao") - n)); if (n < 0) { const x = s.since("lao") > 0 ? mix(520, 60, l * l) : 520 + Math.sin(s.t * 4) * 20; for (const d of [-1, 1]) { for (let i = 1; i < 5; i++) p.circle(640 + d * (x + i * 46), 390, 56 - i * 9, `rgba(255,111,80,${.34 - i * .06})`); p.hero("p", 640 + d * x, 390, 70, s.t, { sign: "+", limbs: false, shadow: false, look: -d, mood: "gian" }); } } else { glow(p, 640, 390, 420 * (1 + n * .2), "#fff3cf", .95); p.circle(640, 390, 120 + n * 420, null, { line: `rgba(255,255,255,${clamp(1 - n)})`, width: 16 }); p.hero("p", 604, 390, 66, s.t, { limbs: false, shadow: false, mood: "vui" }); p.hero("no", 676, 390, 66, s.t, { limbs: false, shadow: false, mood: "vui", seed: 1 }); tag(p, "hạt nhân nặng hơn, và toả năng lượng", 640, 590, clamp((n - .4) / .35), { size: 30 }); } return; }
        p.fill(C.plate); stars(p, s.T); glow(p, 330, 340, 430, "#f3a24a", .9); p.circle(330, 340, 190, "#f0a04b", { line: C.ink, width: 6 }); p.at(330, 340, q => q.face(150, s.t, { mood: "vui", look: .7 })); tag(p, "lõi: khoảng 15 triệu độ", 330, 610, s.k(1, .4, .8), { size: 30 });
        const k = s.k("sang", .5); for (let i = 0; i < 5; i++) if (k) p.wave(560, 250 + i * 46, mix(560, 930, out(clamp(s.since("sang") / .8))), 300 + i * 26, C.gamma, { amp: 7, phase: -s.t * 12 }); p.circle(1030, 350, 84, "#5f9fb8", { line: C.ink, width: 6 }); p.path([[990, 300], [1040, 290], [1066, 330], [1030, 360], [1000, 346]], "#7fae6c", { close: true }); p.path([[1010, 384], [1050, 376], [1064, 402], [1030, 418]], "#7fae6c", { close: true }); tag(p, "nhẹ đi khoảng 4 triệu tấn mỗi giây", 860, 110, s.k(1, .4, 3.4), { size: 30 });
      },
    },
    { // 10. Kết
      music: "vui", bg: NIGHT, tail: 4.2,
      beats: [
        ["tt", "Vụ án khép lại. Chẳng có tên trộm nào, chỉ có một công thức."], { cue: "dong", sfx: "thinh", wait: .2 },
        ["ke", "Ở lớp, bạn sẽ tự cân hạt nhân, tính độ hụt khối, rồi xem hạt nhân nào bền nhất."], { cue: "ket", sfx: "tada", wait: .2 },
      ],
      draw(p, s) { ground(p, 600, "#33444c"); p.human(380, 345, 1.26, s.t, { ...TT, talk: s.say("tt"), arms: .5, look: .5 }); p.at(840, 360, q => { q.rect(-220, -150, 440, 300, "#d9b98a", { r: 12, line: C.ink, width: 6 }); q.rect(-220, -178, 170, 44, "#d9b98a", { r: 10, line: C.ink, width: 6 }); q.rect(-190, -118, 380, 236, C.white, { r: 6, line: C.ink, width: 4 }); q.text("E_(lk) = Δm·c^(2)", 0, 18, { size: 54, weight: 700, max: 350 }); const k = s.k("dong", .25); if (k) q.at(60, 78, r => { r.rect(-128, -36, 256, 66, null, { r: 8, line: C.alphaDark, width: 7 }); r.text("ĐÃ PHÁ ÁN", 0, 12, { size: 38, weight: 700, color: C.alphaDark }); }, { scale: 1 + 1.4 * (1 - out(k)), turn: -.12, alpha: k }); }, { turn: .03 });
        confetti(p, s.k("ket", 2.4)); endCard(p, s.on("ket", .5, 1), "Vụ mất trộm trên bàn cân", ["Bài 22. Phản ứng hạt nhân và năng lượng liên kết", "Hình phóng to, không theo tỉ lệ. Vụ án là hư cấu, số liệu hạt nhân theo NIST và IAEA.", "Giọng đọc tổng hợp VieNeu-TTS v3 Turbo (Apache 2.0). Nhạc và tiếng động do nhóm tạo bằng mã."]); },
    },
  ],
};
function sun(p, t, speed = 1) { for (let i = 0; i < 34; i++) { const a = i * 2.399, r = 60 + (i * 71) % 620, x = 640 + Math.cos(a + t * .05 * speed) * r * 1.15, y = 380 + Math.sin(a + t * .05 * speed) * r * .7; p.circle(x + Math.sin(t * 2 * speed + i) * 16, y + Math.cos(t * 2.3 * speed + i) * 14, 34 + (i % 5) * 12, i % 2 ? "rgba(255,214,140,.2)" : "rgba(200,84,30,.16)"); } }
void WOOD2; void LIMB; void H; void W;
/** Đạo cụ của phim, dùng lại cho hình minh hoạ trên web (minh-hoa.mjs). */
export { scale, four, sun, FE, F1, F2, TT, CURVE };
