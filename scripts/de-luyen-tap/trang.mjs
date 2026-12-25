/** Dựng trang đề và trang đáp án: một tệp HTML tự đủ, đọc được trên điện thoại, in ra giấy A4 gọn. */
import { pieces } from "@/lib/lesson/markup";
import { cauCua, tongDiem } from "./de.mjs";

const thoat = text => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Số và đơn vị đi liền nhau, không bị ngắt sang dòng khác. */
const dinh = text => text.replace(/(\d) (?=(?:amu|MeV|fm|kg|g|m|s|J|MJ|Bq|MBq|MW|năm|giờ|phút|ngày|giây|tấn)(?![\p{L}]))/gu, "$1\u00a0").replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0");
/** Số khối và số proton xếp chồng như trong sách; các chỉ số khác là chỉ số trên, dưới thường. */
export function chu(text) {
  const list = pieces(dinh(text)), chong = i => list[i]?.as === "sup" && list[i + 1]?.as === "sub" && /^ ?[A-Za-zα-ω]/.test(list[i + 2]?.text ?? "");
  return list.map((x, i) => chong(i) ? `<span class="hn"><span>${thoat(x.text)}</span><span>${thoat(list[i + 1].text)}</span></span>` : i > 0 && chong(i - 1) ? "" : x.as ? `<${x.as}>${thoat(x.text)}</${x.as}>` : thoat(i > 1 && chong(i - 2) ? x.text.trimStart() : x.text)).join("");
}
const so = x => String(x).replace(".", ","), PHAN = [["choice", "Phần I. Trắc nghiệm nhiều phương án lựa chọn", "Mỗi câu chỉ chọn một phương án."], ["true_false", "Phần II. Trắc nghiệm đúng sai", "Ở mỗi ý a), b), c), d), thí sinh chọn đúng hoặc sai."], ["numeric", "Phần III. Trắc nghiệm trả lời ngắn", "Chỉ ghi đáp số, tối đa bốn kí tự kể cả dấu phẩy."]];
const CSS = `*{box-sizing:border-box}body{margin:0;background:#fff;color:#111;font:17px/1.6 "Times New Roman","Noto Serif","Liberation Serif",serif}main{max-width:820px;margin:0 auto;padding:20px 18px 48px}
nav{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:22px;font-family:system-ui,sans-serif}nav a,nav button{min-height:44px;padding:9px 16px;border:2px solid #18214b;border-radius:10px;background:#fff;color:#18214b;font:600 16px/1.4 system-ui,sans-serif;text-decoration:none;cursor:pointer}nav button{background:#18214b;color:#fff}
header{text-align:center;margin-bottom:14px}h1{font-size:1.35rem;line-height:1.35;margin:0 0 4px;text-transform:uppercase}header p{margin:2px 0}.ten{display:flex;gap:16px;text-align:left;margin:14px 0 0}.ten span{flex:1;border-bottom:1px dotted #555}.ten span:last-child{flex:0 0 32%}
h2{font-size:1.12rem;margin:24px 0 2px}h2+p{margin:0 0 8px;font-style:italic}.cau{margin:0 0 12px;break-inside:avoid}.cau>p{margin:0 0 3px}.pa{display:grid;gap:1px 18px;margin:0;padding:0;list-style:none}.pa4{grid-template-columns:repeat(4,1fr)}.pa2{grid-template-columns:repeat(2,1fr)}
.y{display:grid;grid-template-columns:1fr auto;gap:0 14px;margin:0}.y dd{margin:0;white-space:nowrap}.n{align-items:center}.o{display:inline-block;width:1.1em;height:1.1em;border:1.5px solid #111;vertical-align:-.2em;margin-right:4px}.ds{display:inline-flex;gap:0;margin-left:8px;vertical-align:middle}.ds i{width:1.9em;height:1.8em;border:1.5px solid #111;margin-left:-1.5px}
.hn{display:inline-flex;flex-direction:column;align-items:flex-end;margin:-.5em 1px -.5em 0;font-size:.68em;line-height:1.02;vertical-align:.62em}sup,sub{font-size:.7em;line-height:0}
table{border-collapse:collapse;width:100%;margin:6px 0 14px}th,td{border:1px solid #666;padding:5px 8px;text-align:left;vertical-align:top}th{background:#eef1f8}.g{text-align:center}.cuon{overflow-x:auto}footer{margin-top:22px;font-size:.92rem;color:#333}
@media (max-width:640px){.pa4{grid-template-columns:repeat(2,1fr)}.pa2{grid-template-columns:1fr}.n{grid-template-columns:1fr}.n dd{margin-top:4px}.ds{margin-left:0}}@media print{nav{display:none}body{font-size:11.5pt;line-height:1.36}main{max-width:none;padding:0}h2{margin-top:12px;break-after:avoid}h2+p{break-after:avoid}.cau{margin-bottom:7px}.khoi{break-inside:avoid}footer{margin-top:12px}@page{size:A4;margin:13mm 14mm}}`;
const khung = (title, than) => `<!doctype html>\n<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${CSS}</style></head><body><main>\n${than}\n</main></body></html>\n`;
const nut = (de, khac, ten) => `<nav aria-label="Công cụ"><button type="button" onclick="print()">In ra giấy</button><a href="/learning/exams/${khac}.html">${ten}</a><a href="/hoc-lieu">Về kho học liệu</a></nav>`;
const dau = (de, phu) => `<header><h1>Đề luyện tập, mã ${de.ma}</h1><p><b>Chương Vật lí hạt nhân, ${de.ten}</b></p><p>Thời gian ${de.phut} phút, thang điểm ${so(tongDiem(de))}${phu}</p></header>`;
const luaChon = options => { const dai = Math.max(...options.map(o => pieces(o).reduce((n, x) => n + x.text.length, 0))); return dai <= 16 ? "pa4" : dai <= 38 ? "pa2" : ""; };

export function trangDe(de) {
  const cau = cauCua(de), than = [nut(de, `${de.id}-answers`, "Xem đáp án"), dau(de, ""), `<p class="ten"><span>Họ và tên:</span><span>Lớp:</span></p>`];
  for (const [kind, ten, dan] of PHAN) {
    than.push(`<h2>${ten} (${cau[kind].length} câu, mỗi câu ${so(de.diem[kind])} điểm)</h2>`, `<p>${dan}</p>`);
    cau[kind].forEach((q, i) => than.push(kind === "numeric" ? `<dl class="cau y n"><dt><b>Câu ${i + 1}.</b> ${chu(q.prompt)}</dt><dd><span class="ds" aria-label="Ô ghi đáp số"><i></i><i></i><i></i><i></i></span></dd></dl>` : `<section class="cau"><p><b>Câu ${i + 1}.</b> ${chu(q.prompt)}</p>${kind === "choice" ? `<ol class="pa ${luaChon(q.options)}">${q.options.map((o, k) => `<li><b>${"ABCD"[k]}.</b> ${chu(o)}</li>`).join("")}</ol>`
      : kind === "true_false" ? `<dl class="y">${q.statements.map((s, k) => `<dt>${"abcd"[k]}) ${chu(s.text)}</dt><dd><span class="o"></span>Đúng &nbsp;<span class="o"></span>Sai</dd>`).join("")}</dl>` : ""}</section>`));
  }
  than.push(`<footer>Câu hỏi do nhóm đề tài tự soạn theo yêu cầu cần đạt của chương trình và SGK Vật lí 12 Kết nối tri thức. Đề để tự luyện, chưa thử nghiệm với học sinh.</footer>`);
  return khung(de.title, than.join("\n"));
}
export function trangDapAn(de) {
  const cau = cauCua(de), than = [nut(de, de.id, "Xem lại đề"), dau(de, ". Đáp án và lời giải")];
  than.push(`<h2>${PHAN[0][1]}</h2>`, `<div class="cuon"><table><tr>${cau.choice.map((_, i) => `<th class="g">${i + 1}</th>`).join("")}</tr><tr>${cau.choice.map(q => `<td class="g"><b>${"ABCD"[q.answer]}</b></td>`).join("")}</tr></table></div>`);
  cau.choice.forEach((q, i) => than.push(`<section class="cau"><p><b>Câu ${i + 1}. ${"ABCD"[q.answer]}.</b> ${chu(q.options[q.answer])}. ${chu(q.explanation)}</p></section>`));
  than.push(`<h2>${PHAN[1][1]}</h2>`, `<p>Đúng 1 ý được 0,1 điểm; 2 ý 0,25 điểm; 3 ý 0,5 điểm; cả 4 ý 1 điểm.</p>`);
  cau.true_false.forEach((q, i) => than.push(`<section class="cau"><p><b>Câu ${i + 1}.</b> ${chu(q.prompt)}</p>${q.statements.map((s, k) => `<p>${"abcd"[k]}) <b>${s.answer ? "Đúng" : "Sai"}.</b> ${chu(s.explanation)}</p>`).join("")}</section>`));
  than.push(`<h2>${PHAN[2][1]}</h2>`);
  cau.numeric.forEach((q, i) => than.push(`<section class="cau"><p><b>Câu ${i + 1}. ${chu(q.answerText)}.</b> ${chu(q.explanation)}</p></section>`));
  const tat = Object.values(cau).flat(), bai = [...new Set(tat.map(q => q.topic))].sort(), muc = ["Biết", "Hiểu", "Vận dụng"], dem = (b, m) => tat.filter(q => (!b || q.topic === b) && (!m || q.level === m)).length;
  than.push(`<section class="khoi"><h2>Số câu theo bài và mức độ</h2><table><tr><th>Bài</th>${muc.map(m => `<th class="g">${m}</th>`).join("")}<th class="g">Tổng</th></tr>${[...bai, null].map(b => `<tr><td>${b ? `Bài ${b.slice(1)}` : "<b>Cả đề</b>"}</td>${[...muc, null].map(m => `<td class="g">${dem(b, m)}</td>`).join("")}</tr>`).join("")}</table></section>`);
  return khung(`Đáp án. ${de.title}`, than.join("\n"));
}
