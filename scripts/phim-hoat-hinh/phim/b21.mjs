/** Bài 21. Cấu trúc hạt nhân. Thí nghiệm năm 1909 và câu ví đạn pháo của Rutherford có thật; lời thoại khác do nhóm sáng tác. */
import { C, H, W, clamp, mix, out, pop, smooth } from "../hinh.mjs";
import { WOOD2, arrow, confetti, cross, endCard, glow, ground, nuclide, room, stars, tag } from "../do-vat.mjs";

const LIMB = "#cfd8d6", GOLD = "#d9b04c", RUTH = { coat: "#4f5d52", hair: "#6b4a32", glasses: false };
/** Đường bay của hạt α trong lực đẩy điện, giải bằng cách bước thời gian nhỏ. b là khoảng cách ngắm lệch tâm. */
function orbit(b, { x0 = -800, v = 4.4, q = 900 } = {}) {
  const pts = [[x0, b]]; let x = x0, y = b, vx = v, vy = 0;
  for (let i = 0; i < 1500; i++) { const r2 = x * x + y * y, r = Math.sqrt(r2), a = q / (r2 * r); vx += a * x * .5; vy += a * y * .5; x += vx * .5; y += vy * .5; if (i % 3 === 0) pts.push([x, y]); if (x > 760 || x < x0 - 10 || Math.abs(y) > 520) break; }
  return pts;
}
const ORBITS = [-300, -170, -70, -22, 0, 34, 110, 300].map(b => orbit(b));
function drawOrbit(p, pts, cx, cy, k, color = C.alpha, width = 5) { const n = Math.max(1, Math.floor(clamp(k) * (pts.length - 1))); p.path(pts.slice(0, n + 1).map(([x, y]) => [cx + x, cy + y]), null, { line: color, width }); return [cx + pts[n][0], cy + pts[n][1]]; }
const CLUSTER = Array.from({ length: 14 }, (_, i) => { const a = i * 2.399963, d = Math.sqrt((i + .5) / 14) * 124; return [Math.cos(a) * d, Math.sin(a) * d * .96]; });
const KIND = i => (i % 2 ? "no" : "p");
function carbon(p, x, y, t, n, k = () => 1, extra = {}) {
  for (let i = 0; i < n; i++) { const [dx, dy] = CLUSTER[i], q = k(i); if (q > 0) p.hero(i >= 12 ? "no" : KIND(i), x + dx, y + dy + Math.sin(t * 4 + i) * 2, 36, t, { limbs: false, shadow: false, seed: i, scale: pop(q), still: true, ...extra }); }
}
function gun(p) { p.rect(40, 300, 190, 150, "#55636b", { r: 12, line: C.ink, width: 6 }); p.rect(200, 356, 60, 38, "#1f2a2e", { line: C.ink, width: 5 }); p.trefoil(126, 372, .72); }

export const film = {
  code: "B21", title: "Cú bật ngược", poster: [4, "bat", .7],
  scenes: [
    { music: "bi-an", bg: C.plate, lead: .3, tail: .5, beats: [{ cue: "ten", sfx: "mo-man", wait: 3 }],
      draw(p, s) { stars(p, s.T, 90); const k = s.k("ten", 2.6, .2); ORBITS.forEach((o, i) => { if (i !== 4) drawOrbit(p, o, 900, 360, k * 1.2 - i * .02, "rgba(255,111,80,.45)", 4); }); drawOrbit(p, ORBITS[4], 900, 360, k * 1.2, C.alpha, 8); glow(p, 900, 360, 60, GOLD, .8 * k); p.circle(900, 360, 9, GOLD); p.shout("Cú bật ngược", 560, 370, s.k("ten", .45, .3), { size: 150, color: C.paper }); p.text("Bài 21. Cấu trúc hạt nhân", 560, 450, { size: 32, color: C.muted, alpha: s.k("ten", .5, 1.1) }); },
    },
    { // 1. Chiếc bánh
      beats: [
        ["ke", "Manchester, nước Anh, năm 1909. Ngày ấy, nhiều người tin nguyên tử giống một chiếc bánh."], { cue: "banh", sfx: "pop", on: .62 },
        ["ke", "Phần tích điện dương trải đều khắp bánh. Còn electron lấm tấm bên trong, như nho khô."],
        ["ruth", "Muốn biết trong bánh có gì, cứ bắn thứ gì đó vào là biết!"],
        ["ke", "Đó là Ernest Rutherford. Ông chọn bắn hạt alpha vào một lá vàng cực mỏng."],
        ["ke", "Người ngồi đếm là Geiger và Marsden. Marsden khi ấy mới hai mươi tuổi, còn đang là sinh viên.", { say: "Người ngồi đếm là Gai-gơ và Mát-đần. Mát-đần khi ấy mới hai mươi tuổi, còn đang là sinh viên." }],
      ],
      draw(p, s) {
        room(p, { wall: "#dfe3d6", floor: "#b7a58f" }); p.rect(640, 520, 560, 34, WOOD2, { r: 8, line: C.ink, width: 5 }); p.rect(690, 554, 28, 90, WOOD2, { line: C.ink, width: 5 }); p.rect(1120, 554, 28, 90, WOOD2, { line: C.ink, width: 5 });
        p.human(270, 335, 1.3, s.t, { ...RUTH, talk: s.say("ruth"), look: .8, arms: s.since(2) > 0 && s.since(3) < 0 ? .9 : .1 });
        p.shout("Manchester, 1909", 640, 110, s.k(0, .4, .3) * (1 - s.on(2, .3)), { size: 84, back: C.white });
        const k = s.k("banh", .45), away = s.on(3, .4);
        if (away < 1) p.at(910, 385, q => { q.circle(0, 0, 132, "#f3c9b4", { line: C.ink, width: 6 }); q.ellipse(-46, -60, 44, 20, "rgba(255,255,255,.4)"); for (let i = 0; i < 13; i++) { const a = i * 2.399963, d = Math.sqrt((i + .5) / 13) * 108; q.circle(Math.cos(a) * d, Math.sin(a) * d, 13, C.beta, { line: C.ink, width: 3 }); q.text("–", Math.cos(a) * d, Math.sin(a) * d + 8, { size: 24, weight: 700, color: C.white }); } }, { scale: pop(k) * (1 - away), turn: Math.sin(s.t * 2) * .03 });
        if (s.since(1) > 0 && away < .2) { tag(p, "điện dương trải đều", 1068, 214, s.k(1, .4, .5), { size: 31, color: C.alpha }); tag(p, "electron", 1150, 480, s.k(1, .4, 2.6), { size: 31, color: C.beta }); }
        if (s.since(3) > 0) { p.at(910, 385, q => { q.path([[-10, -130], [12, -138], [18, 128], [-6, 134]], GOLD, { line: C.ink, close: true, width: 5 }); q.path([[0, -112], [6, 100]], null, { line: "#f4df9b", width: 5 }); }, { scale: s.k(3, .4, 1.8) ? pop(s.k(3, .4, 1.8)) : 0 }); tag(p, "lá vàng", 1040, 270, s.k(3, .4, 2.3), { size: 28 }); tag(p, "Ernest Rutherford", 270, 650, s.k(3, .4, .3) * (1 - s.on(4, .2)), { size: 28 }); }
        if (s.since(4) > 0) { p.human(700, 430, .62, s.t, { coat: "#7d8a92", hair: "#3a2f29", glasses: true, look: .8 }); p.human(1120, 430, .62, s.t, { coat: "#8b7f6b", hair: "#8a5a35", look: -.8, arms: .4 }); tag(p, "Geiger", 700, 600, s.k(4, .35, .8), { size: 31 }); tag(p, "Marsden, 20 tuổi", 1110, 600, s.k(4, .35, 1.4), { size: 31 }); }
      },
    },
    { // 2. Lên nòng
      music: "hanh-dong", bg: "#dfe3d6",
      beats: [
        { cue: "an", sfx: "nay", wait: .3 },
        ["an", "Mình là An, hạt alpha. Mình mang điện dương, và nặng gấp hơn bảy nghìn lần electron."],
        ["an", "Sẵn sàng rồi. Bắn mình đi!"], { cue: "ban", sfx: ["thinh", "vut"], wait: 1.1 },
      ],
      draw(p, s) {
        ground(p, 590, "#b7a58f"); gun(p); const { g } = p; g.beginPath(); g.arc(860, 372, 250, .5, 5.78); g.strokeStyle = C.ink; g.lineWidth = 20; g.stroke(); g.strokeStyle = "#7f9c8a"; g.lineWidth = 11; g.stroke();
        p.rect(854, 262, 12, 220, GOLD, { line: C.ink, width: 4 }); tag(p, "lá vàng", 860, 220, 1, { size: 31 }); tag(p, "màn quan sát", 1010, 644, 1, { size: 31 }); tag(p, "nguồn α trong hộp chì", 214, 506, 1, { size: 30 });
        const b = s.since("ban"), fly = b > 0 ? out(b / .7) : 0;
        if (b < .8) { p.hero("an", mix(385, 900, fly), 330, 62, s.t, { talk: s.say("an"), scale: s.k("an", .4) ? pop(s.k("an", .4)) : 0, arms: s.since(1) > 0 ? .9 : .2, limbs: b < 0, shadow: b < 0, mood: b > 0 ? "sung" : "ranh", look: 1, sx: b > 0 ? 1.25 : 1 }); if (b > 0) for (let i = 1; i < 6; i++) p.circle(mix(385, 900, fly) - i * 46, 330, 34 - i * 5, `rgba(255,111,80,${.3 - i * .045})`); }
      },
    },
    { // 3. Trống trơn
      bg: C.plate,
      beats: [
        ["an", "Ủa? Trống trơn à! Mình có đụng trúng cái gì đâu."],
        ["ke", "Hàng nghìn hạt alpha bay qua lá vàng, và hầu hết đi gần như thẳng tắp."], { cue: "mua", sfx: "vut", on: .1 }, { sfx: "vut", on: .45 }, { sfx: "vut", on: .75 },
        ["ke", "Cứ như trước mặt chúng chẳng có gì. Điều đó cho biết gì về nguyên tử?"],
        { stop: "dithang", ask: "Phần lớn hạt α đi thẳng qua lá vàng.\nĐiều đó cho biết gì về nguyên tử?" },
      ],
      draw(p, s) {
        for (let i = 0; i < 9; i++) { const x = ((i * 330 - s.t * 260) % 2970 + 2970) % 2970 - 330, y = 220 + (i % 3) * 190; p.circle(x, y, 150, "rgba(95,162,255,.05)", { line: "rgba(169,185,184,.28)", width: 3 }); for (let j = 0; j < 7; j++) { const a = j * .9 + s.t * (1 + j * .1), r = 60 + (j * 37) % 80; p.circle(x + Math.cos(a) * r, y + Math.sin(a) * r, 4, "rgba(95,162,255,.7)"); } }
        if (s.since("mua") > 0) for (let i = 0; i < 26; i++) { const x = ((i * 211 + s.t * 900) % 1700) - 200, y = 205 + (i * 83) % 420; for (let j = 0; j < 4; j++) p.circle(x - j * 26, y, 11 - j * 2, `rgba(255,111,80,${.9 - j * .22})`); }
        const go = s.on("mua", 1.2); if (go < 1) p.hero("an", 420 + Math.sin(s.t * 2) * 20 + go * 1100, 390 + Math.sin(s.t * 3) * 14, 92, s.t, { talk: s.say("an"), limb: LIMB, shadow: false, mood: "sung", look: Math.sin(s.t * 3), arms: .8 });
      },
    },
    { // 4. Cú bật ngược
      music: "bi-an", shake: ["bat"],
      beats: [
        ["ke", "Nguyên tử không hề đặc. Phần lớn không gian bên trong nó là khoảng trống."],
        ["ke", "Nhưng khoan! Cứ khoảng mười nghìn hạt, lại có một hạt"], { cue: "bat", sfx: ["bup", "vut"], wait: .5 },
        ["an", "Á! Bật ngược lại rồi!"],
        ["ruth", "Không thể tin nổi! Y như bắn đạn pháo vào tờ giấy lụa, mà viên đạn bật ngược lại trúng mình!"],
        ["ke", "Cái gì bên trong nguyên tử đủ sức hất ngược một hạt alpha?"],
        { stop: "batnguoc", ask: "Cái gì bên trong nguyên tử đủ sức\nhất ngược một hạt alpha?" },
      ],
      draw(p, s) {
        p.fill("#dfe3d6"); ground(p, 600, "#b7a58f");
        if (s.since(3) < -.05) {
          p.rect(752, 170, 16, 420, GOLD, { line: C.ink, width: 5 });
          if (s.since(0) > 0) for (let i = 0; i < 14; i++) { const x = ((i * 157 + s.t * 760) % 1500) - 110, y = 200 + (i * 71) % 350; if (Math.abs(y - 380) > 46) for (let j = 0; j < 4; j++) p.circle(x - j * 24, y, 10 - j * 2, `rgba(232,80,50,${.85 - j * .2})`); }
          const b = s.since("bat"), x = b < 0 ? mix(120, 690, out(clamp((s.since(1) - .4) / 2.4))) : mix(690, 250, out(b / .9)); if (s.since(1) > .3) p.hero("an", x, 380, 58, s.t, { talk: s.say("an"), mood: b > 0 ? "sung" : "ranh", limbs: b > .9, shadow: false, turn: b > 0 && b < .9 ? -b * 12 : 0, look: b > 0 ? 1 : 1, arms: b > 0 ? 1 : 0 });
          if (b > 0 && b < 1.6) p.shout("Boong!", 700, 190, s.k("bat", .18), { size: 118, turn: -.08, back: C.white }); if (s.since(1) > 0) tag(p, "khoảng 1 trong 10 000", 330, 655, s.k(1, .4, 1), { size: 30 });
          if (s.since(0) > 0 && s.since(1) < 0) p.shout("Phần lớn là khoảng trống", 640, 120, s.k(0, .4, 2), { size: 82, back: C.white }); return;
        }
        p.human(300, 335, 1.32, s.t, { ...RUTH, talk: s.say("ruth"), mood: "sung", arms: 1, look: .6 });
        const k = (s.t * .7) % 1; p.at(860, 390, q => { q.path([[-10, -150], [16, -160], [24, 150], [-4, 160]], "#fbfaf4", { line: C.ink, close: true, width: 5 }); const x = k < .4 ? mix(-420, -40, k / .4) : mix(-40, -420, (k - .4) / .6); q.at(x, 0, r => { r.path([[-40, -26], [22, -26], [52, 0], [22, 26], [-40, 26]], "#55636b", { line: C.ink, close: true, width: 5 }); }, { sx: k < .4 ? 1 : -1 }); if (k > .36 && k < .52) q.shout("?!", -50, -190, 1, { size: 90 }); });
        tag(p, "giấy lụa", 880, 600, s.k(3, .4, 2.2), { size: 28 });
      },
    },
    { // 5. Hạt nhân lộ diện
      bg: C.plate,
      beats: [
        ["ke", "Phải có một vùng cực nhỏ, mang điện dương, và chứa gần hết khối lượng của nguyên tử."],
        ["ke", "Hai điện tích dương thì đẩy nhau. Bay xa tâm, hạt alpha gần như không lệch. Bay gần hơn thì lệch nhiều. Còn lao thẳng vào tâm thì bị đẩy bật trở lại."], { sfx: "vut", on: .3 }, { sfx: "vut", on: .55 }, { sfx: "nay", on: .88 },
        ["ke", "Vùng ấy chính là hạt nhân."], { cue: "ten", sfx: "tada", on: .55, wait: .9 },
      ],
      draw(p, s) {
        stars(p, s.T); const cx = 760, cy = 380, d = s.since(1) - s.after(1), at = f => clamp((s.since(1) - d * f) / (d * .3));
        glow(p, cx, cy, 170, GOLD, .7 * s.k(0, .6, .6)); p.at(cx, cy, q => q.nucleus(0, 0, 60, 24, 34, { t: s.t, jitter: .4 }), { scale: pop(s.k(0, .5, .8)) });
        if (s.since(1) > 0) { [0, 7].forEach(i => drawOrbit(p, ORBITS[i], cx, cy, at(.2), "#ffb3a0", 6)); [2, 6].forEach(i => drawOrbit(p, ORBITS[i], cx, cy, at(.45), "#ff8f75", 6)); const [x, y] = drawOrbit(p, ORBITS[4], cx, cy, at(.68), C.alpha, 9); if (at(.68) > 0) p.hero("an", x, y, 30, s.t, { limbs: false, shadow: false, mood: "sung" }); }
        if (s.since(1) > 0 && s.since(2) < 0) { p.text("+", cx, cy + 14, { size: 44, weight: 700, color: C.white }); }
        if (s.since(0) > 0 && s.since(1) < 0) ["cực nhỏ", "mang điện dương", "chứa gần hết khối lượng"].forEach((w, i) => tag(p, w, 300, 250 + i * 88, s.k(0, .35, [1.2, 2, 3.2][i]), { size: 32 }));
        p.shout("Hạt nhân", 330, 610, s.k("ten", .4), { size: 118, color: C.paper });
      },
    },
    { // 6. Hạt đậu giữa sân
      music: "vui",
      beats: [
        ["ke", "Nó nhỏ tới mức nào? Nếu nguyên tử to bằng cả một sân vận động, thì hạt nhân chỉ cỡ một hạt đậu đặt giữa sân."], { cue: "dau", sfx: "pop", on: .72 },
        ["an", "Hèn gì mười nghìn bạn mới có một bạn đâm trúng!"],
      ],
      draw(p, s) {
        p.fill("#cfe0e6"); const { g } = p, z = 1 + .16 * s.on("dau", 1.2); p.at(640, 380, q => {
          q.ellipse(0, 30, 560, 250, "#9aa7a2", { line: C.ink, width: 6 }); for (let i = 0; i < 90; i++) { const a = i * .0698; q.circle(Math.cos(a) * (478 + (i % 3) * 24), 30 + Math.sin(a) * (206 + (i % 3) * 12), 8, ["#e7dfce", "#c98f3d", "#7f9fae", "#b7a58f"][i % 4]); }
          q.ellipse(0, 30, 430, 180, "#7fae6c", { line: C.white, width: 6 }); g.save(); g.beginPath(); g.ellipse(0, 30, 427, 177, 0, 0, 7); g.clip(); for (let i = -4; i < 5; i += 2) q.rect(i * 100 - 50, -160, 100, 380, "rgba(255,255,255,.09)"); g.restore(); q.ellipse(0, 30, 74, 32, null, { line: C.white, width: 5 }); q.path([[0, -148], [0, 208]], null, { line: C.white, width: 5 });
          const k = s.k("dau", .4); if (k) { q.ellipse(0, 26, 9 * pop(k), 7 * pop(k), C.alpha, { line: C.ink, width: 3 }); }
        }, { scale: z });
        const k = s.k("dau", .4, .3); if (k) { arrow(p, 860, 170, 668, 384, C.ink, 9, k); tag(p, "hạt nhân: hạt đậu", 940, 140, k, { size: 34 }); } tag(p, "nguyên tử: cả sân vận động", 330, 90, s.k(0, .4, 1.8), { size: 32 });
        if (s.since(1) > -.2) p.hero("an", 180, 560, 74, s.t, { talk: s.say("an"), arms: .8, look: .8, scale: pop(clamp((s.since(1) + .2) / .4)) });
      },
    },
    { // 7. Proton và neutron
      bg: "#e6ebe4",
      beats: [
        ["ke", "Giờ ta chui vào trong hạt nhân."], { cue: "vao", sfx: "vut", wait: .4 },
        ["p", "Chào! Mình là proton, mang một điện tích dương."],
        ["no", "Còn mình là neutron. Mình trung hoà, không mang điện."],
        ["ke", "Hai loại hạt này gọi chung là nucleon. Số proton kí hiệu là Z. Tổng số proton và neutron gọi là số khối A."],
        ["ke", "Đây là một hạt nhân carbon, có sáu proton và sáu neutron. Số khối của nó bằng bao nhiêu?"], { cue: "c", sfx: "len", on: .08 },
        { stop: "nucleon", ask: "Hạt nhân carbon có 6 proton, 6 neutron.\nSố khối A bằng bao nhiêu?" },
      ],
      draw(p, s) {
        ground(p, 600, "#c5cfc4");
        if (s.since("c") < 0) {
          const k = s.k("vao", .4); if (!k) { p.nucleus(640, 380, 60, 26, 60 + 260 * s.on(0, 1.6, .5), { t: s.t, jitter: .5 }); return; }
          p.hero("p", 420, 400, 108, s.t, { talk: s.say("p"), sign: "+", arms: s.who === "p" ? .9 : .1, look: .5, scale: pop(k) }); p.hero("no", 860, 400, 108, s.t, { talk: s.say("no"), arms: s.who === "no" ? .9 : .1, look: -.5, seed: 3, scale: pop(clamp(s.since("vao") / .4 - .4)) });
          tag(p, "proton", 420, 650, s.k(1, .4, .5), { size: 32, color: C.alpha }); tag(p, "neutron", 860, 650, s.k(2, .4, .5), { size: 32, color: C.neutron });
          if (s.since(3) > 0) { p.shout("Nucleon", 640, 150, s.k(3, .4, 1.4), { size: 96, back: C.white }); } return;
        }
        carbon(p, 640, 410, s.t, 12, i => clamp((s.since("c") - i * .07) / .3));
        const count = s.since(4) - 1.6; tag(p, "6 proton", 300, 400, clamp(count / .35), { size: 34, color: C.alpha }); tag(p, "6 neutron", 980, 400, clamp((count - .6) / .35), { size: 34, color: C.neutron });
      },
    },
    { // 8. Kí hiệu
      bg: "#e6ebe4",
      beats: [
        ["ke", "Mười hai! Vì A bằng Z cộng N, tức là sáu cộng sáu."], { cue: "mh", sfx: "ding", on: .05 },
        ["ke", "Người ta viết thế này: số khối ở trên, số proton ở dưới, bên cạnh là kí hiệu nguyên tố."],
        ["no", "Ê, cho tụi mình vào với!"], { cue: "vao", sfx: ["nay", "pop"], wait: .8 },
        ["ke", "Thêm hai neutron nữa. Bây giờ nó là hạt nhân gì?"],
        { stop: "dongvi", ask: "Carbon-12 nhận thêm hai neutron\nthì thành hạt nhân gì?" },
      ],
      draw(p, s) {
        ground(p, 600, "#c5cfc4"); const v = s.since("vao"); carbon(p, 380, 400, s.t, 12); [12, 13].forEach((i, j) => { const from = [1180 + j * 90, 470 + j * 40], [dx, dy] = CLUSTER[i], k = out((v - j * .16) / .6), come = s.on(2, .5); if (come > 0) p.hero("no", mix(mix(1400, from[0], come), 380 + dx, clamp(k)), mix(from[1], 400 + dy, clamp(k)) - Math.sin(clamp(k) * 3.14) * 190, 36, s.t, { talk: v < 0 ? s.say("no") : 0, limbs: v < 0, shadow: v < 0, mood: "vui", look: -1, arms: 1, seed: j }); });
        if (s.since(2) < 0) { p.formula("A = Z + N = 12", 880, 230, s.k("mh", .4), { size: 78, back: C.white, max: 700 }); const k = s.k(1, .4, .6); if (k) { p.at(880, 420, q => { q.text("C", 40, 60, { size: 190, weight: 700 }); q.text("12", -46, -30, { size: 72, weight: 700, align: "right" }); q.text("6", -46, 72, { size: 72, weight: 700, align: "right" }); }, { scale: pop(k) }); tag(p, "số khối A", 660, 350, s.k(1, .35, 1.5), { size: 28 }); tag(p, "số proton Z", 640, 480, s.k(1, .35, 2.6), { size: 28, color: C.alpha }); } }
        else if (v > .8) p.text("6 proton, 8 neutron", 860, 400, { size: 52, weight: 700, alpha: s.k("vao", .3, .9) });
      },
    },
    { // 9. Đồng vị
      bg: "#e6ebe4",
      beats: [
        ["ke", "Vẫn là carbon, vì vẫn có sáu proton. Nhưng số khối đã là mười bốn. Đó là carbon 14."], { sfx: "ding", on: .1 },
        ["ke", "Những hạt nhân cùng số proton, khác số neutron gọi là các đồng vị."], { cue: "dv", sfx: "ding", on: .78 },
        ["ke", "Carbon 12 thì bền, còn carbon 14 lại phóng xạ. Chỉ khác nhau hai neutron thôi đấy."],
      ],
      draw(p, s) {
        ground(p, 600, "#c5cfc4"); carbon(p, 330, 340, s.t, 12); carbon(p, 950, 340, s.t, 14); if (s.since(2) > 1.6) for (let i = 0; i < 8; i++) { const a = i * .785 + s.t * .6, k = (s.t * 1.2 + i * .3) % 1; p.path([[950 + Math.cos(a) * (170 + 30 * k), 340 + Math.sin(a) * (160 + 26 * k)], [950 + Math.cos(a) * (196 + 40 * k), 340 + Math.sin(a) * (184 + 36 * k)]], null, { line: C.alphaDark, width: 6 }); }
        tag(p, "carbon-12: 6 proton, 6 neutron", 330, 547, 1, { size: 31 }); tag(p, "carbon-14: 6 proton, 8 neutron", 950, 547, s.k(0, .4, 2.6), { size: 31 }); p.shout("Đồng vị", 640, 130, s.k("dv", .4), { size: 118, back: C.white });
        tag(p, "bền", 330, 655, s.k(2, .35, .8), { size: 32 }); tag(p, "phóng xạ", 950, 655, s.k(2, .35, 1.9), { size: 32 });
      },
    },
    { // 10. Kích thước
      bg: "#dfe8ea",
      beats: [
        ["ke", "Thêm nucleon thì hạt nhân to ra, nhưng to rất chậm. Số nucleon gấp tám lần, mà bán kính chỉ gấp đôi."], { sfx: "cham", on: .55 }, { sfx: "cham", on: .85 },
        ["ke", "Vì nucleon xếp khít vào nhau thành một khối cầu, nên bán kính tỉ lệ với căn bậc ba của A."], { cue: "ct", sfx: "ding", on: .75, wait: .6 },
      ],
      draw(p, s) {
        ground(p, 600, "#b9c8c6"); p.nucleus(330, 470, 8, 4, 78, { t: s.t }); p.at(840, 400, q => q.nucleus(0, 0, 64, 30, 156, { t: s.t }), { scale: pop(s.k(0, .5, 1.2)) }); [[330, 78, "R", 0], [840, 156, "2R", 1.8]].forEach(([x, r, w, d]) => { if (s.since(0) < d) return; p.path([[x, 562], [x, 584]], null, { line: C.ink, width: 5 }); p.path([[x + r, 562], [x + r, 584]], null, { line: C.ink, width: 5 }); p.path([[x, 573], [x + r, 573]], null, { line: C.ink, width: 6 }); p.text(w, x + r + 34, 586, { size: 36, weight: 700 }); });
        tag(p, "A = 8", 330, 650, 1, { size: 32 }); tag(p, "A = 64", 840, 650, s.k(0, .4, 1.6), { size: 32 }); p.formula("R = 1,2·10^(–15)·A^(1/3) (m)", 640, 150, s.k("ct", .4), { size: 66, back: C.white });
      },
    },
    { // 11. Kết
      music: "vui", tail: 4.2,
      beats: [
        ["an", "Vậy là nhờ mình bật ngược, mà người ta tìm ra trái tim của nguyên tử!"],
        ["ke", "Nhưng còn một chuyện lạ. Các proton đều mang điện dương, đáng lẽ phải đẩy nhau văng ra. Cái gì giữ chúng lại?"], { cue: "la", sfx: "sai", on: .7, gain: .6 },
        ["ke", "Hẹn bạn ở lớp. Bạn sẽ tự tay bắn hạt alpha, rồi dựng một hạt nhân của riêng mình."], { cue: "ket", sfx: "tada", wait: .2 },
      ],
      draw(p, s) {
        p.fill("#dfe8ea"); ground(p, 590, "#b9c8c6");
        if (s.since(1) < 0) { p.hero("an", 640, 400, 118, s.t, { talk: s.say("an"), arms: 1, mood: "vui", jump: Math.abs(Math.sin(s.t * 5)) * 20 }); for (let i = 0; i < 6; i++) p.text("★", 250 + i * 156, 170 + (i % 2) * 40, { size: 50, color: GOLD }); }
        else { const w = Math.sin(s.t * 26) * 4 * (1 - s.on(2, .3)); p.hero("p", 520 + w, 390, 92, s.t, { sign: "+", mood: "lo", look: 1 }); p.hero("p", 760 - w, 390, 92, s.t, { sign: "+", mood: "lo", look: -1, seed: 2 }); arrow(p, 400, 390, 250, 390, C.alphaDark, 12, s.on(1, .4, 2.4)); arrow(p, 880, 390, 1030, 390, C.alphaDark, 12, s.on(1, .4, 2.4)); p.shout("?", 640, 220, s.k("la", .3), { size: 190, back: C.white }); }
        confetti(p, s.k("ket", 2.4)); endCard(p, s.on("ket", .5, 1), "Cú bật ngược", ["Bài 21. Cấu trúc hạt nhân", "Hình phóng to, không theo tỉ lệ. Thí nghiệm và câu ví đạn pháo có thật, lời thoại khác do nhóm sáng tác.", "Giọng đọc tổng hợp VieNeu-TTS v3 Turbo (Apache 2.0). Nhạc và tiếng động do nhóm tạo bằng mã."]);
      },
    },
  ],
};
void cross; void smooth; void nuclide;
/** Đạo cụ của phim, dùng lại cho hình minh hoạ trên web (minh-hoa.mjs). */
export { drawOrbit, carbon, gun, orbit, ORBITS };
