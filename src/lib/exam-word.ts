import { AlignmentType, BorderStyle, Document, Footer, ImageRun, Packer, PageNumber, PageOrientation, Paragraph, ShadingType, Tab, Table, TableCell, TableRow, TabStopType, TextRun, WidthType, type ParagraphChild } from "docx";
import { pieces } from "./lesson/markup";
import { officeEquation } from "./office-equation";
import { fitQuestionFigure } from "./question-bank-display";
import { canonicalLevel, EVALUATION_LEVELS, matrixAssessmentSummary, mathSegments, validateExamMatrix, validateUnifiedQuestion, type ExamMatrixSpec, type MatrixRow, type QuestionKind, type UnifiedQuestion } from "./unified-question-bank";

/** Xuất đề, đáp án, ma trận và bản đặc tả ra Word. Đề xếp theo phần như đề thi tốt nghiệp từ năm 2025. */
type Images = Map<string, { data: Uint8Array; width: number; height: number }>;
type Version = { code: string; questions: UnifiedQuestion[] };
const KINDS: QuestionKind[] = ["choice", "true_false", "numeric", "written"];
const PARTS: Record<QuestionKind, { name: string; short: string; guide: string }> = {
  choice: { name: "Trắc nghiệm nhiều phương án lựa chọn", short: "Nhiều lựa chọn", guide: "Mỗi câu chọn một phương án." },
  true_false: { name: "Trắc nghiệm đúng sai", short: "Đúng – Sai", guide: "Ở mỗi ý a, b, c, d, đánh dấu Đúng hoặc Sai." },
  numeric: { name: "Trắc nghiệm trả lời ngắn", short: "Trả lời ngắn", guide: "Chỉ ghi đáp số." },
  written: { name: "Tự luận", short: "Tự luận", guide: "Trình bày lời giải." },
};
const FONT = "Times New Roman", WIDTH = 9638, DOTS = "…………………………………………";
const vi = (value: number) => Number(value.toFixed(3)).toLocaleString("vi");
const letter = (index: number) => "ABCD"[index], small = (index: number) => "abcd"[index];

/** Trong mỗi phần giữ thứ tự câu của ma trận. */
export const examOrder = (questions: UnifiedQuestion[]) => KINDS.flatMap(kind => questions.filter(q => q.kind === kind));
/** Mã đề sau đảo phương án; mã đề lẻ đảo thêm thứ tự câu trong từng phần, không trộn phần này sang phần khác. */
export function reorderExam(questions: UnifiedQuestion[], version: number): Version {
  const shift = version % 4, moved = questions.map(q => q.kind === "choice" ? { ...q, options: [...q.options!.slice(shift), ...q.options!.slice(0, shift)], answer: (q.answer! - shift + 4) % 4 } : { ...q });
  return { code: String(101 + version), questions: examOrder(version % 2 ? moved.reverse() : moved) };
}

const run = (text: string, bold = false, size = 24) => new TextRun({ text, bold, size });
const tab = () => new TextRun({ children: [new Tab()] });
/** Chỉ số trên, chỉ số dưới ghi bằng chữ thường của Word nên mở bằng phần mềm nào cũng thấy; công thức LaTeX thành Equation. */
const runs = (text: string, bold = false, size = 24): ParagraphChild[] => mathSegments(text).flatMap(part => part.math ? [officeEquation(part.text)]
  : pieces(part.text).map(x => new TextRun({ text: x.text, bold, size, superScript: x.as === "sup", subScript: x.as === "sub" })));
const line = (children: ParagraphChild[], { center = false, keep = false, after = 60, before = 0, left = 0 } = {}) => new Paragraph({ children, alignment: center ? AlignmentType.CENTER : undefined, keepNext: keep, indent: left ? { left } : undefined, spacing: { before, after, line: 264 } });
const edge = { style: BorderStyle.SINGLE, size: 4, color: "7F8C89" }, borders = { top: edge, bottom: edge, left: edge, right: edge };
type CellOptions = { width: number; bold?: boolean; head?: boolean; center?: boolean; columnSpan?: number; rowSpan?: number; size?: number };
const cell = (body: string | ParagraphChild[][], { width, bold = false, head = false, center = false, columnSpan, rowSpan, size = 20 }: CellOptions) => new TableCell({
  borders, columnSpan, rowSpan, width: { size: width, type: WidthType.DXA }, margins: { top: 40, bottom: 40, left: 70, right: 70 }, verticalAlign: head ? "center" : undefined, shading: head ? { type: ShadingType.CLEAR, color: "auto", fill: "E4EAE8" } : undefined,
  children: (typeof body === "string" ? [runs(body, bold || head, size)] : body).map(children => new Paragraph({ children, alignment: center || head ? AlignmentType.CENTER : undefined, spacing: { after: 10, line: 240 } })),
});
const table = (columnWidths: number[], rows: TableRow[]) => new Table({ width: { size: columnWidths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths, rows });
const styles = { default: { document: { run: { font: FONT, size: 24, color: "000000" } } } };

const displayLength = (text: string) => mathSegments(text).reduce((sum, part) => sum + (part.math ? part.text.replace(/\\[a-zA-Z]+|[{}^_]/g, "").length + 2 : part.text.length), 0);
/** Phương án ngắn xếp bốn hoặc hai ý trên một dòng để đỡ giấy in. */
function optionLines(options: string[]) {
  const longest = Math.max(...options.map(displayLength)), perLine = longest <= 16 ? 4 : longest <= 36 ? 2 : 1, rows = Array.from({ length: 4 / perLine }, (_, r) => options.slice(r * perLine, (r + 1) * perLine));
  return rows.map((row, r) => new Paragraph({
    keepNext: r < rows.length - 1, spacing: { after: r < rows.length - 1 ? 20 : 90, line: 264 }, tabStops: Array.from({ length: perLine - 1 }, (_, i) => ({ type: TabStopType.LEFT, position: Math.round(WIDTH / perLine * (i + 1)) })),
    children: row.flatMap((option, i) => [...(i ? [tab()] : []), run(`${letter(r * perLine + i)}. `, true), ...runs(option)]),
  }));
}
function questionBody(q: UnifiedQuestion, number: number, points: string, images: Images) {
  const [first, ...rest] = q.prompt.split("\n"), body = [line([run(`Câu ${number}${points}. `, true), ...runs(first)], { keep: true, after: 30, before: 40 }), ...rest.filter(Boolean).map(text => line(runs(text), { keep: true, after: 30 }))];
  if (q.figure) {
    const image = images.get(q.figure.url); if (!image) throw new Error(`Thiếu hình minh họa câu ${number}.`);
    body.push(line([new ImageRun({ type: "png", data: image.data, transformation: fitQuestionFigure(image.width, image.height), altText: { title: "Hình minh họa câu hỏi", description: q.figure.description, name: q.id } })], { center: true, keep: true }));
  }
  if (q.options) body.push(...optionLines(q.options));
  q.statements?.forEach((s, i) => body.push(new Paragraph({ keepNext: i < 3, indent: { left: 284, hanging: 284, right: 2000 }, tabStops: [{ type: TabStopType.RIGHT, position: WIDTH }], spacing: { after: i < 3 ? 20 : 90, line: 264 }, children: [run(`${small(i)}) `), ...runs(s.text), tab(), run("□ Đúng   □ Sai")] })));
  if (q.kind === "numeric") body.push(line([run(`Trả lời: ${DOTS}`)], { after: 90 }));
  if (q.kind === "written") body.push(line([run(DOTS + DOTS)], { after: 90 }));
  return body;
}
function answerBody(q: UnifiedQuestion, number: number, points: string) {
  const answer = q.kind === "choice" ? letter(q.answer!) : q.kind === "true_false" ? q.statements!.map((s, i) => `${small(i)}) ${s.answer ? "Đúng" : "Sai"}`).join(", ") : q.answerText || (q.answer !== undefined ? `${vi(q.answer)} ${q.unit || ""}`.trim() : "Theo hướng dẫn chấm");
  const why = [q.explanation, ...(q.statements ?? []).map((s, i) => s.explanation && `${small(i)}) ${s.explanation}`)].filter((text): text is string => !!text), lines = why.join(" ").split("\n").filter(Boolean);
  return [line([run(`Câu ${number}${points}. `, true), ...runs(`${answer}. `, true), ...(lines.length ? runs(lines[0]) : [])], { after: 40 }), ...lines.slice(1).map(text => line(runs(text), { after: 40, left: 284 })), ...(q.rubric ?? []).map(r => line(runs(`– ${r.text} (${vi(r.points)} điểm)`), { after: 40, left: 284 }))];
}
/** Bảng tra nhanh đáp án trắc nghiệm, mỗi hàng tối đa mười câu. */
const answerTables = (list: { q: UnifiedQuestion; number: number }[]) => Array.from({ length: Math.ceil(list.length / 10) }, (_, r) => list.slice(r * 10, r * 10 + 10)).flatMap(row => {
  const widths = [1000, ...row.map(() => 860)];
  return [table(widths, [new TableRow({ children: [cell("Câu", { width: 1000, head: true }), ...row.map(x => cell(String(x.number), { width: 860, head: true }))] }), new TableRow({ children: [cell("Đáp án", { width: 1000, head: true }), ...row.map(x => cell(letter(x.q.answer!), { width: 860, bold: true, center: true, size: 22 }))] })]), line([], { after: 80 })];
});

export async function unifiedExamDocx(matrix: ExamMatrixSpec, versions: Version[], images: Images, teacher = false) {
  const { total } = validateExamMatrix(matrix);
  const sections = versions.map(version => {
    const numbered = version.questions.map((q, i) => ({ q: validateUnifiedQuestion(q), number: i + 1 })), parts = KINDS.map(kind => numbered.filter(x => x.q.kind === kind)).filter(list => list.length);
    const children: (Paragraph | Table)[] = [line([run(teacher ? "Đáp án và hướng dẫn chấm" : matrix.title, true, 28)], { center: true, after: 30 }),
      line([run(teacher ? `${matrix.title}. Mã đề ${version.code}. Tổng ${vi(total)} điểm.` : `Môn Vật lí 12. Thời gian làm bài ${matrix.minutes} phút. Mã đề ${version.code}.`)], { center: true, after: 100 }),
      ...(teacher ? [] : [line([run(`Họ và tên: ${DOTS} Lớp: ……………`)], { after: 100 })])];
    parts.forEach((list, index) => {
      const { kind, points } = list[0].q, even = list.every(x => x.q.points === points), range = list.length > 1 ? `Câu ${list[0].number} đến câu ${list.at(-1)!.number}` : `Câu ${list[0].number}`;
      const scoring = teacher && kind === "true_false" && even && points === 1 ? " Đúng 1 ý được 0,1 điểm, 2 ý được 0,25 điểm, 3 ý được 0,5 điểm, cả 4 ý được 1 điểm." : "";
      children.push(line([run(`Phần ${["I", "II", "III", "IV"][index]}. ${PARTS[kind].name}. `, true), run(`${range}${even ? `, mỗi câu ${vi(points)} điểm` : ""}.${scoring}${teacher ? "" : ` ${PARTS[kind].guide}`}`)], { keep: true, before: 120, after: 60 }));
      if (teacher && kind === "choice") children.push(...answerTables(list));
      for (const { q, number } of list) children.push(...(teacher ? answerBody(q, number, even ? "" : ` (${vi(q.points)} điểm)`) : questionBody(q, number, even ? "" : ` (${vi(q.points)} điểm)`, images)));
    });
    if (!teacher) children.push(line([run("Hết", true)], { center: true, before: 120 }));
    const footer = new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ size: 20, children: [`Mã đề ${version.code}, trang `, PageNumber.CURRENT] })] })] });
    return { properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 1000, left: 1134, right: 1134 }, pageNumbers: { start: 1 } } }, footers: { default: footer }, children };
  });
  return Packer.toBlob(new Document({ styles, sections }));
}

/** Ma trận và bản đặc tả theo mẫu ở phụ lục Công văn 7991: mỗi đơn vị kiến thức một hàng, cột theo dạng câu và mức độ. */
export async function matrixSpecificationDocx(matrix: ExamMatrixSpec, questions: UnifiedQuestion[]) {
  const audit = matrixAssessmentSummary(matrix);
  if (audit.incomplete.length) throw new Error(`Bản đặc tả còn thiếu ở dòng ${audit.incomplete.join(", ")}.`);
  if (questions.length !== validateExamMatrix(matrix).count) throw new Error("Tập câu hỏi chưa khớp số câu trong ma trận.");
  // Câu được chọn theo dòng ma trận; số in trong bản đặc tả là số câu của mã đề 101, tức sau khi xếp theo phần.
  const printed = new Map(examOrder(questions).map((q, i) => [q.id, i + 1]));
  let offset = 0;
  const rows = matrix.rows.map(row => ({ row, level: canonicalLevel(row.level)!, numbers: questions.slice(offset, offset += row.count).map(q => {
    if (q.kind !== row.kind || canonicalLevel(q.level) !== canonicalLevel(row.level) || q.points !== row.points) throw new Error(`Câu ${printed.get(q.id)} không khớp dòng ma trận.`);
    return printed.get(q.id)!;
  }) }));
  const keyOf = (r: MatrixRow) => JSON.stringify([r.chapter, r.topic, r.contentUnit]), groups = [...new Set(matrix.rows.map(keyOf))].sort((a, b) => a.localeCompare(b, "vi", { numeric: true })).map(key => rows.filter(x => keyOf(x.row) === key));
  const combos = KINDS.flatMap(kind => EVALUATION_LEVELS.map(level => ({ kind, level }))), sum = (list: typeof rows, points = false) => list.reduce((n, x) => n + x.row.count * (points ? x.row.points : 1), 0), show = (value: number) => value ? vi(value) : "";
  const at = (list: typeof rows, kind: QuestionKind | null, level: string | null) => list.filter(x => (!kind || x.row.kind === kind) && (!level || x.level === level));
  const unit = (list: typeof rows) => { const { topic, contentUnit } = list[0].row; return `${topic.replace(/^B(\d+)$/, "Bài $1")}. ${contentUnit}`; };
  const headers = (left: [string, number][], narrow: number, right: [string, number][]) => [
    new TableRow({ tableHeader: true, cantSplit: true, children: [...left.map(([name, width]) => cell(name, { width, head: true, rowSpan: 2 })), ...KINDS.map(kind => cell(PARTS[kind].short, { width: narrow * 3, head: true, columnSpan: 3 })), ...right.map(([name, width], i) => cell(name, i ? { width, head: true, rowSpan: 2 } : { width, head: true, columnSpan: 3 }))] }),
    new TableRow({ tableHeader: true, cantSplit: true, children: [...combos.map(c => cell(c.level, { width: narrow, head: true, size: 17 })), ...(right.length ? EVALUATION_LEVELS.map(level => cell(level, { width: narrow, head: true, size: 17 })) : [])] }),
  ];
  const N = 590, summary: [string, number][] = [["TT", 450], ["Chủ đề", 1500], ["Nội dung, đơn vị kiến thức", 3338]], label = summary.reduce((n, [, w]) => n + w, 0), c = (text: string, width = N, bold = false) => cell(text, { width, bold, center: true });
  const matrixTable = table([...summary.map(([, w]) => w), ...Array(15).fill(N), 1000], [...headers(summary, N, [["Tổng", N * 3], ["Tỉ lệ % điểm", 1000]]),
    ...groups.map((list, i) => new TableRow({ cantSplit: true, children: [c(String(i + 1), 450), cell(list[0].row.chapter!, { width: 1500 }), cell(unit(list), { width: 3338 }), ...combos.map(x => c(show(sum(at(list, x.kind, x.level))))), ...EVALUATION_LEVELS.map(level => c(show(sum(at(list, null, level))))), c(vi(sum(list, true) / audit.total * 100), 1000)] })),
    new TableRow({ cantSplit: true, children: [cell("Tổng số câu", { width: label, bold: true, columnSpan: 3 }), ...combos.map(x => c(show(sum(at(rows, x.kind, x.level))), N, true)), ...EVALUATION_LEVELS.map(level => c(show(sum(at(rows, null, level))), N, true)), c(vi(sum(rows)), 1000, true)] }),
    new TableRow({ cantSplit: true, children: [cell("Tổng số điểm", { width: label, bold: true, columnSpan: 3 }), ...combos.map(x => c(show(sum(at(rows, x.kind, x.level), true)))), ...EVALUATION_LEVELS.map(level => c(show(audit.levelPoints[level]))), c(vi(audit.total), 1000)] }),
    new TableRow({ cantSplit: true, children: [cell("Tỉ lệ % điểm", { width: label, bold: true, columnSpan: 3 }), ...KINDS.map(kind => cell(vi(audit.kindPercent[kind]), { width: N * 3, columnSpan: 3, center: true })), ...EVALUATION_LEVELS.map(level => c(vi(audit.levelPercent[level]))), c("100", 1000)] })]);
  const M = 560, left: [string, number][] = [["TT", 450], ["Nội dung, đơn vị kiến thức", 2100], ["Yêu cầu cần đạt và năng lực", 5868]];
  const requirements = (list: typeof rows) => EVALUATION_LEVELS.flatMap(level => {
    const same = at(list, null, level); if (!same.length) return [];
    // Mỗi yêu cầu cần đạt là một câu; cùng mức độ mà trùng thì chỉ ghi một lần.
    const texts = [...new Set(same.flatMap(x => x.row.requirement!.replace(/\.\s+(?=\p{Lu})/gu, ".\n").split("\n")))], skills = [...new Set(same.map(x => x.row.competency!))];
    return [[run(`${level}: `, true, 20), ...runs(texts.join(" "), false, 20), run(` (${skills.join("; ")})`, false, 20)]];
  });
  const specTable = table([...left.map(([, w]) => w), ...Array(12).fill(M)], [...headers(left, M, []), ...groups.map((list, i) => new TableRow({ cantSplit: true, children: [c(String(i + 1), 450), cell(unit(list), { width: 2100 }), cell(requirements(list), { width: 5868 }), ...combos.map(x => c(at(list, x.kind, x.level).flatMap(y => y.numbers).sort((a, b) => a - b).join(", "), M))] }))]);
  const heading = (text: string) => [line([run(text, true, 28)], { center: true, after: 30 }), line([run(`${matrix.title}. Vật lí 12, ${matrix.minutes} phút, ${vi(audit.total)} điểm, mã đề 101.`)], { center: true, after: 120 })];
  const page = { size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE }, margin: { top: 850, bottom: 850, left: 850, right: 850 } };
  return Packer.toBlob(new Document({ styles, sections: [
    { properties: { page }, children: [...heading("Ma trận đề kiểm tra"), matrixTable, line([run("Bảng tham khảo cấu trúc ở phụ lục Công văn 7991/BGDĐT-GDTrH ngày 17/12/2024. Thầy cô đối chiếu với kế hoạch kiểm tra của trường.", false, 22)], { before: 120 })] },
    { properties: { page }, children: [...heading("Bản đặc tả đề kiểm tra"), specTable, line([run("Số trong ô là số câu của mã đề 101. Thầy cô đọc lại yêu cầu cần đạt và mức độ của từng câu trước khi dùng.", false, 22)], { before: 120 })] },
  ] }));
}
