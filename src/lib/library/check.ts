import type { Item } from "./items";
import { matchOf, readPlaces } from "./match";
import { askedCount, askedParticle } from "./text";

/** Câu trả lời của học sinh lưu thành một chuỗi: số thứ tự phương án, bốn chữ Đ/S, con số, "A,Z", hoặc chuỗi vị trí thẻ của bài ghép. */
export const CHECKED = ["n", "d", "s", "p", "j"] as const;
export const canCheck = (item: Item) => (CHECKED as readonly string[]).includes(item.loai);
/** Đọc số học sinh gõ: 7,07 hay 7.07 hay 1 400 đều được. */
export function readNumber(text: string) {
  const t = text.trim().replace(/[\s\u00a0\u202f]/g, "").replace(/[–−]/g, "-");
  const plain = /^-?\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, "") : t.replace(",", ".");
  return /^-?\d*\.?\d+$/.test(plain) ? Number(plain) : NaN;
}
/** Phần đúng của câu trả lời, từ 0 tới 1. Món không chấm bằng máy thì trả về null. */
export function gradeItem(item: Item, value: string | undefined): number | null {
  if (value === undefined || !canCheck(item)) return null;
  if (item.loai === "n") return Number(value) === item.dapAn ? 1 : 0;
  /* Bốn ý đúng sai tính theo thang của đề tốt nghiệp: 1, 2, 3, 4 ý được 0,1; 0,25; 0,5; 1 điểm. */
  if (item.loai === "d") return [0, .1, .25, .5, 1][item.y.filter((y, i) => value[i] === (y.dung ? "Đ" : "S")).length];
  if (item.loai === "s") { const got = readNumber(value); return Math.abs(got - item.so) <= item.lech + Math.abs(item.so) * 1e-9 + 1e-12 ? 1 : 0; }
  if (item.loai === "p") { const [a, z] = value.split(",").map(readNumber); if (item.che < 0) return a === askedCount(item) ? 1 : 0; const wanted = askedParticle(item)!; return a === wanted.a && z === wanted.z ? 1 : 0; }
  if (item.loai === "j") { const { right, options } = matchOf(item), places = readPlaces(value, right.length); return places.filter((x, i) => options[x] === options[right[i]]).length / right.length; }
  return null;
}
/** Đã trả lời đủ để bấm Kiểm tra chưa. */
export function isFilled(item: Item, value: string | undefined) {
  if (!value) return false;
  if (item.loai === "d") return value.length === 4 && !value.includes("-");
  if (item.loai === "s") return !Number.isNaN(readNumber(value));
  if (item.loai === "p") return item.che < 0 ? !Number.isNaN(readNumber(value.split(",")[0])) : value.split(",").length === 2 && value.split(",").every(v => !Number.isNaN(readNumber(v)));
  if (item.loai === "j") { const { right } = matchOf(item); return value.length === right.length && !value.includes("-"); }
  return true;
}
