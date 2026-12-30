/** Đổi chữ trên phụ đề thành lời để máy đọc: số, đơn vị, kí hiệu một chữ cái, tên đồng vị. */
const SO = "không một hai ba bốn năm sáu bảy tám chín".split(" ");
function duoiNghin(n, du) { const tram = Math.floor(n / 100), r = n % 100, chuc = Math.floor(r / 10), le = r % 10, ra = []; if (tram || du) ra.push(SO[tram], "trăm"); if (!chuc) { if (le) { if (tram || du) ra.push("lẻ"); ra.push(SO[le]); } } else if (chuc === 1) { ra.push("mười"); if (le) ra.push(le === 5 ? "lăm" : SO[le]); } else { ra.push(SO[chuc], "mươi"); if (le) ra.push(le === 1 ? "mốt" : le === 5 ? "lăm" : SO[le]); } return ra; }
export function docSo(n) { if (!n) return "không"; const ra = []; let du = false; for (const [dv, ten] of [[1e9, "tỉ"], [1e6, "triệu"], [1000, "nghìn"], [1, ""]]) { const q = Math.floor(n / dv); n %= dv; if (q) { ra.push(...duoiNghin(q, du), ...(ten ? [ten] : [])); du = true; } } return ra.join(" "); }
/** Số khối đọc rời từng chữ số khi có ba chữ số: uranium-235 là “hai ba lăm”. */
const docKhoi = (s, m) => s.length < 3 && !m ? docSo(Number(s)) : [...s].map((c, i) => i === s.length - 1 && c === "5" ? "lăm" : SO[Number(c)]).join(" ");
const MU = "⁰¹²³⁴⁵⁶⁷⁸⁹", CHU = { A: "a", Z: "dét", X: "ích", N: "en-nờ", H: "hát", T: "tê", E: "e", "λ": "lambda", "Δm": "delta em", m: "em", c: "xê", "α": "alpha", "β": "beta", "γ": "gamma" };
export function cachDoc(text) {
  let s = text.replace(/([a-zà-ỹ]+)-(\d{1,3})(m?)(?!\d|,\d)/giu, (_, ten, so, m) => `${ten} ${docKhoi(so, m)}${m ? " em" : ""}`);
  s = s.replace(/10(⁻?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, am, mu) => `mười mũ ${am ? "trừ " : ""}${docSo(Number([...mu].map(c => MU.indexOf(c)).join("")))}`);
  s = s.replace(/\bMeV\b/g, "mê-ga electron vôn").replace(/\bamu\b/g, "a-mu").replace(/\bBq\b|\bbecquerel\b/g, "becơren").replace(/%/g, " phần trăm");
  s = s.replace(/(\d+),(\d+)/g, (_, a, b) => `${docSo(Number(a))} phẩy ${[...b].map(c => SO[Number(c)]).join(" ")}`).replace(/\d{1,3}(?: \d{3})+/g, x => docSo(Number(x.replace(/ /g, "")))).replace(/\d+/g, x => docSo(Number(x)));
  s = s.replace(/Δm|(?<![\p{L}])([AZXNHTEmcλαβγ])(?![\p{L}])/gu, x => CHU[x] ?? x);
  return s.replace(/·/g, " nhân ").replace(/ = /g, " bằng ").replace(/ – /g, " trừ ").replace(/ \+ /g, " cộng ").replace(/\s+/g, " ").trim();
}
