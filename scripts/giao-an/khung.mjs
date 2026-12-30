/** Khung trình bày chung cho mọi tệp Word: khổ A4, lề và phông theo Nghị định 30/2020/NĐ-CP. */
import { readFileSync } from "node:fs";
import { AlignmentType, BorderStyle, Document, Footer, HeadingLevel, ImageRun, LeaderType, LevelFormat, Packer, PageNumber, Paragraph, ShadingType, TabStopType, Table, TableCell, TableRow, TextRun, VerticalAlign, WidthType } from "docx";

const FONT = "Times New Roman", CM = 567;
export const WIDTH = 16.5; // bề rộng phần chữ, cm
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻", SUB = "₀₁₂₃₄₅₆₇₈₉₊₋", PLAIN = "0123456789+−";
/** Không để dòng ngắt giữa một số (5 730), giữa số và đơn vị (180 s) hoặc giữa hai vế một đẳng thức ngắn (Z = 79). */
const lienSo = text => text.replace(/([A-Za-zλ]) = (?=\d)/g, "$1\u00A0=\u00A0").replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00A0").replace(/(\d) (?=(?:s|Bq|MeV|MW|MJ|J|amu|fm|kg|g|m|cm|mm|C|%|năm|giờ|phút|ngày|giây|tấn)(?![\p{L}\d]))/gu, "$1\u00A0");
/** Chữ có đánh dấu: **đậm**, //nghiêng//, ^(trên), _(dưới), \\_ là gạch dưới thật. Chỉ số Unicode đổi thành chỉ số thật để in rõ. */
export function runs(text, base = {}) {
  const out = []; let bold = false, italics = false;
  const push = (t, extra = {}) => { if (t) out.push(new TextRun({ text: t.replaceAll("\uE000", "_"), font: FONT, ...base, ...(bold ? { bold: true } : {}), ...(italics ? { italics: true } : {}), ...extra })); };
  for (const piece of lienSo(String(text)).replaceAll("\\_", "\uE000").split(/(\*\*|(?<!:)\/\/|\^\([^)]*\)|_\([^)]*\)|ᴬ|(?<=[A-Za-z\u1D2C])_(?:lkr|lk|[A-Za-z])(?![A-Za-z])|[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+|[₀₁₂₃₄₅₆₇₈₉₊₋]+)/)) {
    if (piece === "**") bold = !bold;
    else if (piece === "//") italics = !italics;
    else if (/^\^\(/.test(piece)) push(piece.slice(2, -1).replaceAll("–", "−"), { superScript: true });
    else if (/^_\(/.test(piece)) push(piece.slice(2, -1), { subScript: true });
    else if (piece === "ᴬ") push("A", { superScript: true });
    else if (/^_[A-Za-z]/.test(piece)) push(piece.slice(1), { subScript: true });
    else if (piece && SUP.includes(piece[0])) push([...piece].map(c => PLAIN[SUP.indexOf(c)]).join(""), { superScript: true });
    else if (piece && SUB.includes(piece[0])) push([...piece].map(c => PLAIN[SUB.indexOf(c)]).join(""), { subScript: true });
    else push(piece);
  }
  return out;
}
const pt = n => n * 2;
export const p = (text, { size = 13, align, before = 0, after = 100, indent = 0, first = 0, keep = false, color, bold, line = 276 } = {}) => new Paragraph({ children: runs(text, { size: pt(size), ...(color ? { color } : {}), ...(bold ? { bold: true } : {}) }), alignment: align === "center" ? AlignmentType.CENTER : align === "right" ? AlignmentType.RIGHT : align === "both" ? AlignmentType.JUSTIFIED : undefined, spacing: { before, after, line }, indent: indent || first ? { left: Math.round(indent * CM), firstLine: Math.round(first * CM) } : undefined, keepNext: keep, keepLines: keep });
const heading = (level, size, before, after, extra = {}) => text => new Paragraph({ heading: level, children: runs(text, { size: pt(size), bold: true, color: "000000", ...extra }), spacing: { before, after }, keepNext: true, keepLines: true });
export const h1 = heading(HeadingLevel.HEADING_1, 14, 300, 120);
export const h2 = heading(HeadingLevel.HEADING_2, 13, 240, 100);
export const h3 = heading(HeadingLevel.HEADING_3, 13, 180, 80, { italics: true });
export const title = (text, size = 16) => p(`**${text}**`, { size, align: "center", after: 60 });
export const list = (items, { size = 13, numbered = false, ref } = {}) => items.map(text => new Paragraph({ children: runs(text, { size: pt(size) }), numbering: { reference: numbered ? ref ?? "so" : "gach", level: 0 }, spacing: { after: 60, line: 268 } }));
export const lines = (n, { size = 13, width = WIDTH } = {}) => Array.from({ length: n }, () => new Paragraph({ children: [new TextRun({ text: "\t", font: FONT, size: pt(size), color: "808080" })], tabStops: [{ type: TabStopType.RIGHT, position: Math.round(width * CM), leader: LeaderType.DOT }], spacing: { after: 40, line: 330 } }));
/** Sang trang mới bằng một đoạn cao 1 điểm, để phiếu vừa kín trang không sinh ra trang trắng. */
export const pageBreak = () => new Paragraph({ children: [], pageBreakBefore: true, run: { size: 2 }, spacing: { before: 0, after: 0, line: 20, lineRule: "exact" } });
export const gap = (after = 120) => new Paragraph({ children: [], run: { size: 2 }, spacing: { before: 0, after, line: 20, lineRule: "exact" } });

const LINE = { style: BorderStyle.SINGLE, size: 4, color: "7F8C89" }, NONE = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
/** Nội dung ô: chuỗi, danh sách chuỗi (dòng bắt đầu bằng "- " thành gạch đầu dòng) hoặc phần tử Word. */
function cellBody(value, size, align, bold, keepNext = false) {
  const items = Array.isArray(value) ? value : [value];
  return items.map(item => typeof item !== "string" ? item : item.startsWith("- ")
    ? new Paragraph({ children: runs(item.slice(2), { size: pt(size), ...(bold ? { bold: true } : {}) }), numbering: { reference: "o", level: 0 }, keepNext, spacing: { after: 30, line: 250 } })
    : new Paragraph({ children: runs(item, { size: pt(size), ...(bold ? { bold: true } : {}) }), alignment: align === "center" ? AlignmentType.CENTER : undefined, keepNext, spacing: { after: 40, line: 250 } }));
}
/** widths tính bằng cm. rows[0] là hàng tiêu đề nếu head = true. center: chỉ số cột căn giữa.
 *  Ô gộp ngang: { span: số cột, text }. Ô gộp dọc: { down: số hàng, text }, các hàng bên dưới để null ở cột ấy. */
export function table(widths, rows, { head = true, size = 12, center = [], shade = {}, borders = true, fixedHeight, split = false, together = false, middle = false, pad = [60, 40] } = {}) {
  const cols = widths.map(w => Math.round(w * CM)), total = cols.reduce((a, b) => a + b, 0);
  return new Table({ width: { size: total, type: WidthType.DXA }, columnWidths: cols, borders: borders ? undefined : { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE },
    rows: rows.map((row, r) => { let c = 0; return new TableRow({ tableHeader: head && r === 0, cantSplit: !split || (head && r === 0), ...(fixedHeight && (r || !head) ? { height: { value: Math.round(fixedHeight * CM), rule: "atLeast" } } : {}), children: row.flatMap(cell => { if (cell === null) { c += 1; return []; } const down = cell && typeof cell === "object" && !Array.isArray(cell) && "down" in cell ? cell.down : undefined, wide = cell && typeof cell === "object" && !Array.isArray(cell) && "span" in cell, span = wide ? cell.span : 1, value = wide || down ? cell.text : cell, start = c; c += span; const isHead = head && r === 0, fill = isHead ? "DDE5E2" : wide && cell.fill ? cell.fill : shade[start]; const b = borders ? LINE : NONE;
      return new TableCell({ columnSpan: span > 1 ? span : undefined, rowSpan: down, width: { size: cols.slice(start, start + span).reduce((a, x) => a + x, 0), type: WidthType.DXA }, borders: { top: b, bottom: b, left: b, right: b }, margins: { top: pad[0], bottom: pad[1], left: 90, right: 90 }, verticalAlign: isHead || middle ? VerticalAlign.CENTER : VerticalAlign.TOP, shading: fill ? { type: ShadingType.CLEAR, color: "auto", fill } : undefined, children: cellBody(value, size, isHead || center.includes(start) || (wide && cell.center) ? "center" : undefined, isHead || (wide && cell.bold), (together && r < rows.length - 1) || (row.length === 1 && r < rows.length - 1)) }); }) }); }) });
}
/** Khung một ô, dùng cho phiếu dặn dò, phần dẫn bài tập. */
export function box(heading, body, { fill = "F4F6F5", size = 13, split = true } = {}) {
  return table([WIDTH], [[[...(heading ? [new Paragraph({ children: runs(`**${heading}**`, { size: pt(size) }), alignment: AlignmentType.CENTER, spacing: { before: 40, after: 80 } })] : []), ...cellBody(body, size)]]], { head: false, shade: { 0: fill }, split });
}
const anh = (src, widthCm, ratio, alt) => new ImageRun({ type: Buffer.isBuffer(src) || /\.jpe?g$/.test(src) ? "jpg" : "png", data: Buffer.isBuffer(src) ? src : readFileSync(src), transformation: { width: Math.round(widthCm * 37.8), height: Math.round(widthCm * 37.8 * ratio) }, altText: { title: alt, description: alt, name: alt } });
/** src: đường dẫn tệp png, jpg, hoặc dữ liệu jpg đã đọc sẵn. */
export function image(src, widthCm, ratio, { align = "center", alt = "" } = {}) {
  return new Paragraph({ alignment: align === "center" ? AlignmentType.CENTER : undefined, spacing: { before: 60, after: 80 }, keepNext: false, children: [anh(src, widthCm, ratio, alt)] });
}
/** Nhiều hình nhỏ trên một dòng. items: [dữ liệu, lời mô tả]. */
export const imageRow = (items, widthCm, ratio) => new Paragraph({ spacing: { before: 30, after: 40 }, children: items.flatMap(([src, alt], i) => [...(i ? [new TextRun({ text: "  ", size: 8 })] : []), anh(src, widthCm, ratio, alt)]) });
/** Đầu phiếu. who: "canhan", "nhom", "gv" (người quan sát, giáo viên) hoặc "khaosat" (phiếu không ghi tên, lớp). */
export const sheet = (code, name, who = "canhan") => [table([3.4, 13.1], [[`**PHIẾU ${code}**`, [`**${name}**`, who === "nhom" ? "Lớp: ………   Nhóm: ………   Mã số: ………………………" : who === "khaosat" ? "Số phiếu: ………   Ngày: ……………" : who === "gv" ? "Lớp: ………   Ngày: ……………" : "Mã số: ………   Lớp: ………   Ngày: ……………"]]], { head: false, size: 13, center: [0], shade: { 0: "DDE5E2" } }), gap(100)];
export const caption = text => p(`//${text}//`, { size: 12, align: "center", after: 140 });

/** Kiểu của các dòng mục lục: số trang canh phải, chấm dẫn. */
const tocStyle = (level, left, bold, before) => ({ id: `TOC${level}`, name: `toc ${level}`, basedOn: "Normal", next: "Normal", run: { font: FONT, size: 24, bold, color: "000000" }, paragraph: { indent: { left, right: 500 }, spacing: { before, after: 20, line: 252 }, tabStops: [{ type: TabStopType.RIGHT, position: Math.round(WIDTH * CM), leader: LeaderType.DOT }] } });
/** margin: lề riêng tính bằng cm (trên, dưới, trái, phải, chân trang). creator: để trống khi cần bản ẩn danh. */
export async function write(children, { footer, titleText, margin, creator = "Nhóm đề tài Vật lí hạt nhân 12" }) {
  const le = margin ?? { top: 2, bottom: 2, left: 3, right: 1.5, footer: .9 }, cm = n => Math.round(n * CM), rong = 21 - le.left - le.right;
  const bullet = (reference, left, hanging, text) => ({ reference, levels: [{ level: 0, format: LevelFormat.BULLET, text, alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left, hanging } }, run: { font: FONT } } }] });
  const number = reference => ({ reference, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 460, hanging: 360 } } } }] });
  const base = size => ({ run: { font: FONT, size: pt(size), bold: true, color: "000000" }, paragraph: { spacing: { before: 200, after: 100 }, keepNext: true } });
  const doc = new Document({
    title: titleText, creator, lastModifiedBy: creator, description: titleText,
    styles: { default: { document: { run: { font: FONT, size: 26 } }, heading1: base(14), heading2: base(13), heading3: base(13) }, paragraphStyles: [tocStyle(1, 0, true, 70), tocStyle(2, 340, false, 0)] },
    numbering: { config: [bullet("gach", 460, 260, "–"), bullet("o", 190, 170, "–"), ...["so", "so2", "so3", "so4", "so5", "so6", "so7", "so8", "so9", "so10", "so11", "so12"].map(number)] },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: cm(le.top), bottom: cm(le.bottom), left: cm(le.left), right: cm(le.right), footer: cm(le.footer), ...(le.header ? { header: cm(le.header) } : {}) } } },
      footers: { default: new Footer({ children: [new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: cm(rong) }], children: [new TextRun({ text: footer, font: FONT, size: 20, color: "555555" }), new TextRun({ font: FONT, size: 20, color: "555555", children: ["\t", PageNumber.CURRENT, "/", PageNumber.TOTAL_PAGES] })] })] }) }, children: children.flat(Infinity) }],
  });
  return Packer.toBuffer(doc);
}
