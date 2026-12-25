import type { Document, ParagraphChild } from "docx";
import { CHOT } from "@/data/lessons/chot";
import { pieces } from "./markup";
import { OUTCOMES, type OutcomeId } from "./outcomes";
import type { Block, Lesson, LessonCode } from "./types";

/** Chỗ đặt một hoạt động trong kế hoạch: trước giờ, tiết 1–3, sau giờ. */
export type Place = "truoc" | "t1" | "t2" | "t3" | "sau";
export type PlanItem = { id: string; title: string; minutes: number; place: Place; lead: string; product: string; teacher: string; answers: string[]; yc: OutcomeId[]; own?: boolean };
export type PlanInfo = { school: string; teacher: string; klass: string; date: string; note: string; paper: boolean; answers: boolean };
export const PERIOD_MINUTES = 45;
export const placesOf = (lesson: Lesson): { id: Place; name: string }[] => [
  { id: "truoc", name: "Trước giờ" },
  ...Array.from({ length: lesson.periods }, (_, i) => ({ id: `t${i + 1}` as Place, name: lesson.periods > 1 ? `Tiết ${i + 1}` : "Trên lớp" })),
  { id: "sau", name: "Sau giờ" },
];

const letter = (index: number) => "ABCD"[index];
/** Đáp án ngắn của một hoạt động, để giáo viên có ngay trong bản in. */
export function answersOf(block: Block): string[] {
  switch (block.type) {
    case "video": return block.checkpoints.map((q, i) => `Điểm dừng ${i + 1}: ${q.options[q.answer]}.`);
    case "quiz": return [block.items.map((q, i) => `${i + 1}${letter(q.answer)}`).join(", ") + "."];
    case "exercises": return block.items.map(q => `${q.title}: ${String(q.answer).replace(".", ",")} ${q.unit}. ${q.solution}`.replace(/ \. /, ". "));
    case "sort": return block.bins.map(bin => `${bin.label}: ${block.cards.filter(c => c.bin === bin.id).map(c => c.text).join("; ")}.`);
    case "cases": return block.items.map((q, i) => `Tình huống ${i + 1}: ${q.options[q.answer]}. ${q.explain}`);
    case "branch": return block.nodes.map(n => `${n.skill}: ${n.first.options[n.first.answer]}; câu thử lại: ${n.second.options[n.second.answer]}.`);
    default: return [];
  }
}
/** Phần chốt kiến thức của các hoạt động trên lớp mà giáo viên giữ lại, cùng câu chữ với nút Chốt kiến thức trên web. */
export function keyPoints(lesson: Lesson, items: PlanItem[]) {
  const seen = new Set<string>();
  return items.flatMap(item => {
    const act = lesson.blocks.find(b => b.id === item.id && b.stage === "trong")?.act, lines = act ? CHOT[lesson.code][act] : undefined;
    if (!act || !lines || seen.has(act)) return [];
    seen.add(act);
    return [{ title: item.title, lines }];
  });
}
export const defaultItems = (lesson: Lesson): PlanItem[] => lesson.blocks.filter(b => !b.extra).map(b => ({
  id: b.id, title: b.title, minutes: b.minutes, place: b.stage === "trong" ? `t${b.period ?? 1}` as Place : b.stage, lead: b.lead, product: b.product, teacher: b.teacher, answers: answersOf(b), yc: b.yc,
}));

/** Cách làm khi thiếu máy hoặc mất mạng, trùng với phụ lục của từng giáo án. */
export const PAPER_WAYS: Record<LessonCode, string> = {
  B21: "Thay mô phỏng bắn hạt α bằng trò Hộp bí mật: úp hộp giấy lên một vật, lăn viên bi vào các phía rồi đoán hình vật. Dựng hạt nhân bằng hạt đậu hai màu.",
  B22: "Đọc năng lượng liên kết riêng trên Hình 22.3 của sách hoặc hình in trong phiếu học tập số 2. Phản ứng dây chuyền: xếp domino, mỗi quân làm đổ hai quân.",
  B23: "Thay mô phỏng bằng tung đồng xu hoặc bìa hai màu: mặt ngửa là đã phân rã, mỗi lần tung là một chu kì bán rã. Bảng số liệu mười nhóm có sẵn trong phiếu dự phòng.",
  B24: "Dùng sơ đồ nhà máy in trong phiếu học tập số 1. Sơ đồ tư duy vẽ trên giấy A3.",
  B25: "Vẽ đồ thị trên lưới có sẵn trong phiếu học tập số 1. Giáo viên đọc câu hỏi trò chơi từ phụ lục giáo án, kẻ bảng điểm.",
};

/** Bản kế hoạch rút gọn, ba đến bốn trang, tạo ngay trên máy của giáo viên. */
export async function planDocument(lesson: Lesson, items: PlanItem[], info: PlanInfo): Promise<Document> {
  const { AlignmentType, BorderStyle, Document, HeadingLevel, Paragraph, ShadingType, Table, TableCell, TableRow, TextRun, WidthType } = await import("docx");
  const FONT = "Times New Roman", CM = 567, dots = "…………………………";
  const runs = (text: string, bold = false, size = 26): ParagraphChild[] => pieces(text).map(x => new TextRun({ text: x.text, font: FONT, size, bold, superScript: x.as === "sup", subScript: x.as === "sub" }));
  const p = (text: string, { bold = false, size = 26, center = false, after = 80, keep = false } = {}) => new Paragraph({ children: runs(text, bold, size), alignment: center ? AlignmentType.CENTER : undefined, keepNext: keep, spacing: { after, line: 276 } });
  const h = (text: string) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: runs(text, true, 27), spacing: { before: 220, after: 100 }, keepNext: true });
  const li = (text: string, size = 26) => new Paragraph({ children: runs(text, false, size), numbering: { reference: "gach", level: 0 }, spacing: { after: 50, line: 264 } });
  const line = { style: BorderStyle.SINGLE, size: 4, color: "7F8C89" };
  const cell = (body: string, width: number, head = false, bold = false) => new TableCell({ width: { size: Math.round(width * CM), type: WidthType.DXA }, borders: { top: line, bottom: line, left: line, right: line }, margins: { top: 60, bottom: 40, left: 90, right: 90 }, shading: head ? { type: ShadingType.CLEAR, color: "auto", fill: "DDE5E2" } : undefined, children: [new Paragraph({ children: runs(body, head || bold, 23), alignment: head ? AlignmentType.CENTER : undefined, spacing: { after: 20, line: 250 } })] });
  const table = (widths: number[], rows: string[][]) => new Table({ width: { size: Math.round(widths.reduce((a, b) => a + b, 0) * CM), type: WidthType.DXA }, columnWidths: widths.map(w => Math.round(w * CM)), rows: rows.map((row, r) => new TableRow({ tableHeader: r === 0, cantSplit: true, children: row.map((body, c) => cell(body, widths[c], r === 0, c === 0)) })) });

  const used = [...new Set(items.flatMap(i => i.yc))].sort((a, b) => Number(a.slice(2)) - Number(b.slice(2)));
  const number = lesson.code.slice(1);
  let order = 0, section = 3;
  const next = (name: string) => h(`${["I", "II", "III", "IV", "V", "VI"][section++]}. ${name}`), notes = keyPoints(lesson, items);
  const parts = placesOf(lesson).map(place => ({ place, list: items.filter(i => i.place === place.id) })).filter(x => x.list.length);
  const body = [
    p(`Trường: ${info.school || dots}    Giáo viên: ${info.teacher || dots}`, { size: 25, after: 20 }), p(`Lớp: ${info.klass || "…………"}    Ngày dạy: ${info.date || "……………"}`, { size: 25, after: 160 }),
    p("KẾ HOẠCH BÀI DẠY", { bold: true, size: 30, center: true, after: 20 }), p(`Bài ${number}. ${lesson.title}`, { bold: true, size: 30, center: true, after: 40 }), p(`SGK Vật lí 12 Kết nối tri thức, trang ${lesson.pages}. ${lesson.periods} tiết.`, { center: true, after: 120 }),
    h("I. Mục tiêu"), p("Yêu cầu cần đạt (Thông tư 32/2018/TT-BGDĐT):", { after: 40 }), ...used.map(id => li(OUTCOMES[id])), p("Học xong, học sinh làm được:", { after: 40 }), ...lesson.goals.map(goal => li(goal)),
    h("II. Chuẩn bị"), li("Giáo viên: máy chiếu, link bài học đã gửi lớp, bảng tổng hợp lớp xem từ tối hôm trước."), li("Học sinh: sách giáo khoa, máy tính cầm tay, điện thoại hoặc máy tính (hai em chung một máy cũng được)."), ...(info.paper ? [li(`Khi thiếu máy hoặc mất mạng: in phiếu giấy của bài. ${PAPER_WAYS[lesson.code]}`)] : []), ...(info.note.trim() ? [li(`Điều kiện lớp: ${info.note.trim()}`)] : []),
    h("III. Tiến trình"),
    ...parts.flatMap(({ place, list }) => [
      p(`${place.name}: ${list.reduce((sum, i) => sum + i.minutes, 0)} phút`, { bold: true, after: 60, keep: true }),
      table([3.8, 5.1, 2.9, 4.7], [["Hoạt động", "Học sinh làm", "Sản phẩm", "Giáo viên chú ý"], ...list.map(i => [`${++order}. ${i.title} (${i.minutes} phút)`, i.lead, i.product, i.teacher])]), p("", { after: 80, size: 12 }),
    ]),
    ...(notes.length ? [next("Chốt kiến thức, học sinh ghi vở"), ...notes.flatMap(n => [p(n.title, { bold: true, size: 24, after: 30, keep: true }), ...n.lines.map(l => li(l, 24))])] : []),
    ...(info.answers && items.some(i => i.answers.length) ? [next("Đáp án"), ...items.filter(i => i.answers.length).flatMap(i => [p(i.title, { bold: true, size: 24, after: 30, keep: true }), ...i.answers.map(a => li(a, 24))])] : []),
    next("Điều chỉnh sau bài dạy"), p(dots.repeat(5)), p(dots.repeat(5)),
  ];
  return new Document({
    creator: "Vật lí hạt nhân 12", title: `Kế hoạch bài dạy bài ${number}`,
    styles: { default: { document: { run: { font: FONT, size: 26 } }, heading1: { run: { font: FONT, size: 27, bold: true, color: "000000" }, paragraph: { spacing: { before: 220, after: 100 }, keepNext: true } } } },
    numbering: { config: [{ reference: "gach", levels: [{ level: 0, format: "bullet", text: "–", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 460, hanging: 260 } }, run: { font: FONT } } }] }] },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 2 * CM, bottom: 2 * CM, left: 3 * CM, right: Math.round(1.5 * CM) } } }, children: body }],
  });
}
