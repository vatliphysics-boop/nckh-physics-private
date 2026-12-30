/** Đọc các tệp nguồn của kho học liệu (thư mục nguon) thành danh sách món. Quy tắc ghi nằm ở README.md. */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const noi = path.join(path.dirname(fileURLToPath(import.meta.url)), "nguon");
const tep = ten => readFileSync(path.join(noi, ten), "utf8").replace(/\r/g, "");
/** Các khối cách nhau một dòng trống; dòng bắt đầu bằng # là ghi chú. */
const khoi = ten => tep(ten).split(/\n\s*\n/).map(k => k.split("\n").filter(d => d.trim() && !d.startsWith("#"))).filter(k => k.length);
export const MUC = { B: "Biết", H: "Hiểu", V: "Vận dụng" };
const loi = (ten, dong, vi) => { throw new Error(`${ten}: ${vi}\n  ${dong}`); };
/** Dòng đầu: [bài] mức trang chủ-đề. */
function dau(ten, dong, bai) {
  const p = dong.trim().split(/\s+/); if (!bai) bai = p.shift(); const [muc, trang, chuDe] = p;
  if (!/^(2[1-5]|00)$/.test(bai) || !MUC[muc] || !/^\d{2,3}$/.test(trang) || !/^[a-z0-9-]+$/.test(chuDe ?? "")) loi(ten, dong, "dòng đầu phải là: bài mức trang chủ-đề");
  return { bai: Number(bai), muc, trang: Number(trang), chuDe };
}
const mot = (ten, k, dauHieu, batBuoc = true) => { const d = k.find(x => x.startsWith(`${dauHieu} `)); if (!d && batBuoc) loi(ten, k[0] + " / " + (k[1] ?? ""), `thiếu dòng “${dauHieu}”`); return d ? d.slice(dauHieu.length + 1).trim() : ""; };

/** Trộn theo mã món, nên chạy lại bao nhiêu lần cũng ra đúng thứ tự cũ. */
function bam(chu) { let h = 2166136261; for (const c of chu) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h; }
const soDau = chu => { const m = /^[–−-]?\+?\d[\d   ]*(?:,\d+)?(?:·10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?/.exec(chu); if (!m) return null; const mu = /·10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/.exec(m[0]); const so = Number(m[0].replace(/·10.*/, "").replace(/[   ]/g, "").replace(",", ".").replace(/[–−]/, "-")); return so * (mu ? 10 ** Number([...mu[1]].map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c) >= 0 ? "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c) : "-").join("")) : 1); };
function xep(cau, dung, sai, khoa) {
  const all = [dung, ...sai], so = all.map(soDau), donVi = all.map(t => t.replace(/^[–−-]?\+?[\d   ,]+(?:·10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?/, "").trim());
  /* Bốn phương án đều là số cùng đơn vị thì xếp từ nhỏ tới lớn, như đề thi. */
  if (so.every(x => x !== null) && new Set(donVi).size === 1) { const thu = all.map((t, i) => [so[i], t]).sort((a, b) => a[0] - b[0]).map(x => x[1]); return { chon: thu, dapAn: thu.indexOf(dung) }; }
  const cho = bam(khoa) % 4, con = [...sai].sort((a, b) => bam(khoa + a) - bam(khoa + b)); con.splice(cho, 0, dung); return { chon: con, dapAn: cho };
}

/**
 * Hình hoặc đồ thị kèm câu hỏi, ghi ở dòng bắt đầu bằng ~
 *   ~ hinh ba-tia
 *   ~ do t (ngày) 0..40/8 | N (10⁹ hạt) 0..8/2 | X: mu 8 8 | Y: tang 8 8 | số đo: cham 0:8 8:4.1
 * mu a T: giảm một nửa sau mỗi T; tang a T: tăng tới a; p và cham: các điểm x:y, số thập phân viết bằng dấu chấm.
 */
function kemHinh(ten, k) {
  const d = k.find(x => x.startsWith("~ hinh ") || x.startsWith("~ do ")); if (!d) return {};
  if (d.startsWith("~ hinh ")) return { hinh: d.slice(7).trim() };
  const [x, y, ...duong] = d.slice(5).split("|").map(t => t.trim()), truc = t => { const m = /^(.+?) 0\.\.([\d.]+)\/([\d.]+)$/.exec(t ?? ""); if (!m) loi(ten, d, "trục phải có dạng: tên 0..lớn nhất/khoảng chia"); return [m[1], Number(m[2]), Number(m[3])]; }, [tx, xm, xb] = truc(x), [ty, ym, yb] = truc(y);
  if (!duong.length) loi(ten, d, "đồ thị cần ít nhất một đường");
  return { dt: { x: tx, y: ty, xm, ym, xb, yb, d: duong.map(t => {
    const m = /^(?:(.+?): )?(mu|tang|p|cham) (.+)$/.exec(t); if (!m) loi(ten, d, `không hiểu đường “${t}”`);
    const so = m[3].split(/\s+/), diem = () => so.map(c => { const p = c.split(":").map(Number); if (p.length !== 2 || p.some(Number.isNaN) || p[0] > xm || p[1] > ym) loi(ten, d, `điểm lạ hoặc ra ngoài khung: ${c}`); return p; });
    return { ...(m[1] && { t: m[1] }), ...(m[2] === "mu" ? { mu: so.map(Number) } : m[2] === "tang" ? { tang: so.map(Number) } : { p: diem(), ...(m[2] === "cham" && { cham: true }) }) };
  }) } };
}

export function nhieuLuaChon() {
  return [21, 22, 23, 24, 25].flatMap(b => khoi(`n${b}.txt`).map(k => {
    const ten = `n${b}.txt`, h = dau(ten, k[0], String(b)), cau = k[1], dung = mot(ten, k, "+"), sai = k.filter(d => d.startsWith("- ")).map(d => d.slice(2).trim());
    if (sai.length !== 3 || new Set([dung, ...sai]).size !== 4) loi(ten, cau, "cần đúng ba phương án sai, không trùng nhau");
    return { loai: "n", ...h, cau, ...xep(cau, dung, sai, cau), giai: mot(ten, k, "="), ...kemHinh(ten, k) };
  }));
}
export function dungSai() {
  return khoi("ds.txt").map(k => {
    const h = dau("ds.txt", k[0]), y = k.slice(2).filter(d => !d.startsWith("~ ")).map(d => { const m = /^(Đ|S) (.+?[.?!”)]) = (.+)$/.exec(d); if (!m) loi("ds.txt", d, "ý phải có dạng: Đ hoặc S, câu có dấu chấm cuối, dấu =, giải thích"); return { cau: m[2], dung: m[1] === "Đ", giai: m[3] }; });
    if (y.length !== 4) loi("ds.txt", k[1], "cần đúng bốn ý");
    return { loai: "d", ...h, cau: k[1], y, ...kemHinh("ds.txt", k) };
  });
}
export function traLoiNgan() {
  return khoi("so.txt").map(k => {
    const h = dau("so.txt", k[0]), q = mot("so.txt", k, "?"), m = /^([\d ,]+) ±([\d,]+)(?: ([^|]+))? \| (.+)$/.exec(q);
    if (!m) loi("so.txt", q, "đáp số phải có dạng: ? 4,8 ±0,1 đơn vị | phép tính");
    const vn = t => Number(t.replace(/\s/g, "").replace(",", "."));
    return { loai: "s", ...h, cau: k[1], dapSo: m[1].trim(), so: vn(m[1]), lech: vn(m[2]), donVi: (m[3] ?? "").trim(), tinh: m[4].trim(), giai: mot("so.txt", k, "="), ...kemHinh("so.txt", k) };
  });
}
/** Các ngăn viết chữ: dòng 1 là đầu mục, dòng 2 là tên, các dòng sau theo dấu hiệu. */
function chu(ten, loai, dich) { return khoi(ten).map(k => ({ loai, ...dau(ten, k[0]), ten: k[1], ...dich(k, d => mot(ten, k, d), d => mot(ten, k, d, false)) })); }
const nhieu = (k, d) => k.filter(x => x.startsWith(`${d} `)).map(x => x.slice(d.length + 1).trim());
/** Câu tự luận: “? điểm | câu hỏi”, “*” gợi ý, “=” lời giải, “~ tinh kết quả | phép tính” để máy tính lại. Lời giải nhiều dòng thì nhiều dòng “=”. */
export const tuLuan = () => khoi("tu-luan.txt").map(k => {
  const ten = "tu-luan.txt", h = dau(ten, k[0]), y = [], tinh = [];
  for (const d of k.slice(2)) {
    const m = /^\? ([\d,]+) \| (.*)$/.exec(d), cuoi = y.at(-1);
    if (m) y.push({ hoi: m[2].trim(), diem: Number(m[1].replace(",", ".")), dap: "" });
    else if (d.startsWith("? ")) loi(ten, d, "ý phải có dạng: ? điểm | câu hỏi");
    else if (d.startsWith("~ tinh ")) { const [so, phep] = d.slice(7).split("|").map(t => t.trim()); if (!phep) loi(ten, d, "cần: ~ tinh kết quả | phép tính"); tinh.push([Number(so.replace(/\s/g, "").replace(",", ".")), phep]); }
    else if (d.startsWith("> ") || d.startsWith("~ ")) continue;
    else if (!cuoi) loi(ten, d, "gợi ý hoặc lời giải đứng trước câu hỏi");
    else if (d.startsWith("* ")) cuoi.goi = d.slice(2).trim();
    else if (d.startsWith("= ")) cuoi.dap += `${cuoi.dap && "\n"}${d.slice(2).trim()}`;
    else loi(ten, d, "dòng lạ");
  }
  if (!y.length || y.some(x => !x.dap || !(x.diem > 0))) loi(ten, k[1], "mỗi ý cần điểm và lời giải");
  return { loai: "f", ...h, ten: k[1], de: nhieu(k, ">").join("\n"), y, tinh, ...kemHinh(ten, k) };
});
const KIEU = ["ghep", "xep", "nhom", "dien"];
/** Bài ghép, xếp, điền: “@” kiểu, “>” câu lệnh, các dòng “-” nội dung (hai vế ngăn bằng |), “!” thẻ thừa, “=” lời nhắn. */
export const ghep = () => chu("ghep.txt", "j", (k, can, co) => { const kieu = can("@"), thua = nhieu(k, "!"); if (!KIEU.includes(kieu)) loi("ghep.txt", k[1], "kiểu phải là ghep, xep, nhom hoặc dien"); return { kieu, lenh: can(">"), dong: nhieu(k, "-"), ...(thua.length && { thua }), giai: co("=") }; });
export const tinhHuong = () => chu("tinh-huong.txt", "t", (k, can) => ({ ke: can(">"), hoi: nhieu(k, "?"), goiY: can("=") }));
export const timLoi = () => chu("tim-loi.txt", "l", (k, can) => ({ baiLam: nhieu(k, ">"), loiSai: can("!"), sua: can("=") }));
export const khoiDong = () => chu("khoi-dong.txt", "m", (k, can, co) => ({ hoi: can("?"), cach: co("*"), chot: can("=") }));
export const tranhLuan = () => chu("tranh-luan.txt", "v", (k, can) => ({ ungHo: can("+"), phanDoi: can("-"), kiem: can("=") }));
export const chuyenKe = () => chu("chuyen-ke.txt", "c", (k, can) => ({ nam: can("@"), ke: can(">"), hoi: can("?"), goiY: can("=") }));
export const thucHanh = () => chu("thuc-hanh.txt", "x", (k, can) => ({ canCo: can("*"), buoc: nhieu(k, "-"), hoi: can("?"), chot: can("=") }));
export const troChoi = () => chu("tro-choi.txt", "g", (k, can) => ({ cach: can("*"), noiDung: nhieu(k, "-"), dapAn: can("=") }));
export const raVe = () => chu("ra-ve.txt", "r", (k, can) => ({ hoi: nhieu(k, "?"), xem: can("=") }));
export const nhiemVu = () => chu("nhiem-vu.txt", "w", (k, can) => ({ sanPham: can(">"), buoc: nhieu(k, "-"), cham: can("=") }));
/** Thẻ khái niệm: mỗi dòng "bài mức trang chủ-đề | thuật ngữ | nghĩa". */
export const theKhaiNiem = () => tep("khai-niem.txt").split("\n").filter(d => d.trim() && !d.startsWith("#")).map(d => { const [h, ten, nghia] = d.split("|").map(x => x.trim()); if (!nghia) loi("khai-niem.txt", d, "cần ba phần cách nhau bằng |"); return { loai: "k", ...dau("khai-niem.txt", h), ten, nghia }; });
export { bam, tep, khoi, loi };
