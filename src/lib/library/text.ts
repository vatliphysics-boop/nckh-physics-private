import { letterOf, matchOf } from "./match";
import { cellText, columnDigits, sub, sup, vn, type EquationItem, type Item, type NuclideItem } from "./items";

/** Một món viết ra chữ: để chép vào Word, để in phiếu, để đọc bằng máy. answer: dòng chỉ có trong bản của giáo viên. */
export type Line = { text: string; as?: "head" | "option" | "list" | "note" | "write"; answer?: boolean };
const letter = (index: number) => "ABCD"[index];

export const nuclideName = (kh: string, a: number, z: number, kich = false) => `${sup(a)}${kich ? "ᵐ" : ""}${sub(z)}${kh}`;
export function nuclideFacts(item: NuclideItem): [string, string][] {
  const facts: [string, string][] = [["Số proton Z", vn(item.z)], ["Số neutron N", vn(item.a - item.z)], ["Số khối A", vn(item.a)]];
  if (item.khoi) facts.push(["Khối lượng hạt nhân", `${vn(item.khoi, 5)} amu`]);
  if (item.lk) facts.push(["Độ hụt khối", `${vn(item.hut, 5)} amu`], ["Năng lượng liên kết", `${vn(item.lk, item.lk > 100 ? 0 : 1)} MeV`], ["Năng lượng liên kết riêng", `${vn(item.lkr, 2)} MeV/nucleon`]);
  if (item.ben) facts.push(["Độ bền", "bền"], ["Tỉ lệ trong tự nhiên", item.phoBien >= .01 ? `${vn(item.phoBien, item.phoBien >= 99.995 ? 0 : 2)}%` : "dưới 0,01%"]);
  else { const child = /^([A-Z][a-z]?)-(\d+)/.exec(item.con); facts.push(["Chu kì bán rã", item.chuKi], ["Phân rã", item.kieu.map(k => k === "bắt electron" ? k : `tia ${k}`).join(", ")], ["Hạt nhân con", child ? `${child[1]}-${child[2]}` : ""]); }
  return facts;
}
/** Phương trình với một hạt bị che, hoặc với hệ số neutron bị che. */
export function hiddenEquation(item: EquationItem) {
  let index = -1;
  const side = (parts: EquationItem["trai"], right: boolean) => parts.map(p => { index++; if (item.che === index) return "?"; const count = item.che === -1 && right && p.kh === "n" ? "x " : p.heSo > 1 ? `${p.heSo} ` : ""; return `${count}${p.chu}`; }).join(" + ");
  return `${side(item.trai, false)} → ${side(item.phai, true)}`;
}
export const askedParticle = (item: EquationItem) => item.che < 0 ? undefined : [...item.trai, ...item.phai][item.che];
export const askedCount = (item: EquationItem) => item.phai.find(p => p.kh === "n")?.heSo ?? 0;
export const energyText = (q: number) => q > 0 ? `Toả khoảng ${vn(q, q >= 100 ? 0 : q >= 10 ? 1 : 2)} MeV.` : `Thu khoảng ${vn(-q, 2)} MeV.`;
/** Vì sao hạt bị che lại là hạt đó: cộng số khối và điện tích hai vế. */
export function balanceText(item: EquationItem) {
  const total = (parts: EquationItem["trai"], key: "a" | "z") => parts.reduce((sum, p) => sum + p.heSo * p[key], 0), a = total(item.trai, "a"), z = total(item.trai, "z");
  const show = (parts: EquationItem["trai"], key: "a" | "z") => parts.filter(p => p.kh).map(p => `${p.heSo > 1 ? `${p.heSo}·` : ""}${p[key] < 0 ? `(${vn(p[key])})` : p[key]}`).join(" + ");
  return [`Số khối: ${show(item.trai, "a")} = ${show(item.phai, "a")} (= ${a}).`, `Điện tích: ${show(item.trai, "z")} = ${show(item.phai, "z")} (= ${z}).`];
}

export function titleOf(item: Item) { return "ten" in item ? item.ten : ""; }
export function linesOf(item: Item): Line[] {
  const list = (texts: string[]): Line[] => texts.map(text => ({ text, as: "list" })), write = (n: number): Line[] => Array.from({ length: n }, () => ({ text: "", as: "write" }));
  switch (item.loai) {
    case "n": return [{ text: item.cau }, ...item.chon.map((c, i): Line => ({ text: `${letter(i)}. ${c}`, as: "option" })), { text: `Đáp án ${letter(item.dapAn)}. ${item.giai}`, answer: true }];
    case "d": return [{ text: item.cau }, ...item.y.map((y, i): Line => ({ text: `${"abcd"[i]}) ${y.cau}`, as: "option" })), ...item.y.map((y, i): Line => ({ text: `${"abcd"[i]}) ${y.dung ? "Đúng" : "Sai"}. ${y.giai}`, answer: true }))];
    case "s": return [{ text: item.cau }, ...write(1), { text: `Đáp số: ${item.dapSo} ${item.donVi}. ${item.giai}`.replace(" . ", ". "), answer: true }];
    case "f": { const many = item.y.length > 1, name = (i: number) => many ? `${"abcdef"[i]}) ` : "", points = (n: number) => n ? ` (${vn(n)} điểm)` : "";
      return [...(item.de ? item.de.split("\n").map((text): Line => ({ text })) : []), ...item.y.flatMap((y, i): Line[] => [...(y.hoi ? [{ text: `${name(i)}${y.hoi}${points(y.diem)}` }] : []), ...write(many ? 3 : 6)]), ...item.y.flatMap((y, i) => y.dap.split("\n").map((text, k): Line => ({ text: `${k ? "" : name(i)}${text}`, answer: true })))]; }
    case "j": { const { slots, options, right, parts } = matchOf(item), cards = options.map((o, i): Line => ({ text: `${letterOf(i)}. ${o}`, as: "option" })), note: Line[] = item.giai ? [{ text: item.giai, answer: true }] : [];
      if (item.kieu === "xep") return [{ text: item.lenh }, ...options.map((o): Line => ({ text: `(…) ${o}`, as: "option" })), { text: `Thứ tự đúng: ${right.map(x => options[x]).join(" → ")}`, answer: true }, ...note];
      if (item.kieu === "nhom") return [{ text: item.lenh }, { text: `Các nhóm: ${options.join("; ")}`, as: "note" }, ...slots.map((s): Line => ({ text: `${s}: ………………`, as: "option" })), ...options.map((o, k): Line => ({ text: `${o}: ${slots.filter((_, i) => right[i] === k).join("; ")}`, answer: true })), ...note];
      if (item.kieu === "dien") return [{ text: item.lenh }, ...parts!.map((t, i) => i < slots.length ? `${t}(${i + 1}) …………` : t).join("").split("\n").map((text): Line => ({ text })), { text: `Từ cho sẵn: ${options.join("; ")}`, as: "note" }, { text: right.map((x, i) => `(${i + 1}) ${options[x]}`).join("; "), answer: true }, ...note];
      return [{ text: item.lenh }, ...slots.map((s, i): Line => ({ text: `${i + 1}. ${s}`, as: "option" })), ...cards, { text: right.map((x, i) => `${i + 1} – ${letterOf(x)}`).join("; "), answer: true }, ...note]; }
    case "p": return [{ text: item.che < 0 ? "Tìm số neutron x." : "Tìm hạt còn thiếu." }, { text: hiddenEquation(item), as: "head" }, ...write(1), { text: item.pt, answer: true }, ...balanceText(item).map((text): Line => ({ text, answer: true })), { text: `${item.nho} ${energyText(item.q)}`, as: "note", answer: true }];
    case "t": return [{ text: item.ke }, ...list(item.hoi), ...write(3), { text: `Gợi ý: ${item.goiY}`, answer: true }];
    case "l": return [{ text: "Lời giải dưới đây có một chỗ sai. Tìm chỗ sai và sửa lại." }, ...item.baiLam.map((text): Line => ({ text, as: "option" })), ...write(2), { text: `Chỗ sai: ${item.loiSai}`, answer: true }, { text: `Sửa: ${item.sua}`, answer: true }];
    case "m": return [{ text: item.hoi }, ...(item.cach ? [{ text: `Cách làm: ${item.cach}`, as: "note", answer: true } as Line] : []), ...write(2), { text: `Chốt: ${item.chot}`, answer: true }];
    case "v": return [{ text: `Ủng hộ: ${item.ungHo}` }, { text: `Phản đối: ${item.phanDoi}` }, ...write(3), { text: `Điều cần kiểm chứng: ${item.kiem}`, answer: true }];
    case "c": return [{ text: `Năm ${item.nam}. ${item.ke}` }, { text: item.hoi, as: "list" }, ...write(2), { text: `Gợi ý: ${item.goiY}`, answer: true }];
    case "q": return [...item.chu.split("\n").filter(x => x.trim()).map((text): Line => ({ text })), ...(item.link ? [{ text: item.link, as: "note" } as Line] : [])];
    case "y": return [{ text: `${item.nam}. ${item.song}. ${item.nuoc}.${item.giai ? ` ${item.giai}.` : ""}`, as: "note" }, { text: `Đã làm gì: ${item.viec}`, as: "list" }, { text: `Làm bằng cách nào: ${item.cach}`, as: "list" }, { text: `Nhờ đó ta biết: ${item.y}`, as: "list" }, { text: item.hoi }, ...write(2), { text: `Gợi ý: ${item.goiY}`, answer: true }];
    case "x": return [{ text: `Cần có: ${item.canCo}` }, ...list(item.buoc), { text: item.hoi }, ...write(3), { text: `Chốt: ${item.chot}`, answer: true }];
    case "g": return [{ text: item.cach }, ...list(item.noiDung), { text: `Đáp án: ${item.dapAn}`, answer: true }];
    case "r": return [...item.hoi.map((text): Line => ({ text })), ...write(3), { text: `Thế nào là đạt: ${item.xem}`, answer: true }];
    case "w": return [{ text: `Sản phẩm: ${item.sanPham}` }, ...list(item.buoc), { text: `Cách chấm: ${item.cham}`, answer: true }];
    case "k": return [{ text: `Em hiểu “${item.ten}” là gì?` }, ...write(1), { text: item.nghia, answer: true }];
    case "h": return [{ text: `${nuclideName(item.kh, item.a, item.z, item.kich)}: ${item.nho}` }, ...nuclideFacts(item).map(([name, value]): Line => ({ text: `${name}: ${value}`, as: "list" }))];
    case "b": { const digits = item.cot.map((_, c) => columnDigits(item.hang.map(row => row[c]))); return [{ text: item.nguon, as: "note" }, { text: item.cot.join(" | "), as: "head" }, ...item.hang.map((row): Line => ({ text: row.map((v, c) => cellText(v, digits[c])).join(" | "), as: "option" })), ...list(item.hoi), ...write(3), ...item.dap.map((text, i): Line => ({ text: `${i + 1}. ${text}`, answer: true }))]; }
    case "i": return [{ text: item.hoi }, ...write(1)];
    case "a": return [{ text: `Xem video “${item.ten.split(": ").slice(1).join(": ") || item.ten}”, ${Math.floor(item.giay / 60)} phút ${item.giay % 60} giây.` }, { text: item.hoi }, ...write(1), { text: `Gợi ý: ${item.goiY}`, answer: true }];
    case "o": return [{ text: item.hoi }, ...write(1), { text: `Gợi ý: ${item.goiY}`, answer: true }];
  }
}
/** Chữ để dán vào Word hay tin nhắn. */
export const plainText = (item: Item, answers: boolean) => [titleOf(item), ...linesOf(item).filter(l => l.as !== "write" && (answers || !l.answer)).map(l => l.as === "list" ? `– ${l.text}` : l.text)].filter(Boolean).join("\n");
