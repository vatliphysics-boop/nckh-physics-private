/**
 * Khung “Đề bài”: chỗ nào video ra bài tập hay ví dụ thì ghi trọn đề, đủ dữ kiện kèm đơn vị và câu hỏi, không ghi kiểu tóm tắt.
 * Dùng chung cho phim hoạt hình, bài giảng viết bảng và bài giảng 3D.
 *
 * Viết đề trong kịch bản bằng hàm de(): {640 Bq} là dữ kiện, tô lam, số không rời đơn vị; [Tính …] là điều phải tìm, tô đỏ;
 * <235,92,U> là kí hiệu hạt nhân; dấu ~ là khoảng trắng không được xuống dòng, dùng trong phương trình phản ứng.
 */
import { M, clamp, pop } from "./khoi.mjs";

/** Màu của dữ kiện đã cho và của điều phải tìm. */
export const CHO = "#1766b8", TIM = "#c62f45";
/** GIAN: khoảng cách dòng. TO: kí hiệu hạt nhân viết lớn hơn chữ một chút, để số khối và số proton đọc được từ cuối lớp. */
const GIAN = 1.38, TO = 1.26;
/** Đổi đề viết trong kịch bản thành danh sách mảnh: chữ, [chữ, màu], { hn: [A, Z, X] }. */
export const de = chu => chu.split(/(\{[^}]*\}|\[[^\]]*\]|<[^>]*>)/).filter(Boolean).map(m => m[0] === "{" ? [m.slice(1, -1).replace(/[ ~]/g, "\u00a0"), CHO] : m[0] === "[" ? [m.slice(1, -1).replace(/~/g, "\u00a0"), TIM] : m[0] === "<" ? { hn: m.slice(1, -1).split(",") } : m.replace(/~/g, "\u00a0"));
const tren = s => s.replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]).replace(/[–-]/, "⁻"), duoi = s => s.replace(/\d/g, d => "₀₁₂₃₄₅₆₇₈₉"[d]).replace(/[–-]/, "₋");
/** Đề ở dạng chữ trơn, để kiểm thử và để in vào hồ sơ kiểm chứng. */
export const chuDe = phan => phan.map(m => m.hn ? tren(m.hn[0]) + duoi(m.hn[1]) + m.hn[2] : Array.isArray(m) ? m[0] : m).join("").replace(/\u00a0/g, " ");

const rongKi = (p, [A, Z, X], size) => Math.max(p.dai(String(A), size * .52), p.dai(String(Z), size * .52)) + 5 + p.dai(X, size);
/** Kí hiệu hạt nhân viết chồng số như trong sách. phan: [A, Z, X, màu]. */
export function kiHieu(p, x, y, size, [A, Z, X, mau = M.ink], k = 1) { if (k <= 0) return 0; const nho = size * .52, wa = Math.max(p.dai(String(A), nho), p.dai(String(Z), nho)), wx = p.dai(X, size); p.at(x, y, q => { q.text(A, wa, -size * .42, { size: nho, weight: 700, color: M.do, align: "right" }); q.text(Z, wa, size * .16, { size: nho, weight: 700, color: M.xanh, align: "right" }); q.text(X, wa + 5, 0, { size, weight: 700, color: mau, align: "left" }); }, { scale: pop(k) }); return wa + 5 + wx; }

const nho = new WeakMap();
/** Xếp đề thành dòng, mỗi dòng không rộng quá max. Mảnh viết liền nhau thì đi cùng một dòng. nhan: thẻ nhỏ đứng đầu đề. */
export function xepDe(p, de, { size, max, nhan }) {
  const khoa = `${size}|${max}|${nhan}`, cu = nho.get(de); if (cu?.khoa === khoa) return cu;
  const cach = p.dai("n n", size, 600) - p.dai("nn", size, 600), tu = []; let lien = false;
  const them = m => { if (lien) tu.at(-1).push(m); else tu.push([m]); lien = true; };
  if (nhan) { them({ nhan, w: p.dai(nhan, size * .8, 700) + size * .95 }); lien = false; }
  for (const q of de) { if (q.hn) { them({ hn: q.hn, w: rongKi(p, q.hn, size * TO) }); continue; } const [chu, mau] = Array.isArray(q) ? q : [q]; chu.split(" ").forEach((t, i) => { if (i) lien = false; if (t) them({ t, mau, w: p.dai(t, size, mau ? 700 : 600) }); }); }
  const rong = m => m.reduce((n, x) => n + x.w, 0), dai = d => d.reduce((n, m) => n + rong(m), 0) + cach * (d.length - 1);
  const xep = gh => { const dong = [[]]; let x = 0; for (const m of tu) { const w = rong(m); if (x && x + cach + w > gh) { dong.push([]); x = 0; } x += (x ? cach : 0) + w; dong.at(-1).push(m); } return dong; };
  let dong = xep(max); const so = dong.length;
  /* Dòng cuối chỉ còn vài chữ thì thu hẹp dần cho các dòng dài đều nhau, dễ đọc hơn. */
  if (so > 1) for (let gh = max; dai(dong.at(-1)) < gh * .55 && gh > max * .6; gh -= 12) { const thu = xep(gh); if (thu.length > so) break; dong = thu; }
  const kq = { khoa, size, cach, dong, rong: Math.max(...dong.map(dai)), cao: dong.length * size * GIAN }; nho.set(de, kq); return kq;
}
/** Vẽ các dòng của đề, góc trên bên trái ở (x, y). */
export function vietDe(p, { dong, size, cach }, x, y, { mau = M.ink, mauNhan = M.ink } = {}) {
  dong.forEach((d, i) => { let X = x; const Y = y + size * GIAN * (i + .5) + size * .345; for (const m of d) { for (const q of m) { if (q.hn) kiHieu(p, X, Y + size * .05, size * TO, q.hn); else if (q.nhan) { p.rect(X, Y - size * .935, q.w - size * .2, size * 1.18, mauNhan, { r: size * .59 }); p.text(q.nhan, X + (q.w - size * .2) / 2, Y - size * .065, { size: size * .8, weight: 700, color: "#ffffff" }); } else p.text(q.t, X, Y, { size, weight: q.mau ? 700 : 600, color: q.mau ?? mau, align: "left" }); X += q.w; } X += cach; } });
}
/** Chiều cao của khung đề khi rộng w. trai: phần chừa bên trái cho chân dung. */
export const caoDe = (p, de, { w, size = 36, le = 24, trai = 0, nhan = "Đề bài" }) => xepDe(p, de, { size, max: w - le * 2 - trai, nhan }).cao + le * 1.5;
/** Khung đề bài hoàn chỉnh. Trả về mép dưới của khung. */
export function deBai(p, de, k, { x, y, w, size = 36, le = 24, trai = 0, nhan = "Đề bài", mauNhan = M.tim }) {
  const xep = xepDe(p, de, { size, max: w - le * 2 - trai, nhan }), h = xep.cao + le * 1.5; if (k <= 0) return y + h;
  p.at(x + w / 2, y + h / 2, q => { q.rect(-w / 2 + 4, -h / 2 + 9, w, h, "rgba(30,16,56,.18)", { r: 24 }); q.rect(-w / 2, -h / 2, w, h, "#ffffff", { r: 24 }); vietDe(q, xep, -w / 2 + le + trai, -h / 2 + le * .75, { mauNhan }); }, { scale: .9 + .1 * pop(k), alpha: clamp(k * 2.5) });
  return y + h;
}
