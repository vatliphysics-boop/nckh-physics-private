/** Bài 24. Công nghiệp hạt nhân. Nhà máy vẽ theo sơ đồ lò nước áp lực, đã giản lược. */
import { C, H, W, clamp, mix, out, pop, smooth } from "../hinh.mjs";
import { WOOD, WOOD2, arrow, confetti, cross, endCard, glow, ground, room, stars, tag, tick } from "../do-vat.mjs";

const HS = { coat: "#7f9fae", hair: "#2f2a28" }, KS = { coat: "#c98f3d", hair: "#3a2f29", helmet: "#eff2f0" }, BS = { coat: "#ffffff", hair: "#2f2a28", glasses: true };
const HOT = "#e58a3a", COOL = "#8fc1d3", NUOC = "#cfe6ee";
const LOOP1 = [[290, 300], [465, 300], [505, 385], [465, 470], [290, 470]], LOOP2 = [[465, 236], [465, 196], [640, 196], [640, 300]], LOOP3 = [[700, 372], [700, 480], [530, 480]];
function along(path, k) { const len = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i][0], q[1] - path[i][1])), total = len.reduce((a, b) => a + b); let d = clamp(k) * total; for (let i = 0; i < len.length; i++) { if (d <= len[i]) return [mix(path[i][0], path[i + 1][0], d / len[i]), mix(path[i][1], path[i + 1][1], d / len[i])]; d -= len[i]; } return path.at(-1); }
function pipe(p, path, color, t, on, n, dot) { p.path(path, null, { line: C.ink, width: 32 }); p.path(path, null, { line: color, width: 21 }); if (on > 0) for (let i = 0; i < n; i++) { const [x, y] = along(path, (i / n + t * .22) % 1); p.at(0, 0, q => q.circle(x, y, 6, dot), { alpha: on }); } }
/** Sơ đồ nhà máy: heat, steam, spin, power là mức hoạt động của từng khâu. */
function plant(p, t, { heat = 1, steam = 1, spin = 1, power = 1, rods = .3 } = {}) {
  p.fill("#dfe8ea"); ground(p, 612, "#b9c8c6");
  p.rect(70, 215, 220, 380, NUOC, { r: 44, line: C.ink, width: 7 }); p.at(0, 0, q => q.rect(78, 300, 204, 250, "rgba(229,138,58,.5)", { r: 24 }), { alpha: heat });
  for (let i = 0; i < 5; i++) p.rect(104 + i * 35, 335, 17, 190, heat > .3 ? "#d9713c" : "#7d8a8b", { r: 3, line: C.ink, width: 3 }); for (let i = 0; i < 4; i++) { const b = 335 + rods * 185; p.rect(125 + i * 35, 185, 9, b - 185, "#3b4a51", { line: C.ink, width: 2 }); }
  if (heat > .2) for (let i = 0; i < 5; i++) { const x = 100 + i * 40, y = 320 - ((t * 26 + i * 13) % 40); p.at(0, 0, q => q.wave(x, y, x, y - 34, "#b9552b", { amp: 4, width: 4, length: 17, phase: t * 5 }), { alpha: .75 * heat }); }
  p.rect(400, 226, 130, 330, NUOC, { r: 34, line: C.ink, width: 7 }); pipe(p, LOOP1, heat > .4 ? HOT : COOL, t, heat, 11, "#ffe2bd"); pipe(p, LOOP2, "#eef4f5", t, steam, 8, "#9fb0b1"); pipe(p, LOOP3, COOL, t, steam, 7, "#eef4f5");
  if (steam > .1) for (let i = 0; i < 7; i++) { const k = (t * .8 + i * .21) % 1; p.circle(420 + (i * 29) % 90, 300 - k * 60, 8, `rgba(255,255,255,${.8 * steam * (1 - k)})`); }
  p.path([[760, 310], [832, 310]], null, { line: C.ink, width: 16 }); p.path([[640, 268], [764, 226], [764, 394], [640, 352]], "#b9c3c6", { line: C.ink, close: true, width: 7 }); for (let i = 0; i < 4; i++) { const x = 664 + i * 26, r = 30 + i * 12, a = t * 13 * spin + i; p.path([[x, 310 - r * Math.cos(a)], [x, 310 + r * Math.cos(a)]], null, { line: C.ink, width: 7 }); }
  p.rect(640, 436, 134, 88, NUOC, { r: 12, line: C.ink, width: 6 }); p.rect(832, 252, 120, 116, "#c98f3d", { r: 14, line: C.ink, width: 7 }); p.text("G", 892, 330, { size: 58, weight: 700 });
  p.path([[952, 310], [1020, 310], [1020, 330], [1090, 330]], null, { line: C.ink, width: 7 }); if (power > .3) for (let i = 0; i < 3; i++) { const [x, y] = along([[952, 310], [1020, 310], [1020, 330], [1090, 330]], (t * 1.4 + i / 3) % 1); p.circle(x, y, 7, C.gamma, { line: C.ink, width: 2 }); } p.bulb(1140, 320, 1, power);
  p.path([[774, 480], [860, 480], [860, 560], [920, 560]], null, { line: C.ink, width: 20 }); p.path([[774, 480], [860, 480], [860, 560], [920, 560]], null, { line: COOL, width: 11 }); p.path([[900, 608], [928, 520], [922, 462], [1008, 462], [1002, 520], [1030, 608]], "#dcdfd8", { line: C.ink, close: true, width: 6 });
  if (steam > .3) for (let i = 0; i < 6; i++) { const k = (t * .35 + i / 6) % 1; p.circle(965 + Math.sin(i * 2 + t) * 16 + k * 40, 452 - k * 90, 14 + k * 24, `rgba(255,255,255,${.95 * (1 - k)})`); }
}
function mango(p, x, y, r, t, o = {}) { p.at(x, y, q => { const { g } = q; q.ellipse(0, r * 1.12, r * .9, r * .1, "rgba(0,0,0,.18)"); q.limbs(r, t, { arms: o.arms ?? .1, walk: o.walk }); g.beginPath(); g.moveTo(-r * .1, -r); g.bezierCurveTo(r * 1.3, -r * 1.05, r * 1.25, r * .75, r * .2, r); g.bezierCurveTo(-r * .9, r * 1.12, -r * 1.35, -r * .35, -r * .1, -r); g.closePath(); g.fillStyle = "#f2b84a"; g.fill(); g.lineWidth = r * .06; g.strokeStyle = C.ink; g.stroke(); q.ellipse(r * .45, -r * .4, r * .4, r * .34, "rgba(206,88,52,.35)"); q.path([[-r * .08, -r], [r * .02, -r * 1.25]], null, { line: "#6b4a32", width: r * .1 }); g.beginPath(); g.moveTo(0, -r * 1.2); g.quadraticCurveTo(r * .5, -r * 1.62, r * .92, -r * 1.2); g.quadraticCurveTo(r * .46, -r * 1.04, 0, -r * 1.2); g.fillStyle = "#6fa05a"; g.fill(); g.lineWidth = r * .05; g.stroke(); q.face(r * .82, t, { ...o }); }, { turn: o.turn ?? 0 }); }
function germ(p, x, y, r, t, o = {}) { p.at(x, y, q => { const { g } = q; g.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * 6.283, d = r * (1 + .16 * Math.sin(a * 7 + t * 5)); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.closePath(); g.fillStyle = "#7d9b57"; g.fill(); g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke(); q.face(r * .85, t, { mood: "ranh", ...o }); }, { alpha: o.alpha ?? 1, turn: o.turn ?? 0 }); }
function ward(p) { room(p, { wall: "#dcebe6", floor: "#b7c7bd", y: 590 }); p.rect(340, 505, 620, 40, C.white, { r: 12, line: C.ink, width: 6 }); p.rect(380, 545, 26, 90, C.grey, { line: C.ink, width: 5 }); p.rect(890, 545, 26, 90, C.grey, { line: C.ink, width: 5 }); }
function patient(p, t, heart) { p.circle(410, 452, 48, C.skin, { line: C.ink, width: 5 }); p.at(410, 452, q => q.face(44, t, { mood: "ngu" }), { turn: -.2 }); p.rect(456, 420, 440, 84, "#a9c4cf", { r: 40, line: C.ink, width: 5 }); if (heart > 0) { glow(p, 540, 456, 90, C.gamma, heart * (.7 + .3 * Math.sin(t * 7))); p.at(540, 456, q => { const { g } = q; g.beginPath(); g.moveTo(0, 26); g.bezierCurveTo(-52, -8, -26, -44, 0, -18); g.bezierCurveTo(26, -44, 52, -8, 0, 26); g.fillStyle = "#c98f3d"; g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke(); }, { scale: 1 + .08 * Math.sin(t * 7) }); } }
function neutrons(p, n, t, box, gone = 0) { for (let i = 0; i < n; i++) { const x = box.x + ((i * 137.5 + t * (90 + (i % 5) * 30) * (i % 2 ? 1 : -1)) % box.w + box.w) % box.w, y = box.y + ((i * 83.1 + t * (70 + (i % 4) * 26) * (i % 3 ? 1 : -1)) % box.h + box.h) % box.h; if (i < n * (1 - gone)) p.hero("no", x, y, 17, t, { limbs: false, shadow: false, seed: i, still: true }); } }

export const film = {
  code: "B24", title: "Chuyến đi của Nơ", poster: [3, "sang", 1],
  scenes: [
    { music: "vui", bg: C.plate, lead: .3, tail: .5, beats: [{ cue: "ten", sfx: "mo-man", wait: 3 }],
      draw(p, s) { stars(p, s.T, 80); p.shout("Chuyến đi", 640, 300, s.k("ten", .45, .2), { size: 140, color: C.paper }); p.shout("của Nơ", 640, 440, s.k("ten", .45, .6), { size: 140, color: C.paper }); p.text("Bài 24. Công nghiệp hạt nhân", 640, 520, { size: 32, color: C.muted, alpha: s.k("ten", .5, 1.1) }); const k = clamp((s.t - .8) / 1.6); if (k > 0) p.hero("no", mix(-80, 1000, out(k)), 610 - Math.abs(Math.sin(k * 9)) * 90 * (1 - k), 46, s.t, { limb: "#cfd8d6", shadow: false, arms: .9 }); },
    },
    { // 1. Mất điện
      beats: [
        { cue: "dau", wait: 1 }, { cue: "tat", sfx: "sai", wait: .4 },
        ["hs", "Ôi không, mất điện rồi! Mai kiểm tra mà."],
        { cue: "no", sfx: "nay", wait: .3 }, ["no", "Để mình lo! Mình là Nơ, một neutron."],
        ["hs", "Bé xíu như bạn mà thắp được đèn á?"],
        ["no", "Đi theo mình rồi biết!"], { cue: "di", sfx: "vut", wait: .5 },
      ],
      draw(p, s) {
        room(p, { wall: "#efe3c9", floor: "#b98d5f" }); p.rect(300, 470, 680, 30, WOOD, { r: 8, line: C.ink, width: 6 }); p.rect(340, 500, 28, 150, WOOD2, { line: C.ink, width: 5 }); p.rect(910, 500, 28, 150, WOOD2, { line: C.ink, width: 5 });
        p.path([[870, 470], [870, 330], [800, 270]], null, { line: C.ink, width: 14 }); p.path([[740, 300], [806, 226], [856, 280]], "#c98f3d", { line: C.ink, close: true, width: 6 }); p.path([[560, 470], [640, 448], [720, 470]], C.white, { line: C.ink, close: true, width: 5 });
        p.human(480, 300, 1.05, s.t, { ...HS, talk: s.say("hs"), mood: s.since("tat") > 0 && s.since("no") < 0 ? "lo" : "vui", look: s.since("no") > 0 ? .8 : .4, arms: s.who === "hs" ? .8 : .1 }); p.rect(300, 470, 680, 30, WOOD, { r: 8, line: C.ink, width: 6 });
        const dark = s.k("tat", .12); if (!dark) glow(p, 780, 380, 330, "#ffe9a8", .8); else { p.g.globalAlpha = .74; p.rect(-20, -20, W + 40, H + 40, "#0d1518"); p.g.globalAlpha = 1; }
        if (s.since("no") >= 0) { const g = s.k("di", .5), x = 1070 + 320 * g; glow(p, x, 390, 250, "#cfe6ee", .55); p.hero("no", x, 400, 76, s.t, { limb: "#cfd8d6", scale: pop(s.since("no") / .4), talk: s.say("no"), arms: 1, look: -.8, shadow: false, jump: Math.abs(Math.sin(s.t * 6)) * 14 }); if (s.since("no") > .3) { glow(p, 480, 300, 190, "#cfe6ee", .16); } }
      },
    },
    { // 2. Trong nhà máy
      music: "hanh-dong", shake: ["vo"],
      beats: [
        ["ke", "Nơ chui vào lõi lò phản ứng, và gặp một hạt nhân uranium 235."], { cue: "vo", sfx: "bup", wait: .7 },
        ["ke", "Hạt nhân vỡ ra. Các mảnh văng đi, làm nước quanh đó nóng rực lên."], { cue: "nong", sfx: "lua", on: .6 },
        ["no", "Nước nóng chạy đi kìa! Đuổi theo!"], { cue: "xem", sfx: "nuoc", wait: 1.2 },
        ["ke", "Đố bạn: từ lõi lò tới bóng đèn, năng lượng đi theo thứ tự nào?"],
        { stop: "chuoi", ask: "Từ lõi lò tới bóng đèn, năng lượng\nđi theo thứ tự nào?" },
      ],
      draw(p, s) {
        if (s.since(2) < -.05) {
          p.fill(NUOC); const hot = s.k("nong", 1.2); p.g.globalAlpha = hot * .75; p.rect(0, 0, W, H, HOT); p.g.globalAlpha = 1; for (const x of [90, 1120]) p.rect(x, 0, 80, H, "#7d8a8b", { line: C.ink, width: 6 }); for (let i = 0; i < 14; i++) { const x = 210 + (i * 173) % 880, y = H + 60 - ((s.t * (40 + hot * 150) + i * 97) % (H + 160)); p.wave(x, y, x, y - 90, hot > .3 ? "rgba(185,85,43,.45)" : "rgba(143,193,211,.7)", { amp: 9, width: 6, length: 44, phase: s.t * 3 + i }); }
          const v = s.since("vo"), k = clamp((s.since(0) - .6) / 2.6);
          if (v < 0) { p.hero("bi", 760, 370, 130, s.t, { mood: k > .9 ? "sung" : "ranh", look: -.8, limbs: false, shadow: false }); p.hero("no", mix(-60, 590, smooth(k)), 370 + Math.sin(s.t * 6) * 20, 50, s.t, { limbs: false, shadow: false, look: 1 }); }
          else { const q = out(v / 1.1); p.hero("bi", 760 - 320 * q, 390 + 60 * q, 84, s.t, { tint: { base: "#b48ac9", proton: "#d3b5e0", neutron: "#e8dbee", face: "#c29bd4" }, limbs: false, shadow: false, mood: "sung", turn: -q * 3 }); p.hero("bi", 760 + 280 * q, 380 - 80 * q, 76, s.t, { tint: { base: "#5ea58c", proton: "#9accb9", neutron: "#d6eae2", face: "#74b69e" }, limbs: false, shadow: false, mood: "sung", turn: q * 3, seed: 2 }); [[-1.1, 260], [-2.1, 300], [1.2, 240]].forEach(([a, r], i) => p.hero("no", 760 + Math.cos(a) * r * q, 370 + Math.sin(a) * r * q, 34, s.t, { limbs: false, shadow: false, seed: i })); if (v < .4) p.circle(760, 370, 120 + v * 700, null, { line: `rgba(255,255,255,${1 - v / .4})`, width: 18 }); p.shout("nóng!", 640, 160, s.k("nong", .3), { size: 120, back: C.white }); } return;
        }
        const x = s.since("xem"); plant(p, s.t, { heat: clamp(.6 + x), steam: clamp((x - .2) / .5), spin: clamp((x - .6) / .5), power: 0 }); if (s.since(3) < 0) { const [a, b] = along([[290, 300], [465, 300], [465, 196], [640, 196], [640, 300], [892, 230], [1140, 230]], clamp((s.since(2) - .3) / 3.4)); p.hero("no", a, b - 34, 32, s.t, { talk: s.say("no"), arms: 1, shadow: false, look: 1 }); }
        if (s.since(3) > 0) [[180, 400], [465, 390], [702, 310], [892, 310]].forEach(([a, b]) => { p.circle(a, b, 40, C.white, { line: C.ink, width: 5 }); p.text("?", a, b + 17, { size: 50, weight: 700 }); });
      },
    },
    { // 3. Chuỗi năng lượng
      music: "vui",
      beats: [
        ["ke", "Năng lượng hạt nhân biến thành nhiệt. Nhiệt tạo ra hơi nước. Hơi nước làm quay tua-bin. Tua-bin kéo máy phát, và ta có điện."], { sfx: "cham", on: .08 }, { sfx: "cham", on: .32 }, { sfx: "cham", on: .58 }, { cue: "sang", sfx: ["dien", "ding"], on: .88, wait: .3 },
        ["ke", "Để ý hai vòng nước nhé. Chúng truyền nhiệt cho nhau, nhưng không trộn vào nhau."],
        ["ke", "Còn đám trắng bay ra từ tháp làm mát chỉ là hơi nước ngưng tụ, không phải khói."],
      ],
      draw(p, s) {
        const L = s.since(0), d = s.since(0) - s.after(0), on = f => clamp((L - d * f) / .4); plant(p, s.t, { heat: 1, steam: on(.25), spin: on(.5), power: s.k("sang", .3) });
        [["hạt nhân", 180, .05], ["nhiệt", 465, .25], ["cơ", 702, .5], ["điện", 940, .8]].forEach(([w, x, f], i) => { tag(p, w, x, 662, on(f), { size: 34, w: 190 }); if (i) arrow(p, [0, 282, 566, 803][i], 662, [0, 362, 600, 838][i], 662, C.ink, 9, on(f)); });
        if (s.since(1) > 0 && s.since(2) < 0) { p.path(LOOP1, null, { line: "rgba(184,54,29,.85)", width: 8, dash: [18, 14] }); tag(p, "vòng 1", 345, 250, s.k(1, .3, .6), { size: 26 }); tag(p, "vòng 2", 560, 150, s.k(1, .3, 1), { size: 26 }); } if (s.since(2) > 0) tag(p, "hơi nước ngưng tụ", 1060, 410, s.k(2, .35, 1.4), { size: 28 });
      },
    },
    { // 4. Đông quá
      music: "hanh-dong",
      beats: [
        ["no", "Ơ, sao càng lúc càng đông bạn mình thế này?"],
        ["ke", "Mỗi phân hạch lại sinh ra hai, ba neutron mới. Nếu để mặc, phản ứng sẽ tăng lên rất nhanh."], { cue: "bao", sfx: "bao-dong", on: .7, wait: .2 },
        ["ks", "Hạ thanh điều khiển xuống!"], { cue: "ha", sfx: "can", wait: .8 },
        ["ke", "Thanh điều khiển làm gì với các neutron?"],
        { stop: "thanh", ask: "Hạ thanh điều khiển xuống sâu hơn\nđể giảm công suất. Thanh này làm gì?" },
      ],
      draw(p, s) { core(p, s, { n: Math.round(mix(4, 46, clamp((s.t - .5) / 9))), rods: mix(.08, .3, s.on("ha", .7)), alarm: s.since("bao") > 0, gauge: clamp(s.t / 10) }); p.human(1130, 440, .95, s.t, { ...KS, talk: s.say("ks"), mood: s.since("bao") > 0 ? "sung" : "vui", look: -.8, arms: s.since(2) > -.2 ? 1 : .1 }); if (s.since(1) < 0) p.hero("no", 330, 430, 58, s.t, { talk: s.say("no"), arms: .9, mood: "lo", shadow: false, limbs: true }); },
    },
    { // 5. Thanh điều khiển
      music: "vui",
      beats: [
        { cue: "xuong", sfx: "ep", gain: .6, wait: .5 }, ["no", "Úi, nó nuốt mất mấy bạn mình rồi!"],
        ["ke", "Thanh điều khiển hấp thụ bớt neutron. Ít neutron hơn thì ít phân hạch hơn, và công suất giảm xuống."],
        ["ke", "Lò chạy ổn định khi mỗi phân hạch, tính trung bình, chỉ gây ra đúng một phân hạch tiếp theo."], { cue: "on", sfx: "ding", on: .86, wait: .4 },
        { cue: "den", sfx: "dien", wait: .3 }, ["hs", "Có điện rồi! Cảm ơn Nơ nha!"],
      ],
      draw(p, s) {
        if (s.since("den") < 0) { const k = s.on("xuong", 2.6); core(p, s, { n: Math.round(mix(46, 12, clamp(s.t / 5))), rods: mix(.3, .82, k), gauge: mix(1, .45, clamp(s.t / 5)), eat: true }); p.human(1130, 440, .95, s.t, { ...KS, mood: "vui", look: -.8, arms: .1 }); if (s.since(0) > 0 && s.since(1) < 0) p.hero("no", 640, 560, 54, s.t, { talk: s.say("no"), arms: 1, mood: "sung", shadow: false }); if (s.since(2) > 0) { const y = 640; [320, 520, 720].forEach((x, i) => { const a = s.k(2, .3, 1.4 + i * .5); if (a) { p.circle(x, y, 24 * pop(a), C.alpha, { line: C.ink, width: 4 }); if (i) arrow(p, x - 160, y, x - 36, y, C.ink, 7, a); } }); } return; }
        room(p, { wall: "#efe3c9", floor: "#b98d5f" }); glow(p, 780, 380, 380, "#ffe9a8", .95); p.rect(340, 500, 28, 150, WOOD2, { line: C.ink, width: 5 }); p.rect(910, 500, 28, 150, WOOD2, { line: C.ink, width: 5 }); p.path([[870, 470], [870, 330], [800, 270]], null, { line: C.ink, width: 14 }); p.path([[740, 300], [806, 226], [856, 280]], "#c98f3d", { line: C.ink, close: true, width: 6 }); p.human(480, 300, 1.05, s.t, { ...HS, talk: s.say("hs"), arms: 1, look: .7 }); p.rect(300, 470, 680, 30, WOOD, { r: 8, line: C.ink, width: 6 }); p.hero("no", 1090, 430, 66, s.t, { arms: .9, look: -.8, jump: Math.abs(Math.sin(s.t * 7)) * 20 });
      },
    },
    { // 6. Bệnh viện
      music: "am-ap",
      beats: [
        ["ke", "Nhưng hạt nhân không chỉ làm ra điện. Mình ghé bệnh viện nhé."],
        ["bs", "Tôi cần xem tim của bệnh nhân hoạt động ra sao, mà không phải mổ."],
        ["ke", "Bác sĩ tiêm một lượng rất nhỏ dược chất phóng xạ. Nó theo máu tới đúng chỗ cần xem, rồi phát ra tia gamma."], { cue: "tiem", sfx: "cham", on: .25 }, { cue: "toi", sfx: "ding", on: .72 },
        ["ke", "Máy dò đặt ở bên ngoài. Vì sao nó thấy được bên trong?"], { cue: "may", sfx: "can", on: .05 },
        { stop: "danhdau", ask: "Máy dò đặt bên ngoài cơ thể.\nVì sao nó thấy được bên trong?" },
      ],
      draw(p, s) { ward(p); const m = s.k("may", .5); patient(p, s.t, s.k("toi", .6)); p.human(210, 340, 1.08, s.t, { ...BS, talk: s.say("bs"), look: .8, arms: s.who === "bs" ? .8 : .2 }); const f = s.since("tiem"); if (f > 0) { const go = clamp(f / Math.max(.4, f - s.since("toi") || 2.4)); if (s.since("toi") < 0) p.circle(mix(860, 545, go), 462 + Math.sin(f * 9) * 10, 9, C.gamma, { line: C.ink, width: 3 }); p.at(872, mix(300, 392, clamp(f / .3)), q => { q.rect(-15, -92, 30, 76, C.white, { r: 5, line: C.ink, width: 5 }); q.rect(-11, -56, 22, 38, C.gamma); q.path([[0, -16], [0, 16]], null, { line: C.ink, width: 5 }); q.rect(-24, -106, 48, 12, C.grey, { r: 4, line: C.ink, width: 4 }); }, { alpha: clamp(2.2 - f) }); } detector(p, s.t, m, 0); },
    },
    { // 7. Vì tia gamma xuyên được
      beats: [
        ["ga", "Vì mình xuyên qua cơ thể, bay ra tới tận máy dò!"], { cue: "bay", sfx: "vut", on: .3 },
        ["ke", "Máy ghi lại rồi dựng thành hình. Chất hay dùng là technetium 99m. Chu kì bán rã của nó khoảng sáu giờ, nên giảm nhanh sau khi chụp."], { cue: "hinh", sfx: "ding", on: .12 },
        ["ke", "Còn khi chiếu những chùm tia mạnh và tập trung, người ta dùng chính bức xạ để tiêu diệt tế bào ung thư. Đó là xạ trị."], { cue: "xt", sfx: "thinh", on: .82, gain: .6 },
      ],
      draw(p, s) {
        if (s.since(2) < 0) { ward(p); patient(p, s.t, 1); detector(p, s.t, 1, s.since("bay") > 0 ? 1 : 0); p.at(1100, 300, q => { q.rect(-130, -96, 260, 192, "#1f2a2e", { r: 12, line: C.ink, width: 7 }); const k = s.k("hinh", .6); if (k) { glow(q, 0, 0, 86 * k, C.gamma, .95); q.at(0, 4, r => { const { g } = r; g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-60, -9, -30, -50, 0, -20); g.bezierCurveTo(30, -50, 60, -9, 0, 30); g.fillStyle = "#fff3cf"; g.fill(); }, { scale: k }); } q.rect(-30, 96, 60, 40, "#7d8a8b", { line: C.ink, width: 5 }); q.rect(-80, 132, 160, 18, "#7d8a8b", { r: 6, line: C.ink, width: 5 }); }); p.hero("ga", 230, 400, 84, s.t, { talk: s.say("ga"), arms: .9, look: .7 }); tag(p, "T khoảng 6 giờ", 1100, 510, s.k(1, .4, 4.4), { size: 30 }); return; }
        p.fill("#dcebe6"); const L = s.since(2); p.circle(640, 390, 170, "#e9c9b1", { line: C.ink, width: 6 }); const hit = clamp((L - 2.6) / 3); germ(p, 640, 390, 62 * (1 - .72 * hit), s.t, { mood: hit > .3 ? "lo" : "gian" }); for (let i = 0; i < 6; i++) { const a = i * 1.047 + .3, k = clamp((L - .8 - i * .2) / .5); if (k) p.wave(640 + Math.cos(a) * 520, 390 + Math.sin(a) * 420, mix(640 + Math.cos(a) * 520, 640 + Math.cos(a) * 70, k), mix(390 + Math.sin(a) * 420, 390 + Math.sin(a) * 66, k), C.gammaDark, { amp: 8, phase: -s.t * 13, width: 7 }); } tag(p, "khối u", 930, 500, s.k(2, .35, .4), { size: 32 }); if (s.since(2) > .4) p.path([[866, 490], [716, 420]], null, { line: C.ink, width: 5 }); p.shout("Xạ trị", 640, 150, s.k("xt", .35), { size: 110, back: C.white });
      },
    },
    { // 8. Quả xoài
      music: "vui",
      beats: [
        ["xoai", "Tôi là Xoài. Tôi sắp được xuất khẩu!"],
        ["vk", "Cho tụi này đi ké với!"],
        ["ke", "Trên vỏ xoài có nấm mốc và vi khuẩn. Người ta cho xoài đi qua phòng chiếu tia gamma."], { cue: "chay", sfx: "nuoc", on: .55, wait: 1 }, { cue: "chieu", sfx: ["bip", "dien"], wait: .7 },
        ["vk", "Á á á!"], { cue: "ra", sfx: "pop", wait: .7 },
        ["xoai", "Khoan. Vậy tôi có thành chất phóng xạ luôn không?"],
        { stop: "chieuxa", ask: "Xoài vừa đi qua chùm tia γ.\nXoài có thành chất phóng xạ không?" },
      ],
      draw(p, s) { belt(p, s.t, s.since("chay") > 0 && s.since(4) < 0); const a = s.on("chay", 1.6), b = s.on("ra", .9), x = 260 + 420 * a + 400 * b, c = s.since("chieu"), room = c > -.5 && b < .5; chamber(p, s.t, c > 0 && b < .3); if (!room || c > 0) { mango(p, x, 446, 86, s.t, { talk: s.say("xoai"), mood: s.since(4) > 0 ? "lo" : "vui", arms: s.who === "xoai" ? .9 : .1, look: .4 }); } else mango(p, x, 446, 86, s.t, {}); if (b < .1) [[-62, -40, 20], [52, -62, 17], [70, 34, 19], [-40, 58, 16]].forEach(([dx, dy, r], i) => germ(p, x + dx, 446 + dy + (c > .5 ? (c - .5) * 240 : 0), r, s.t + i, { talk: s.say("vk"), alpha: c > .3 ? clamp(1.4 - c) : 1, turn: c > .3 ? c * 3 : 0, mood: c > 0 ? "lo" : "ranh" })); chamberFront(p, c > 0 && b < .3, s.t); },
    },
    { // 9. Bị chiếu khác với nhiễm
      beats: [
        ["ke", "Không đâu. Xoài chỉ bị tia đi xuyên qua, chứ không nhận thêm chất phóng xạ nào."], { cue: "khong", sfx: "ding", on: .06 },
        ["ke", "Cũng như bạn chụp X-quang xong, bạn đâu có phát ra tia X.", { say: "cũng như bạn chụp ích quang xong, bạn đâu có phát ra tia ích." }],
        ["xoai", "Hú hồn!"],
      ],
      draw(p, s) { p.fill("#e6ebe4"); ground(p, 600, "#c5cfc4"); mango(p, 330, 430, 108, s.t, { talk: s.say("xoai"), mood: s.since(2) > 0 ? "vui" : "ranh", arms: s.since(2) > 0 ? 1 : .1, look: .6 }); p.shout("Không!", 330, 190, s.k("khong", .35) * (1 - s.on(1, .3)), { size: 120, back: C.white }); tag(p, "bị chiếu xạ", 880, 230, s.k(0, .4, 1.6), { size: 38, w: 420 }); tag(p, "nhiễm chất phóng xạ", 880, 400, s.k(0, .4, 3), { size: 38, w: 420 }); p.shout("≠", 880, 338, s.k(0, .3, 3), { size: 84, font: "Noto" }); tick(p, 1140, 230, 26, s.k(0, .3, 2)); cross(p, 1140, 400, 24, s.k(0, .3, 3.4)); if (s.since(1) > 0) p.human(880, 540, .5, s.t, { ...HS, arms: .5 }); },
    },
    { // 10. Hai mặt
      music: "am-ap", tail: 4.2,
      beats: [
        ["ke", "Hạt nhân giúp ta nhiều việc. Nhà máy điện hạt nhân thải rất ít khí nhà kính khi vận hành."], { sfx: "cham", on: .7 },
        ["ke", "Nhưng nó đòi hỏi an toàn rất nghiêm ngặt, và chất thải phóng xạ phải được cất giữ rất lâu."], { sfx: "cham", on: .3 }, { sfx: "cham", on: .75 },
        ["ke", "Có nên xây một nhà máy như thế ở gần nơi bạn sống? Ở lớp, bạn sẽ ngồi vào ghế hội đồng và bảo vệ ý kiến của mình."],
        ["no", "Xong việc rồi! Nhớ tắt đèn khi ra khỏi phòng nha!"], { cue: "ket", sfx: "tada", wait: .2 },
      ],
      draw(p, s) {
        p.fill("#cfe0e6"); ground(p, 560, "#a8b48c"); p.path([[930, 558], [962, 440], [954, 360], [1066, 360], [1058, 440], [1090, 558]], "#dcdfd8", { line: C.ink, close: true, width: 6 }); p.rect(1110, 460, 130, 98, "#b9c3c6", { line: C.ink, width: 6 }); for (let i = 0; i < 6; i++) { const k = (s.t * .3 + i / 6) % 1; p.circle(1010 + k * 60, 344 - k * 120, 18 + k * 30, `rgba(255,255,255,${.95 * (1 - k)})`); }
        [[120, 430, "#d9b98a"], [250, 390, "#c9a98f"], [390, 440, "#e7dfce"]].forEach(([x, y, c]) => { p.rect(x - 52, y, 104, 560 - y, c, { line: C.ink, width: 5 }); p.path([[x - 66, y], [x, y - 54], [x + 66, y]], "#a5654a", { line: C.ink, close: true, width: 5 }); p.rect(x - 16, 512, 32, 46, "#6b4a32", { line: C.ink, width: 4 }); });
        if (s.since(2) < 0) { [["ít khí nhà kính khi vận hành", 0, 2.6, 1], ["an toàn rất nghiêm ngặt", 1, 1.2, 0], ["chất thải phải cất giữ rất lâu", 1, 3.4, 0]].forEach(([w, l, d, good], i) => { const k = s.k(l, .4, d); tag(p, w, 640, 110 + i * 82, k, { size: 34, w: 600 }); good ? tick(p, 985, 110 + i * 82, 24, k) : p.shout("!", 985, 136 + i * 82, k, { size: 76, color: C.alphaDark }); }); }
        else { p.shout("Có nên xây không?", 640, 150, s.k(2, .4, 1.6), { size: 104, back: C.white }); if (s.since(3) > -.2) p.hero("no", 640, 450, 96, s.t, { talk: s.say("no"), arms: 1, jump: Math.abs(Math.sin(s.t * 6)) * 16 }); }
        confetti(p, s.k("ket", 2.4)); endCard(p, s.on("ket", .5, 1), "Chuyến đi của Nơ", ["Bài 24. Công nghiệp hạt nhân", "Hình đã giản lược, không theo tỉ lệ. Nhà máy vẽ theo sơ đồ lò nước áp lực.", "Giọng đọc tổng hợp từ bộ giọng VAIS-1000 (CC BY 4.0). Nhạc và tiếng động do nhóm tạo bằng mã."]);
      },
    },
  ],
};
/** Lõi lò nhìn gần: neutron chạy giữa các thanh nhiên liệu, thanh điều khiển hạ từ trên xuống. */
function core(p, s, { n, rods, alarm, gauge }) {
  p.fill("#dfe8ea"); if (alarm && Math.floor(s.t * 4) % 2) p.rect(0, 0, W, H, "rgba(184,54,29,.2)"); ground(p, 612, "#b9c8c6"); p.rect(170, 190, 720, 400, NUOC, { r: 40, line: C.ink, width: 8 }); p.g.globalAlpha = gauge * .6; p.rect(180, 200, 700, 380, HOT, { r: 34 }); p.g.globalAlpha = 1;
  for (let i = 0; i < 5; i++) p.rect(230 + i * 135, 300, 44, 262, "#d9713c", { r: 6, line: C.ink, width: 5 }); neutrons(p, n, s.t, { x: 205, y: 240, w: 650, h: 320 }); for (let i = 0; i < 4; i++) p.rect(306 + i * 135, 150, 26, 60 + rods * 350, "#3b4a51", { r: 4, line: C.ink, width: 5 }); p.rect(290, 128, 470, 30, "#7d8a8b", { r: 8, line: C.ink, width: 5 });
  p.rect(935, 250, 58, 330, C.white, { r: 12, line: C.ink, width: 6 }); const h = 306 * gauge; p.rect(945, 570 - h, 38, h, gauge > .8 ? C.alphaDark : C.green, { r: 6 }); p.text("công suất", 964, 236, { size: 25, weight: 700 });
}
function detector(p, t, k, rays) { if (k <= 0) return; p.at(620, mix(120, 290, out(k)), q => { q.rect(-10, -300, 20, 300, C.grey, { line: C.ink, width: 5 }); q.rect(-130, -6, 260, 50, "#7d8a8b", { r: 10, line: C.ink, width: 6 }); }); if (rays) for (let i = 0; i < 5; i++) { const a = (t * 1.3 + i * .2) % 1, x = 520 + i * 26; p.wave(x, 440, mix(x, 540 + i * 40, a), mix(440, 336, a), C.gammaDark, { amp: 5, phase: -t * 12, width: 5, length: 18 }); } }
function belt(p, t, moving) { p.fill("#e9ecdf"); ground(p, 640, "#c9cdb9"); p.rect(60, 566, 1160, 44, "#55636b", { r: 22, line: C.ink, width: 6 }); for (let i = 0; i < 13; i++) p.circle(90 + i * 92, 588, 14, C.grey, { line: C.ink, width: 4 }); for (let i = 0; i < 18; i++) { const x = 80 + ((i * 66 + (moving ? t * 260 : 0)) % 1120); p.path([[x, 562], [x + 18, 562]], null, { line: "#a9b9b8", width: 5 }); } }
function chamber(p, t, on) { p.rect(520, 220, 320, 346, on ? "#f7e7b4" : "#3b4a51", { line: C.ink, width: 7 }); if (on) for (let i = 0; i < 5; i++) p.wave(560 + i * 60, 236, 560 + i * 60, 560, C.gammaDark, { amp: 7, phase: -t * 16, width: 6, length: 30 }); }
function chamberFront(p) { p.rect(480, 190, 400, 74, "#7d8a8b", { r: 12, line: C.ink, width: 7 }); p.rect(480, 240, 46, 340, "#7d8a8b", { line: C.ink, width: 7 }); p.rect(834, 240, 46, 340, "#7d8a8b", { line: C.ink, width: 7 }); p.trefoil(680, 227, .52); }
