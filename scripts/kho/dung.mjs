/**
 * Dựng kho học liệu: đọc các tệp trong nguon/, thêm câu hỏi, hoạt động và tài liệu đã có trên web, rồi ghi
 *   public/kho/<loại><bài>.json   nội dung đầy đủ, web chỉ tải khi mở món
 *   src/data/kho/muc-luc.json     mục lục để lọc và tìm
 *   src/data/kho/cau-hoi.json     câu hỏi mới cho trang Tạo đề
 *   src/data/kho/mo-phong.json    tên các mô phỏng riêng của kho
 * Chạy: node --experimental-strip-types --no-warnings --import ./scripts/test-resolver.mjs scripts/kho/dung.mjs
 * Mã món = chữ cái loại + số cuối của bài + số thứ tự trong tệp nguồn. Link gửi lớp chứa mã này, nên chỉ thêm món mới vào CUỐI phần của bài, không chèn giữa.
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "./doc.mjs";
import { boSoLieu } from "./so-lieu.mjs";
import { hatNhan, tenKiHieu } from "./kiem.mjs";

const goc = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), nguon = ten => readFileSync(path.join(goc, "scripts/kho/nguon", ten), "utf8");
const { KINDS, TOPICS } = await import("@/lib/library/kinds"), { LIBRARY } = await import("@/data/lessons/library"), { lessonQuestions, sharedQuestions } = await import("@/lib/lesson/own-bank");
const CON = { "phan-ra-alpha": "ba-tia", "phan-ra-beta": "ba-tia", "phan-ra-beta-cong": "ba-tia" };
/** Cắt câu ở khoảng trắng gần nhất. */
const ngan = (t, n) => { t = t.replace(/\s+/g, " ").trim(); if (t.length <= n) return t; const c = t.slice(0, n - 1); return `${c.slice(0, Math.max(c.lastIndexOf(" "), n * .7))}…`; };

function phuongTrinh() {
  const q = JSON.parse(nguon("phuong-trinh.json"));
  return nguon("phuong-trinh.txt").split("\n").filter(d => d.trim() && !d.startsWith("#")).map(dong => {
    const [dau, pt, che, nho] = dong.split("|").map(x => x.trim()), [bai, muc, trang, chuDe] = dau.split(" ");
    const hat = ve => ve.split(" + ").map(x => { const h = hatNhan(x)[0], heSo = Number(/^(\d+) /.exec(x)?.[1] ?? 1); return h ? { chu: x.replace(/^\d+ /, ""), kh: h.kh, a: h.a, z: h.z, heSo } : { chu: x, kh: "", a: 0, z: 0, heSo }; });
    const [trai, phai] = pt.split(" → ").map(hat); if (q[pt] === undefined) throw new Error(`chưa tính năng lượng: ${pt}`);
    const vt = che === "hệ số" ? -1 : Number(che) - 1, h = [...trai, ...phai][vt]; if (vt >= 0 && (!h || !h.kh)) throw new Error(`ô che không phải hạt nhân: ${dong}`);
    return { loai: "p", bai: Number(bai), muc, trang: Number(trang), chuDe: CON[chuDe] ?? chuDe, pt, trai, phai, che: vt, nho, q: q[pt] };
  });
}
const hinhAnh = () => nguon("hinh.txt").split("\n").filter(d => d.trim() && !d.startsWith("#")).map(d => { const [hinh, bai, trang, chuDe, ten, hoi] = d.split("|").map(x => x.trim()); return { loai: "i", bai: Number(bai), muc: "H", trang: Number(trang), chuDe, ten, hinh, hoi }; });
/** Câu hỏi đã có trong ngân hàng của năm bài, mang số từ 901. */
function cauCu() {
  const vn = t => Number(t.replace(/\s/g, "").replace(",", ".")), chuDe = { 21: "cau-tao", 22: "lien-ket", 23: "chu-ki", 24: "nha-may", 25: "on-chuong" }, MUC = { Biết: "B", Hiểu: "H", "Vận dụng": "V" };
  const doi = (q, trongBai) => {
    const bai = Number(q.topic.slice(1)), chung = { bai, muc: MUC[q.level], trang: 0, chuDe: chuDeCua(q, bai) ?? chuDe[bai], cu: true, trongBai };
    if (q.kind === "choice") return { loai: "n", ...chung, cau: q.prompt, chon: q.options, dapAn: q.answer, giai: q.explanation };
    if (q.kind === "true_false") return { loai: "d", ...chung, cau: q.prompt, y: q.statements.map(s => ({ cau: s.text, dung: s.answer, giai: s.explanation })) };
    const m = /^(–?[\d ]+(?:,\d+)?)\s*(.*)$/.exec(q.answerText), lech = /Chấp nhận lệch ±([\d,]+)/.exec(q.explanation); if (!m) throw new Error(`đáp số lạ: ${q.answerText}`);
    const so = vn(m[1].replace("–", "-")), le = (m[1].split(",")[1] ?? "").length;
    return { loai: "s", ...chung, cau: q.prompt, dapSo: m[1].trim(), so, /* Số đếm hạt, đáp số nguyên: phải đúng hẳn. Số thập phân: cho lệch nửa đơn vị ở chữ số cuối. */ lech: lech ? vn(lech[1]) : le ? .5 * 10 ** -le : 0, donVi: m[2].trim(), giai: q.explanation };
  };
  return [...lessonQuestions().map(q => doi(q, true)), ...sharedQuestions().map(q => doi(q, false))];
}
const TU = [["tan-xa", /tán xạ|lá vàng|bật ngược/i], ["mo-hinh", /Thomson|mô hình nguyên tử/i], ["dong-vi", /đồng vị (?:của|với) nhau|là đồng vị|hai đồng vị|đồng vị bền|tỉ lệ .* đồng vị|deuterium là/i], ["kich-thuoc", /bán kính|kích thước/i], ["phan-hach", /phân hạch|dây chuyền/i], ["tong-hop", /tổng hợp hạt nhân|Mặt Trời/i], ["hut-khoi", /hụt khối|E = mc/i], ["lien-ket", /năng lượng liên kết/i], ["phan-ung", /phản ứng|bảo toàn/i], ["c14", /¹⁴₆?C|carbon-14|mẩu gỗ|khảo cổ/i], ["ba-tia", /tia (?:α|β|γ|alpha|beta|gamma)|phân rã (?:α|β)|đâm xuyên/i], ["do-phong-xa", /độ phóng xạ|Bq|hằng số phóng xạ/i], ["chu-ki", /chu kì/i], ["an-toan", /an toàn|biển cảnh báo|che chắn|nhiễm|liều/i], ["tu-phat", /tự phát|ngẫu nhiên/i], ["y-hoc", /PET|xạ trị|dược chất|bệnh nhân|ung thư/i], ["sinh-hoc", /trái cây|thực phẩm|chiếu xạ/i], ["nha-may", /nhà máy|lò phản ứng|thanh điều khiển/i], ["cau-tao", /nucleon|proton|neutron/i]];
const HOP = { 21: ["tan-xa", "mo-hinh", "cau-tao", "kich-thuoc", "dong-vi"], 22: ["phan-ung", "luc-hat-nhan", "hut-khoi", "lien-ket", "phan-hach", "tong-hop"], 23: ["tu-phat", "ba-tia", "chu-ki", "do-phong-xa", "c14", "an-toan"], 24: ["nha-may", "y-hoc", "sinh-hoc", "cong-nghiep", "phan-hach"], 25: null };
function chuDeCua(q, bai) { const t = [q.prompt, ...(q.options ?? []), ...(q.statements ?? []).map(s => s.text)].join(" "); return TU.find(([c, mau]) => (HOP[bai] ? HOP[bai].includes(c) : true) && mau.test(q.prompt))?.[0] ?? TU.find(([c, mau]) => (HOP[bai] ? HOP[bai].includes(c) : true) && mau.test(t))?.[0]; }

/** Mô phỏng ngoài bài học. Mỗi dòng: khoá trang mô phỏng | bài | mức | trang | chủ đề | hình | tên | câu hỏi trước khi chạy | gợi ý. */
const moPhong = () => nguon("mo-phong.txt").split("\n").filter(d => d.trim() && !d.startsWith("#")).map(d => { const [khoa, bai, muc, trang, chuDe, hinh, ten, hoi, goiY] = d.split("|").map(x => x.trim()); return { loai: "o", bai: Number(bai), muc, trang: Number(trang), chuDe, hinhBia: hinh, ten, moPhong: khoa, hoi, goiY }; });
/** Nhà khoa học, xếp theo thời gian. moc chỉ dùng để xếp. */
const nhaKhoaHoc = () => JSON.parse(nguon("nha-khoa-hoc.json")).sort((a, b) => a.moc - b.moc).map(({ moc, ...x }) => ({ loai: "y", ...x, hinhBia: `nkh/${x.anh[0]}` }));
/** Video bài giảng trọn bài. Câu hỏi, gợi ý ở nguon/bai-giang.txt; độ dài và các phần do bộ dựng video ghi ra. Mã bắt đầu từ 201. */
const GIANG = { "3d": ["bai-giang-3d", "lectures-3d.json"], bang: ["bai-giang", "lectures.json"] };
const baiGiang = () => nguon("bai-giang.txt").split("\n").filter(d => d.trim() && !d.startsWith("#")).map(d => {
  const [ban, bai, trang, chuDe, hoi, goiY] = d.split("|").map(x => x.trim()), [kho, tep] = GIANG[ban], v = JSON.parse(readFileSync(path.join(goc, "src/data/lessons", tep), "utf8"))[`B${bai}`]; if (!goiY || !v) throw new Error(`bài giảng thiếu: ${d}`);
  const ten = v.title.split(": ").slice(1).join(": "), f = `/videos/${kho}/b${bai}`; return { loai: "a", bai: Number(bai), muc: "H", trang: Number(trang), chuDe, hinhBia: `${kho}/b${bai}`, ten: ban === "3d" ? `Hoạt hình 3D: ${ten}` : `Viết bảng: ${ten}`, ban, tep: `${f}.mp4`, nhe: `${f}-nhe.mp4`, bia: `${f}.webp`, phuDe: `${f}.vi.vtt`, giay: Math.round(v.seconds), muc_: v.parts, hoi, goiY };
});

/** Dòng chữ nhỏ dưới tên món trong mục lục. */
const VE = { t: m => m.ke, l: m => m.baiLam[0], m: m => m.hoi, v: m => m.ungHo, c: m => m.ke, x: m => `Cần: ${m.canCo}`, g: m => m.cach, r: m => m.hoi[0], w: m => m.sanPham, k: m => m.nghia, h: m => `${m.z} proton, ${m.a - m.z} neutron. ${m.ben ? "Bền." : `Chu kì ${m.chuKi}.`}`, b: m => m.cot.join(", "), i: m => m.hoi, a: m => m.hoi, o: m => m.hoi, y: m => `${m.nam}. ${m.viec}`, d: m => m.y[0].cau, f: m => m.de.split("\n")[0] || m.y[0].hoi, j: m => m.lenh };
export function dungKho() {
  const moi = [...D.nhieuLuaChon(), ...D.dungSai(), ...D.traLoiNgan(), ...D.tinhHuong(), ...D.timLoi(), ...D.khoiDong(), ...D.tranhLuan(), ...D.chuyenKe(), ...D.thucHanh(), ...D.troChoi(), ...D.tuLuan(), ...D.ghep(), ...D.raVe(), ...D.nhiemVu(), ...D.theKhaiNiem(), ...JSON.parse(nguon("hat-nhan.json")), ...phuongTrinh(), ...boSoLieu(), ...hinhAnh(), ...moPhong(), ...nhaKhoaHoc(), ...baiGiang(), ...cauCu()];
  const dem = {}, tep = {}, mucLuc = [], trongBai = [];
  for (const m of moi) {
    if (m.bo) { const o = `${m.loai}${m.bai - 20}`; dem[o] = (dem[o] ?? 0) + 1; continue; }
    if (!TOPICS[m.chuDe]) throw new Error(`chủ đề lạ “${m.chuDe}”: ${m.ten ?? m.cau}`);
    const o = `${m.loai}${m.bai - 20}`, khoa = m.cu ? `${o}cu` : o, so = dem[khoa] = (dem[khoa] ?? (m.cu ? 900 : m.loai === "a" ? 200 : 0)) + 1, id = `${o}${String(so).padStart(2, "0")}`;
    const { cu, trongBai: coSan, tinh, hinhBia, muc_, ...mon } = m; if (muc_) mon.phan = muc_; if (coSan) trongBai.push(id);
    /* Ý đúng hay đứng đầu thì học sinh đoán được: trộn bốn ý theo mã món, dựng lại lần nào cũng ra cùng thứ tự. */
    if (mon.loai === "d") { const h = D.bam(`${id}y`); mon.y = [...mon.y]; for (let i = 3, k = h; i > 0; i--) { const j = k % (i + 1); k = Math.floor(k / (i + 1)); [mon.y[i], mon.y[j]] = [mon.y[j], mon.y[i]]; } }
    (tep[o] ??= {})[id] = mon;
    const hinhs = TOPICS[m.chuDe].art, hinh = m.loai === "i" ? m.hinh : m.loai === "h" ? `hn/${m.kh}-${m.a}` : hinhBia ?? hinhs[D.bam(id) % hinhs.length];
    mucLuc.push([id, m.muc, m.chuDe, hinh, m.loai === "p" ? m.pt : m.loai === "h" ? m.ten[0].toUpperCase() + m.ten.slice(1) : ngan(m.cau ?? m.ten, 150), VE[m.loai] ? ngan(VE[m.loai](m), 110) : ""]);
  }
  /* Hoạt động trong bài, tài liệu in, trang ngoài: chỉ là đường dẫn. */
  for (const x of LIBRARY) {
    const loai = x.kind === "in" ? "u" : x.kind === "ngoai" ? "z" : "e", so = x.lesson === "chung" ? 0 : Number(x.lesson.slice(2)), o = `${loai}${so}`, n = dem[o] = (dem[o] ?? 0) + 1;
    if (x.href.startsWith("/hoc-lieu/mo-phong/")) { dem[o]--; continue; } if (x.skip === "bo") continue;
    mucLuc.push([`${o}${String(n).padStart(2, "0")}`, "", "", x.art, x.title, ngan(x.about, 130), x.href, x.kind, ...(x.skip ? [1] : [])]);
  }
  const cauHoi = Object.entries(tep).filter(([o]) => "nds".includes(o[0])).flatMap(([, mon]) => Object.entries(mon)).filter(([id, m]) => Number(id.slice(2)) < 900 && !m.hinh && !m.dt).map(([id, m]) => ({ id, ...m }));
  return { tep, mucLuc, trongBai, cauHoi };
}
export function ghi() {
  const { tep, mucLuc, trongBai, cauHoi } = dungKho(), ra = path.join(goc, "public/kho"), du = path.join(goc, "src/data/kho"); mkdirSync(ra, { recursive: true }); mkdirSync(du, { recursive: true });
  for (const f of readdirSync(ra)) if (/^[a-z]\d\.json$/.test(f) && !tep[f.slice(0, 2)]) rmSync(path.join(ra, f));
  for (const [o, mon] of Object.entries(tep)) writeFileSync(path.join(ra, `${o}.json`), JSON.stringify(mon));
  writeFileSync(path.join(du, "muc-luc.json"), `[\n${mucLuc.map(x => JSON.stringify(x)).join(",\n")}\n]\n`);
  writeFileSync(path.join(du, "cau-hoi.json"), JSON.stringify(cauHoi));
  const moPhongTen = Object.fromEntries(Object.entries(tep).filter(([o]) => o[0] === "o").flatMap(([, mon]) => Object.values(mon)).map(m => [m.moPhong, { title: m.ten, about: m.hoi }]));
  writeFileSync(path.join(du, "mo-phong.json"), `${JSON.stringify(moPhongTen, null, 1)}\n`);
  /* Bảng hạt nhân tương tác: mỗi hạt nhân một dòng gọn, kèm vị trí mọi đồng vị có trong tự nhiên để vẽ dải nền. */
  const bangHN = { nuclides: JSON.parse(nguon("hat-nhan.json")).map(h => [h.kh, h.a, h.z, h.kich ? 1 : 0, h.kieu.join(", "), h.chuKi, h.con, h.ten]), nature: JSON.parse(nguon("dong-vi-tu-nhien.json")) };
  writeFileSync(path.join(du, "bang-hat-nhan.json"), `{"nuclides":[\n${bangHN.nuclides.map(x => JSON.stringify(x)).join(",\n")}\n],\n"nature":${JSON.stringify(bangHN.nature)}}\n`);
  writeFileSync(path.join(du, "nha-khoa-hoc.json"), `${JSON.stringify(nhaKhoaHoc().map(({ hinhBia, ...x }) => x), null, 1)}\n`);
  const bay = mucLuc.filter(x => !x[8]), dem = {}; for (const [id] of bay) dem[id[0]] = (dem[id[0]] ?? 0) + 1;
  console.log(Object.entries(dem).map(([k, n]) => `${KINDS[k].name}: ${n}`).join("\n")); /* Con số để ghi vào tài liệu: rieng là số món khác nhau, đã bỏ câu có sẵn trong hoạt động của bài. */
  writeFileSync(path.join(du, "so-luong.json"), `${JSON.stringify({ tong: bay.length, trongBai: trongBai.length, rieng: bay.length - trongBai.length })}\n`);
  console.log(`Tổng ${bay.length}; bỏ ${trongBai.length} câu đã nằm trong hoạt động của bài thì còn ${bay.length - trongBai.length}.`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) ghi();
