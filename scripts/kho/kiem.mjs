/** Máy soát kho học liệu: kí hiệu hạt nhân, cân bằng phương trình, phép tính, câu trùng, chính tả thuật ngữ. */
const KH = "n H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm".split(" ");
export const soProton = kh => KH.indexOf(kh);
export const tenKiHieu = z => KH[z];
const TREN = "⁰¹²³⁴⁵⁶⁷⁸⁹", DUOI = "₀₁₂₃₄₅₆₇₈₉", so = (t, bang) => Number([...t].map(c => bang.indexOf(c)).join(""));
/** Mọi kí hiệu dạng ²³⁵₉₂U trong một đoạn chữ. */
export function hatNhan(chu) {
  return [...chu.matchAll(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)(₋?)([₀₁₂₃₄₅₆₇₈₉]+)([A-Z][a-z]?|[nepn])(?![a-z])/g)].map(m => ({ goc: m[0], a: so(m[1], TREN), z: so(m[3], DUOI) * (m[2] ? -1 : 1), kh: m[4] }));
}
export function soatKiHieu(chu) {
  const sai = [];
  for (const h of hatNhan(chu)) {
    if (h.kh === "e") { if (h.a !== 0 || Math.abs(h.z) !== 1) sai.push(`${h.goc}: electron phải có A = 0, Z = ±1`); continue; }
    if (h.kh === "p") { if (h.a !== 1 || h.z !== 1) sai.push(h.goc); continue; }
    if (h.kh === "X" || h.kh === "Y" && h.z !== 39) continue;
    const z = KH.indexOf(h.kh); if (z < 0) sai.push(`${h.goc}: không có nguyên tố ${h.kh}`); else if (z !== h.z) sai.push(`${h.goc}: ${h.kh} phải có Z = ${z}`); else if (h.a < h.z) sai.push(`${h.goc}: A nhỏ hơn Z`);
  }
  return sai;
}
/** Cân bằng A và Z của mọi phương trình viết đủ hạt. Có hạt chưa biết (X, Y, k, x…) thì bỏ qua. boQua: phương trình cố ý viết sai. */
export function soatPhuongTrinh(chu, boQua = () => false) {
  const sai = [];
  for (const m of chu.matchAll(/((?:(?:\d+ )?[⁰¹²³⁴⁵⁶⁷⁸⁹]+₋?[₀₁₂₃₄₅₆₇₈₉]+[A-Za-z]{1,2}(?: \+ )?)+) → ([^.;,?”]+)/g)) {
    const ve = t => { let a = 0, z = 0; for (const p of t.split(" + ")) { const q = p.trim(); if (/^(?:phản )?neutrino$/.test(q) || q === "γ") continue; const h = /^(?:(\d+) )?([⁰¹²³⁴⁵⁶⁷⁸⁹]+)(₋?)([₀₁₂₃₄₅₆₇₈₉]+)([A-Za-z]{1,2})\*?$/.exec(q); if (!h || h[5] === "X") return null; const n = Number(h[1] ?? 1); a += n * so(h[2], TREN); z += n * so(h[4], DUOI) * (h[3] ? -1 : 1); } return [a, z]; };
    const t = ve(m[1]), p = ve(m[2].trim().replace(/ (?:toả|thu|có|viết|thuộc|là|xảy|phải|với|kèm|cho|lần|không|đều).*$/, "")); if (!t || !p) continue;
    if ((t[0] !== p[0] || t[1] !== p[1]) && !boQua(m[0])) sai.push(`${m[0]}: trái A = ${t[0]}, Z = ${t[1]}; phải A = ${p[0]}, Z = ${p[1]}`);
  }
  return sai;
}
/** Cách viết phải theo sách giáo khoa. */
const CAM = [[/\bkỳ\b/i, "kì"], [/\bkỹ\b/i, "kĩ"], [/\blý\b/i, "lí"], [/\btỷ\b/i, "tỉ"], [/\bnơtron|nơ-trôn\b/i, "neutron"], [/\bprôtôn\b/i, "proton"], [/\bnuclôn\b/i, "nucleon"], [/\bhạt nhân nguyên tử\b.*\bu\b(?=[ .,;])/, "amu"], [/(?<![Kk]hối) (?:u|đvC)(?=[ .,;)]|$)/, "amu"], [/—/, "bỏ gạch ngang dài"], [/ {2,}/, "thừa dấu cách"], [/\s(?:[,.;?!]|:(?! (?:[\d(]|log)))/, "dấu câu dính chữ trước"], [/\bi-?ốt\b|\buran\b|\bheli\b|\bhiđrô\b/i, "tên quốc tế"], [/\bcũ\s+cũ\b/, ""]];
export const soatChu = chu => CAM.flatMap(([mau, nen]) => { const m = mau.exec(chu); return m ? [`“${m[0].trim()}” → ${nen}: …${chu.slice(Math.max(0, m.index - 20), m.index + 25)}…`] : []; });
/** Tính lại đáp số từ phép tính ghi trong nguồn. */
export function tinhLai(phep) {
  if (!/^[\d\s.+\-*/()e,a-z]+$/i.test(phep)) throw new Error(`phép tính có kí tự lạ: ${phep}`);
  return Function("mp", "mn", "u", "log2", "log", "sqrt", "exp", `"use strict"; return (${phep});`)(1.00728, 1.00866, 931.5, Math.log2, Math.log, Math.sqrt, Math.exp);
}
/** Tỉ lệ chữ trùng nhau giữa hai câu, theo cụm ba tiếng. */
const cum = t => { const w = t.toLowerCase().replace(/[^\p{L}\p{N}⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉ ]/gu, " ").split(/\s+/).filter(Boolean), s = new Set(); for (let i = 0; i + 2 < w.length; i++) s.add(w.slice(i, i + 3).join(" ")); return s; };
export function timTrung(ds, nguong = .6) {
  const tap = ds.map(d => ({ ...d, s: cum(d.chu) })), noi = new Map(), ra = [];
  tap.forEach((d, i) => { const dem = new Map(); for (const c of d.s) for (const j of noi.get(c) ?? []) dem.set(j, (dem.get(j) ?? 0) + 1); for (const [j, n] of dem) { const g = n / Math.min(d.s.size, tap[j].s.size); if (g >= nguong && d.s.size > 3) ra.push([g, tap[j].ma, d.ma, tap[j].chu, d.chu]); } for (const c of d.s) noi.set(c, [...(noi.get(c) ?? []), i]); });
  return ra.sort((a, b) => b[0] - a[0]);
}
