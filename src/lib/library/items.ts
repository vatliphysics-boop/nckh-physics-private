import type { Level } from "./kinds";

/** Nội dung đầy đủ của từng món, do scripts/kho/dung.mjs ghi ra /kho/<loại><bài>.json. */
type Base = { bai: number; muc: Level; trang: number; chuDe: string };
export type ChoiceItem = Base & { loai: "n"; cau: string; chon: string[]; dapAn: number; giai: string };
export type TrueFalseItem = Base & { loai: "d"; cau: string; y: { cau: string; dung: boolean; giai: string }[] };
export type NumberItem = Base & { loai: "s"; cau: string; dapSo: string; so: number; lech: number; donVi: string; giai: string };
export type CaseItem = Base & { loai: "t"; ten: string; ke: string; hoi: string[]; goiY: string };
export type FaultItem = Base & { loai: "l"; ten: string; baiLam: string[]; loiSai: string; sua: string };
export type WarmUpItem = Base & { loai: "m"; ten: string; hoi: string; cach: string; chot: string };
export type DebateItem = Base & { loai: "v"; ten: string; ungHo: string; phanDoi: string; kiem: string };
export type StoryItem = Base & { loai: "c"; ten: string; nam: string; ke: string; hoi: string; goiY: string };
export type HandsOnItem = Base & { loai: "x"; ten: string; canCo: string; buoc: string[]; hoi: string; chot: string };
export type GameItem = Base & { loai: "g"; ten: string; cach: string; noiDung: string[]; dapAn: string };
export type ExitItem = Base & { loai: "r"; ten: string; hoi: string[]; xem: string };
export type TaskItem = Base & { loai: "w"; ten: string; sanPham: string; buoc: string[]; cham: string };
export type TermItem = Base & { loai: "k"; ten: string; nghia: string };
export type NuclideItem = Base & { loai: "h"; ten: string; viet: string; kh: string; a: number; z: number; kich: boolean; ben: boolean; chuKi: string; kieu: string[]; con: string; khoi: number; hut: number; lk: number; lkr: number; phoBien: number; nho: string };
export type Particle = { chu: string; kh: string; a: number; z: number; heSo: number };
export type EquationItem = Base & { loai: "p"; pt: string; trai: Particle[]; phai: Particle[]; /** Vị trí hạt bị che, đếm từ trái sang; –1 là hỏi số neutron. */ che: number; nho: string; q: number };
export type DataItem = Base & { loai: "b"; ten: string; nguon: string; cot: string[]; hang: (string | number)[][]; hoi: string[]; dap: string[]; ve?: { x: number; y: number | number[]; kieu: "diem" | "cot" | "duong"; loga?: boolean } };
export type PictureItem = Base & { loai: "i"; ten: string; hinh: string; hoi: string };
export type ClipItem = Base & { loai: "a"; ten: string; tep: string; giay: number; hoi: string; goiY: string };
export type SimItem = Base & { loai: "o"; ten: string; moPhong: string; hoi: string; goiY: string };
/** Nhà khoa học trong dòng thời gian của chương; ảnh nằm ở public/nha-khoa-hoc. */
export type ScientistItem = Base & { loai: "y"; ma: string; ten: string; song: string; nuoc: string; giai?: string; nam: string; anh: string[]; nguonAnh: string; viec: string; cach: string; y: string; hoi: string; goiY: string };
/** Lời dặn, đoạn đọc, link hay video do thầy cô tự đưa vào bài. */
export type NoteItem = Base & { loai: "q"; ten: string; chu: string; link: string };
export type Item = NoteItem | ScientistItem | ChoiceItem | TrueFalseItem | NumberItem | CaseItem | FaultItem | WarmUpItem | DebateItem | StoryItem | HandsOnItem | GameItem | ExitItem | TaskItem | TermItem | NuclideItem | EquationItem | DataItem | PictureItem | ClipItem | SimItem;

const LEN = "⁰¹²³⁴⁵⁶⁷⁸⁹", XUONG = "₀₁₂₃₄₅₆₇₈₉";
export const sup = (n: number | string) => [...String(n)].map(c => c === "-" || c === "–" ? "⁻" : LEN[Number(c)] ?? c).join("");
export const sub = (n: number | string) => [...String(n)].map(c => c === "-" || c === "–" ? "₋" : XUONG[Number(c)] ?? c).join("");
/** Số viết kiểu Việt Nam: 1 234,5. */
export function vn(value: number, digits?: number) {
  const [whole, part] = (digits === undefined ? String(Math.abs(value)) : Math.abs(value).toFixed(digits)).split(".");
  return `${value < 0 ? "–" : ""}${whole.length > 3 ? whole.replace(/\B(?=(\d{3})+$)/g, " ") : whole}${part ? `,${part}` : ""}`;
}
/** Số trong một cột ghi cùng số chữ số sau dấu phẩy, trừ khi cột trải từ rất nhỏ tới rất lớn. */
export function columnDigits(values: (string | number)[]) {
  const numbers = values.filter((v): v is number => typeof v === "number"); if (!numbers.length) return undefined;
  const digits = Math.max(...numbers.map(v => (String(v).split(".")[1] ?? "").length)), size = numbers.map(Math.abs).filter(Boolean);
  return digits === 0 || (size.length > 1 && Math.max(...size) / Math.min(...size) > 60) ? undefined : digits;
}
export const cellText = (value: string | number, digits?: number) => typeof value === "string" ? value : vn(value, digits);
