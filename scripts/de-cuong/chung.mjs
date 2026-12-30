/** Phần dùng chung của đề cương: kiểu chữ, đánh số bảng và hình, số liệu sản phẩm đếm thẳng từ dữ liệu của web. */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LESSON_LIST } from "@/data/lessons/all";
import films from "@/data/lessons/films.json" with { type: "json" };
import lectures from "@/data/lessons/lectures.json" with { type: "json" };
import lectures3d from "@/data/lessons/lectures-3d.json" with { type: "json" };
import mucLuc from "@/data/kho/muc-luc.json" with { type: "json" };
import soLuong from "@/data/kho/so-luong.json" with { type: "json" };
import { readIndex } from "@/lib/library/kinds";
import { isQuestion } from "@/lib/library/bank";
import { MATERIAL_KINDS } from "@/lib/lesson/types";
import { caption, h1, h2, h3, image, imageRow, list, p, table } from "../giao-an/khung.mjs";

const day = path.dirname(fileURLToPath(import.meta.url));
export const hinh = name => path.join(day, "hinh", name), hinhWeb = name => path.join(day, "../giao-an/hinh/web", name), logo = path.join(day, "logo.jpg");
export const P = text => p(text, { first: 1, after: 80, align: "both" });
export const L = items => list(items);
export const chuong = (n, ten) => h1(`CHƯƠNG ${n}. ${ten}`);
export const m2 = h2, m3 = h3;
/** Tên bảng, tên hình đánh số theo chương. */
export const tenBang = (so, ten) => p(`**Bảng ${so}.** ${ten}`, { size: 12.5, align: "center", before: 100, after: 60, keep: true });
export const T = (w, r, o = {}) => [table(w, r, { size: 11.5, ...o }), p("", { after: 40 })];
export const H = (file, rong, tile, so, ten) => [image(file, rong, tile, { alt: ten }), caption(`Hình ${so}. ${ten}`)];
export const HH = (items, rong, tile, so, ten) => [imageRow(items, rong, tile), caption(`Hình ${so}. ${ten}`)];
/** Chỗ dành cho số liệu thật. */
export const cho = text => p(`//${text}//`, { size: 12, before: 40, after: 60, color: "8A4B00" });

/* ---------- Số liệu sản phẩm, đếm từ dữ liệu web ---------- */
export const KHO = readIndex(mucLuc);
export const nghin = n => String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1\u00a0");
/** soMonKho: mọi dòng trong kho. soMonRieng: số món khác nhau, đã bỏ câu có sẵn trong hoạt động của bài. */
export const soMonRieng = nghin(soLuong.rieng), soMonTrung = String(soLuong.trongBai), tronTram = `hơn ${nghin(Math.floor((soLuong.rieng - 1) / 100) * 100)}`;
/** Mọi câu hỏi nằm chung trong Bộ câu hỏi của kho. */
export const soCauHoi = nghin(KHO.filter(isQuestion).length);
export const soMonKho = nghin(KHO.length), theoLoai = Object.entries(MATERIAL_KINDS).map(([id, ten]) => [ten, KHO.filter(e => e.shelf === id).length]);
/** Đếm theo dạng món (chữ cái đứng đầu mã): n bốn lựa chọn, d đúng sai, s trả lời ngắn, f tự luận, j ghép – xếp – điền, o mô phỏng… */
export const demDang = (...dang) => nghin(KHO.filter(e => dang.includes(e.kind)).length);
export const BAI = LESSON_LIST;
export const phut = code => { const s = Math.round(films[code].seconds); return `${Math.floor(s / 60)} phút ${String(s % 60).padStart(2, "0")} giây`; };
const doDai = s => `${Math.floor(Math.round(s) / 60)} phút ${String(Math.round(s) % 60).padStart(2, "0")} giây`;
/** Mỗi bài có hai video bài giảng làm riêng: hoạt hình 3D và viết bảng. */
export const baiGiang = code => `${doDai(lectures[code].seconds)}, ${lectures[code].parts.length} phần`, baiGiang3d = code => `${doDai(lectures3d[code].seconds)}, ${lectures3d[code].parts.length} phần`, tenGiang3d = code => lectures3d[code].title.replace(/^[^:]*: /, "");
export const diemDung = code => Object.keys(films[code].checkpoints).length;
export const tongPhim = (() => { const s = Object.values(films).reduce((a, f) => a + f.seconds, 0); return Math.round(s / 60); })();
export const demLoai = kind => LESSON_LIST.reduce((n, l) => n + l.blocks.filter(b => b.kind === kind).length, 0);
