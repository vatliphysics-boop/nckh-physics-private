/** Lấy câu hỏi, đáp án, mốc phim thẳng từ dữ liệu của web để giáo án không bao giờ lệch với web. */
import { LESSONS } from "@/data/lessons/all";
import { NUDGES } from "@/data/lessons/nudges";
import { OUTCOMES } from "@/lib/lesson/outcomes";
import { SAMPLE_HALF_LIVES, SAMPLE_TIMES, samplePoints } from "@/lib/lesson/decays";
import { WIDTH, gap, lines, p, table } from "./khung.mjs";

export const lesson = code => LESSONS[code];
export const block = (code, id) => { const found = LESSONS[code].blocks.find(b => b.id === id); if (!found) throw new Error(`Không có hoạt động ${id} ở ${code}`); return found; };
export const outcome = ids => ids.map(id => `**${id}.** ${OUTCOMES[id]}`);
/** Mã chỉ số hành vi của từng câu, theo thứ tự câu trong dữ liệu bài học. */
const MA = {
  B21: { dudoan: ["T2", "T2", "T2"], quiz: ["N3", "N4", "N1", "N2", "N1", "N1"], mohinh: ["N3, T5", "N4, T5"], kichthuoc: ["N4", "V1", "T6"], kihieu: ["N1", "N3", "V1"], nhanh: ["N4", "N3", "N1"] },
  B22: { dudoan: ["T2", "T2", "T2"], quiz: ["N1", "N3", "N2", "V1", "V1", "N1"], canhatnhan: ["T4", "T4", "T4"], emc2: ["N3", "V2"], bangben: ["V1", "V1", "V1"], nangluong: ["V1", "V2"], nhanh: ["V1", "N4", "V1", "N4"] },
  B23: { dudoan: ["T2", "T2", "T2"], quiz: ["N1", "N1", "N4", "N4", "V1", "V1"], baitap: ["V1", "V1", "V1", "V1"], tinhhuong: ["V5", "V5", "V2"], nhanh: ["N4", "V1", "N2", "N4", "V5"] },
  B24: { dudoan: ["T2", "T2", "T2"], quiz: ["N1", "N4", "N3", "N4", "N3", "V3"], nhamay: ["V1", "V1"], tinhhuong: ["V2", "V1"], nhanh: ["N3", "N4", "N3"] },
  B25: { dudoan: ["T2", "T2"], quiz: ["N4", "N4", "V1", "V1", "N2", "V2"], baitap: ["V1", "V1"], vandung: ["V2"], nhanh: ["N1", "V1", "V1", "V2"] },
};
const ma = (code, id, i) => MA[code][id]?.[i] ? ` (${MA[code][id][i]})` : "";
const AB = "ABCD", clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`, vn = x => String(x).replace(".", ",");

/** Kịch bản phim: mốc dừng, câu hỏi, đáp án, câu gợi hỏi khi học sinh sai. */
export const filmTable = code => table([1.9, 5.4, 4.1, 5.1], [["Dừng ở", "Câu hỏi trên màn hình", "Đáp án", "Gợi hỏi khi học sinh sai"], ...block(code, "phim").checkpoints.map(c => [clock(c.at), c.prompt, c.options[c.answer], NUDGES[c.slip] ?? ""])], { size: 11.5, center: [0] });
export const quizTable = (code, id = "quiz") => table([1.3, 6.4, 3.8, 5], [["Câu", "Nội dung", "Đáp án", "Giải thích ngắn"], ...block(code, id).items.map((q, i) => [String(i + 1), q.prompt, `${AB[q.answer]}. ${q.options[q.answer]}`, q.explain])], { size: 11.5, center: [0] });
/** Bốn phương án: ngắn thì xếp hai cột cho đỡ tốn giấy. */
const choices = options => {
  const text = options.map((o, k) => `${AB[k]}. ${o}`), long = Math.max(...text.map(t => t.length)), per = text.length === 3 && long <= 26 ? 3 : text.length === 4 && long <= 17 ? 4 : long <= 42 ? 2 : 1;
  if (per === 1) return [...text.map((t, k) => p(t, { indent: .7, after: 10, size: 12.5, keep: k < text.length - 1 })), gap(70)];
  const rows = []; for (let i = 0; i < text.length; i += per) rows.push(["", ...Array.from({ length: per }, (_, k) => text[i + k] ?? "")]);
  return [table([.6, ...Array(per).fill(15.9 / per)], rows, { head: false, borders: false, size: 12.5, pad: [0, 0], together: true }), gap(80)];
};
export const quizPaper = (code, id = "quiz") => block(code, id).items.flatMap((q, i) => [p(`**Câu ${i + 1}${ma(code, id, i)}.** ${q.prompt}`, { after: 30, keep: true, size: 12.5 }), ...choices(q.options)]);
export const predictPaper = code => block(code, "dudoan").items.flatMap((q, i) => [p(`**Câu ${i + 1}${ma(code, "dudoan", i)}.** ${q.prompt}`, { after: 30, keep: true, size: 12.5 }), ...q.options.map(o => p(`☐ ${o}`, { indent: .7, after: 10, size: 12.5, keep: true })), ...(q.reason ? [p("Vì sao em nghĩ vậy?", { indent: .7, before: 30, after: 0, size: 12.5, keep: true }), ...lines(2), gap(40)] : [gap(80)])]);
/** Câu hỏi trên web có chỉ dẫn nhập số; bản giấy hỏi thẳng. */
const PAPER_ASK = { iot131: "Trong liều đó có bao nhiêu hạt nhân ¹³¹I?" };
const paperAsk = q => q.ask.includes("Nhập phần số") ? PAPER_ASK.iot131 : q.ask;
export const exercisePaper = (code, id, rows = 3) => block(code, id).items.flatMap((q, i) => [p(`**Bài ${i + 1}${ma(code, id, i)}. ${q.title}.** ${q.context} **${paperAsk(q)}**`, { after: 40, keep: true, size: 12.5 }), ...lines(rows)]);
export const exerciseKey = (code, id) => table([3.2, 2.9, 6.1, 4.3], [["Bài", "Đáp số", "Lời giải", "Gợi ý theo bậc"], ...block(code, id).items.map((q, i) => [`${i + 1}. ${q.title}${q.source ? ` (${q.source})` : ""}`, `**${vn(q.answer)} ${q.unit}**`.replace(" × 10¹⁵", "·10¹⁵"), q.solution, q.hints.map(h => `- ${h}`)])], { size: 11.5 });
export const sortKey = (code, id) => { const b = block(code, id), w = WIDTH / b.bins.length; return table(b.bins.map(() => w), [b.bins.map(x => x.label), b.bins.map(x => b.cards.filter(c => c.bin === x.id).map(c => `- ${c.text}. //${c.why}//`))], { size: 11.5 }); };
/** Thẻ để cắt: xáo theo thứ tự cố định để thẻ cùng cột không nằm cạnh nhau. */
export const cardsPaper = (code, id, cols = 3) => { const cards = [...block(code, id).cards].map((c, i) => [(i * 7 + 3) % 13 + i / 100, c]).sort((a, b) => a[0] - b[0]).map(x => x[1]), rows = []; for (let i = 0; i < cards.length; i += cols) rows.push([...cards.slice(i, i + cols).map(c => c.text), ...Array(Math.max(0, cols - cards.length + i)).fill("")].slice(0, cols)); return table(Array(cols).fill(WIDTH / cols), rows, { head: false, size: 13, center: Array.from({ length: cols }, (_, i) => i), fixedHeight: 1.9, middle: true, together: true }); };
export const casesKey = (code, id) => table([5.4, 4.2, 3.4, 3.5], [["Tình huống", "Trả lời đúng", "Căn cứ", "Lưu ý khi chốt"], ...block(code, id).items.map((q, i) => [`**${i + 1}.** ${q.scene}`, q.options[q.answer], q.principles.filter(x => x.right).map(x => `- ${x.label}`), q.explain])], { size: 11.5 });
export const casesPaper = (code, id) => block(code, id).items.flatMap((q, i) => [p(`**Tình huống ${i + 1}${ma(code, id, i)}.** ${q.scene} //${q.prompt}//`, { after: 40, keep: true, size: 12.5 }), ...q.options.map((o, k) => p(`${AB[k]}. ${o}`, { indent: .7, after: 10, size: 12.5, keep: true })), p("Căn cứ nhóm dùng (đánh dấu ý thật sự liên quan):", { indent: .7, before: 40, after: 10, size: 12.5, keep: true }), ...q.principles.map(x => p(`☐ ${x.label}`, { indent: 1.2, after: 10, size: 12.5, keep: true })), p("Câu trả lời của nhóm, theo mẫu “Vì thấy… nên…”:", { indent: .7, before: 40, after: 0, size: 12.5, keep: true }), ...lines(2)]);
export const branchKey = (code, pick) => table([2.9, 5.1, 3.9, 4.6], [["Phần kiến thức", "Câu thứ nhất và đáp án", "Học liệu bù nếu sai", "Câu thứ hai và đáp án"], ...block(code, "nhanh").nodes.filter((_, i) => !pick || pick.includes(i)).map(n => [n.skill, `${n.first.prompt} **→ ${n.first.options[n.first.answer]}**`, `${n.repair.title.replace(/[?.]$/, "")}. ${n.repair.text}`, `${n.second.prompt} **→ ${n.second.options[n.second.answer]}**`])], { size: 11.5 });
/** Mọi câu gợi hỏi theo lỗi của một bài, bỏ câu trùng. keep: chỉ lấy hoạt động thuộc phần đang dạy. */
export const nudgeTable = (codes, keep = () => true) => { const seen = new Map(); for (const code of codes) { const walk = v => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") { if (typeof v.slip === "string" && NUDGES[v.slip]) seen.set(v.slip, NUDGES[v.slip]); Object.values(v).forEach(walk); } }; walk(LESSONS[code].blocks.filter(b => b.stage !== "sau" && keep(code, b))); } return table([6, 10.5], [["Lỗi học sinh hay mắc", "Câu giáo viên hỏi lại, không nói đáp án"], ...seen], { size: 11.5 }); };
/** Bảng số liệu mười nhóm, trùng khớp với web vì gọi cùng một hàm. */
export const samples = () => Object.entries(SAMPLE_HALF_LIVES).map(([n, T]) => ({ n, T, counts: samplePoints(Number(n)).map(x => x.y) }));
export const sampleTable = (key = false) => table([1.6, ...SAMPLE_TIMES.map(() => key ? 1.3 : 1.65), ...(key ? [1.5, 1.7] : [])], [["Nhóm", ...SAMPLE_TIMES.map(t => `${t} s`), ...(key ? ["T (s)", "λ (s⁻¹)"] : [])], ...samples().map(s => [s.n, ...s.counts.map(String), ...(key ? [String(s.T), vn((Math.LN2 / s.T).toFixed(4))] : [])])], { size: 11.5, center: Array.from({ length: 12 }, (_, i) => i) });
export { SAMPLE_TIMES };
/** Quiz tự chọn đường bản giấy: làm câu thứ nhất, sai thì xem lại rồi làm câu thứ hai. pick: chỉ số các phần cần in. */
export const branchPaper = (code, pick) => block(code, "nhanh").nodes.map((n, i) => [n, i]).filter(([, i]) => !pick || pick.includes(i)).flatMap(([n, i], k) => [p(`**Câu ${k + 1}${ma(code, "nhanh", i)}.** ${n.first.prompt}`, { after: 30, keep: true, size: 12.5 }), ...choices(n.first.options), p(`//Nếu sai://  ${n.repair.title.replace(/[?.]$/, "")}. Rồi thử câu này: ${n.second.prompt} (${n.second.options.map((o, j) => `${AB[j]}. ${o}`).join("; ")})`, { indent: .7, after: 110, size: 12 })]);
export const reflectPaper = code => { const b = block(code, "phantu"); return [...b.prompts.flatMap((q, i) => [p(`**${i + 1}.** ${q.label}`, { keep: true, after: 20, size: 12.5 }), ...lines(2)]), p("**Tự đánh giá** (1 chưa làm được; 2 làm được khi có người nhắc; 3 tự làm được; 4 tự làm được và biết kiểm tra lại)", { before: 80, after: 60, size: 12, keep: true }), table([11.7, 1.2, 1.2, 1.2, 1.2], [["Trong bài này, em…", "1", "2", "3", "4"], ...b.self.map(s => [s.label, "1", "2", "3", "4"])], { size: 12.5, center: [1, 2, 3, 4], together: true })]; };
/** Bảng cột trống để chép kết quả xếp thẻ. */
export const sortPaper = (code, id, height = 3) => { const b = block(code, id); return table(b.bins.map(() => WIDTH / b.bins.length), [b.bins.map(x => x.label), b.bins.map(() => "")], { size: 12.5, fixedHeight: height }); };
