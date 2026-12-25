/** Các mảnh hình dùng chung cho hình minh hoạ và cho mô phỏng trên web. */
import { M, NEN, W, mix, mo, sang, toi } from "./khoi.mjs";

export const HAT = {
  bi: { A: 90, Z: 38 }, con: { A: 86, Z: 36, mau: "#2f9fc4", mauP: "#45b9dd", mauN: "#c9ecf7" }, sat: { A: 56, Z: 26, mau: "#8fa3bd", mauP: "#93a9c6", mauN: "#d5deea" }, u: { A: 235, Z: 92 },
  m1: { A: 95, Z: 39, mau: "#8d63e0", mauP: "#a77cf0", mauN: "#d9c8ff" }, m2: { A: 138, Z: 53, mau: "#2fa88f", mauP: "#3fbfa6", mauN: "#c3efe4" }, c14: { A: 14, Z: 6, mau: "#2f8f9f", mauP: "#ff7a5c", mauN: "#6fc4cf" },
};
/** Nhân vật là một hạt nhân. */
export const nv = (p, ten, x, y, r, o = {}) => p.nv("nn", x, y, r, o.t ?? 1, { ...HAT[ten], ...o });
export const hoi = (p, x, y, size = 200, color = M.ink) => p.chu("?", x, y, 1, { size, color });
/** Dấu hỏi trong vòng tròn trắng, đặt lên chỗ học sinh phải tự trả lời. */
export const vongHoi = (p, x, y, r = 50) => { p.circle(x + 2, y + r * .16, r, "rgba(40,20,60,.2)"); p.circle(x, y, r, "#ffffff"); p.text("?", x, y + r * .42, { size: r * 1.2, weight: 700, color: M.do }); };
/** Thẻ trắng có bóng. */
export const the = (p, x, y, w, h, { r = 26, mau = "#ffffff", turn = 0, ve } = {}) => p.at(x, y, q => { q.rect(-w / 2 + 6, -h / 2 + 14, w, h, "rgba(40,20,60,.17)", { r }); q.rect(-w / 2, -h / 2, w, h, mau, { r }); ve?.(q); }, { turn });
export const mt = (p, x1, y1, x2, y2, color = M.ink, w = 14) => p.mui(x1, y1, x2, y2, 1, { color, w });
export const ten = (p, text, x, y, o = {}) => p.nhan_(text, x, y, 1, { size: 36, ...o });
/** Đĩa kí hiệu hạt nhân: cụm nucleon phía sau, chữ phía trước. */
export function kiHieu(p, x, y, r, A, Z, kh, mau = {}) {
  p.bong(x, y + r * 1.15, r, .2); p.nhan(x, y, Number(A), Number(Z), r, { quay: x, ...mau }); p.circle(x, y, r * .74, mo("#ffffff", .92)); const hai = kh.length > 1;
  p.text(kh, x + r * (hai ? .3 : .22), y + r * .22, { size: r * (hai ? .52 : .68), weight: 700, color: M.ink }); p.text(String(A), x - r * (hai ? .02 : .08), y - r * .08, { size: r * .28, weight: 700, color: "#0f7dc2", align: "right" }); p.text(String(Z), x - r * (hai ? .02 : .08), y + r * .36, { size: r * .28, weight: 700, color: "#c8283a", align: "right" });
}
/** Hộp chì đựng nguồn, khe hẹp bên phải. */
export const nguonPX = (p, x, y, s = 1) => p.at(x, y, q => { q.bong(8, 62, 116, .26); q.hop(-86, -98, 160, 118, 30, "#75849a", { r: 14 }); q.bienPX(-26, -38, .5); q.hop(74, -58, 30, 34, 10, "#5c6a80", { r: 6 }); q.rect(96, -46, 10, 10, "#1d2536", { r: 5 }); }, { scale: s });
/** Tờ lịch để trống các ô. */
export const lich = (p, x, y, w, h, chu, cot, hang, n) => { p.hop(x - w / 2, y - h / 2, w, h, 16, "#ffffff", { r: 22 }); p.rect(x - w / 2, y - h / 2, w, 78, M.do, { r: 22 }); p.rect(x - w / 2, y - h / 2 + 40, w, 40, M.do); p.text(chu, x, y - h / 2 + 56, { size: 44, weight: 700, color: "#ffffff" }); for (const u of [-.28, .28]) p.rect(x + u * w - 7, y - h / 2 - 22, 14, 46, "#8a97a8", { r: 7 }); const cw = (w - 40) / cot, ch = (h - 118) / hang; for (let i = 0; i < n; i++) p.rect(x - w / 2 + 20 + (i % cot) * cw + 5, y - h / 2 + 98 + Math.floor(i / cot) * ch + 5, cw - 10, ch - 10, "#e6ecf7", { r: 9 }); };
export const tich = (p, x, y, r, mau = M.la) => { p.circle(x, y, r, mau); p.net(g => { g.moveTo(x - r * .46, y + r * .04); g.lineTo(x - r * .1, y + r * .4); g.lineTo(x + r * .5, y - r * .36); }, "#ffffff", r * .24); };
/** Bảng đen. */
export const bangDen = (p, x, y, w, h) => { p.hop(x - w / 2 - 14, y - h / 2 - 14, w + 28, h + 28, 14, "#c98a55", { r: 16 }); p.rect(x - w / 2, y - h / 2, w, h, p.doc(x, y - h / 2, x, y + h / 2, ["#2f6b58", "#245445"]), { r: 8 }); };
/** Bình tam giác trong phòng thí nghiệm hoá. */
export const binhHoa = (p, x, y, s) => p.at(x, y, q => { q.bong(0, 206, 190, .24); const vo = g => { g.moveTo(-46, -200); g.lineTo(-46, -50); g.lineTo(-176, 160); g.quadraticCurveTo(-190, 204, -146, 204); g.lineTo(146, 204); g.quadraticCurveTo(190, 204, 176, 160); g.lineTo(46, -50); g.lineTo(46, -200); g.closePath(); }; q.hinh(vo, mo("#ffffff", .55)); q.hinh(g => { g.moveTo(-104, 44); g.lineTo(104, 44); g.lineTo(168, 158); g.quadraticCurveTo(178, 194, 142, 194); g.lineTo(-142, 194); g.quadraticCurveTo(-178, 194, -168, 158); g.closePath(); }, q.doc(0, 40, 0, 200, ["#7ad0ff", "#2f8df0"])); for (const [a, b] of [[-70, 120], [40, 150], [-6, 88]]) { q.cau(a, b, 19, "#ffffff"); q.cau(a + 25, b + 8, 13, M.do); } q.net(vo, mo("#ffffff", .9), 6); q.rect(-60, -218, 120, 28, "#8fa3bd", { r: 12 }); }, { scale: s });
/** Bốn nucleon: rời nhau (rap = 0) hoặc đã ghép thành hạt nhân helium (rap = 1). */
export const bonHat = (p, x, y, r, rap = 1) => rap ? p.nhan(x, y, 4, 2, r * 1.75, { dau: true, bong: .2, quay: .6 }) : [["p", -1.5], ["n", -.5], ["p", .5], ["n", 1.5]].forEach(([k, u], i) => p.nv(k, x + u * r * 2.3, y, r, 1, { tay: false, seed: i, dau: k === "p" ? "+" : undefined, bong: .18, yen: true }));
/** Khối kim loại vuông. */
export const khoi = (p, x, y, a, mau = "#9fb0c6") => { p.bong(x + a * .1, y + a * .62, a * .8, .24); p.hinh(g => { g.moveTo(x - a / 2, y - a / 2); g.lineTo(x - a * .28, y - a * .76); g.lineTo(x + a * .72, y - a * .76); g.lineTo(x + a / 2, y - a / 2); g.closePath(); }, sang(mau, .5)); p.hinh(g => { g.moveTo(x + a / 2, y - a / 2); g.lineTo(x + a * .72, y - a * .76); g.lineTo(x + a * .72, y + a * .24); g.lineTo(x + a / 2, y + a / 2); g.closePath(); }, toi(mau, .32)); p.rect(x - a / 2, y - a / 2, a, a, p.doc(x - a / 2, y - a / 2, x + a / 2, y + a / 2, [sang(mau, .28), mau, toi(mau, .1)])); };
export const dongThan = (p, x, y, s = 1) => p.at(x, y, q => { q.bong(0, 6, 330, .26); q.hinh(g => { g.moveTo(-320, 0); g.quadraticCurveTo(-250, -170, -120, -270); g.quadraticCurveTo(0, -390, 110, -280); g.quadraticCurveTo(240, -180, 320, 0); g.closePath(); }, q.doc(0, -350, 0, 0, ["#4c5870", "#2b3448"])); for (let i = 0; i < 46; i++) { const a = -290 + (i * 131) % 580, dinh = -(1 - (a / 330) ** 2) * 300; if (dinh > -36) continue; const b = mix(dinh + 26, -16, ((i * 53) % 100) / 100), r = 17 + i % 3 * 7; q.cau(a, b, r, ["#56637d", "#465270", "#65728c"][i % 3], { dark: .4 }); } }, { scale: s });
/** Ống tiêm. */
export const ongTiem = (p, x, y, s, muc, mau = M.g) => p.at(x, y, q => { q.rect(-5, 96, 10, 84, "#9fb0c6", { r: 5 }); q.rect(-30, -124, 60, 222, q.doc(-30, 0, 30, 0, [mo("#ffffff", .92), mo("#dff0ff", .7), mo("#ffffff", .86)]), { r: 14 }); if (muc > 0) q.rect(-22, 90 - 196 * muc, 44, 196 * muc, q.doc(-22, 0, 22, 0, [sang(mau, .35), mau, toi(mau, .12)]), { r: 8 }); for (let i = 0; i < 5; i++) q.rect(6, -86 + i * 38, 18, 5, "#8a97a8", { r: 2 }); q.rect(-44, -142, 88, 24, "#6f82c8", { r: 10 }); q.rect(-8, -210, 16, 74, "#9fb0c6", { r: 6 }); q.rect(-36, -226, 72, 22, "#6f82c8", { r: 10 }); }, { scale: s });
export const nhietKe = (p, x, y, s = 1) => p.at(x, y, q => { q.rect(-30, -200, 60, 320, "#ffffff", { r: 30 }); q.cau(0, 136, 50, M.do); q.rect(-13, -120, 26, 250, M.do, { r: 13 }); for (let i = 0; i < 6; i++) q.rect(34, -164 + i * 44, 22, 6, "#ffffff", { r: 3 }); }, { scale: s });
/** Hộp trái cây có dấu Radura, dấu hiệu quốc tế của thực phẩm chiếu xạ. */
export const hopQua = (p, x, y, s = 1) => p.at(x, y, q => { q.bong(0, 104, 190, .24); for (const [a, c] of [[-100, "#ffb02e"], [-34, "#ff6a4a"], [36, "#ffc533"], [102, "#8fcf5a"]]) q.cau(a, -84, 48, c); q.hop(-160, -66, 320, 164, 20, "#ffd9a0", { r: 14 }); q.net(g => { for (let i = 0; i < 5; i++) { const a = Math.PI + i * Math.PI / 5; g.moveTo(Math.cos(a + .08) * 50, 18 + Math.sin(a + .08) * 50); g.arc(0, 18, 50, a + .08, a + Math.PI / 5 - .08); } }, "#1f8a4c", 9, { cap: "butt" }); q.net(g => g.arc(0, 18, 50, 0, Math.PI), "#1f8a4c", 9); q.circle(0, 2, 11, "#1f8a4c"); for (const u of [-1, 1]) q.hinh(g => { g.ellipse(u * 18, 32, 17, 9, u * .35, 0, 7); }, "#1f8a4c"); }, { scale: s });
/** Điện thoại. */
export const dienThoai = (p, x, y, w, h, ve) => { p.hop(x - w / 2, y - h / 2, w, h, 12, "#2b3550", { r: 40 }); p.rect(x - w / 2 + 16, y - h / 2 + 18, w - 32, h - 36, "#f3f6fd", { r: 26 }); p.rect(x - 40, y - h / 2 + 26, 80, 12, "#2b3550", { r: 6 }); p.at(x, y, ve); };
/** Vòng của máy PET. */
export const vongMay = (p, x, y, r) => { const { g } = p; p.bong(x, y + r + 76, r * 1.2, .22); for (let i = 14; i >= 0; i--) p.net(q => q.arc(x + i * 1.6, y + i * .6, r, 0, 7), i ? toi("#c4d2ec", .22) : "#eef3ff", 96); p.net(q => q.arc(x, y, r + 40, 0, 7), "#ffffff", 8); p.net(q => q.arc(x, y, r - 44, 0, 7), "#9fb4dc", 8); for (let i = 0; i < 16; i++) { const a = i * .3927; p.cau(x + Math.cos(a) * r, y + Math.sin(a) * r, 12, "#6f9be8"); } void g; };
/** Ba bậc nhãn của một thẻ học. */
export const dong = (p, x, y, w, mau = "#c9d3e6", h = 16) => p.rect(x, y, w, h, mau, { r: h / 2 });
export const NENS = NEN; export const RONG = W;
