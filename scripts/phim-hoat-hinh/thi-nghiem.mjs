/**
 * Thí nghiệm đặc trưng của mười bốn nhà khoa học trong chương, vẽ động trên khung 1280 × 720 và chạy lặp.
 * Mỗi cảnh: loai cho biết đó là thí nghiệm, suy luận hay lí thuyết; giay là độ dài một vòng; tinh là giây có hình đủ ý nhất
 * (dùng khi máy tắt chuyển động và khi in); chang là các chặng [giây bắt đầu, lời]; ve(p, u, t) vẽ ở giây u của vòng.
 * Chữ trong hình từ cỡ 42 trở lên để còn đọc được trên điện thoại.
 */
import { M, NEN, W, clamp, lac, mix, mo, out, pha, pop, rng, roi, smooth, toi } from "./khoi.mjs";
import { buongTanXa, canDon, diemMan, duongBay, khucGo, kinhAnh, muaHat, muoiUran, quyDao, veMua } from "./dung-cu.mjs";

const doan = (u, a, b) => smooth(clamp((u - a) / (b - a))), len = (u, a, d = .4) => clamp((u - a) / d), chu = (p, text, x, y, k, o) => p.nhan_(text, x, y, k, { size: 44, ...o });
const giua = (u, a, b, d = .4) => Math.min(len(u, a, d), clamp((b - u) / d));

/* ---------- Democritus: cắt đôi mãi ---------- */
const MIENG = [[8, 4], [4, 4], [4, 2], [2, 2], [2, 1], [1, 1]], NHIP = .95, HET = NHIP * 5;
const vienBi = (p, cot, hang, o, ro) => { for (let i = 0; i < cot; i++) for (let j = 0; j < hang; j++) p.cau((i - (cot - 1) / 2) * o, (j - (hang - 1) / 2) * o, o * .49, M.dat); if (ro < 1) { p.g.save(); p.g.globalAlpha *= 1 - ro; p.hop(-cot * o / 2, -hang * o / 2, cot * o, hang * o, o * .5, "#ffc533", { r: 14 }); p.g.restore(); } };
const dao = (p, x, y) => p.at(x, y, q => { q.hinh(g => { g.moveTo(-9, -250); g.lineTo(9, -250); g.lineTo(9, -26); g.lineTo(0, 0); g.lineTo(-9, -26); g.closePath(); }, q.doc(-9, 0, 9, 0, ["#ffffff", "#c3cee2", "#8a97b8"])); q.rect(-19, -372, 38, 130, q.doc(-19, 0, 19, 0, ["#a5613a", "#7a4327", "#5a2f1a"]), { r: 14 }); });
function democritus(p, u, t) {
  p.nen(NEN.cat, t, 3); const Y = 400, i = Math.min(5, Math.floor(u / NHIP)), f = u - i * NHIP, co = (c, h) => Math.min(430 / c, 300 / h);
  if (i < 5) {
    const [c, h] = MIENG[i], [c2, h2] = MIENG[i + 1], o = co(c, h), o2 = co(c2, h2), cat = clamp((f - .3) / .1), xa = out(clamp((f - .4) / .3)), gan = smooth(clamp((f - .62) / .33)), ro = clamp((i + f / NHIP - .8) / 1.4), quay = h2 === c / 2 && c2 === h && c2 !== c / 2 ? 1 : c / 2 < h ? 1 : 0;
    p.bong(640, Y + 190, 300, .22);
    if (f < .4) p.at(640, Y, q => vienBi(q, c, h, o, ro)); else {
      if (xa < 1) p.at(640 + o * c / 4 + 90 * xa + 200 * xa * xa, Y + 60 * xa * xa, q => vienBi(q, c / 2, h, o, ro), { alpha: 1 - xa });
      p.at(mix(640 - o * c / 4 - 26 * xa, 640, gan), Y, q => vienBi(q, c / 2, h, o, ro), { turn: quay * Math.PI / 2 * gan, scale: mix(1, o2 / o, gan) });
    }
    dao(p, 640, mix(Y - 230, Y + o * h / 2 + 8, f < .3 ? smooth(f / .3) * .35 : f < .4 ? .35 + .65 * cat : 1 - clamp((f - .5) / .3)));
    chu(p, `cắt lần ${i + 1}`, 1010, 130, 1, { size: 50 });
  } else {
    const s = u - HET, R = 150, va = clamp((s - .35) / .12), bat = clamp((s - .47) / .5); p.quang(640, Y, R * 2.1, "#ffe27a", .5 + .3 * Math.sin(t * 3)); p.bong(640, Y + 190, 210, .24); p.cau(640, Y, R * (1 + .04 * Math.sin(clamp((s - .47) / .3) * 9) * (1 - clamp((s - .47) / .5))), M.dat);
    if (s < 1.3) dao(p, 640 + 70 * bat, s < .35 ? mix(Y - 230, Y - R - 60, s / .35) : mix(Y - R - 60 * (1 - va), Y - R - 260, out(bat))); p.no(640, Y - R, (s - .46) / .5, "#ffffff", { n: 12, r: 150 });
    p.chu("atomos", 640, 128, clamp((s - 1.2) / .7), { size: 108, color: NEN.cat.ink }); chu(p, "không chia được nữa", 640, 660, len(s, 1.8), { size: 46 });
  }
}

/* ---------- Dalton: cân rồi so ---------- */
const than = (p, x, y, s) => p.at(x, y, q => { q.bong(0, 62, 90, .24); q.hinh(g => { g.moveTo(-78, 40); g.lineTo(-62, -22); g.lineTo(-20, -58); g.lineTo(36, -46); g.lineTo(76, -4); g.lineTo(70, 46); g.lineTo(0, 62); g.closePath(); }, q.doc(-60, -58, 60, 62, ["#6a7794", "#3c4a66", "#232c42"])); q.hinh(g => { g.moveTo(-20, -58); g.lineTo(36, -46); g.lineTo(10, -6); g.lineTo(-40, -8); g.closePath(); }, mo("#ffffff", .2)); }, { scale: s });
const binhKhi = (p, x, y, s, t, seed) => p.at(x, y, q => { q.bong(0, 84, 80, .22); q.rect(-54, -58, 108, 140, q.doc(-54, 0, 54, 0, [mo("#ffffff", .9), mo("#bfe8ff", .55), mo("#ffffff", .75)]), { r: 24 }); q.rect(-30, -84, 60, 30, "#8a6a45", { r: 8 }); const r = rng(seed); for (let i = 0; i < 12; i++) { const a = r() * 6.28, b = r() * 6.28; q.cau(Math.sin(t * (1 + r()) + a) * 34, 14 + Math.cos(t * (1.1 + r()) + b) * 48, 8, M.xanh); } }, { scale: s });
const nguyenTu = (p, x, y, r, ten, mau) => { p.cau(x, y, r, mau); p.text(ten, x, y + r * .34, { size: r * .95, weight: 700, color: "#ffffff" }); };
function dalton(p, u, t) {
  p.nen(NEN.bacha, t, 5); const hat = doan(u, 6.2, 7);
  [[0, 210, 1, "16 g", "CO"], [3, 500, 2, "32 g", "CO_(2)"]].forEach(([luc, y, n, nang, khi]) => {
    const s = u - luc; if (s < 0) return; const k = pop(clamp(s / .4)), k2 = pop(clamp((s - .7) / .4)), k3 = clamp((s - 1.5) / .5);
    p.rect(70, y - 128, 1140, 256, mo("#ffffff", .55 * clamp(s / .3)), { r: 34 });
    p.at(0, 0, q => { than(q, 200, y - 18, 1.05 * k); if (s > .7) for (let i = 0; i < n; i++) binhKhi(q, 478 + (n > 1 ? i * 128 - 64 : 0), y - 26, .98 * k2, t, 5 + i + n * 7); }, { alpha: 1 - hat });
    if (hat > 0) p.at(0, 0, q => { nguyenTu(q, 200, y - 18, 58, "C", "#3c4a66"); for (let i = 0; i < n; i++) nguyenTu(q, 478 + (n > 1 ? i * 128 - 64 : 0), y - 18, 52, "O", M.xanh); }, { alpha: hat });
    p.text("12 g", 200, y + 104, { size: 46, weight: 700, color: M.ink, alpha: k }); if (s > .3) p.text("+", 324, y + 8, { size: 72, weight: 700, color: M.ink, alpha: k }); p.text(nang, 478, y + 104, { size: 46, weight: 700, color: n > 1 ? M.do : M.ink, alpha: k2 });
    p.mui(640, y - 14, 762, y - 14, k3, { w: 14 });
    if (k3 > 0) p.at(960, y - 18, q => { nguyenTu(q, 0, 0, 60, "C", "#3c4a66"); nguyenTu(q, 84, 0, 50, "O", M.xanh); if (n > 1) nguyenTu(q, -84, 0, 50, "O", M.xanh); }, { scale: pop(k3), alpha: k3 }); p.text(khi, 960, y + 108, { size: 48, weight: 700, color: M.ink, alpha: k3 });
  });
  chu(p, "gấp đúng 2 lần", 700, 355, len(u, 4.9), { size: 48, back: M.do, color: "#ffffff" });
}

/* ---------- Becquerel: kính ảnh trong ngăn kéo ---------- */
const chuThap = (p, x, y, s) => p.at(x, y, q => { q.rect(-10, -52, 28, 112, "rgba(40,20,60,.28)", { r: 6 }); q.rect(-52, -10, 112, 28, "rgba(40,20,60,.28)", { r: 6 }); q.rect(-14, -56, 28, 112, q.doc(-14, -56, 14, 56, ["#ffffff", "#aab8d6", "#7f8fb0"]), { r: 6 }); q.rect(-56, -14, 112, 28, q.doc(-56, -14, 56, 14, ["#ffffff", "#aab8d6", "#7f8fb0"]), { r: 6 }); }, { scale: s, turn: .2 });
function becquerel(p, u, t) {
  p.nen(NEN.cat, t, 7); const X = 640, Y = 420, S = 1.5, bo = doan(u, 6.2, 7), den = clamp((u - 7.1) / 1.4), a = [X - 74 * S, Y - 4 * S], b = [X + 84 * S, Y + 12 * S], toi_ = Math.min(doan(u, 2.8, 3.4), 1 - doan(u, 5.7, 6.2));
  kinhAnh(p, X, Y, S, { den, boc: 1 - bo }); const nang = -420 * bo;
  if (bo < 1) p.at(0, nang, q => { const k1 = clamp((u - .7) / .55), k2 = clamp((u - 1.4) / .55); if (k1 > 0) chuThap(q, b[0], b[1] - (1 - roi(k1)) * 420, 1.12); if (k2 > 0) { muoiUran(q, a[0], a[1] + 26 - (1 - roi(k2)) * 420, 1.5); muoiUran(q, b[0], b[1] + 16 - (1 - roi(k2)) * 420, 1.15); } }, { alpha: 1 - bo });
  if (toi_ > 0) {
    p.rect(-40, -40, W + 80, 800, mo("#120e26", .82 * toi_));
    if (toi_ > .9) { for (const [x, y, n] of [[a[0], a[1], 5], [b[0], b[1], 4]]) { p.quang(x, y - 20, 170, "#ffe27a", .28 + .08 * Math.sin(t * 5)); for (let i = 0; i < n; i++) { const s = (t * .9 + i / n) % 1, dx = (i - (n - 1) / 2) * 42; p.wave(x + dx, y - 74 + s * 70, x + dx, y - 26 + s * 70, mo("#ffe27a", Math.sin(s * 3.14)), { amp: 7, width: 6, phase: t * 20 + i, length: 22 }); } } }
    p.hop(120, 596, 1040, 170, 20, "#9c5a30", { r: 14 }); p.cau(640, 664, 24, "#ffd23f"); chu(p, "ngăn kéo tối, không có nắng", 640, 96, clamp(toi_ * 1.6 - .6), { size: 48 });
  }
  if (u < 2.8) { chu(p, "giấy đen bọc kính ảnh", 640, 672, giua(u, .15, 2.7), { size: 44 }); chu(p, "muối uranium", 330, 130, giua(u, 1.8, 2.7), { chi: [a[0] - 10, a[1] - 40] }); chu(p, "miếng kim loại", 930, 130, giua(u, 1.1, 2.7), { chi: [b[0] + 40, b[1] - 46] }); }
  chu(p, "bóng miếng kim loại", 850, 108, len(u, 8.7), { chi: [b[0] + 10, b[1] - 36] }); chu(p, "vết đen", 330, 108, len(u, 8.3), { chi: [a[0] - 20, a[1] - 60] });
}

/* ---------- Thomson: tia cathode trong điện trường và từ trường ---------- */
function thomson(p, u, t) {
  p.nen(NEN.dem, t, 9); const dien = Math.min(doan(u, 2.2, 3), 1) * (1 - doan(u, 10.6, 11)), tu = doan(u, 5, 6) * (1 - doan(u, 10.6, 11)), Y = 372, x0 = 430, x1 = 660, xe = 1118, cong = dien * (1 - tu);
  const vo = g => { g.moveTo(96, Y - 96); g.lineTo(700, Y - 96); g.bezierCurveTo(840, Y - 96, 900, Y - 236, 1060, Y - 236); g.bezierCurveTo(1210, Y - 236, 1210, Y + 236, 1060, Y + 236); g.bezierCurveTo(900, Y + 236, 840, Y + 96, 700, Y + 96); g.lineTo(96, Y + 96); g.quadraticCurveTo(58, Y + 96, 58, Y + 58); g.lineTo(58, Y - 58); g.quadraticCurveTo(58, Y - 96, 96, Y - 96); g.closePath(); };
  p.hinh(vo, p.doc(0, Y - 236, 0, Y + 236, [mo("#dff4ff", .3), mo("#8fb8ff", .1), mo("#dff4ff", .22)]));
  const lech = x => { const L = x1 - x0, d = 26 * cong; return x < x0 ? 0 : x < x1 ? -d * ((x - x0) / L) ** 2 : -d - 2 * d / L * (x - x1); }, yc = Y + lech(xe);
  if (tu > 0) { p.rect(x0 - 8, Y - 88, x1 - x0 + 16, 176, mo(M.tim, .3 * tu), { r: 12 }); for (let i = 0; i < 4; i++) for (const y of [-52, 0, 52]) { const X = x0 + 30 + i * 57; p.net(g => { g.moveTo(X - 9, Y + y - 9); g.lineTo(X + 9, Y + y + 9); g.moveTo(X + 9, Y + y - 9); g.lineTo(X - 9, Y + y + 9); }, mo("#d6caff", .9 * tu), 4); } }
  for (const u_ of [-1, 1]) { const y = Y + u_ * 78, c = dien > .02 ? u_ < 0 ? M.p : M.e : "#8a97a8"; p.rect(x0, y - 9, x1 - x0, 18, c, { r: 9 }); }
  p.tru(120, Y - 44, 26, 88, "#aab8d6"); p.net(g => { g.moveTo(133, Y); g.lineTo(133, Y); }, "#ffffff", 1); for (const x of [270, 340]) { p.rect(x, Y - 70, 14, 58, "#aab8d6", { r: 5 }); p.rect(x, Y + 12, 14, 58, "#aab8d6", { r: 5 }); }
  const di = Array.from({ length: 60 }, (_, i) => { const x = mix(150, xe, i / 59); return [x, Y + lech(x)]; }), hien = clamp(u / .8); p.g.save(); p.g.globalAlpha *= .9; p.duong(di, hien, mo("#8fe0ff", .4), 20); p.duong(di, hien, "#d8f6ff", 6); p.g.restore();
  for (let i = 0; i < 9; i++) { const x = 150 + ((t * 420 + i * 108) % (xe - 150)); if (x < mix(150, xe, hien)) { p.cau(x, Y + lech(x), 14, M.e); p.dau(x, Y + lech(x), 13, "-"); } }
  if (hien >= 1) { p.quang(xe + 22, yc, 92, "#5dff9b", .95); p.circle(xe + 22, yc, 13, "#eafff2"); } p.net(vo, mo("#ffffff", .8), 6); p.net(g => { g.moveTo(130, Y - 74); g.lineTo(520, Y - 74); }, mo("#ffffff", .5), 8);
  if (dien > .5) { p.cau(x0 - 34, Y - 78, 26, M.p); p.dau(x0 - 34, Y - 78, 24, "+"); p.cau(x0 - 34, Y + 78, 26, M.e); p.dau(x0 - 34, Y + 78, 24, "-"); }
  chu(p, "cathode", 190, 566, giua(u, .4, 10.6), { chi: [134, Y + 40] }); chu(p, "lệch về bản dương", 545, 140, giua(u, 3.2, 5.1), { chi: [600, Y - 84] }); chu(p, "từ trường kéo ngược lại", 545, 140, giua(u, 5.9, 8.1), { chi: [560, Y - 60] });
  chu(p, "nhẹ hơn hydrogen khoảng 1 800 lần", 700, 662, len(u, 8.4), { size: 46, dot: M.e });
}

/* ---------- Ông bà Curie: đo dòng điện do tia phóng xạ ---------- */
const dongHo = (p, x, y, r, k, t) => { p.bong(x, y + r * 1.16, r, .26); p.circle(x + 8, y + 12, r + 18, toi("#8a6be0", .3)); p.circle(x, y, r + 18, "#a98cf0"); p.circle(x, y, r, "#ffffff"); const A = v => Math.PI * (.86 + 1.28 * v); p.net(g => g.arc(x, y + r * .16, r * .74, A(0), A(1)), "#cfd6e8", 14, { cap: "butt" }); p.net(g => g.arc(x, y + r * .16, r * .74, A(.72), A(1)), M.do, 14, { cap: "butt" }); for (let i = 0; i <= 10; i++) { const a = A(i / 10); p.net(g => { g.moveTo(x + Math.cos(a) * r * .84, y + r * .16 + Math.sin(a) * r * .84); g.lineTo(x + Math.cos(a) * r * .66, y + r * .16 + Math.sin(a) * r * .66); }, M.ink, i % 5 ? 4 : 7); } const v = clamp(k + .008 * Math.sin(t * 17)), a = A(v); p.net(g => { g.moveTo(x, y + r * .16); g.lineTo(x + Math.cos(a) * r * .7, y + r * .16 + Math.sin(a) * r * .7); }, M.do, 11); p.cau(x, y + r * .16, r * .1, M.do); };
function curie(p, u, t) {
  p.nen(NEN.troi, t, 11); const X = 340, tren = 214, duoi = 520, mau = u < 3.2 ? 0 : u < 6.6 ? 1 : 2, luc = [0, 3.2, 6.6][mau], s = u - luc, muc = [.23, .83, .985], cu = [0, .23, .83][mau], kim = mix(cu, muc[mau], lac(s - .5, .8)), manh = [5, 16, 26][mau];
  p.net(g => { g.moveTo(X + 190, tren); g.bezierCurveTo(660, tren - 60, 660, 300, 742, 330); }, "#3c4a66", 10); p.net(g => { g.moveTo(X + 190, duoi + 12); g.bezierCurveTo(640, duoi + 30, 660, 470, 742, 440); }, "#3c4a66", 10);
  p.tru(X - 14, tren - 110, 28, 110, "#9fb0c6"); p.tru(X - 14, duoi + 20, 28, 90, "#9fb0c6"); p.hop(X - 200, tren - 14, 400, 28, 16, "#c3cee2", { r: 14 }); p.hop(X - 200, duoi, 400, 28, 16, "#c3cee2", { r: 14 });
  const roiXuong = roi(clamp(s / .5)), yM = duoi - 4 - (1 - roiXuong) * 300; if (mau < 2) { if (mau === 0) p.hop(X - 62, yM - 66, 116, 62, 22, "#7d8aa3", { r: 10 }); else p.at(X, yM - 40, q => { q.hinh(g => { g.moveTo(-104, 40); g.lineTo(-86, -20); g.lineTo(-34, -52); g.lineTo(30, -46); g.lineTo(88, -14); g.lineTo(104, 40); g.closePath(); }, q.doc(-90, -50, 90, 40, ["#6b5a52", "#40332f", "#241c1d"])); for (const [a, b] of [[-56, 4], [-12, -22], [36, -6], [66, 20], [-20, 20]]) q.hinh(g => { g.moveTo(a - 12, b); g.lineTo(a, b - 12); g.lineTo(a + 14, b); g.lineTo(a, b + 9); g.closePath(); }, "#c9d36a"); }); } else { p.quang(X, yM - 20, 150, "#8dffd0", .85 + .15 * Math.sin(t * 6)); p.ellipse(X, yM - 6, 74, 15, "#dfe8f2"); p.cau(X, yM - 20, 11, "#e8fff4"); }
  if (s > .5) { const r = rng(40 + mau); for (let i = 0; i < manh; i++) { const a = r(), v = .55 + r() * .5, d = r(), g0 = (t * v + a) % 1, x = X + (d - .5) * 300; p.wave(X + (d - .5) * 60 * (1 - g0) + (x - X) * g0, duoi - 70 - g0 * 210, X + (d - .5) * 60 * (1 - g0) + (x - X) * (g0 + .12), duoi - 96 - g0 * 210, mo("#ff9b2e", .8 * Math.sin(g0 * 3.14)), { amp: 5, width: 5, phase: i, length: 16 }); const g1 = (t * v * .8 + d) % 1; p.cau(x, mix(370, tren + 26, g1), 10, M.e, { a: Math.sin(g1 * 3.14) }); p.cau(x + 14, mix(370, duoi - 26, g1), 10, M.p, { a: Math.sin(g1 * 3.14) }); } }
  dongHo(p, 930, 372, 196, kim, t); if (mau) p.loe(930, 372, (s - .5) / .7, M.do, 260);
  chu(p, ["uranium", "quặng uranium", "một chút xíu radium"][mau], X, 664, len(s, .1), { size: 46 }); chu(p, ["dòng điện nhỏ", "mạnh hơn 3 lần!", "kim chạm vạch cuối"][mau], 930, 664, len(s, .9), { size: 46, ...(mau ? { back: M.do, color: "#ffffff" } : {}) });
}

/* ---------- Einstein: phần khối lượng hụt đi ---------- */
function einstein(p, u, t) {
  p.nen(NEN.tim, t, 13); const lech = lac(u - 1.9, 1.1), no = clamp((u - 5.4) / 1), bay = doan(u, 5.4, 7), xuong = 1 - out(clamp(u / .7));
  const roiR = [[-34, -22, "p"], [34, -22, "n"], [-34, -84, "n"], [34, -84, "p"]];
  p.at(0, 0, q => canDon(q, 640, 452, 1.42, lech, (z, X, Y) => roiR.forEach(([a, b, k], i) => z.cau(X + a, Y + b + 8 - xuong * (260 + i * 60), 30, k === "p" ? M.p : M.n)), (z, X, Y) => z.nhan(X, Y - 42 - xuong * 420, 4, 2, 56, { quay: t * .5 })), { alpha: 1 - .78 * bay });
  chu(p, "bốn hạt rời", 300, 664, giua(u, .7, 5.3)); chu(p, "ghép thành helium", 970, 664, giua(u, 1.1, 5.3)); chu(p, "nhẹ hơn một chút!", 970, 96, giua(u, 3, 5.3), { back: M.do, color: "#ffffff" });
  if (u > 5.4) { p.quang(640, 300, 520, "#fff3b0", Math.sin(no * 3.14) * .9); p.loe(640, 300, no, "#ffd23f", 420); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + .2, d = mix(240, 760, ((u - 5.4) * .5 + i * .07) % 1), x = 640 + Math.cos(a) * d, y = 300 + Math.sin(a) * d * .7; p.wave(x, y, x + Math.cos(a) * 80, y + Math.sin(a) * 60, mo(M.g, .85 * (1 - (d - 240) / 520)), { amp: 9, width: 7, phase: t * -26 + i }); } }
  p.the([["E", M.do], [" = ", M.ink], ["m", M.tim], ["c²", M.ink]], 640, 330, clamp((u - 6) / .8), { size: 190, pad: 64 }); chu(p, "phần hụt 0,0304 amu toả ra 28,3 MeV", 640, 664, len(u, 7.4), { size: 46 });
}

/* ---------- Rutherford: bắn hạt α vào lá vàng ---------- */
const MUA = muaHat(74, 5.4, 11, .1), GAN = [[-250, 0], [150, .5], [-62, 1], [9, 1.5]].map(([b, luc]) => [quyDao(360 + b, { x0: -140, v: 7.4, q: 1640, nut: [[700, 360]], tam: 4000, x1: 1420 }), luc]);
function rutherford(p, u, t) {
  p.nen(NEN.dem, t, 15);
  if (u < 5.9) {
    const vao = 1; p.at(640, 360, z => z.at(-640, -376, q => { const dem = []; buongTanXa(q, NEN.dem, t, { hop: vao, la: vao, man: vao, chuong: 1 }, { chum: clamp(u * 2), giua: w => { dem.push(...veMua(w, MUA, u - .2, { mau: "#ff7a6b" })); const s = (u - 2.9) / .7 * 2; if (s > 0 && s < 2) { const g = 152, pts = Array.from({ length: 7 }, (_, i) => duongBay(g, Math.max(0, s - (6 - i) * .05))); w.vet(pts, M.g, 13); w.cau(...pts.at(-1), 12, M.g); } } }); for (const [g, tuoi, cao] of dem) { const [x, y] = diemMan(g, cao); q.loe(x, y, clamp(tuoi), "#35e07a", 40); if (tuoi >= 1) q.circle(x, y, 5, "#0fa855"); } const s = (u - 3.6) / .8; if (s > 0) { const [x, y] = diemMan(152); q.quang(x, y, 70, M.g, .9); q.loe(x, y, s, M.g, 110); q.cau(x, y, 12, M.g); } }));
    chu(p, "lá vàng", 760, 668, giua(u, .3, 2.6), { chi: [762, 392] }); chu(p, "có hạt bật ngược!", 560, 668, giua(u, 3.9, 5.8), { back: M.g, chi: [diemMan(152)[0], diemMan(152)[1] - 8] });
  } else {
    const s = u - 5.9, k = pop(clamp(s / .4)); p.quang(700, 360, 330, "#ff9a5c", .42); p.nhan(700, 360, 197, 79, 54 * k, { quay: t * .2 });
    for (const [pts, luc] of GAN) { const f = clamp((s - .3 - luc) / 2), n = Math.floor(f * (pts.length - 1)); if (f <= 0) continue; const di = pts.slice(0, n + 1); p.net(g => di.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)), mo("#ff9d90", .75), 7); if (f < 1) { const [x, y] = pts[n]; p.nhan(x, y, 4, 2, 22, {}); } }
    chu(p, "bay xa: gần như thẳng", 292, 204, len(s, 2.1), { size: 42 }); chu(p, "nhắm vào giữa: bật ngược", 284, 440, len(s, 3.6), { size: 42, back: M.g }); chu(p, "hạt nhân vàng", 1010, 664, giua(s, .5, 9), { chi: [728, 410] });
  }
}

/* ---------- Bohr: electron nhảy quỹ đạo, hydrogen phát bốn vạch ---------- */
const VACH = [[3, 656.3, "#ff3b3b", "đỏ"], [4, 486.1, "#35d4ff", "lam"], [5, 434.0, "#6a6bff", "chàm"], [6, 410.2, "#b25cff", "tím"]], banKinh = n => 326 * n * n / 36, xVach = l => mix(842, 1206, (l - 390) / 290);
function bohr(p, u, t) {
  p.nen(NEN.dem, t, 17); const X = 392, Y = 362, i = Math.min(3, Math.floor(u / 2.3)), f = u - i * 2.3, [n, l, mau, ten] = VACH[i], xong = u > 9.2, nhay = clamp((f - .7) / .28), goc = -2.2 + (f < .7 ? f * 1.1 : .77) + Math.max(0, f - .98) * 2.4 + i, r = xong ? banKinh(2) : mix(banKinh(n), banKinh(2), smooth(nhay));
  for (let k = 2; k <= 6; k++) p.net(g => g.arc(X, Y, banKinh(k), 0, 7), mo(k === n && !xong && f < .98 ? "#ffffff" : "#93a6e8", k === n && !xong ? .9 : .5), k === n && !xong ? 5 : 3); p.quang(X, Y, 40, M.p, .8); p.cau(X, Y, 13, M.p);
  const ex = X + Math.cos(goc) * r, ey = Y + Math.sin(goc) * r; p.quang(ex, ey, 46, M.e, .7); p.cau(ex, ey, 19, M.e); p.dau(ex, ey, 18, "-");
  p.hop(812, 250, 424, 210, 18, "#5d6f94", { r: 22 }); p.rect(834, 272, 380, 166, "#05070f", { r: 12 }); p.text("quang phổ hydrogen", 1024, 222, { size: 42, weight: 700, color: "#ffffff" });
  VACH.forEach(([, w, c], j) => { const k = j < i || xong ? 1 : j === i ? clamp((f - 1.75) / .2) : 0; if (k > 0) { const x = xVach(w); p.rect(x - 16, 276, 32, 158, mo(c, .3 * k), { r: 8 }); p.rect(x - 5, 276, 10, 158, mo(c, k), { r: 4 }); if (j === i && !xong) p.loe(x, 355, (f - 1.75) / .5, c, 90); } });
  if (!xong && f > .9 && f < 1.85) { const k = clamp((f - .9) / .85), g0 = -2.2 + .77 + i, x0 = X + Math.cos(g0) * banKinh(2), y0 = Y + Math.sin(g0) * banKinh(2), x1 = xVach(l), y1 = 355, x = mix(x0, x1, k), y = mix(y0, y1, k), a = Math.atan2(y1 - y0, x1 - x0); p.wave(x - Math.cos(a) * 60, y - Math.sin(a) * 60, x + Math.cos(a) * 60, y + Math.sin(a) * 60, mau, { amp: 17, width: 10, phase: t * -30, length: 14 + (l - 400) * .12 }); }
  if (!xong) { chu(p, `quỹ đạo ${n} xuống 2`, 1024, 552, giua(f, .15, 2.2, .25), { size: 46 }); chu(p, `vạch ${ten}, ${Math.round(l)} nm`, 1024, 640, giua(f, 1.75, 2.28, .12), { size: 46, back: mau, color: j => j, ...(ten === "lam" ? { color: "#08303d" } : { color: "#ffffff" }) }); } else chu(p, "trùng với đo được", 1024, 580, len(u, 9.4), { size: 44, back: M.la, color: "#ffffff" });
}

/* ---------- Blackett: chụp buồng sương ---------- */
function blackett(p, u, t) {
  p.nen(NEN.toi, t, 19); const X = 640, Y = 372, R = 322, sx = X - R * .22, sy = Y + R * 1.02, i = u < 4.4 ? Math.floor(u / 1.1) : 4, f = u < 4.4 ? u - i * 1.1 : u - 4.4, mo_ = i < 4 ? Math.min(1, f / .06) * clamp((1.1 - f) / .5) : clamp(f / .06), r = rng(61 + i * 7), { g } = p;
  p.circle(X + 6, Y + 14, R + 26, "rgba(0,0,0,.4)"); p.circle(X, Y, R + 24, "#8fa3c8"); p.circle(X, Y, R + 10, "#5d6f94"); p.circle(X, Y, R, "#0a1028"); g.save(); g.beginPath(); g.arc(X, Y, R - 2, 0, 7); g.clip();
  const vet = (pts, w, a) => { for (const [ww, aa] of [[w * 2.8, .12], [w * 1.6, .25], [w, .85]]) p.net(c => pts.forEach((q, j) => j ? c.lineTo(...q) : c.moveTo(...q)), mo("#f2f6ff", a * aa * mo_), ww); }, tia = (deg, L) => [sx + Math.sin(deg * Math.PI / 180) * L, sy - Math.cos(deg * Math.PI / 180) * L];
  for (let k = 0; k < 90; k++) p.circle(X + (r() - .5) * 2 * R, Y + (r() - .5) * 2 * R, 1.5 + r() * 2.5, mo("#dfe9ff", .16 * mo_));
  for (let j = 0; j < 15; j++) { const deg = -34 + j * 5.4 + (r() - .5) * 2; if (i === 4 && Math.abs(deg - 12) < 7) continue; vet([tia(deg, R * .1), tia(deg + (r() - .5) * .6, R * (1.35 + r() * .4))], 6, .8); }
  if (i === 4) { const deg = 12, V = tia(deg, R * 1.0), a = deg * Math.PI / 180, di = (g0, L) => [V[0] + Math.sin(a + g0) * L, V[1] - Math.cos(a + g0) * L]; vet([tia(deg, R * .1), V], 7, 1); vet([V, di(-.95, R * .86)], 3.6, .95); vet([V, di(.22, R * .3)], 11, 1); const s = len(f, .8); if (s > 0) p.circle(V[0], V[1], 40 * (1.4 - .4 * pop(s)), null, { line: mo(M.g, s), width: 7 }); }
  g.restore(); if (f < .16) p.rect(-10, -10, W + 20, 740, mo("#ffffff", .8 * (1 - f / .16)));
  p.at(148, 250, q => { q.bong(0, 96, 110, .3); q.hop(-92, -62, 170, 130, 26, "#3c4a66", { r: 18 }); q.circle(-6, 4, 48, "#1b2350"); q.circle(-6, 4, 34, "#7ecbff"); q.circle(-18, -8, 11, "#ffffff"); q.rect(34, -84, 40, 24, f < .2 ? "#ffffff" : "#ffd23f", { r: 6 }); });
  p.text(i < 4 ? ["ảnh 1", "ảnh 640", "ảnh 9 215", "ảnh 17 302"][i] : "ảnh có vết rẽ!", 148, 420, { size: 46, weight: 700, color: i < 4 ? "#ffffff" : M.g, max: 280 });
  if (i === 4) { chu(p, "proton", 262, 92, len(f, 1.5), { chi: [492, 226] }); chu(p, "oxygen", 1110, 250, len(f, 2.2), { chi: [672, 308] }); chu(p, "8 vết rẽ trong 400 000 vết", 640, 664, len(f, 3.2), { size: 44 }); }
}

/* ---------- Schrödinger: đám mây xác suất ---------- */
const LAN = (() => { const r = rng(83); return Array.from({ length: 2600 }, () => { const d = -(Math.log(1 - r() * .9999) + Math.log(1 - r() * .9999) + Math.log(1 - r() * .9999)) * 50, z = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - z * z); return [d * s * Math.cos(a), d * s * Math.sin(a)]; }); })();
function schrodinger(p, u, t) {
  p.nen(NEN.dem, t, 21); const X = 640, Y = 356, k = clamp(u / 6), n = u < 1.6 ? Math.floor(1 + u * 5) : Math.floor(mix(9, 2600, ((u - 1.6) / 4.4) ** 1.7)), dem = Math.min(2600, Math.max(1, n)), may = doan(u, 6, 7.4), { g } = p; void k;
  if (may > 0) { p.quang(X, Y, 330, "#4d9bff", may); p.quang(X, Y, 150, "#9fd0ff", may * .7); } g.fillStyle = mo("#bfe2ff", .9 - .35 * may); for (let i = 0; i < dem - (u < 6 ? 1 : 0); i++) { const [x, y] = LAN[i]; if (Math.hypot(x, y) < 335) g.fillRect(X + x - 2.6, Y + y - 2.6, 5.2, 5.2); }
  if (u < 6) { const [x, y] = LAN[dem - 1]; if (Math.hypot(x, y) < 335) { p.quang(X + x, Y + y, 60, M.g, .9); p.cau(X + x, Y + y, 15, M.e); } } p.quang(X, Y, 34, M.p, .9); p.cau(X, Y, 11, M.p);
  chu(p, u < 6 ? `tìm ${String(dem).replace(/\B(?=(\d{3})+$)/g, " ")} lần` : "đậm: dễ gặp electron", 640, 664, u < 6 ? 1 : len(u, 6.4), { size: 48 }); chu(p, "nhạt: khó gặp", 1080, 130, len(u, 7.6), { chi: [860, 210] });
}

/* ---------- Chadwick: hạt lạ hất proton khỏi paraffin ---------- */
function chadwick(p, u, t) {
  p.nen(NEN.dem, t, 23); const Y = 372;
  if (u < 7.6) {
    const sap = roi(clamp((u - 3) / .6)), co = u > 3; p.bong(190, Y + 128, 130, .3); p.hop(74, Y - 104, 190, 214, 28, "#75849a", { r: 20 }); p.bienPX(160, Y + 4, .72);
    p.hop(392, Y - 128, 44, 256, 16, "#5fcbae", { r: 10 }); p.at(960, Y, q => { q.bong(20, 150, 230, .3); q.hop(-130, -120, 300, 240, 32, "#7f93e0", { r: 28 }); q.rect(-152, -56, 26, 112, "#1b2350", { r: 10 }); });
    const r = rng(9), kim = co ? mix(.06, .82, lac(u - 4.3, .9)) : .06; for (let i = 0; i < 9; i++) { const s = (t * .95 + i / 9) % 1, y = Y + (r() - .5) * 150; p.nhan(mix(292, 384, s), y, 4, 2, 17, { a: Math.min(1, (1 - s) * 6) }); }
    const n = rng(21); for (let i = 0; i < 11; i++) { const s = (t * .62 + n()) % 1, y = Y + (n() - .5) * 170, cuoi = co ? 636 : 828, x = mix(446, cuoi, s); if (co && u < 3.5 && x > 600) continue; p.circle(x, y, 17, mo("#dbe5f5", .16), { line: mo("#dbe5f5", .85), width: 4 }); p.text("?", x, y + 10, { size: 28, weight: 700, color: mo("#ffffff", .9) }); }
    if (co) { p.hop(612, Y - 128 - (1 - sap) * 480, 82, 256, 26, "#ffe9c2", { r: 16 }); if (u > 3.8) { const q = rng(33); for (let i = 0; i < 8; i++) { const s = (t * 1.05 + q()) % 1, y = Y + (q() - .5) * 104, x = mix(716, 826, s); p.vet([[x - 60, y], [x - 30, y], [x, y]], M.p, 12); p.cau(x, y, 17, M.p); p.dau(x, y, 16, "+"); } } }
    dongHo(p, 974, Y - 4, 82, kim, t); chu(p, "hạt α", 170, 160, giua(u, .3, 7.5), { dot: M.p }); chu(p, "beryllium", 414, 588, giua(u, .6, 7.5)); if (co) chu(p, "paraffin", 662, 160, giua(u, 3.5, 7.5)); chu(p, co ? "máy đếm được proton!" : "máy gần như không thấy gì", 930, 654, co ? giua(u, 4.5, 7.5) : giua(u, 1, 2.9), co ? { back: M.do, color: "#ffffff" } : {});
  } else {
    const s = u - 7.6, vong = s % 2.2, a = clamp(vong / .8), b = clamp((vong - .8) / .9), R = 92; p.rect(110, Y + R + 4, 1060, 16, "#5d6f94", { r: 8 }); const x1 = mix(200, 640 - R * 2, a), x2 = mix(640, 1090, b); p.bong(x1, Y + R + 6, 86, .35); p.bong(x2, Y + R + 6, 86, .35);
    if (a < 1) p.vet([[x1 - 130, Y], [x1 - 60, Y], [x1, Y]], "#dbe5f5", 40); if (b > 0 && b < 1) p.vet([[x2 - 130, Y], [x2 - 60, Y], [x2, Y]], M.p, 40); p.cau(x1, Y, R, M.n); p.text("?", x1, Y + 34, { size: 100, weight: 700, color: "#ffffff" }); p.cau(x2, Y, R, M.p); p.dau(x2, Y, R * .9, "+"); p.loe(640 - R, Y, (vong - .8) / .4, "#ffffff", 120);
    chu(p, "hạt lạ dừng lại, proton lao đi", 640, 130, len(s, 1.2), { size: 48 }); chu(p, "hai hạt nặng gần bằng nhau: neutron!", 640, 622, len(s, 2.6), { size: 48, back: M.g });
  }
}

/* ---------- Hahn và Meitner: hạt nhân uranium vỡ đôi ---------- */
function hahn(p, u, t) {
  p.nen(NEN.tim, t, 25); const X = 640, Y = 350, R = 150, tach = u - 4.6;
  if (tach < 0) {
    const vao = clamp((u - .9) / .7), rung = u > 1.6 ? Math.min(1, (u - 1.6) / 1.2) : 0, e = rung * .26 * Math.sin((u - 1.6) * 6.2); if (rung > 0) p.quang(X, Y, R * 2, "#ff8a5c", .3 + .4 * rung); p.bong(X, Y + R * 1.3, R * 1.1, .24);
    p.at(X, Y, q => q.nhan(0, 0, 235, 92, R, { quay: .4 }), { sx: 1 + e, sy: 1 - e * .8 }); if (vao < 1) { const x = mix(70, X - R * .7, vao * vao); p.vet([[x - 90, Y], [x - 45, Y], [x, Y]], "#ffffff", 16); p.cau(x, Y, 24, M.n); } else p.loe(X - R * .8, Y, (u - 1.6) / .6, "#ffe27a", 150);
    chu(p, "neutron", 190, 230, giua(u, .15, 1.5), { dot: M.n }); chu(p, "uranium, Z = 92", X, 640, giua(u, .3, 4.5), { size: 48 }); chu(p, "rung như giọt nước", X, 96, giua(u, 2.2, 4.5), { size: 48 });
  } else {
    const d = tach < .7 ? mix(R * .3, R * .86, out(tach / .7)) : mix(R * .86, 330, out((tach - .7) / 1.1)), R1 = R * Math.cbrt(141 / 236), R2 = R * Math.cbrt(92 / 236), s = tach - .7; if (tach < .7) p.quang(X, Y, R * 2.2, "#ff8a5c", .8); p.quang(X, Y, 420, "#ffe27a", s > 0 ? Math.max(.16, 1 - s) : 0); p.loe(X, Y, s / .9, "#ffffff", 380); p.bong(X - d, Y + R * 1.3, R1 * 1.1, .22); p.bong(X + d, Y + R * 1.3, R2 * 1.1, .22);
    p.nhan(X - d * .92, Y, 141, 56, R1, { quay: 1 }); p.nhan(X + d, Y, 92, 36, R2, { quay: 2 }); if (s > 0) for (const [a, v] of [[-1.35, 1], [-1.9, .86], [1.5, .94]]) { const L = 60 + 250 * out(clamp(s / 1.4)) * v; p.cau(X + Math.cos(a) * L, Y + Math.sin(a) * L, 22, M.n); }
    chu(p, "barium, Z = 56", X - 330, 566, len(s, 1), { size: 46 }); chu(p, "krypton, Z = 36", X + 330, 566, len(s, 1.3), { size: 46 }); p.the([["56", M.do], [" + ", M.ink], ["36", M.do], [" = ", M.ink], ["92", M.tim]], X, 664, clamp((s - 2) / .8), { size: 60, pad: 28 });
  }
}

/* ---------- Fermi: lò phản ứng đầu tiên ---------- */
/** Vị trí thanh cadmium theo thời gian: 0 cắm hết, 1 rút hết; và số neutron tính bằng phương trình dn/dt = k·n + nguồn. */
const thanhRut = u => u < 2 ? 0 : u < 2.8 ? mix(0, .45, smooth((u - 2) / .8)) : u < 5 ? .45 : u < 5.8 ? mix(.45, .86, smooth((u - 5) / .8)) : u < 8.6 ? .86 : mix(.86, 0, smooth(clamp((u - 8.6) / .5)));
const NEUTRON = (() => { const B = .02, N = []; let n = .5 / 4.6; for (let u = 0; u <= 12.001; u += B) { N.push(n); const z = thanhRut(u), k = z < .45 ? mix(-4.6, -.62, z / .45) : mix(-.62, .42, (z - .45) / .41); n += (k * n + .5) * B; } return u => N[Math.min(N.length - 1, Math.max(0, Math.round(u / B)))]; })();
function fermi(p, u, t) {
  p.nen(NEN.cat, t, 27); const n = NEUTRON(u), k = thanhRut(u), x0 = 210, y0 = 150, w = 62, h = 56, hang = 8, cot = 8, trong = (i, j) => Math.hypot((i - 3.5) / 4.5, (j - 3.5) / 4.5) < 1; p.bong(x0 + 270, 634, 330, .28);
  p.hop(x0 - 34, 604, cot * w + 68, 26, 16, "#8a5a34", { r: 10 }); for (let j = 0; j < hang; j++) for (let i = 0; i < cot; i++) if (trong(i, j)) { const x = x0 + i * w, y = y0 + j * h; p.hop(x, y, w - 3, h - 3, 8, "#4a546b", { r: 6 }); if ((i + j) % 2 === 0) { p.quang(x + w / 2, y + h / 2, 34, "#ff7a2e", clamp(n * .28)); p.circle(x + w / 2 - 1, y + h / 2 - 1, 14, pha("#c9b36a", "#ff9b2e", clamp(n * .3))); } }
  const yT = y0 + 4 * h - 12, dai = 470, xT = x0 + 420 - dai - k * 360; p.hop(xT, yT, dai, 24, 8, "#c3cee2", { r: 8 }); p.hop(xT - 74, yT - 8, 82, 40, 10, "#a5613a", { r: 14 });
  const so = Math.min(34, Math.round(n * 7)), r = rng(5); for (let i = 0; i < so; i++) { const a = r() * 6.283, v = 60 + r() * 90, q = r() * 200, d = ((t * v + q * 3) % 260), x = x0 + 246 + Math.cos(a) * d * .9, y = y0 + 222 + Math.sin(a) * d * .82; p.cau(x, y, 11, "#e8eefb", { a: clamp((260 - d) / 60) }); }
  p.hop(818, 128, 404, 384, 20, "#fff4e2", { r: 24 }); const gx = v => mix(846, 1196, v / 12), gy = v => 474 - Math.min(1.02, v / 6) * 296; for (let i = 0; i < 5; i++) p.net(g => { g.moveTo(846, 474 - i * 74); g.lineTo(1196, 474 - i * 74); }, "#e8d3ae", 3); p.net(g => { g.moveTo(846, 160); g.lineTo(846, 474); g.lineTo(1200, 474); }, M.ink, 6);
  const pts = []; for (let v = 0; v <= u; v += .06) pts.push([gx(v), gy(NEUTRON(v))]); if (pts.length > 1) { p.net(g => pts.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)), M.do, 9); p.cau(...pts.at(-1), 15, M.do); } p.text("số neutron", 1020, 566, { size: 44, weight: 700, color: NEN.cat.ink });
  chu(p, "thanh cadmium cắm sâu", 440, 76, giua(u, .2, 2.1)); chu(p, "rút ra một đoạn", 440, 76, giua(u, 2.3, 5)); chu(p, "rút thêm: tăng mãi!", 440, 76, giua(u, 5.4, 8.5), { back: M.do, color: "#ffffff" }); chu(p, "cắm lại: tắt", 440, 76, len(u, 8.9), { back: M.la, color: "#ffffff" });
}

/* ---------- Libby: đếm carbon-14 ---------- */
const TI_LE = .5 ** (4600 / 5730), GO = [30, Math.round(30 * TI_LE)].map((n, k) => { const r = rng(77 + k * 5), g = Array.from({ length: n }, () => .5 + r() * 4.9).sort((a, b) => a - b); return g; });
function libby(p, u, t) {
  p.nen(NEN.bacha, t, 29); const dich = doan(u, 5.9, 6.8);
  p.at(0, 0, q => [["gỗ mới đốn", 212, 0], ["gỗ cổ", 520, 1]].forEach(([ten, y, k]) => {
    q.rect(60, y - 132, 1160, 268, mo("#ffffff", .5), { r: 34 }); khucGo(q, 250, y - 20, .82, { chay: k }); q.text(ten, 250, y + 104, { size: 44, weight: 700, color: M.ink }); q.tru(470, y - 96, 0, 0, "#000000");
    q.hop(470, y - 78, 330, 120, 22, "#7f93e0", { r: 60 }); q.rect(504, y - 38, 262, 40, "#1b2350", { r: 20 }); const nay = GO[k].filter(v => v <= u), moi = u - (nay.at(-1) ?? -9); for (const v of nay) { const s = (u - v) / .35; if (s < 1) q.loe(524 + ((v * 977) % 220), y - 18, s, M.g, 60); } q.circle(836, y - 18, 20, moi < .12 ? "#7dffb0" : "#5d6f94"); if (moi < .16) q.quang(836, y - 18, 70, "#7dffb0", .8);
    const co = Math.round(nay.length / 30 * 100); q.text(`${nay.length}`, 1030, y + 24, { size: 128, weight: 700, color: k ? M.do : M.ink }); q.text("tiếng tách", 1030, y + 92, { size: 42, weight: 600, color: M.ink }); void co;
  }), { alpha: 1 - dich });
  if (dich > 0) p.at(0, 0, q => {
    const X = n => mix(210, 1190, n / 17190), Y = v => mix(590, 130, v), s = u - 6.6, k = clamp(s / 1.4); q.rect(60, 70, 1160, 600, mo("#ffffff", .66), { r: 34 }); q.net(g => { g.moveTo(210, 110); g.lineTo(210, 590); g.lineTo(1200, 590); }, M.ink, 6); const pts = Array.from({ length: 90 }, (_, i) => { const n = i / 89 * 17190; return [X(n), Y(.5 ** (n / 5730))]; }); q.duong(pts, k, M.xanh, 11);
    q.text("100%", 190, 146, { size: 42, weight: 700, align: "right", color: M.ink }); q.text("tuổi (năm)", 1190, 646, { size: 42, weight: 700, align: "right", color: M.ink });
    const a = clamp((s - 1.6) / .6), b = clamp((s - 2.3) / .6), x = X(4600), y = Y(TI_LE); if (a > 0) q.net(g => { g.moveTo(210, y); g.lineTo(mix(210, x, out(a)), y); }, M.do, 7, { dash: [16, 14] }); if (b > 0) q.net(g => { g.moveTo(x, y); g.lineTo(x, mix(y, 590, out(b))); }, M.do, 7, { dash: [16, 14] }); if (a > .95) { q.quang(x, y, 60, M.do, .7); q.cau(x, y, 20, M.do); }
    q.text("57%", 190, y + 16, { size: 46, weight: 700, align: "right", color: M.do, alpha: a }); chu(q, "khoảng 4 600 năm", x + 60, 646, len(s, 2.8), { back: M.do, color: "#ffffff" }); chu(q, "khớp với sử sách", 860, 220, len(s, 3.6), { size: 48, back: M.la, color: "#ffffff" });
  }, { alpha: dich });
}

export const THI_NGHIEM = {
  democritus: { loai: "Suy luận", ten: "Cắt đôi mãi một vật", giay: 9.5, tinh: 8.4, ve: democritus, chang: [[0, "Cắt đôi một vật, lấy một nửa rồi lại cắt đôi."], [4.75, "Cắt mãi thì phải tới lúc không cắt được nữa. Ông gọi hạt cuối cùng ấy là atomos."], [7.2, "Đây chỉ là suy luận. Thời ấy chưa ai có cách làm thí nghiệm kiểm tra."]] },
  dalton: { loai: "Thí nghiệm", ten: "Cân các chất rồi so tỉ lệ", giay: 11, tinh: 10, ve: dalton, chang: [[0, "Cùng 12 g carbon: cháy thiếu khí thì kết hợp với 16 g oxygen."], [3, "Cháy đủ khí thì kết hợp với 32 g oxygen, gấp đúng hai lần."], [6.2, "Không có mức 1,5 lần, vì oxygen được chia thành từng nguyên tử: thêm một hoặc thêm hai. Số gam ở đây theo phép đo ngày nay."]] },
  becquerel: { loai: "Thí nghiệm", ten: "Kính ảnh trong ngăn kéo tối", giay: 12, tinh: 10.5, ve: becquerel, chang: [[0, "Bọc kính ảnh trong giấy đen, đặt miếng kim loại và muối uranium lên trên."], [2.8, "Trời không nắng, ông cất tất cả vào ngăn kéo tối mấy ngày liền."], [6.2, "Rửa kính ảnh: vẫn có vết đen, in rõ hình miếng kim loại. Uranium tự phát ra tia."]] },
  thomson: { loai: "Thí nghiệm", ten: "Làm lệch tia cathode", giay: 11, tinh: 4.4, ve: thomson, chang: [[0, "Cathode phóng ra một chùm tia, đập vào đầu ống làm thuỷ tinh phát sáng."], [2.2, "Đặt điện trường: tia lệch về bản dương, vậy nó gồm những hạt mang điện âm."], [5, "Thêm từ trường cho tia thẳng lại, ông tính được tỉ số giữa điện tích và khối lượng."], [8.2, "Hạt ấy nhẹ hơn nguyên tử hydrogen khoảng 1 800 lần: đó là electron."]] },
  curie: { loai: "Thí nghiệm", ten: "Đo dòng điện do tia phóng xạ", giay: 10.5, tinh: 5.6, ve: curie, chang: [[0, "Đặt uranium giữa hai bản kim loại. Tia phóng xạ làm không khí dẫn điện, kim nhích lên."], [3.2, "Thay bằng quặng uranium: kim lên cao hơn ba lần, dù quặng chứa ít uranium hơn."], [6.6, "Vậy trong quặng có chất lạ. Lọc hàng tấn quặng, họ tìm ra polonium và radium."]] },
  einstein: { loai: "Lí thuyết", ten: "Khối lượng hụt đi thành năng lượng", giay: 11, tinh: 8.8, ve: einstein, chang: [[0, "Hình dung cân hai proton, hai neutron rời nhau và hạt nhân helium ghép từ chính bốn hạt ấy."], [2.6, "Hạt nhân nhẹ hơn một chút. Phần khối lượng hụt đi đâu?"], [5.4, "Phần hụt ứng với năng lượng toả ra: E = mc². Einstein suy ra bằng lí thuyết, sau này phép đo mới khớp."]] },
  rutherford: { loai: "Thí nghiệm", ten: "Bắn hạt α vào lá vàng", giay: 12.4, tinh: 11, ve: rutherford, chang: [[0, "Bắn hạt α vào lá vàng rất mỏng, đếm từng đốm sáng trên màn. Hầu hết đi thẳng."], [2.9, "Khoảng một phần mười nghìn hạt bật ngược lại. Mô hình cũ không giải thích được."], [5.9, "Chỉ hạt nào bay sát một hạt nhân rất nhỏ, mang điện dương mới bị đẩy mạnh. Hình phóng to, không theo tỉ lệ."]] },
  bohr: { loai: "Lí thuyết", ten: "Electron nhảy quỹ đạo", giay: 12, tinh: 11, ve: bohr, chang: [[0, "Electron chỉ ở trên những quỹ đạo xác định. Nhảy xuống quỹ đạo trong thì phát ra một photon."], [4.6, "Mỗi cú nhảy cho một màu riêng, thành một vạch riêng trên quang phổ."], [9.2, "Bốn vạch tính được trùng với bốn vạch hydrogen đã đo từ trước."]] },
  blackett: { loai: "Thí nghiệm", ten: "Chụp vết hạt trong buồng sương", giay: 11.5, tinh: 9.4, ve: blackett, chang: [[0, "Hạt α bay trong khí nitrogen để lại vết sương. Máy tự chụp, khoảng 23 000 ảnh."], [4.4, "Trong hơn 400 000 vết, chỉ 8 vết rẽ làm hai nhánh."], [6.8, "Nhánh mảnh là proton, nhánh đậm là oxygen: hạt nhân nitrogen đã biến đổi."]] },
  schrodinger: { loai: "Lí thuyết", ten: "Đám mây electron", giay: 10.5, tinh: 9.2, ve: schrodinger, chang: [[0, "Không vẽ được đường đi của electron. Mỗi chấm là một lần tìm thấy nó."], [2.6, "Tìm rất nhiều lần, các chấm dày lên ở gần hạt nhân."], [6, "Phương trình của Schrödinger tính được đám mây này. Chỗ đậm là chỗ dễ gặp electron, không phải nơi có nhiều electron."]] },
  chadwick: { loai: "Thí nghiệm", ten: "Hất proton khỏi paraffin", giay: 13.6, tinh: 11.8, ve: chadwick, chang: [[0, "Hạt α đập vào beryllium. Có hạt lạ bay ra, không mang điện nên máy gần như không thấy."], [3, "Đặt thêm paraffin, chất có nhiều hydrogen: proton bị hất văng ra, máy đếm được."], [7.6, "Hạt lạ truyền gần hết tốc độ cho proton, nên hai hạt nặng gần bằng nhau. Đó là neutron."]] },
  hahn: { loai: "Thí nghiệm", ten: "Uranium vỡ đôi", giay: 10.5, tinh: 9.4, ve: hahn, chang: [[0, "Hahn và Strassmann bắn neutron vào uranium."], [2, "Trong sản phẩm lại có barium, nhẹ hơn uranium rất nhiều. Meitner và Frisch giải thích: hạt nhân rung như giọt nước."], [4.6, "Nó thắt lại rồi vỡ đôi, toả khoảng 200 MeV. Số proton vẫn đủ: 56 + 36 = 92."]] },
  fermi: { loai: "Thí nghiệm", ten: "Lò phản ứng đầu tiên", giay: 12, tinh: 8.2, ve: fermi, chang: [[0, "Uranium xếp xen trong khối graphite. Thanh cadmium cắm sâu, nuốt hết neutron dư."], [2, "Rút thanh ra một đoạn: số neutron tăng rồi dừng lại."], [5, "Rút thêm: số neutron tăng mãi. Phản ứng dây chuyền đã tự duy trì."], [8.6, "Cắm thanh vào, phản ứng tắt. Con người đã điều khiển được nó."]] },
  libby: { loai: "Thí nghiệm", ten: "Đếm carbon-14 trong gỗ cổ", giay: 12, tinh: 11, ve: libby, chang: [[0, "Lấy cùng một lượng carbon từ hai mẫu gỗ, đặt vào máy đếm. Gỗ cổ kêu thưa hơn."], [5.9, "Gỗ cổ còn 57% so với gỗ mới. Dò trên đường phân rã thì ra khoảng 4 600 năm."], [10.2, "Tuổi tính ra khớp với tuổi ghi trong sử sách, nên phương pháp tin được."]] },
};
/** Vẽ một cảnh ở giây u của vòng, mờ dần ở hai đầu để vòng lặp không giật. */
export function veThiNghiem(p, ma, u, t, { nhat = true } = {}) { const c = THI_NGHIEM[ma]; c.ve(p, clamp(u, 0, c.giay), t); if (nhat) { const k = Math.max(1 - u / .25, 1 - (c.giay - u) / .3); if (k > 0) p.rect(-4, -4, W + 8, 728, mo("#ffffff", clamp(k))); } }
export const changCua = (ma, u) => { const { chang } = THI_NGHIEM[ma]; let i = 0; while (i + 1 < chang.length && u >= chang[i + 1][0]) i++; return i; };
