import { deflateSync, inflateSync, strFromU8, strToU8 } from "fflate";
import { readNumber } from "./check";
import { vn, type Item } from "./items";
import { KINDS, type Entry, type KindId } from "./kinds";
import { MATCH_MODES, matchProblem, type MatchMode } from "./match";

/**
 * Món thầy cô tự soạn. Có hai loại: soạn mới thì ghi đủ nội dung; sửa món của kho thì ghi mã món gốc (goc) và phần đã đổi.
 * Nội dung đi theo đường link của bài dạy, nên lúc mở link phải lọc lại từng ô, không tin sẵn.
 */
export type Own = { loai: KindId; goc?: string } & Record<string, unknown>;
type As = "kieu" | "dong" | "doan" | "danh-sach" | "phuong-an" | "dung-sai" | "so" | "link";
export type Field = { key: string; label: string; as: As; need?: boolean; hint?: string };
export type Form = { name: string; about: string; fields: Field[] };
const ten: Field = { key: "ten", label: "Tên món", as: "dong", need: true }, giai: Field = { key: "giai", label: "Lời giải", as: "doan", hint: "Hiện ra sau khi học sinh trả lời." }, goiY: Field = { key: "goiY", label: "Gợi ý trả lời", as: "doan", hint: "Học sinh viết ý của mình rồi mới xem được." };

/** Các ô phải điền của từng dạng. Dạng không có ở đây thì chỉ dùng nguyên bản. */
export const FORMS: Partial<Record<KindId, Form>> = {
  n: { name: "Câu hỏi chọn đáp án", about: "Hai tới bốn phương án, máy tự chấm", fields: [{ key: "cau", label: "Câu hỏi", as: "doan", need: true }, { key: "chon", label: "Các phương án, chấm vào phương án đúng", as: "phuong-an", need: true }, giai] },
  s: { name: "Câu trả lời ngắn", about: "Học sinh gõ một con số, máy tự chấm", fields: [{ key: "cau", label: "Câu hỏi", as: "doan", need: true }, { key: "dapSo", label: "Đáp số", as: "so", need: true, hint: "Ví dụ: 7,07" }, { key: "lech", label: "Cho phép lệch", as: "so", hint: "Ví dụ 0,05. Để trống là phải đúng y như đáp số." }, { key: "donVi", label: "Đơn vị", as: "dong" }, giai] },
  d: { name: "Câu đúng sai", about: "Một câu dẫn và bốn ý, máy tự chấm", fields: [{ key: "cau", label: "Câu dẫn", as: "doan", need: true }, { key: "y", label: "Bốn ý, đánh dấu ý nào đúng", as: "dung-sai", need: true }] },
  m: { name: "Câu hỏi mở", about: "Học sinh viết vài dòng", fields: [ten, { key: "hoi", label: "Câu hỏi", as: "doan", need: true }, { key: "cach", label: "Cách làm, chỉ thầy cô thấy", as: "doan" }, { key: "chot", label: "Ý chốt lại", as: "doan", hint: "Học sinh viết xong mới xem được." }] },
  q: { name: "Lời dặn, link, video", about: "Đoạn đọc, video YouTube, tệp Drive, trang web", fields: [ten, { key: "chu", label: "Lời dặn hoặc đoạn đọc", as: "doan" }, { key: "link", label: "Đường link", as: "link", hint: "Dán link YouTube, Google Drive hoặc trang bất kì. Video hiện ngay trong bài." }] },
  t: { name: "Tình huống", about: "Một chuyện kể và vài câu hỏi cho nhóm", fields: [ten, { key: "ke", label: "Chuyện", as: "doan", need: true }, { key: "hoi", label: "Câu hỏi, mỗi dòng một câu", as: "danh-sach", need: true }, goiY] },
  l: { name: "Tìm lỗi trong lời giải", about: "Lời giải có một chỗ sai để lớp tìm", fields: [ten, { key: "baiLam", label: "Lời giải có lỗi, mỗi dòng một bước", as: "danh-sach", need: true }, { key: "loiSai", label: "Sai ở đâu", as: "doan", need: true }, { key: "sua", label: "Sửa lại cho đúng", as: "doan" }] },
  v: { name: "Đề tài tranh luận", about: "Hai phía, mỗi bên một ý kiến", fields: [ten, { key: "ungHo", label: "Bên ủng hộ nói gì", as: "doan", need: true }, { key: "phanDoi", label: "Bên phản đối nói gì", as: "doan", need: true }, { key: "kiem", label: "Điều cần kiểm chứng", as: "doan" }] },
  f: { name: "Câu tự luận", about: "Đề bài, lời giải và thang điểm", fields: [ten, { key: "de", label: "Đề bài", as: "doan", need: true }, { key: "dap", label: "Lời giải, ghi điểm từng ý", as: "doan", need: true, hint: "Học sinh viết bài xong mới xem được." }] },
  j: { name: "Ghép, xếp, điền", about: "Học sinh chạm để ghép, máy tự chấm", fields: [ten, { key: "kieu", label: "Kiểu bài", as: "kieu", need: true }, { key: "lenh", label: "Câu lệnh", as: "dong" }, { key: "dong", label: "Nội dung", as: "danh-sach", need: true }, { key: "thua", label: "Thẻ thừa cho khó đoán, mỗi dòng một thẻ", as: "danh-sach" }, { ...giai, label: "Lời nhắn sau khi chấm", hint: undefined }] },
  g: { name: "Trò chơi", about: "Luật chơi và nội dung", fields: [ten, { key: "cach", label: "Luật chơi", as: "doan", need: true }, { key: "noiDung", label: "Nội dung, mỗi dòng một câu hoặc một thẻ", as: "danh-sach", need: true }, { key: "dapAn", label: "Đáp án", as: "doan" }] },
  w: { name: "Nhiệm vụ nhóm", about: "Giao về nhà, có sản phẩm nộp", fields: [ten, { key: "sanPham", label: "Sản phẩm phải nộp", as: "doan", need: true }, { key: "buoc", label: "Các bước, mỗi dòng một bước", as: "danh-sach", need: true }, { key: "cham", label: "Cách chấm", as: "doan" }] },
  x: { name: "Làm thử với đồ dễ kiếm", about: "Dụng cụ, các bước, câu hỏi", fields: [ten, { key: "canCo", label: "Cần có", as: "doan", need: true }, { key: "buoc", label: "Các bước, mỗi dòng một bước", as: "danh-sach", need: true }, { key: "hoi", label: "Câu hỏi sau khi làm", as: "doan", need: true }, { key: "chot", label: "Ý chốt lại", as: "doan" }] },
  k: { name: "Thẻ khái niệm", about: "Một từ và nghĩa của nó", fields: [{ ...ten, label: "Khái niệm" }, { key: "nghia", label: "Nghĩa", as: "doan", need: true }] },
  r: { name: "Phiếu ra về", about: "Vài câu cuối giờ", fields: [ten, { key: "hoi", label: "Câu hỏi, mỗi dòng một câu", as: "danh-sach", need: true }, { key: "xem", label: "Thế nào là đạt, chỉ thầy cô thấy", as: "doan" }] },
  c: { name: "Chuyện lịch sử", about: "Năm, chuyện kể, một câu hỏi", fields: [ten, { key: "nam", label: "Năm", as: "dong" }, { key: "ke", label: "Chuyện", as: "doan", need: true }, { key: "hoi", label: "Câu hỏi", as: "doan", need: true }, goiY] },
};
/** Hình, video bài giảng, mô phỏng, nhà khoa học: giữ nguyên hình, chỉ đổi được câu hỏi. */
const ASK: Field[] = [{ key: "hoi", label: "Câu hỏi cho học sinh", as: "doan", need: true }, goiY];
const CHANGE: Partial<Record<KindId, Field[]>> = { i: [ASK[0]], a: ASK, o: ASK, y: ASK };
export const fieldsOf = (kind: KindId): Field[] => FORMS[kind]?.fields ?? CHANGE[kind] ?? [];
export const canChange = (kind: KindId) => fieldsOf(kind).length > 0;
/** Thứ tự hiện ra khi soạn mới: sáu dạng hay dùng đứng trước. */
export const COMMON_FORMS: KindId[] = ["n", "s", "d", "j", "m", "q"], MORE_FORMS: KindId[] = ["f", "t", "l", "g", "v", "w", "x", "k", "r", "c"];

/** Cách gõ từng kiểu bài ghép, hiện dưới ô Nội dung. */
export const MATCH_HINT: Record<MatchMode, string> = {
  ghep: "Mỗi dòng một cặp, ví dụ: Tia α = hạt nhân helium. Vế nào có sẵn dấu bằng thì ngăn bằng dấu |.",
  xep: "Mỗi dòng một mục, gõ theo đúng thứ tự. Máy tự trộn khi đưa cho học sinh.",
  nhom: "Mỗi dòng: mục = tên nhóm, ví dụ: Tia γ = sóng điện từ.",
  dien: "Gõ cả câu, đặt chữ cần điền trong dấu [ ]. Ví dụ: Tia [α] bị tờ giấy chặn lại.",
};
const isMode = (value: unknown): value is MatchMode => typeof value === "string" && Object.prototype.hasOwnProperty.call(MATCH_MODES, value);
const LONG = 1600, SHORT = 160;
const text = (value: unknown, max: number) => typeof value === "string" ? value.replace(/\r/g, "").replace(/[\u0000-\u0009\u000b-\u001f]/g, " ").slice(0, max).trim() : "";
/** Chỉ nhận link http, https. Link kiểu khác (chạy mã, tệp trong máy) bị bỏ. */
export function safeLink(value: unknown) { const t = text(value, 600); if (!t) return ""; try { const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`); return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".") ? url.href : ""; } catch { return ""; } }
function read(field: Field, value: unknown): unknown {
  switch (field.as) {
    case "kieu": return isMode(value) ? value : "ghep";
    case "dong": return text(value, SHORT);
    case "doan": return text(value, LONG);
    case "link": return safeLink(value);
    case "so": return text(typeof value === "number" ? String(value).replace(".", ",") : value, 24);
    case "danh-sach": return (Array.isArray(value) ? value : []).map(x => text(x, 400)).filter(Boolean).slice(0, 14);
    case "phuong-an": return (Array.isArray(value) ? value : []).map(x => text(x, 300)).slice(0, 4);
    case "dung-sai": return (Array.isArray(value) ? value : []).slice(0, 4).map(x => { const o = (x ?? {}) as Record<string, unknown>; return { cau: text(o.cau, 400), dung: o.dung === true, giai: text(o.giai, 400) }; });
  }
}
/** Lọc một món lấy từ link hay từ bộ nhớ máy. Hỏng thì trả về null. */
export function cleanOwn(raw: unknown): Own | null {
  if (!raw || typeof raw !== "object") return null;
  const from = raw as Record<string, unknown>, loai = from.loai as KindId; if (typeof loai !== "string" || !Object.prototype.hasOwnProperty.call(KINDS, loai) || !canChange(loai)) return null;
  const goc = typeof from.goc === "string" && /^[a-z][0-5]\d{2,4}$/.test(from.goc) && from.goc[0] === loai ? from.goc : undefined; if (!goc && !FORMS[loai]) return null;
  const own: Own = { loai, ...(goc && { goc }) };
  for (const field of fieldsOf(loai)) if (field.key in from) own[field.key] = read(field, from[field.key]);
  if (loai === "n" && ("chon" in from || "dapAn" in from)) { const at = Number(from.dapAn); own.dapAn = Number.isInteger(at) && at >= 0 && at < 4 ? at : 0; }
  return own;
}
/** Món trống để bắt đầu soạn. */
export const blankOwn = (loai: KindId): Own => ({ loai, ...Object.fromEntries(fieldsOf(loai).map(f => [f.key, f.as === "phuong-an" ? ["", "", "", ""] : f.as === "kieu" ? "ghep" : f.as === "danh-sach" ? [] : f.as === "dung-sai" ? Array.from({ length: 4 }, () => ({ cau: "", dung: false, giai: "" })) : ""])), ...(loai === "n" && { dapAn: 0 }) });
/** Đưa món có sẵn vào khung soạn. */
export const ownFrom = (item: Item): Own => { const from = item as unknown as Record<string, unknown>, own: Own = { loai: item.loai }; for (const f of fieldsOf(item.loai)) own[f.key] = f.key === "lech" ? (from.lech ? String(from.lech).replace(".", ",") : "") : from[f.key] ?? (f.as === "danh-sach" ? [] : ""); if (item.loai === "n") own.dapAn = item.dapAn;
  /* Câu tự luận nhiều ý gộp lại thành một đề, một lời giải, để thầy cô sửa trong hai ô. */
  if (item.loai === "f") { const many = item.y.length > 1, name = (i: number) => many ? `${"abcdef"[i]}) ` : ""; own.de = [item.de, ...item.y.map((y, i) => y.hoi && `${name(i)}${y.hoi}${y.diem ? ` (${vn(y.diem)} điểm)` : ""}`)].filter(Boolean).join("\n"); own.dap = item.y.map((y, i) => `${name(i)}${y.dap}`).join("\n"); }
  return own; };
/** Giữ lại những ô đã khác bản gốc, để đường link ngắn. null là chưa sửa gì. */
export function changesFrom(item: Item, id: string, own: Own): Own | null {
  const before = ownFrom(item), keys = Object.keys(own).filter(k => k !== "loai" && k !== "goc" && JSON.stringify(own[k]) !== JSON.stringify(before[k]));
  if (!keys.length) return null;
  if (keys.includes("chon") || keys.includes("dapAn")) for (const k of ["chon", "dapAn"]) if (!keys.includes(k)) keys.push(k);
  if (own.loai === "f" && (keys.includes("de") || keys.includes("dap"))) for (const k of ["de", "dap"]) if (!keys.includes(k)) keys.push(k);
  if (own.loai === "j" && (keys.includes("kieu") || keys.includes("dong") || keys.includes("thua"))) for (const k of ["kieu", "dong", "thua"]) if (!keys.includes(k)) keys.push(k);
  return { loai: own.loai, goc: id, ...Object.fromEntries(keys.map(k => [k, own[k]])) };
}
/** Những chỗ còn thiếu, nói bằng lời để thầy cô biết điền vào đâu. */
export function missing(own: Own): string[] {
  const out: string[] = [];
  for (const f of fieldsOf(own.loai)) {
    const value = own[f.key]; if (own.goc && value === undefined) continue;
    if (f.as === "phuong-an") { const list = (value as string[]).map(x => x.trim()), filled = list.filter(Boolean); if (filled.length < 2) out.push("Cần ít nhất hai phương án"); else if (!list[Number(own.dapAn)]) out.push("Phương án đúng đang để trống"); else if (new Set(filled).size < filled.length) out.push("Có hai phương án giống nhau"); }
    else if (f.as === "dung-sai") { if ((value as { cau: string }[]).filter(x => x.cau.trim()).length < 4) out.push("Cần đủ bốn ý"); }
    else if (f.as === "so") { const t = String(value ?? "").trim(); if (!t ? f.need : Number.isNaN(readNumber(t))) out.push(`${f.label} phải là một con số`); }
    else if (f.need && !(Array.isArray(value) ? value.length : String(value ?? "").trim())) out.push(`Chưa có ${f.label.split(",")[0].toLowerCase()}`);
  }
  if (own.loai === "j" && Array.isArray(own.dong) && own.dong.length) { const wrong = matchProblem({ kieu: isMode(own.kieu) ? own.kieu : "ghep", dong: own.dong as string[], thua: own.thua as string[] | undefined }); if (wrong) out.push(wrong); }
  if (own.loai === "q" && !String(own.chu ?? "").trim() && !String(own.link ?? "").trim()) out.push("Cần lời dặn hoặc đường link");
  return out;
}
/** Thành một món đầy đủ để chiếu, giao và in như món của kho. Món sửa từ kho cần nội dung gốc. */
export function itemOf(own: Own, original?: Item): Item | undefined {
  if (own.goc && !original) return undefined;
  const base = { bai: 0, muc: "H", trang: 0, chuDe: "" }, { goc, ...fields } = own, item = { ...(original ?? base), ...fields } as Record<string, unknown>; void goc;
  if (own.loai === "n" && Array.isArray(own.chon)) { const at = Number(own.dapAn), list = own.chon as string[], kept = list.map((x, i) => [x.trim(), i] as const).filter(([x]) => x); item.chon = kept.map(([x]) => x); item.dapAn = Math.max(0, kept.findIndex(([, i]) => i === at)); }
  if (own.loai === "s") { if ("dapSo" in own) item.so = readNumber(String(own.dapSo)); if ("lech" in own || !original) item.lech = Math.abs(readNumber(String(own.lech ?? ""))) || 0; item.donVi ??= ""; }
  if (own.loai === "f" && ("dap" in own || !original)) { item.y = [{ hoi: "", diem: 0, dap: String(own.dap ?? "") }]; delete item.dap; }
  if (own.loai === "j") { if (!isMode(item.kieu)) item.kieu = "ghep"; if (!String(item.lenh ?? "").trim()) item.lenh = MATCH_ASK[item.kieu as MatchMode]; }
  for (const f of fieldsOf(own.loai)) if (f.key !== "dap") item[f.key] ??= f.as === "danh-sach" ? [] : "";
  return item as unknown as Item;
}
const MATCH_ASK: Record<MatchMode, string> = { ghep: "Ghép mỗi ô bên trái với một thẻ cho đúng.", xep: "Xếp các thẻ theo đúng thứ tự.", nhom: "Xếp từng mục vào đúng nhóm.", dien: "Chọn từ điền vào chỗ trống." };
const headline = (own: Own) => String(own.ten || own.cau || (Array.isArray(own.hoi) ? own.hoi[0] : own.hoi) || "").split("\n")[0].slice(0, 160);
/** Dòng mục lục của món tự soạn, để hiện chung danh sách với món của kho. */
export function entryOfOwn(id: string, own: Own, original?: Entry): Entry {
  const kind = own.loai, title = headline(own);
  return original ? { ...original, id, title: ("ten" in own || "cau" in own) && title ? title : original.title } : { id, kind, lesson: 0, level: "", topic: "", title: title || FORMS[kind]?.name || KINDS[kind].name, about: "", art: KINDS[kind].art, shelf: KINDS[kind].shelf };
}

const to64 = (bytes: Uint8Array) => { let s = ""; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const from64 = (t: string) => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
/** Gói các món tự soạn thành một đoạn chữ ngắn đặt sau dấu # của đường link. Phần sau dấu # không gửi lên máy chủ. */
export function packOwn(all: Record<string, Own>) {
  /* Lọc trước khi gói để cùng một nội dung luôn ra cùng một đường link. */
  const tidy = Object.entries(all).map(([id, own]) => [id, cleanOwn(own) ?? own]);
  return tidy.length ? to64(deflateSync(strToU8(JSON.stringify(Object.fromEntries(tidy))), { level: 9 })) : "";
}
export function unpackOwn(packed: string): Record<string, Own> {
  if (!packed || packed.length > 60_000 || !/^[\w-]+$/.test(packed)) return {};
  try {
    const raw = JSON.parse(strFromU8(inflateSync(from64(packed)))) as Record<string, unknown>;
    return Object.fromEntries(Object.entries(raw).flatMap(([id, value]) => { const own = isOwnId(id) ? cleanOwn(value) : null; return own ? [[id, own]] : []; }));
  } catch { return {}; }
}
export const isOwnId = (id: string) => /^q0\d{2}$/.test(id);
export const freshId = (used: string[]) => { for (let i = 1; i < 100; i++) { const id = `q${String(i).padStart(3, "0")}`; if (!used.includes(id)) return id; } return ""; };

/** Video nhúng được ngay trong bài: YouTube, tệp video trên Google Drive. Hình thì hiện hình. Còn lại mở trang mới. */
export function viewOf(link: string): { as: "video" | "hinh" | "trang"; src: string } {
  let url: URL; try { url = new URL(link); } catch { return { as: "trang", src: "" }; }
  const host = url.hostname.replace(/^(www|m)\./, ""), tube = host === "youtu.be" ? url.pathname.slice(1) : host === "youtube.com" || host === "youtube-nocookie.com" ? url.searchParams.get("v") ?? url.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1] : "";
  if (tube && /^[\w-]{6,20}$/.test(tube)) return { as: "video", src: `https://www.youtube-nocookie.com/embed/${tube}?rel=0` };
  const drive = host === "drive.google.com" ? url.pathname.match(/^\/file\/d\/([\w-]+)/)?.[1] ?? url.searchParams.get("id") : ""; if (drive && /^[\w-]{10,80}$/.test(drive)) return { as: "video", src: `https://drive.google.com/file/d/${drive}/preview` };
  return /\.(png|jpe?g|webp|gif)$/i.test(url.pathname) && url.protocol === "https:" ? { as: "hinh", src: url.href } : { as: "trang", src: url.href };
}
