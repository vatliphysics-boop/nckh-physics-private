/** Bài 23. Hiện tượng phóng xạ. Sự kiện năm 1896 có thật; lời thoại và nhân vật do nhóm sáng tác. */
import { C, H, W, clamp, mix, out, pop, rng, smooth } from "../hinh.mjs";
import { WOOD2, arrow, axes, clock, confetti, counter, cross, crystals, desk, endCard, flame, glow, ground, jar, nuclide, parisWindow, plate, room, stars, tag, tick } from "../do-vat.mjs";

const BEC = { coat: "#5b6b74", hair: "#8d8f8c", beard: true };
const CON = { base: "#7f9fae", proton: "#a9c4cf", neutron: "#dbe6ea", face: "#92b2c0" };
const LIMB = "#cfd8d6";
const random = rng(1896), LIVES = Array.from({ length: 800 }, () => -Math.log2(1 - random())), leftAt = t => LIVES.filter(l => l > t).length;
const curve = (k, T = 1) => 2 ** (-4 * k / T);
const BOX = { x: 50, y: 190, w: 820, h: 420 };
const CROWD = { cols: 40, size: 5.6 };

function crowdScene(p, s, time, turn, { talk = 0, mood = "vui", face = true, flash = 1 } = {}) {
  p.fill(C.plate); stars(p, s.T, 40);
  p.rect(BOX.x - 14, BOX.y - 14, BOX.w + 28, BOX.h + 28, "#16242a", { r: 16, line: "#34474e", width: 4 });
  const left = p.crowd(LIVES, time, BOX, { ...CROWD, flash });
  p.text(String(left), 1075, 300, { size: 118, weight: 800, font: "Phudu", color: C.paper }); p.text("hạt chưa phân rã", 1075, 342, { size: 26, color: C.muted });
  clock(p, 990, 468, 66, turn, { label: `t = ${time.toFixed(1).replace(".", ",")} T` });
  if (face) p.hero("bi", 1165, 486, 52, s.t, { limb: LIMB, talk, mood, look: -1, arms: .4, shadow: false });
  return left;
}
const LANES = [262, 392, 522], WALLS = [500, 760, 1010];
function track(p, s, { fade = 1 } = {}) {
  p.fill("#dfe9e0"); p.rect(0, 200, W, 404, "#d8b08a"); p.path([[0, 200], [W, 200]], null, { line: C.ink, width: 5 }); p.path([[0, 604], [W, 604]], null, { line: C.ink, width: 5 });
  for (const y of [334, 466]) p.path([[0, y], [W, y]], null, { line: "rgba(255,255,255,.8)", width: 5, dash: [26, 18] });
  for (let i = 0; i < 16; i++) p.circle(40 + i * 80, 150 + Math.sin(s.t * 6 + i) * 5, 26, ["#9fb8a8", "#b7c7bd", "#8aa596"][i % 3], { line: "rgba(21,33,31,.35)", width: 3 });
}
function obstacles(p, k = [1, 1, 1]) {
  p.at(WALLS[0], 402, q => { q.path([[-7, -196], [7, -204], [9, 190], [-5, 198]], C.white, { line: C.ink, close: true, width: 4 }); }, { scale: pop(k[0]) });
  p.at(WALLS[1], 402, q => { q.rect(-15, -200, 30, 396, "#b9c3c6", { line: C.ink, width: 5 }); q.path([[-6, -180], [-6, 170]], null, { line: "#e2e9ea", width: 5 }); }, { scale: pop(k[1]) });
  p.at(WALLS[2], 402, q => { q.rect(-46, -200, 92, 396, "#55636b", { line: C.ink, width: 6 }); }, { scale: pop(k[2]) });
  tag(p, "giấy", WALLS[0], 642, k[0], { size: 30 }); tag(p, "nhôm, vài mm", WALLS[1], 642, k[1], { size: 30 }); tag(p, "chì, vài cm", WALLS[2] + 8, 642, k[2], { size: 30 });
}

export const film = {
  code: "B23", title: "Bí mật trong ngăn kéo", poster: [7, "chay", 2.4],
  scenes: [
    { // Mở màn
      music: "bi-an", bg: C.plate, lead: .3, tail: .5, beats: [{ cue: "ten", sfx: "mo-man", wait: 3.2 }],
      draw(p, s) { stars(p, s.T, 110); const time = s.t * .9; p.crowd(LIVES.slice(0, 220), time, { x: 0, y: 0, w: W, h: H }, { cols: 22, size: 4.2, on: "rgba(239,242,240,.5)", off: "rgba(0,0,0,0)" }); p.shout("Bí mật", 640, 320, s.k("ten", .45, .2), { size: 150, color: C.paper }); p.shout("trong ngăn kéo", 640, 460, s.k("ten", .45, .55), { size: 130, color: C.paper }); p.text("Bài 23. Hiện tượng phóng xạ", 640, 540, { size: 32, color: C.muted, alpha: s.k("ten", .5, 1.1) }); },
    },
    { // 0. Paris 1896
      lead: .6, shake: ["dong"],
      beats: [
        { cue: "ten", sfx: "mua", gain: .8, wait: .5 },
        ["ke", "Paris, tháng hai năm 1896. Trời âm u suốt mấy ngày liền."],
        ["bec", "Lại không có nắng! Thí nghiệm của tôi thế là hỏng rồi."],
        ["ke", "Đây là nhà vật lí Henri Becquerel. Ông nghi rằng muối uranium phơi nắng xong sẽ phát ra một loại tia lạ."],
        ["ke", "Ông bọc kín một tấm kính ảnh trong giấy đen, rồi đặt muối uranium lên trên."],
        { cue: "muoi", sfx: "can", on: .72 },
        ["bec", "Không có nắng thì cất tạm vào ngăn kéo vậy."],
        { cue: "keo", wait: .55 }, { cue: "dong", sfx: "cua", wait: .8 },
      ],
      draw(p, s) {
        room(p); parisWindow(p, 985, 215, s.T);
        const open = s.since("dong") >= 0 ? 1 - s.on("dong", .3) : s.on("keo", .35), ready = s.k(3, .5, .6), inside = s.on("keo", .3, .25);
        p.human(300, 330, 1.35, s.t, { ...BEC, talk: s.say("bec"), mood: s.since(1) > 0 && s.since(2) < 0 ? "lo" : "vui", look: .7, arms: s.who === "bec" ? .7 : .1 });
        desk(p, 540, 430, 660, open);
        if (ready > 0 && inside < 1) { const y = mix(388, 500, inside); p.at(870, y, q => { plate(q, 0, 0, 190, 84, 0, { wrapped: true }); if (s.since("muoi") > -.35) crystals(q, 0, mix(-190, -36, out((s.since("muoi") + .35) / .35)), .9); }, { scale: pop(ready) * (1 - .25 * inside), alpha: 1 - inside * .9 }); }
        if (s.since(3) > 0 && s.since(4) < 0) { tag(p, "muối uranium", 1085, 298, s.k("muoi", .4), { size: 31 }); tag(p, "tấm kính bọc giấy đen", 576, 385, s.k(3, .4, 1.1), { size: 29 }); }
        const kt = s.k("ten", .4) * (1 - s.on(1, .3)); p.shout("Paris, 1896", 540, 140, kt, { size: 96, back: C.white });
        if (s.since(2) > 0 && s.since(3) < 0) tag(p, "Henri Becquerel", 300, 640, s.k(2, .4, .5), { size: 30 });
        if (s.since("dong") > 0 && s.since("dong") < .5) p.shout("SẦM!", 870, 380, s.k("dong", .18), { size: 74, turn: -.08, back: C.white });
      },
    },
    { // 1. Rửa ảnh
      bg: "#1c1a1b", shake: ["hien"],
      beats: [
        ["ke", "Vài ngày sau, ông vẫn đem tấm kính đi rửa. Ông đoán chắc chỉ hiện ra một vệt mờ."],
        { cue: "trong", sfx: "trong", wait: 1.5 }, { cue: "hien", sfx: "thinh", wait: .35 },
        ["bec", "Cái gì thế này? Đậm như vậy ư?"],
        ["ke", "Khoan đã. Trong ngăn kéo tối om. Không có nắng, cũng không có đèn."],
        ["ke", "Vậy cái gì đã làm đen tấm kính ảnh?"],
        { stop: "tuphat", ask: "Trong ngăn kéo tối, cái gì đã\nlàm đen tấm kính ảnh?" },
      ],
      draw(p, s) {
        glow(p, 1130, 60, 620, "#e0a35a", .34); p.path([[1130, 0], [1130, 40]], null, { line: C.grey, width: 5 }); p.circle(1130, 62, 26, "#f0c07c", { line: C.ink, width: 5 });
        ground(p, 590, "#3a2f29"); p.path([[90, 60], [1010, 74]], null, { line: "#6d5a4b", width: 4 });
        const k = s.on("hien", .5), z = 1 + .12 * s.on("hien", .35) + s.k("trong", 1.5) * .05;
        p.human(255, 340, 1.3, s.t, { ...BEC, talk: s.say("bec"), mood: s.since("hien") > 0 ? "sung" : "vui", look: .9, arms: s.since("hien") > 0 ? 1 : .3 });
        p.at(745, 395, q => { q.rect(-262, -150, 524, 330, "#56636a", { r: 14, line: C.ink, width: 6 }); q.rect(-246, -134, 492, 298, "#8fa3a8", { r: 10 }); plate(q, Math.sin(s.t * 3) * 4 * (1 - k), 14, 420, 262, k); }, { scale: z });
        const f = s.since("hien"); if (f >= 0 && f < .3) { p.g.globalAlpha = 1 - f / .3; p.rect(0, 0, W, H, C.white); p.g.globalAlpha = 1; }
        if (s.since(2) > 0 && s.since(3) < 0) { [["nắng", 0], ["đèn", 1]].forEach(([w, i]) => { tag(p, w, 1135, 250 + i * 100, s.k(2, .35, 1.6 + i * .9), { size: 34, w: 140 }); cross(p, 1238, 250 + i * 100, 19, s.k(2, .25, 2 + i * .9)); }); }
      },
    },
    { // 2. Chui vào hạt nhân
      music: "vui", bg: C.plate,
      beats: [
        ["ke", "Chính là muối uranium. Nó tự phát ra bức xạ, không cần ai chiếu sáng, không cần ai kích thích."],
        ["ke", "Muốn biết vì sao, ta phải chui thật sâu vào trong, vào tận hạt nhân."], { cue: "zoom", sfx: "vut", on: .55 },
        { cue: "bi", sfx: ["nay", "pop"], wait: .35 },
        ["bi", "Chào các bạn! Mình là Bi, một hạt nhân phóng xạ."],
        ["bi", "Nhìn tròn trịa vậy thôi, chứ bên trong mình chật chội lắm. Nên mình không bền."],
      ],
      draw(p, s) {
        stars(p, s.T);
        const z = s.on("zoom", 1.1);
        if (z < 1) p.at(640, mix(430, 340, z), q => {
          for (let i = 0; i < 12; i++) { const a = i * .5236 + .2, k = (s.t * .7 + i * .37) % 1; if (Math.sin(a) > .35) continue; arrow(q, Math.cos(a) * (90 + 150 * k), -30 + Math.sin(a) * (80 + 130 * k), Math.cos(a) * (130 + 190 * k), -30 + Math.sin(a) * (110 + 170 * k), `rgba(246,198,82,${.9 - .8 * k})`, 7); }
          crystals(q, 0, 40, 2.6, s.t); }, { scale: 1 + z * z * 16, alpha: 1 - z });
        for (let i = 0; i < 4; i++) { const k = clamp(z * 1.6 - i * .2); if (k > 0 && k < 1) p.circle(640, 360, k * 760, null, { line: `rgba(169,185,184,${.7 * (1 - k)})`, width: 10 }); }
        const b = s.since("bi");
        if (b >= 0) { glow(p, 640, 360, 330, C.alphaDark, .35); p.hero("bi", 640, 350, 150, s.t, { limb: LIMB, scale: pop(b / .45), talk: s.say("bi"), arms: s.since(2) > 0 && s.since(3) < 0 ? .9 : .2, mood: s.since(3) > 0 && Math.floor(s.t * 1.2) % 3 === 0 ? "lo" : "vui", jump: s.since(2) > 0 && s.since(3) < 0 ? Math.abs(Math.sin(s.t * 6)) * 14 : 0, sx: s.since(3) > .9 ? 1 + .03 * Math.sin(s.t * 34) : 1 }); }
        tag(p, "Bi, hạt nhân phóng xạ", 640, 650, s.k(2, .4, .9) , { size: 32 });
        if (s.since(0) > 0 && s.since(1) < 0) tag(p, "tự phát ra bức xạ", 640, 640, s.k(0, .4, 1.4), { size: 32 });
      },
    },
    { // 3. Thử thách
      beats: [
        ["ke", "Thử làm khó Bi xem sao. Đun thật nóng nhé!"], { cue: "lua", sfx: "lua", wait: .55 }, ["bi", "Mặc kệ!", { gap: .5 }],
        ["ke", "Hay là cho vào tủ đông?"], { cue: "bang", sfx: "bang", wait: .6 }, ["bi", "Cũng mặc kệ luôn!", { gap: .5 }],
        ["ke", "Ép thật mạnh thì sao?"], { cue: "ep", sfx: "ep", wait: .95 }, ["bi", "Vẫn mặc kệ nha!", { gap: .5 }],
        { cue: "het", sfx: "pop", wait: .1 },
        ["ke", "Nhiệt độ, áp suất, ánh sáng đều không làm Bi phân rã nhanh hơn hay chậm hơn."],
        ["ke", "Tính chất ấy gọi là tự phát."], { cue: "chu", sfx: "ding", on: .55, wait: .8 },
      ],
      draw(p, s) {
        const hot = s.k("lua", .3) * (1 - s.k("bang", .3)), cold = s.k("bang", .3) * (1 - s.k("ep", .3)), press = s.on("ep", .8) * (1 - s.on("het", .25)), end = s.since("het") > 0;
        p.fill(hot > .5 ? "#f7dcc0" : cold > .5 ? "#d5e6ec" : "#e6ebe4"); ground(p, 590, hot > .5 ? "#e0b48c" : cold > .5 ? "#b3cdd8" : "#c5cfc4");
        const talkKe = s.say("bi") > .02 || [1, 3, 5].some(i => s.since(i) > 0 && s.after(i) < .4), x = end ? 330 : 640;
        if (hot > 0) { for (const dx of [-190, -100, 100, 190]) flame(p, 640 + dx, 598, 1.25 * hot, s.t + dx); flame(p, 640, 604, .9 * hot, s.t); }
        p.hero("bi", x, end ? 400 : 430, 118, s.t, { talk: s.say("bi"), mood: talkKe ? "ranh" : "vui", arms: talkKe ? .55 : .1, sy: 1 - .2 * press, sx: 1 + .16 * press });
        if (cold > 0) { p.at(640, 430, q => { q.rect(-190, -190, 380, 372, "rgba(160,205,222,.5)", { r: 26, line: "#7fb0c4", width: 6 }); for (const [a, b] of [[-130, -120], [110, -140], [140, 60], [-150, 90]]) q.path([[a, b], [a + 26, b + 34]], null, { line: C.white, width: 8 }); }, { scale: pop(cold) }); for (let i = 0; i < 18; i++) p.circle((i * 173 + s.t * 40) % W, (i * 91 + s.t * 90) % 590, 5, C.white); }
        if (press > 0) { const y = mix(-120, 336, press); p.rect(610, 0, 60, Math.max(0, y - 40), C.grey, { line: C.ink, width: 5 }); p.rect(430, y - 46, 420, 50, "#6d7c83", { r: 8, line: C.ink, width: 6 }); }
        if (end) {
          [["nhiệt độ", 0], ["áp suất", 1], ["ánh sáng", 2]].forEach(([w, i]) => { const k = s.k(6, .35, i * .62); tag(p, w, 830, 190 + i * 92, k, { size: 36, w: 260 }); cross(p, 1000, 190 + i * 92, 26, s.k(6, .3, .3 + i * .62)); });
          p.shout("Tự phát", 830, 540, s.k("chu", .4), { size: 128, back: "#b9c9bd" });
        }
        for (const [i, w] of [[1, "Mặc kệ!"], [3, "Cũng kệ luôn!"], [5, "Vẫn kệ nha!"]]) if (s.since(i) > 0 && s.after(i) < .4) p.bubble(w, i === 5 ? 1010 : 930, 200, s.k(i, .25), { w: 330, tail: -1, size: 40 });
      },
    },
    { // 4. Mẹ và con
      shake: ["bung"],
      beats: [
        ["ke", "Nhưng phân rã là gì? Nhìn bạn đứng cạnh Bi nhé."],
        { cue: "rung", sfx: "ep", gain: .5, wait: .9 }, { cue: "bung", sfx: "bup", wait: .9 },
        ["ke", "Hạt nhân mẹ vừa phóng ra một hạt, rồi biến thành một hạt nhân khác. Ta gọi đó là hạt nhân con."],
        ["bi", "Ơ, bạn mình đổi tên luôn rồi hả?"],
        ["ke", "Đúng vậy. Số proton đã thay đổi, nên nó thành nguyên tố khác."],
        ["bi", "Thế bao giờ thì tới lượt mình?"],
        ["ke", "Câu này hay đấy. Về riêng Bi, ta nói trước được điều gì?"],
        { stop: "mothat", ask: "Bao giờ thì tới lượt Bi?\nTa nói trước được điều gì?" },
      ],
      draw(p, s) {
        p.fill("#dfe8ea"); ground(p, 590, "#b9c8c6");
        const b = s.since("bung"), done = b >= 0, shaking = s.since("rung") > 0 && !done;
        p.hero("bi", 370, 420, 112, s.t, { talk: s.say("bi"), look: s.since(4) > 0 ? 0 : .9, mood: done && s.since(4) < 0 ? "sung" : s.since(4) > 0 ? "lo" : "vui", arms: done && b < 1.4 ? 1 : .15 });
        p.hero("bi", 800 + (shaking ? Math.sin(s.t * 60) * 9 : 0), 420, done ? 98 : 112, s.t, { seed: 2, tint: done ? CON : undefined, mood: shaking ? "lo" : done ? "vui" : "ranh", look: -.6, scale: done ? .7 + .3 * pop(b / .4) : 1, arms: shaking ? .8 : .1 });
        if (done && b < 1.3) { const k = b / 1.1, x = 800 + 640 * k; for (let i = 1; i < 6; i++) p.circle(x - i * 34, 392 - 30 * k, 20 - i * 3, `rgba(255,111,80,${.32 - i * .05})`); p.hero("an", x, 392 - 30 * k, 30, s.t, { limbs: false, shadow: false, still: true, mood: "sung", turn: k * 8 }); }
        if (b >= 0 && b < .45) for (let i = 0; i < 12; i++) { const a = i * .5236, k = b / .45; p.path([[800 + Math.cos(a) * (110 + 60 * k), 410 + Math.sin(a) * (110 + 60 * k)], [800 + Math.cos(a) * (130 + 130 * k), 410 + Math.sin(a) * (130 + 130 * k)]], null, { line: C.alphaDark, width: 9 * (1 - k) + 1 }); }
        if (!done) tag(p, "hạt nhân mẹ", 800, 640, s.k(0, .4, 1.2), { size: 32 }); else tag(p, "hạt nhân con", 800, 640, s.k(1, .4, 1.8), { size: 32 });
        if (done && b < .8) p.shout("Bụp!", 800, 240, s.k("bung", .2), { size: 110, turn: -.07, back: C.white });
        if (s.since(4) > 0) p.bubble("?", 520, 262, s.k(4, .3), { w: 110, tail: -1, size: 60 });
      },
    },
    { // 5. Xúc xắc
      bg: C.plate, shake: ["g1", "g2", "g3"],
      beats: [
        ["ke", "Không ai biết trước cả. Bi không biết, mà máy tính mạnh nhất cũng không biết."],
        ["ke", "Hãy tưởng tượng mỗi giây, Bi lại gieo một con xúc xắc có rất nhiều mặt. Trúng mặt đỏ thì phân rã."],
        { cue: "g1", sfx: "thinh", gain: .5, wait: .62 }, ["bi", "Hên quá, chưa trúng!"], { cue: "g2", sfx: "thinh", gain: .5, wait: .62 }, ["bi", "Lại chưa trúng!"], { cue: "g3", sfx: "thinh", gain: .5, wait: .62 }, ["bi", "Vẫn chưa trúng nè!"],
        ["ke", "Xúc xắc không nhớ những lần gieo trước. Bi đã sống một phút hay một nghìn năm, thì giây tiếp theo, khả năng phân rã vẫn y như nhau."],
        ["ke", "Khả năng phân rã trong mỗi giây ấy gọi là hằng số phóng xạ, kí hiệu là lambda."], { cue: "lam", sfx: "ding", on: .82 },
        ["ke", "Thời điểm phân rã của từng hạt là ngẫu nhiên. Ta chỉ nói được xác suất."], { cue: "chu", sfx: "ding", on: .45, wait: .6 },
      ],
      draw(p, s) {
        stars(p, s.T); glow(p, 320, 380, 300, C.alphaDark, .28);
        p.hero("bi", 320, 400, 118, s.t, { limb: LIMB, talk: s.say("bi"), arms: s.since("g1") > 0 && s.since(5) < 0 ? .9 : .2, look: .8, mood: s.since(0) > 0 && s.since(1) < 0 ? "lo" : "vui", shadow: false });
        const cue = ["g3", "g2", "g1"].find(c => s.since(c) >= 0), a = cue ? s.since(cue) : 9, fly = clamp(a / .5), later = s.since(6) > 0;
        if (s.since(1) > .4 && !later) p.at(mix(430, 830, cue ? fly : 1), 400 - Math.sin(fly * 3.14) * 170, q => {
          const n = 10, R = 118, pt = (i, r = R) => [Math.cos(i * 6.283 / n) * r, Math.sin(i * 6.283 / n) * r];
          q.path(Array.from({ length: n }, (_, i) => pt(i)), C.paper, { line: C.ink, close: true, width: 7 });
          for (let i = 0; i < n; i++) { q.path([pt(i), pt(i + 1), pt(i + .5, 62)], i === 3 ? C.alpha : i % 2 ? "#dfe5e2" : "#cfd8d6", { line: C.ink, close: true, width: 3 }); }
          q.circle(0, 0, 58, C.white, { line: C.ink, width: 5 }); q.text(cue && fly >= 1 ? "Không" : "?", 0, 12, { size: cue && fly >= 1 ? 33 : 60, weight: 700 });
        }, { turn: cue ? (1 - out(fly)) * -9 + 0 : Math.sin(s.t * 2) * .1, scale: cue ? 1 : pop(s.k(1, .4, .4)) });
        if (s.since(5) > 0 && !later) { tag(p, "sống 1 phút", 690, 600, s.k(5, .35, 2.2), { size: 28 }); tag(p, "sống 1 000 năm", 980, 600, s.k(5, .35, 3.2), { size: 28 }); p.text("=", 822, 612, { size: 44, color: C.paper, alpha: s.k(5, .3, 5) }); }
        if (later && s.since(7) < 0) { p.formula("λ", 830, 400, s.k("lam", .4), { size: 250, color: C.paper }); p.text("khả năng phân rã trong mỗi giây", 830, 480, { size: 34, color: C.paper, alpha: s.k(6, .4) }); p.text("hằng số phóng xạ", 830, 530, { size: 30, color: C.muted, alpha: s.k("lam", .4) }); }
        if (s.since(7) > 0) { p.shout("Ngẫu nhiên", 830, 370, s.k("chu", .4), { size: 116, color: C.paper }); p.text("từng hạt: chỉ có xác suất", 830, 450, { size: 36, color: C.muted, alpha: s.k("chu", .4, .5) }); }
      },
    },
    { // 6. 800 hạt
      bg: C.plate,
      beats: [
        ["ke", "Một hạt thì chịu. Nhưng nếu có tám trăm hạt thì sao?"], { cue: "dong", sfx: "len", wait: .5 },
        ["bi", "Ôi chao, đông vui quá!"],
        ["ke", "Mỗi chấm sáng là một hạt chưa phân rã. Bấm giờ!"], { cue: "chay", sfx: "ran", wait: 5 }, { cue: "dung", sfx: "ding", wait: .2 },
        ["ke", "Dừng lại! Còn khoảng bốn trăm hạt."],
        ["ke", "Khoảng thời gian để số hạt còn lại một nửa gọi là chu kì bán rã, kí hiệu là T."],
        ["ke", "Bây giờ ta sẽ chạy thêm đúng một chu kì nữa. Nhưng đoán trước đã: còn khoảng bao nhiêu hạt?"],
        { stop: "nuaconlai", ask: "Ban đầu 800 hạt. Sau hai chu kì\nbán rã còn khoảng bao nhiêu hạt?" },
      ],
      draw(p, s) {
        if (s.since("dong") < 0) { stars(p, s.T); p.hero("bi", 640, 380, 130, s.t, { limb: LIMB, talk: s.say("bi"), mood: "lo", look: Math.sin(s.t * 2), shadow: false }); return; }
        const time = clamp(s.since("chay") / 5), show = s.k("dong", .5);
        crowdScene(p, s, time, time, { talk: s.say("bi"), mood: s.since("dung") > 0 ? "sung" : "vui", flash: 1 - s.on("dung", .4) });
        if (show < 1) { p.g.globalAlpha = 1 - show; p.rect(0, 0, W, H, C.plate); p.g.globalAlpha = 1; }
        if (s.since(4) > 0 && s.since(5) < 0) { p.shout("Chu kì bán rã T", BOX.x + BOX.w / 2, 120, s.k(4, .4, 2), { size: 92, color: C.paper }); }
        else if (s.since(5) < 0) p.text("mỗi chấm sáng là một hạt chưa phân rã", BOX.x + BOX.w / 2, 140, { size: 32, color: C.muted, alpha: s.k(2, .4) });
      },
    },
    { // 7. Chu kì thứ hai
      bg: C.plate, lead: .3,
      beats: [
        { cue: "chay", sfx: "ran", gain: .8, wait: 4.4 }, { cue: "dung", sfx: "tada", wait: .3 },
        ["ke", "Khoảng hai trăm, chứ không phải số không!"],
        ["ke", "Vì mỗi chu kì chỉ mất một nửa của số đang có, không phải một nửa của số ban đầu."],
        ["ke", "Cứ thế: một trăm, năm mươi, rồi hai mươi lăm.", { rate: 1.2 }], { cue: "nua", sfx: "ran", gain: .4, on: .1 },
      ],
      draw(p, s) {
        const time = 1 + clamp(s.since("chay") / 4.4) + 3 * clamp(s.since(2) / 3.2);
        crowdScene(p, s, time, time % 1 || (time > 1 ? 1 : 0), { mood: s.since("dung") > 0 ? "sung" : "vui", flash: s.since(2) > 0 ? 1 - clamp((s.since(2) - 3.2) / .4) : 1 - s.on("dung", .4) });
        const k = i => s.k(1, .35, .5 + i * .8), x = [130, 350, 570, 790]; if (s.since(1) > 0) ["800", "400", "200"].forEach((w, i) => { p.shout(w, 190 + i * 270, 130, k(i), { size: 84, color: C.paper }); if (i) arrow(p, 190 + i * 270 - 170, 104, 190 + i * 270 - 90, 104, C.muted, 8, s.on(1, .3, .2 + i * .8)); });
        else p.text("chu kì thứ hai", BOX.x + BOX.w / 2, 130, { size: 40, color: C.muted }); void x;
      },
    },
    { // 7b. Mỗi đồng vị một chu kì
      bg: "#dfe8ea",
      beats: [
        ["ke", "Mỗi đồng vị phóng xạ có chu kì bán rã riêng. Iodine 131 khoảng tám ngày. Carbon 14 khoảng năm nghìn bảy trăm ba mươi năm."], { sfx: "cham", on: .42 }, { sfx: "cham", on: .68 },
        ["ke", "Còn uranium 238 thì khoảng bốn phẩy năm tỉ năm, xấp xỉ tuổi của Trái Đất."], { sfx: "cham", on: .2 },
        ["bi", "Trời, vậy có bạn còn già hơn cả khủng long!"],
        ["ke", "Lấy cả một tảng hay chỉ một hạt bụi, chu kì bán rã vẫn không đổi. Nó là dấu vân tay của đồng vị ấy."],
      ],
      draw(p, s) {
        ground(p, 590, "#b9c8c6");
        [["iodine-131", "8 ngày", 0, 3.6], ["carbon-14", "5 730 năm", 0, 6.4], ["uranium-238", "4,5 tỉ năm", 1, 1]].forEach(([n, v, l, d], i) => { const k = s.k(l, .4, d); if (k > 0) p.at(232 + i * 408, 215, q => { q.rect(-180, -120, 360, 240, C.white, { r: 18, line: C.ink, width: 6 }); q.text(n, 0, -60, { size: 32, weight: 700, color: "#5b6b74" }); q.text(v, 0, 40, { size: 70, weight: 800, font: "Phudu", max: 320 }); q.text("chu kì bán rã", 0, 88, { size: 25, color: "#5b6b74" }); }, { scale: pop(k) }); });
        p.hero("bi", s.since(3) > 0 ? 250 : 640, 460, 86, s.t, { talk: s.say("bi"), mood: s.since(1) > 0 && s.since(3) < 0 ? "sung" : "vui", arms: s.who === "bi" ? 1 : .1, lookY: -.5 });
        if (s.since(3) > 0) { [[620, 74, 5], [900, 20, 12]].forEach(([x, r, dx], i) => { const k = s.k(3, .4, .3 + i * 1.1); p.at(x, 540 - r * .7, q => q.path([[-r * 1.3, r * .7], [-r, -r * .4], [-r * .2, -r], [r * .8, -r * .7], [r * 1.35, r * .7]], "#8b8f84", { line: C.ink, close: true, width: 5 }), { scale: pop(k) }); tag(p, "T như nhau", x + dx, 640, s.k(3, .35, 3.2), { size: 31 }); }); p.text("=", 775, 550, { size: 70, weight: 700, alpha: s.k(3, .3, 3.2) }); }
      },
    },
    { // 8. Đường cong
      bg: "#e6ebe4",
      beats: [
        ["ke", "Xếp các con số ấy theo thời gian, ta được một đường cong. Lúc đầu dốc, về sau thoải dần."],
        ["ke", "Toán học viết gọn thế này."], { cue: "ct", sfx: "ding", wait: .5 },
        ["bi", "Công thức gì nhìn ghê vậy!"],
        ["ke", "Nó chỉ kể lại đúng chuyện vừa rồi thôi. Lambda càng lớn thì đường cong xuống càng nhanh, và chu kì bán rã càng ngắn."],
        ["ke", "Hai đại lượng ấy luôn gắn với nhau: lambda nhân T bằng ln 2, tức khoảng 0,693.", { say: "Hai đại lượng ấy luôn gắn với nhau: lambda nhân tê bằng lốc-nê-pe của hai, tức khoảng không phẩy sáu chín ba." }],
        ["ke", "Nhớ nhé, mình luôn nói là khoảng. Chạy lại lần nữa, các con số sẽ lệch đi một chút. Càng ít hạt thì càng dễ lệch."],
      ],
      draw(p, s) {
        p.board(470, 355, 800, 540); const X = 160, Y = 535, w = 640, h = 385;
        axes(p, X, Y, w, h, { xs: [[.25, "T"], [.5, "2T"], [.75, "3T"], [1, "4T"]], ys: [[1, "800"], [.5, "400"], [.25, "200"]], xLabel: "thời gian", yLabel: "số hạt còn lại" });
        const k = s.on(0, 3.4, .4), pt = (q, T = 1) => [X + q * w, Y - curve(q, T) * h];
        [[.25, .5], [.5, .25]].forEach(([a, b], i) => { if (k > a) p.path([[X, Y - b * h], [X + a * w, Y - b * h], [X + a * w, Y]], null, { line: "rgba(21,33,31,.35)", width: 3, dash: [9, 9] }); void i; });
        if (s.since(5) > 0) for (let r = 0; r < 4; r++) { const q = rng(50 + r), n = 90, few = 46, lives = Array.from({ length: few }, () => -Math.log2(1 - q())); p.path(Array.from({ length: n + 1 }, (_, i) => [X + i / n * w * clamp(s.since(5) / 2.2), Y - lives.filter(l => l > 4 * i / n).length / few * h]), null, { line: ["#9fb0b1", "#7f9fae", "#b7a58f", "#8aa596"][r], width: 3 }); }
        p.curve(q => pt(q), 0, Math.max(.002, k), C.alphaDark, 9);
        [0, .25, .5, .75, 1].forEach(q => { if (k >= q) p.circle(...pt(q), 11, C.white, { line: C.ink, width: 5 }); });
        if (s.since(3) > 0) { p.curve(q => pt(q, .5), 0, Math.max(.002, s.on(3, 1.6, 2.2)), "#5b6b74", 7); const a = s.k(3, .3, 2.6); [["λ nhỏ hơn", C.alphaDark, 150], ["λ lớn hơn", "#5b6b74", 196]].forEach(([w, c, y]) => { p.path([[480, y - 9], [540, y - 9]], null, { line: `rgba(0,0,0,0)`, width: 1 }); p.at(0, 0, q => { q.path([[500, y - 9], [566, y - 9]], null, { line: c, width: 8 }); q.text(w, 584, y, { size: 28, align: "left" }); }, { alpha: a }); }); }
        p.hero("bi", 1070, 470, 88, s.t, { talk: s.say("bi"), mood: s.since("ct") > 0 && s.since(3) < 0 ? "sung" : "vui", look: -.9, arms: s.since(2) > 0 && s.since(3) < 0 ? .9 : .1 });
        p.formula("N = N_(0)e^(–λt)", 1070, 180, s.k("ct", .4), { size: 62, back: C.white, max: 370 });
        p.formula("λT = ln 2 ≈ 0,693", 1070, 330, s.k(4, .4, 1.6), { size: 40, back: C.white, max: 370 }); (s.since(5) > 0 ? ["mỗi lượt chạy lệch một chút", "quanh đường quy luật"] : ["đường đỏ là quy luật"]).forEach((l, i) => p.text(l, 1070, 232 + i * 32, { size: 25, color: "#5b6b74", alpha: s.k("ct", .4, .5), max: 370 }));
      },
    },
    { // 9. Máy đếm
      music: "am-ap",
      beats: [
        ["ke", "Nhưng hạt nhân nhỏ xíu, ai mà ngồi đếm được?"],
        ["ke", "Người ta không đếm từng hạt. Người ta dùng máy đếm để nghe chúng phân rã."], { cue: "may", sfx: "geiger", wait: 2.6 },
        ["ke", "Số phân rã trong một giây gọi là độ phóng xạ, kí hiệu là H. Đơn vị là becquerel."],
        { cue: "bec", sfx: "nay", wait: .15 }, ["bec", "Ồ, tên của tôi đấy!"],
        ["ke", "Trên chiếc lọ này ghi năm trăm becquerel. Con số ấy nghĩa là gì?"],
        { stop: "hoatdo", ask: "Lọ này ghi 500 Bq.\nCon số ấy nghĩa là gì?" },
      ],
      draw(p, s) {
        room(p, { wall: "#dde5e3", floor: "#b7a58f", y: 560 }); p.rect(110, 540, 1060, 40, WOOD2, { r: 8, line: C.ink, width: 5 });
        const on = s.since("may") > 0, click = on && Math.floor(s.t * 11) % 3 === 0;
        jar(p, 380, 428, 1.02, { label: s.since(4) > 0 || s.since(2) > 0 ? "500 Bq" : "" }); if (s.since(4) > 0) p.circle(380, 456, 92 + 8 * Math.sin(s.t * 6), null, { line: C.alphaDark, width: 7 });
        counter(p, 870, 430, 1.12, s.t, on ? .62 : .04); if (on) for (let i = 0; i < 3; i++) { const k = (s.t * 1.6 + i / 3) % 1; p.path([[mix(470, 508, k), 470 - i * 26], [mix(484, 522, k), 474 - i * 22]], null, { line: C.gammaDark, width: 6 }); }
        if (click) { p.text("tạch", 1090, 330, { size: 40, weight: 700, color: C.alphaDark }); }
        if (s.since(0) > 0 && s.since(1) < 0) { p.circle(380, 400, 130, "rgba(255,255,255,.35)", { line: C.ink, width: 10 }); p.path([[472, 492], [560, 580]], null, { line: C.ink, width: 20 }); }
        if (s.since(2) > 0 && s.since(4) < 0) { p.formula("H", 640, 145, s.k(2, .4, 1.9), { size: 130, back: C.white }); p.text("số phân rã trong một giây", 640, 200, { size: 32, alpha: s.k(2, .4) }); tag(p, "1 Bq = 1 phân rã mỗi giây", 640, 256, s.k(2, .4, 3.3), { size: 28 }); }
        const b = s.since("bec"); if (b > 0 && s.since(4) < .2) p.human(1120, mix(760, 250, pop(b / .4)), .82, s.t, { ...BEC, talk: s.say("bec"), arms: .9 });
      },
    },
    { // 10. H = λN
      beats: [
        ["ke", "Nghĩa là trung bình mỗi giây có năm trăm hạt nhân phân rã. Không phải mẫu còn năm trăm hạt!"],
        ["ke", "Độ phóng xạ bằng lambda nhân với N. Càng nhiều hạt, hoặc hạt càng dễ phân rã, thì độ phóng xạ càng lớn."], { cue: "ct", sfx: "ding", on: .22 },
        ["ke", "N giảm một nửa thì H cũng giảm một nửa. Hai đại lượng đi cùng một nhịp."], { cue: "nhip", sfx: "cham", on: .15 }, { sfx: "cham", on: .75, wait: .5 },
      ],
      draw(p, s) {
        p.fill("#e6ebe4"); ground(p, 600, "#c5cfc4");
        if (s.since(1) < 0) {
          clock(p, 330, 330, 120, (s.t * .9) % 1); p.text("1 giây", 330, 505, { size: 40, weight: 700 }); arrow(p, 490, 330, 600, 330);
          for (let i = 0; i < 40; i++) { const x = 680 + (i % 10) * 50, y = 230 + Math.floor(i / 10) * 60, k = (s.t * 1.7 + (i * .618) % 1) % 1; p.circle(x, y, 13, k < .16 ? C.alpha : "#cfd8d6", { line: C.ink, width: 3 }); if (k < .3) p.circle(x, y, 14 + k * 60, null, { line: `rgba(184,54,29,${1 - k / .3})`, width: 4 }); }
          p.shout("500 phân rã", 905, 530, s.k(0, .4, 1.3), { size: 74, back: C.white }); return;
        }
        if (s.since(2) < 0) {
          p.formula("H = λN", 640, 240, s.k("ct", .4), { size: 150, back: C.white });
          const box = (x, n, fast, title, k) => p.at(x, 470, q => { q.rect(-190, -106, 380, 206, C.white, { r: 14, line: C.ink, width: 5 }); for (let i = 0; i < n; i++) { const a = -150 + (i % 8) * 42, b = -76 + Math.floor(i / 8) * 34, t = (s.t * (fast ? 2.6 : .7) + (i * .618) % 1) % 1; q.circle(a, b, 11, t < .2 ? C.alpha : "#cfd8d6", { line: C.ink, width: 2.5 }); } q.text(title, 0, 82, { size: 28, weight: 700 }); }, { scale: pop(k) });
          box(400, 32, false, "nhiều hạt hơn", s.k(1, .4, 2.6)); box(880, 16, true, "dễ phân rã hơn", s.k(1, .4, 3.9)); return;
        }
        const a = s.since(2) - .5, step = a < .4 ? 1 : a < 2.2 ? mix(1, .5, smooth((a - .4) / .5)) : mix(.5, .25, smooth((a - 2.2) / .5));
        [["N", 430, "#7f9fae"], ["H", 850, "#c98f3d"]].forEach(([w, x, c]) => { p.rect(x - 90, 560 - 400 * step, 180, 400 * step, c, { r: 8, line: C.ink, width: 6 }); p.path([[x - 130, 560], [x + 130, 560]], null, { line: C.ink, width: 7 }); p.text(w, x, 655, { size: 64, weight: 700 }); p.text(step > .9 ? "" : step > .4 ? "còn một nửa" : "còn một phần tư", x, 560 - 400 * step - 22, { size: 30, weight: 700 }); });
      },
    },
    { // 10b. Phông phóng xạ tự nhiên
      beats: [
        ["ke", "Thật ra bức xạ có sẵn quanh ta. Trong đất, trong không khí, và cả trong quả chuối."], { cue: "chuoi", sfx: "nay", on: .78 },
        ["bi", "Hả? Chuối cũng phóng xạ luôn?"],
        ["ke", "Ừ, chuối có kali, trong đó một phần rất nhỏ là kali phóng xạ, chỉ khoảng mười lăm becquerel. Cứ ăn bình thường nhé."],
      ],
      draw(p, s) {
        p.fill("#d9e8ec"); p.circle(1090, 130, 62, "#f1e6c8", { line: C.ink, width: 5 }); for (const [x, y] of [[220, 130], [560, 100]]) { p.circle(x, y, 42, C.white); p.circle(x + 46, y - 16, 52, C.white); p.circle(x + 100, y, 42, C.white); } ground(p, 560, "#a8b48c");
        for (let i = 0; i < 22; i++) { const k = (s.t * .5 + i * .618) % 1, x = (i * 211) % W; p.circle(x, 560 - k * 130 + (i % 3) * 20, 5, `rgba(90,107,116,${.7 * (1 - k)})`); }
        p.hero("bi", 300, 410, 100, s.t, { talk: s.say("bi"), mood: s.since(1) > 0 && s.since(2) < 0 ? "sung" : "vui", look: .9, arms: s.who === "bi" ? .9 : .1 });
        const k = s.k("chuoi", .45); p.at(780, 390, q => { const { g } = q; g.beginPath(); g.moveTo(-180, -60); g.bezierCurveTo(-120, 110, 110, 130, 190, -40); g.bezierCurveTo(200, -66, 176, -78, 164, -52); g.bezierCurveTo(90, 44, -70, 40, -142, -82); g.closePath(); g.fillStyle = "#f3dd7a"; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 7; g.stroke(); q.at(0, 28, r => r.face(46, s.t, { talk: 0, mood: "ranh" })); q.path([[176, -66], [190, -108]], null, { line: "#7a5a3c", width: 18 }); }, { scale: pop(k), turn: Math.sin(s.t * 3) * .05 });
        tag(p, "khoảng 15 Bq", 790, 590, s.k(2, .4, 3.8), { size: 34 });
      },
    },
    { // 11. Cuộc đua
      music: "hanh-dong", shake: ["cham"],
      beats: [
        ["ke", "Giờ tới phần thể thao! Ba loại tia cùng vào đường đua, bạn nào cũng trùm kín mặt."],
        ["ke", "Chướng ngại vật gồm một tờ giấy, một tấm nhôm dày vài milimét, và một khối chì dày vài centimét."],
        ["ke", "Sẵn sàng. Ba, hai, một, chạy!", { gap: .05 }], { cue: "chay", sfx: ["coi", "chay"], wait: .95 }, { cue: "cham", sfx: "thinh", wait: .5 },
        ["ke", "Ôi! Một bạn vừa gặp tờ giấy đã phải dừng."], ["ke", "Đố bạn, đó là tia nào?"],
        { stop: "batia", ask: "Một tia bị tờ giấy chặn lại.\nĐó là tia nào?" },
      ],
      draw(p, s) {
        track(p, s); obstacles(p, [0, 1, 2].map(i => s.k(1, .4, .9 + i * 1.25)));
        const run = clamp(s.since("chay") / .95), hit = s.since("cham"), go = s.since("chay") > 0;
        LANES.forEach((y, i) => { const speed = [1, 1.12, 1.35][i], x = i === 0 ? mix(130, WALLS[0] - 58, run) : mix(130, WALLS[0] - 58, run) * 1 + (hit > 0 ? out(hit / .5) * [0, 116, 190][i] : 0) + run * (speed - 1) * 60;
          p.hero("kin", x, y, 44, s.t, { seed: i, walk: go && (hit < 0 || (i && hit < .5)), still: false, mood: i === 0 && hit > 0 ? "lo" : "vui", look: 1, sx: i === 0 && hit > 0 && hit < .25 ? .7 : 1, shadow: true });
          p.text("?", x, y + 38, { size: 30, weight: 700 }); });
        if (hit > 0 && hit < .7) p.shout("Bốp!", WALLS[0] - 20, 176, s.k("cham", .2), { size: 84, turn: -.1, back: C.white });
        if (hit > .3) { p.circle(WALLS[0] - 58, LANES[0], 78 + 6 * Math.sin(s.t * 7), null, { line: C.ink, width: 6 }); }
        p.text("1", 40, LANES[0] + 14, { size: 44, weight: 700, color: C.white }); p.text("2", 40, LANES[1] + 14, { size: 44, weight: 700, color: C.white }); p.text("3", 40, LANES[2] + 14, { size: 44, weight: 700, color: C.white });
      },
    },
    { // 12. Lộ diện
      beats: [
        { cue: "mo", sfx: "tada", wait: .5 },
        ["an", "Là mình, alpha! Mình gồm hai proton và hai neutron. To và nặng, nên va chạm liên tục rồi hết đà rất sớm."],
        { cue: "b", sfx: "vut", wait: .5 }, ["be", "Mình là beta, nhỏ xíu mà chạy rất nhanh. Qua giấy thì dễ, gặp tấm nhôm mới chịu dừng."],
        { cue: "g", sfx: "vut", wait: .5 }, ["ga", "Còn mình là gamma, một loại sóng điện từ. Khối chì dày cũng chỉ làm mình yếu đi nhiều thôi."],
        ["ke", "Vậy đâm xuyên kém nhất là alpha, rồi tới beta, mạnh nhất là gamma."],
        ["ke", "Nhưng đừng coi thường alpha. Nếu chất phóng xạ lọt vào trong cơ thể, tia alpha gây hại rất mạnh cho những tế bào ở gần."],
      ],
      draw(p, s) {
        if (s.since(4) > -.1) {
          p.fill("#e6ebe4"); ground(p, 600, "#c5cfc4"); p.at(640, 370, q => { q.circle(0, -170, 70, "#dbe6ea", { line: C.ink, width: 6 }); q.rect(-120, -92, 240, 300, "#dbe6ea", { r: 60, line: C.ink, width: 6 }); glow(q, 20, 20, 90, C.alphaDark, .55 + .2 * Math.sin(s.t * 6)); q.circle(20, 20, 40, null, { line: C.alphaDark, width: 5 }); });
          p.hero("an", 660, 390, 24, s.t, { limbs: false, shadow: false, mood: "gian" }); for (let i = 0; i < 7; i++) { const a = i * .9 + s.t; p.path([[660 + Math.cos(a) * 34, 390 + Math.sin(a) * 34], [660 + Math.cos(a) * 56, 390 + Math.sin(a) * 56]], null, { line: C.alphaDark, width: 5 }); }
          tag(p, "bên ngoài: da chặn được", 268, 190, s.k(4, .4, .6), { size: 32 }); tag(p, "bên trong: hại tế bào ở gần", 1012, 330, s.k(4, .4, 2.6), { size: 31 }); return;
        }
        track(p, s); obstacles(p);
        const b = s.on("b", .5), g = s.on("g", .7), m = s.since("mo");
        p.hero(m < .25 ? "kin" : "an", WALLS[0] - 66, LANES[0], 44, s.t, { talk: s.say("an"), arms: s.since(0) > 0 && s.since(1) < 0 ? .8 : 0, scale: m < .25 ? 1 : .7 + .3 * pop((m - .25) / .35), mood: "ranh" });
        if (m > 0 && m < .7) p.at(WALLS[0] - 66 - 180 * m, LANES[0] - 60 - 160 * m, q => q.path([[-40, 30], [-30, -30], [20, -36], [44, 24], [10, 12]], "#cfd8d6", { line: C.ink, close: true }), { turn: -m * 4, alpha: 1 - m });
        p.hero(b > .3 ? "be" : "kin", mix(608, WALLS[1] - 50, b), LANES[1], b > .3 ? 32 : 44, s.t, { talk: s.say("be"), arms: s.since(1) > 0 && s.since(2) < 0 ? .8 : 0, sign: b > .3 ? "–" : undefined });
        p.hero(g > .3 ? "ga" : "kin", mix(704, 1160, g), LANES[2], g > .3 ? 44 * (1 - .28 * s.on("g", .4, .45)) : 44, s.t, { talk: s.say("ga"), arms: s.since(2) > 0 && s.since(3) < 0 ? .8 : 0, alpha: 1 - .3 * s.on("g", .4, .45) });
        if (g > .1) p.wave(700, LANES[2] + 8, mix(704, 1100, g), LANES[2] + 8, "rgba(138,92,0,.55)", { amp: 9, phase: -s.t * 9, width: 5 });
        tag(p, "α: 2 proton + 2 neutron", 233, 92, s.k(0, .4, 1), { size: 28, color: C.alpha }); tag(p, "β: electron hoặc positron", 690, 92, s.k(1, .4, .8), { size: 28, color: C.beta }); tag(p, "γ: sóng điện từ", 1094, 92, s.k(2, .4, .8), { size: 28, color: C.gamma });
      },
    },
    { // 12b. Mẹo bảo toàn
      music: "vui", bg: "#e6ebe4",
      beats: [
        ["ke", "Vậy sau khi phóng xạ, hạt nhân con là ai? Có một mẹo rất hay: số khối và điện tích đều được bảo toàn."], { cue: "can", sfx: "can", on: .7 },
        ["ke", "Ví dụ uranium 238 phóng ra hạt alpha. Bên phải đã có bốn nucleon và hai proton. Phần còn lại chính là hạt nhân con."],
        ["ke", "Hai trăm ba mươi tám trừ bốn. Chín mươi hai trừ hai. Đó là thorium 234."], { cue: "ra", sfx: "ding", on: .68, wait: .4 },
        ["ke", "Lát nữa, bạn sẽ dùng mẹo này để đoán hạt nhân con trước, rồi mới bấm chạy mô phỏng."],
      ],
      draw(p, s) {
        ground(p, 600, "#c5cfc4"); const nuc = (x, y, a, z, sym, r, c, k) => nuclide(p, x, y, r, sym, a, z, k, c);
        if (s.since(1) < 0) {
          const tilt = Math.sin(s.t * 3) * .05 * (1 - s.on("can", .5)); p.path([[640, 580], [640, 250]], null, { line: C.ink, width: 12 }); p.rect(560, 570, 160, 24, WOOD2, { r: 6, line: C.ink, width: 5 });
          p.at(640, 250, q => { q.path([[-330, 0], [330, 0]], null, { line: C.ink, width: 12 }); for (const x of [-330, 330]) { q.path([[x, 0], [x - 90, 130], [x + 90, 130], [x, 0]], null, { line: C.ink, width: 4 }); q.rect(x - 116, 130, 232, 22, C.grey, { r: 10, line: C.ink, width: 5 }); } q.hero("bi", -330, 74, 44, s.t, { limbs: false, shadow: false }); q.hero("bi", 300, 84, 36, s.t, { limbs: false, shadow: false, tint: CON, seed: 1 }); q.hero("an", 372, 98, 22, s.t, { limbs: false, shadow: false, seed: 2 }); }, { turn: tilt });
          tag(p, "trước", 310, 470, s.k(0, .4, .8), { size: 32 }); tag(p, "sau", 970, 470, s.k(0, .4, 1.1), { size: 32 }); return;
        }
        nuc(230, 270, "238", "92", "U", 118, C.alpha, s.k(1, .4, .4)); arrow(p, 385, 270, 500, 270, C.ink, 9, s.on(1, .3, 1.4)); nuc(960, 270, "4", "2", "He", 84, "#ff9a80", s.k(1, .4, 1.8)); p.text("+", 828, 292, { size: 76, weight: 700, alpha: s.k(1, .3, 1.8) });
        const got = s.since("ra") > 0; nuc(655, 270, got ? "234" : "?", got ? "90" : "?", got ? "Th" : "?", 112, got ? "#92b2c0" : C.white, got ? s.k("ra", .4) : s.k(1, .4, 4.4));
        if (s.since(2) > 0) { p.text("số khối: 238 – 4 = 234", 640, 480, { size: 42, weight: 700, alpha: s.k(2, .3, .2) }); p.text("số proton: 92 – 2 = 90", 640, 545, { size: 42, weight: 700, alpha: s.k(2, .3, 1.8) }); }
      },
    },
    { // 13. An toàn
      music: "am-ap", bg: "#eef0e6",
      beats: [
        ["ke", "Vì thế mới có tấm biển này. Ba cánh quạt đen trên nền vàng nghĩa là: coi chừng, có phóng xạ."], { cue: "bien", sfx: "pop", on: .12 },
        ["ke", "Muốn an toàn, hãy nhớ ba điều. Ở gần càng ít thời gian càng tốt. Đứng càng xa càng tốt. Và có vật che chắn phù hợp."], { sfx: "cham", on: .3 }, { sfx: "cham", on: .57 }, { sfx: "cham", on: .8 },
        ["ke", "Thấy vật lạ gắn biển này thì đừng chạm vào. Lùi ra xa, rồi báo ngay cho người có trách nhiệm."],
      ],
      draw(p, s) {
        ground(p, 600, "#c9cdb9");
        if (s.since(1) < 0) { p.trefoil(640, 330, 3.1, s.k("bien", .4)); return; }
        if (s.since(2) < 0) {
          const L = s.since(1), d = tlen(s, 1), card = (i, title, draw) => { const k = clamp((L - d * [.27, .54, .77][i]) / .4); if (k > 0) p.at(240 + i * 400, 340, q => { q.rect(-170, -190, 340, 380, C.white, { r: 18, line: C.ink, width: 6 }); draw(q); q.text(title, 0, 160, { size: 36, weight: 700 }); }, { scale: pop(k) }); };
          card(0, "Thời gian", q => clock(q, 0, -30, 92, clamp((s.t * .6) % 1) * .3)); card(1, "Khoảng cách", q => { q.trefoil(-105, -20, .62); arrow(q, -50, -20, 70, -20, C.ink, 8); arrow(q, 70, -20, -50, -20, C.ink, 8); q.human(112, -50, .5, s.t, { coat: "#7f9fae" }); }); card(2, "Che chắn", q => { q.trefoil(-105, -20, .62); q.rect(-34, -120, 42, 200, "#55636b", { line: C.ink, width: 5 }); q.human(96, -50, .5, s.t, { coat: "#7f9fae" }); }); return;
        }
        const back = s.on(2, 1.1, 1.7); jar(p, 330, 470, 1, { label: "" }); p.human(mix(600, 960, back), 370, 1.05, s.t, { coat: "#7f9fae", hair: "#2f2a28", mood: s.since(2) < 2 ? "sung" : "vui", look: -.8, arms: s.since(2) > 3 ? 1 : .1 }); cross(p, 465, 420, 40, s.k(2, .3, 1.5)); if (back > .1) arrow(p, 560, 640, 860, 640, C.ink, 9, back); p.bubble("Báo người có trách nhiệm!", 900, 170, s.k(2, .35, 3), { w: 470, size: 32 });
      },
    },
    { // 14. Kết
      music: "vui", shake: ["no"], tail: 4.4,
      beats: [
        ["ke", "Gom lại nào. Phóng xạ là tự phát và ngẫu nhiên. Một hạt thì không đoán được."],
        ["ke", "Nhưng rất nhiều hạt lại tuân theo quy luật: cứ sau mỗi chu kì, còn lại một nửa."],
        ["bi", "Còn mình, nãy giờ vẫn khoẻ re nha! Chắc mình sẽ ở đây với các bạn tới tận", { cut: .12 }], { cue: "no", sfx: "bup", wait: 1.3 },
        ["ke", "Đó. Có ai báo trước đâu."],
        ["con", "Ủa, mình là ai vậy?"],
        ["ke", "Hẹn gặp bạn ở lớp. Nhớ mang theo phiếu dự đoán. Ta sẽ cho tám trăm hạt chạy lại thật nhiều lần."], { cue: "ket", sfx: "tada", wait: .2 },
      ],
      draw(p, s) {
        p.fill("#dfe8ea"); ground(p, 590, "#b9c8c6"); const n = s.since("no"), gone = n >= 0;
        if (s.since(2) < 0) {
          [["Tự phát", 1.3], ["Ngẫu nhiên", 2.1]].forEach(([w, d], i) => p.shout(w, 330 + i * 380, 170, s.k(0, .4, d), { size: 78, back: C.white })); p.shout("Còn một nửa", 870, 330, s.k(1, .4, 3), { size: 78, back: C.white });
          p.hero("bi", 300, 420, 100, s.t, { arms: .5, look: .6 }); if (s.since(1) > 0) [1, .5, .25, .125, .0625].forEach((v, i) => { const k = s.k(1, .3, .4 + i * .35); if (k) p.rect(560 + i * 120, 570 - 180 * v * pop(k), 88, 180 * v * pop(k), C.alphaDark, { r: 5, line: C.ink, width: 5 }); });
        } else {
          if (!gone) p.hero("bi", 640, 390, 140, s.t, { talk: s.say("bi"), arms: 1, mood: "ranh", jump: Math.abs(Math.sin(s.t * 5)) * 16 });
          else { p.hero("bi", 640, 410, 112, s.t, { tint: CON, talk: s.say("con"), mood: n < 1.2 ? "sung" : s.since(5) > 0 ? "vui" : s.since(4) > 0 ? "lo" : "sung", look: Math.sin(s.t * 1.4), arms: .2, scale: .6 + .4 * pop(n / .4) }); if (n < 1.1) { const k = n; p.hero("an", 640 + 760 * k, 340 - 150 * k, 36, s.t, { limbs: false, shadow: false, turn: k * 9, mood: "sung" }); } if (n < .5) for (let i = 0; i < 14; i++) { const a = i * .449, k = n / .5; p.path([[640 + Math.cos(a) * (140 + 90 * k), 390 + Math.sin(a) * (140 + 90 * k)], [640 + Math.cos(a) * (170 + 200 * k), 390 + Math.sin(a) * (170 + 200 * k)]], null, { line: C.alphaDark, width: 11 * (1 - k) + 1 }); } if (n < .9) p.shout("Bụp!", 640, 190, s.k("no", .18), { size: 140, turn: -.06, back: C.white }); tag(p, "hạt nhân con", 640, 640, s.k(4, .4, .8), { size: 32 }); }
        }
        confetti(p, s.k("ket", 2.4)); endCard(p, s.on("ket", .5, 1.1), "Bí mật trong ngăn kéo", ["Bài 23. Hiện tượng phóng xạ", "Hình phóng to, không theo tỉ lệ. Sự kiện năm 1896 có thật, lời thoại do nhóm sáng tác.", "Giọng đọc tổng hợp VieNeu-TTS v3 Turbo (Apache 2.0). Nhạc và tiếng động do nhóm tạo bằng mã."]);
      },
    },
  ],
};
/** Độ dài câu thoại thứ i của cảnh, dùng để đặt nhịp hình trong một câu dài. */
function tlen(s, i) { return s.since(i) - s.after(i); }
/** Đạo cụ của phim, dùng lại cho hình minh hoạ trên web (minh-hoa.mjs). */
export { crowdScene, track, obstacles, LIVES, BEC, CON };
