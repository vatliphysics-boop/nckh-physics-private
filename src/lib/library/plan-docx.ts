import type { Document, ParagraphChild } from "docx";
import { pieces } from "@/lib/lesson/markup";
import { STAGES } from "@/lib/lesson/types";
import { cellText, columnDigits, type Item } from "./items";
import { kindName, kindUse, LEVELS, TOPICS, type Entry } from "./kinds";
import { isModel, MODELS, stepOf } from "./models";
import { formsIn } from "./bank";
import { blocksOf, kindIdOf, minutesOf, STAGE_IDS, type Pick, type Plan } from "./plan";
import { linesOf } from "./text";
import { tuGoc } from "@/lib/goc-web";

export type Picture = { data: ArrayBuffer; width: number; height: number };
export type Sheet = { entry: Entry; item?: Item; minutes: number; picture?: Picture };
/** Bản học sinh là phiếu có chỗ viết. Bản giáo viên có thêm đáp án, số phút, trang sách và cách dùng. */
export async function planDocx(plan: Plan, sheets: Map<string, Sheet>, teacher: boolean, origin = ""): Promise<Document> {
  const { AlignmentType, BorderStyle, Document, ExternalHyperlink, HeadingLevel, ImageRun, Paragraph, ShadingType, TabStopType, Table, TableCell, TableRow, TextRun, WidthType } = await import("docx");
  const FONT = "Times New Roman", CM = 567, WIDE = 16.5, line = { style: BorderStyle.SINGLE, size: 4, color: "7F8C89" };
  const runs = (text: string, { bold = false, italics = false, size = 26 } = {}): ParagraphChild[] => pieces(text).map(x => new TextRun({ text: x.text, font: FONT, size, bold, italics, superScript: x.as === "sup", subScript: x.as === "sub" }));
  const p = (text: string, { bold = false, italics = false, size = 26, center = false, after = 80, before = 0, keep = false, indent = 0 } = {}) => new Paragraph({ children: runs(text, { bold, italics, size }), alignment: center ? AlignmentType.CENTER : undefined, keepNext: keep, spacing: { before, after, line: 276 }, indent: indent ? { left: Math.round(indent * CM) } : undefined });
  const write = () => new Paragraph({ children: [new TextRun({ text: "\t", font: FONT })], tabStops: [{ type: TabStopType.RIGHT, position: Math.round(WIDE * CM), leader: "dot" }], spacing: { before: 60, after: 60, line: 320 } });
  const cell = (text: string, width: number, head = false, right = false) => new TableCell({ width: { size: Math.round(width * CM), type: WidthType.DXA }, borders: { top: line, bottom: line, left: line, right: line }, margins: { top: 40, bottom: 30, left: 80, right: 80 }, shading: head ? { type: ShadingType.CLEAR, color: "auto", fill: "E1E7F3" } : undefined, children: [new Paragraph({ children: runs(text, { bold: head, size: 24 }), alignment: right ? AlignmentType.RIGHT : undefined })] });
  const boxed = (texts: string[]) => new Table({ width: { size: Math.round(WIDE * CM), type: WidthType.DXA }, columnWidths: [Math.round(WIDE * CM)], rows: [new TableRow({ children: [new TableCell({ width: { size: Math.round(WIDE * CM), type: WidthType.DXA }, borders: { top: line, bottom: line, left: line, right: line }, margins: { top: 70, bottom: 50, left: 120, right: 120 }, shading: { type: ShadingType.CLEAR, color: "auto", fill: "E9F4EE" }, children: texts.map(text => p(text, { size: 24, after: 30 })) })] })] });
  const picture = (image: Picture, wide: number) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 80 }, children: [new ImageRun({ type: "png", data: image.data, transformation: { width: Math.round(wide * 37.8), height: Math.round(wide * 37.8 * image.height / image.width) } })] });

  let order = 0;
  const show = ({ entry, item, minutes, picture: image }: Sheet, inSet = false) => {
    const number = ++order, secret = !teacher && entry.kind === "l";
    const title = "ndsp".includes(entry.kind) || (!teacher && entry.kind === "k") ? "" : secret ? "Tìm lỗi trong lời giải" : entry.title;
    const head = [`${number}.`, title || (teacher ? kindName(entry) : "")].filter(Boolean).join(" "), out: (InstanceType<typeof Paragraph> | InstanceType<typeof Table>)[] = [];
    /* Câu hỏi trong bộ: số thứ tự đứng liền câu hỏi như trong đề, khỏi thêm một dòng tên dạng. */
    const plain = teacher && inSet && !title, details = p([`${kindName(entry)}, ${entry.id.startsWith("q") ? "thầy cô tự soạn" : `mã ${entry.id}`}`, entry.topic && TOPICS[entry.topic].name, entry.level && `Mức ${LEVELS[entry.level]}`, item && item.trang > 0 && `SGK trang ${item.trang}`, plain && `${minutes} phút`].filter(Boolean).join(". ") + (inSet ? "." : `. ${kindUse(entry)}`), { italics: true, size: 23, after: 50 });
    if (teacher && !plain) out.push(p(`${head} (${minutes} phút)`, { bold: true, before: 160, after: 30, keep: true }), details);
    if (!item) {
      if (!teacher) out.push(p(head, { bold: true, before: 160, after: 40, keep: true }));
      if (entry.about) out.push(p(entry.about));
      if (entry.href) { const link = /^https?:/.test(entry.href) ? entry.href : `${origin}${tuGoc(entry.href)}`; out.push(new Paragraph({ spacing: { after: 80 }, children: [new ExternalHyperlink({ link, children: [new TextRun({ text: link, font: FONT, size: 23, color: "1F5FAE", underline: {} })] })] })); }
      return out;
    }
    const lines = linesOf(item), given = lines.filter(l => !l.answer), answers = lines.filter(l => l.answer).map(l => l.text);
    /* Phiếu học sinh: câu hỏi đứng liền sau số thứ tự, không có tên món. */
    if (!teacher || plain) { if (title) out.push(p(head, { bold: true, before: 160, after: 40, keep: true })); else { const first = given.shift()!; out.push(new Paragraph({ keepNext: true, spacing: { before: 160, after: plain ? 20 : 60, line: 276 }, children: [...runs(`${number}. `, { bold: true }), ...runs(first.text)] })); } if (plain) out.push(details); }
    if (item.loai === "h" && image) out.push(picture(image, 4));
    if ((item.loai === "i" || item.loai === "y") && image) out.push(picture(image, 12));
    if ("ndsf".includes(item.loai) && image) out.push(picture(image, 10));
    if (item.loai === "b") {
      const digits = item.cot.map((_, c) => columnDigits(item.hang.map(row => row[c]))), size = Math.min(WIDE / item.cot.length, item.cot.length === 2 ? 6 : 5.5), widths = item.cot.map(() => size);
      out.push(p(item.nguon, { italics: true, size: 23, after: 60 }));
      out.push(new Table({ alignment: AlignmentType.CENTER, width: { size: Math.round(size * item.cot.length * CM), type: WidthType.DXA }, columnWidths: widths.map(w => Math.round(w * CM)), rows: [item.cot, ...item.hang].map((row, r) => new TableRow({ tableHeader: r === 0, cantSplit: true, children: row.map((v, c) => cell(r ? cellText(v, digits[c]) : String(v), widths[c], r === 0, r > 0 && typeof v === "number")) })) }), p("", { size: 12, after: 40 }));
      if (image) out.push(picture(image, 13));
      item.hoi.forEach((ask, i) => out.push(p(`${"abcdef"[i]}) ${ask}`, { after: 40 }), ...(teacher ? [] : [write()])));
    } else for (const [i, l] of given.entries()) {
      /* Bốn phương án không để rớt sang trang khác với câu hỏi. */
      if (l.as === "write") { if (!teacher) out.push(write()); }
      else out.push(p(l.as === "list" ? `– ${l.text}` : !teacher && item.loai === "d" && l.as === "option" ? `${l.text}  (Đ / S)` : l.text, { keep: "ndj".includes(item.loai) && i < given.length - 1, bold: l.as === "head", center: l.as === "head", indent: l.as === "option" || l.as === "list" ? .6 : 0, after: 50, italics: l.as === "note" }));
    }
    if (teacher && answers.length) out.push(boxed(answers), p("", { size: 10, after: 40 }));
    return out;
  };
  const name = plan.name.trim() || "Bài dạy của tôi", stages = STAGE_IDS.map(id => ({ stage: STAGES.find(s => s.id === id)!, picks: plan.picks.filter(x => x.stage === id) })).filter(x => x.picks.length);
  const h = (text: string) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: runs(text, { bold: true, size: 28 }), spacing: { before: 260, after: 80 }, keepNext: true });
  /* Bài có chia bước: tên bước đứng trên các món của bước. Bản giáo viên kèm việc cần làm. */
  const opening = (pick: Pick, before?: Pick) => { const step = stepOf(plan.kieu, pick); return step && step !== stepOf(plan.kieu, before) ? [p(teacher ? `${step.name}. ${step.how}` : step.name, { bold: !teacher, italics: teacher, size: teacher ? 25 : 27, before: 200, after: 40, keep: true })] : []; };
  const list = (id: string) => sheets.get(id), model = isModel(plan.kieu) ? MODELS[plan.kieu] : null;
  const body = [
    ...(teacher ? [] : [p("Họ tên hoặc mã số: ……………………………………    Lớp: ……………", { size: 25, after: 120 })]),
    p(teacher ? "BÀI DẠY GHÉP TỪ KHO HỌC LIỆU" : "PHIẾU HỌC TẬP", { bold: true, size: 26, center: true, after: 20 }), p(name, { bold: true, size: 32, center: true, after: 120 }),
    ...(teacher ? [
      p(`Vật lí 12, chương Vật lí hạt nhân. Tổng ${minutesOf(plan.picks)} phút, ${plan.picks.length} món.${model ? ` Gợi ý tổ chức theo kiểu ${model.name.toLowerCase()}.` : ""}`, { center: true, after: 120 }),
      new Table({ width: { size: Math.round(WIDE * CM), type: WidthType.DXA }, columnWidths: [1.2, 3, 9.8, 2.5].map(w => Math.round(w * CM)), rows: [["STT", "Giai đoạn", "Món", "Số phút"], ...stages.flatMap(({ stage, picks }) => blocksOf(picks).map(b => [[stage.name, stepOf(plan.kieu, b.picks[0])?.name].filter(Boolean).join(": "), b.set ? `Bộ câu hỏi: ${formsIn(b.picks.map(kindIdOf))}` : list(b.picks[0].id)?.entry.title ?? b.picks[0].id, String(minutesOf(b.picks)), b.picks.length] as const)).reduce<{ at: number; rows: string[][] }>(({ at, rows }, [where, what, long, n]) => ({ at: at + n, rows: [...rows, [n > 1 ? `${at + 1}–${at + n}` : String(at + 1), where, what, long]] }), { at: 0, rows: [] }).rows].map((row, r) => new TableRow({ tableHeader: r === 0, cantSplit: true, children: row.map((v, c) => cell(v, [1.2, 3, 9.8, 2.5][c], r === 0)) })) }), p("", { size: 12 }),
    ] : []),
    ...stages.flatMap(({ stage, picks }) => [...(teacher || stages.length > 1 ? [h(teacher ? `${stage.name}: ${minutesOf(picks)} phút` : stage.name)] : []), ...(teacher && model && !picks.some(x => x.step !== undefined) ? model.steps.filter(s => s.stage === stage.id).map(s => p(`${s.name}. ${s.how}`, { italics: true, size: 24, after: 40, keep: true })) : []), ...blocksOf(picks).flatMap((b, i, blocks) => [...opening(b.picks[0], blocks[i - 1]?.picks[0]), ...(b.set ? [p(teacher ? `Bộ câu hỏi: ${b.picks.length} câu, ${minutesOf(b.picks)} phút` : `Bộ câu hỏi: ${b.picks.length} câu`, { bold: true, size: 27, before: 200, after: 30, keep: true })] : []), ...b.picks.flatMap(x => { const sheet = list(x.id); return sheet ? show(sheet, b.set) : []; })])]),
  ];
  return new Document({
    creator: "Vật lí hạt nhân 12", title: name, styles: { default: { document: { run: { font: FONT, size: 26 } }, heading1: { run: { font: FONT, size: 28, bold: true, color: "000000" }, paragraph: { spacing: { before: 260, after: 80 }, keepNext: true } } } },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 2 * CM, bottom: 2 * CM, left: Math.round(2.5 * CM), right: 2 * CM } } }, children: body }],
  });
}
