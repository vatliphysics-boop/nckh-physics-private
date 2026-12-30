/**
 * Bài ghép, xếp, điền. Nội dung ghi thành dòng chữ để thầy cô sửa được, máy đọc ra các ô cần điền và các thẻ.
 * ghep: “vế trái = vế phải”. xep: các mục theo đúng thứ tự. nhom: “mục = tên nhóm”. dien: câu văn, chữ cần điền đặt trong [ ].
 * Vế nào có sẵn dấu bằng thì ngăn hai vế bằng dấu |.
 */
export const MATCH_MODES = { ghep: "Ghép đôi", xep: "Xếp thứ tự", nhom: "Chia nhóm", dien: "Điền từ" } as const;
export type MatchMode = keyof typeof MATCH_MODES;
export type MatchSource = { kieu: MatchMode; dong: string[]; thua?: string[] };
export type Match = {
  /** Các ô phải điền, theo thứ tự hiện ra. */ slots: string[];
  /** Các thẻ để chọn, đã trộn. */ options: string[];
  /** Thẻ đúng của từng ô. */ right: number[];
  /** Mỗi thẻ chỉ dùng một lần. */ once: boolean;
  /** Riêng bài điền từ: các đoạn chữ xen giữa các ô; dòng mới bắt đầu bằng "\n". */ parts?: string[];
};
const hash = (text: string) => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.codePointAt(0)!, 16777619) >>> 0; return h ^ (h >>> 15); };
/** Trộn theo nội dung: mở lại lúc nào cũng cùng thứ tự, và không bao giờ để nguyên thứ tự đúng. */
function deal(list: string[]) {
  const out = [...list].sort((a, b) => hash(a) - hash(b) || (a < b ? -1 : 1));
  return out.length > 1 && out.every((x, i) => x === list[i]) ? [...out.slice(1), out[0]] : out;
}
const cut = (line: string): [string, string] => { const at = line.includes("|") ? line.indexOf("|") : line.indexOf("="); return at < 0 ? [line.trim(), ""] : [line.slice(0, at).trim(), line.slice(at + 1).trim()]; };
const only = (list: string[]) => [...new Set(list.map(x => x.trim()).filter(Boolean))];
export function matchOf({ kieu, dong, thua = [] }: MatchSource): Match {
  const lines = dong.map(x => x.trim()).filter(Boolean);
  if (kieu === "xep") { const options = deal(only(lines)); return { slots: only(lines).map((_, i) => String(i + 1)), options, right: only(lines).map(x => options.indexOf(x)), once: true }; }
  if (kieu === "nhom") {
    const pairs = lines.map(cut).filter(x => x[1]), options = only(pairs.map(x => x[1])), names = deal(pairs.map(x => x[0]));
    return { slots: names, options, right: names.map(name => options.indexOf(pairs.find(x => x[0] === name)![1])), once: false };
  }
  if (kieu === "dien") {
    const parts: string[] = [""], words: string[] = [];
    lines.forEach((line, i) => { if (i) parts[parts.length - 1] += "\n"; line.split(/\[([^[\]]+)\]/).forEach((piece, k) => { if (k % 2) { words.push(piece.trim()); parts.push(""); } else parts[parts.length - 1] += piece; }); });
    const options = deal(only([...words, ...thua])); return { slots: words.map((_, i) => String(i + 1)), options, right: words.map(w => options.indexOf(w)), once: new Set(words).size === words.length, parts };
  }
  const pairs = lines.map(cut).filter(x => x[1]), options = deal(only([...pairs.map(x => x[1]), ...thua]));
  return { slots: pairs.map(x => x[0]), options, right: pairs.map(x => options.indexOf(x[1])), once: new Set(pairs.map(x => x[1])).size === pairs.length };
}
/** Bài làm lưu thành một chuỗi, mỗi ô một kí tự: số thứ tự của thẻ, ô trống là dấu gạch. */
export const readPlaces = (value: string | undefined, slots: number) => Array.from({ length: slots }, (_, i) => { const c = value?.[i] ?? "-"; return c === "-" ? -1 : parseInt(c, 36); });
export const writePlaces = (places: number[]) => places.map(x => x < 0 ? "-" : x.toString(36)).join("");
export const letterOf = (index: number) => String.fromCharCode(65 + index);
/** Chỗ còn thiếu khi thầy cô tự soạn, nói bằng lời. */
export function matchProblem(source: MatchSource) {
  const { slots, right } = matchOf(source), lines = source.dong.filter(x => x.trim());
  if (source.kieu === "dien") return slots.length ? "" : "Đặt chữ cần điền trong dấu [ ]";
  if (source.kieu === "xep") return slots.length < 3 ? "Cần ít nhất ba mục để xếp" : "";
  if (lines.some(line => !cut(line)[1])) return "Mỗi dòng cần đủ hai vế, ngăn bằng dấu =";
  return slots.length < 2 || right.some(x => x < 0) ? "Cần ít nhất hai dòng" : "";
}
