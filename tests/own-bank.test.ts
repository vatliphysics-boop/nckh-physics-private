import test from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import { pieces } from "@/lib/lesson/markup";
import { ownQuestionBank } from "@/lib/lesson/own-bank";
import { matrixCsv, OWN_MATRIX } from "@/lib/lesson/own-matrix";
import { csvRows, matrixFromRows } from "@/lib/exam-matrix-import";
import { examOrder, matrixSpecificationDocx, reorderExam, unifiedExamDocx } from "@/lib/exam-word";
import { assembleMatrixExam, matrixAssessmentSummary, validateUnifiedQuestion } from "@/lib/unified-question-bank";

const bank = ownQuestionBank();
const textsOf = (q: (typeof bank)[number]) => [q.prompt, ...q.options ?? [], ...(q.statements ?? []).flatMap(s => [s.text, s.explanation ?? ""]), q.explanation ?? "", q.answerText ?? ""];
const wordText = async (blob: Blob) => (await (await JSZip.loadAsync(await blob.arrayBuffer())).file("word/document.xml")!.async("string")).replace(/<\/w:p>/g, "\n").replace(/<[^>]+>/g, "");

test("ngân hàng nhóm tự soạn hợp lệ, không lẫn câu chép từ sách, đủ ba dạng của đề", () => {
  for (const q of bank) { validateUnifiedQuestion(q); assert.equal(q.source.book, "Nhóm đề tài tự soạn"); }
  assert.equal(new Set(bank.map(q => q.id)).size, bank.length);
  assert.equal(new Set(bank.map(q => q.prompt)).size, bank.length);
  for (const topic of ["B21", "B22", "B23", "B24", "B25"]) for (const kind of ["choice", "true_false", "numeric"]) assert.ok(bank.filter(q => q.topic === topic && q.kind === kind).length >= 1, `${topic} ${kind}`);
});

test("câu trả lời ngắn đứng riêng vẫn đủ dữ kiện, không nhắc tới câu trước", () => {
  for (const q of bank.filter(q => q.kind === "numeric")) assert.doesNotMatch(q.prompt, /vừa tính|câu trên|bài trước|câu trước|\(bài \d+\)|bản mẫu/, q.id);
  assert.match(bank.find(q => q.id === "nhom-B22-canhatnhan-elkr")!.prompt, /4,00151 amu.*931,5 MeV/);
});

test("kí hiệu trong ngân hàng tách được thành chỉ số, không còn dấu gạch dưới hay dấu mũ thô", () => {
  assert.deepEqual(pieces("²³⁵₉₂U và m_p"), [{ text: "235", as: "sup" }, { text: "92", as: "sub" }, { text: "U và m" }, { text: "p", as: "sub" }]);
  for (const q of bank) for (const text of textsOf(q)) for (const part of pieces(text)) assert.doesNotMatch(part.text, /[_^$ᴬ]/, `${q.id}: ${text}`);
});

test("ma trận mặc định chọn được đủ câu ngay: 18 – 4 – 6 câu, 10 điểm, 40% biết – 30% hiểu – 30% vận dụng", () => {
  for (const seed of ["DE-01", "DE-02", "12A1"]) {
    const exam = assembleMatrixExam(bank, OWN_MATRIX, seed);
    assert.deepEqual(["choice", "true_false", "numeric"].map(kind => exam.filter(q => q.kind === kind).length), [18, 4, 6]);
  }
  const summary = matrixAssessmentSummary(OWN_MATRIX);
  assert.equal(summary.total, 10); assert.deepEqual(summary.incomplete, []);
  assert.deepEqual(summary.levelPercent, { Biết: 40, Hiểu: 30, "Vận dụng": 30 });
});

test("mẫu ma trận tải về rồi tải lên lại vẫn y nguyên", () => {
  assert.deepEqual(matrixFromRows(csvRows(matrixCsv(OWN_MATRIX)), OWN_MATRIX.title, OWN_MATRIX.minutes), OWN_MATRIX);
});

test("đề Word chia phần, trộn mã đề không lẫn phần, số câu khớp bản đặc tả", async () => {
  const exam = assembleMatrixExam(bank, OWN_MATRIX, "DE-01"), versions = [0, 1].map(i => reorderExam(exam, i));
  for (const version of versions) assert.deepEqual(version.questions.map(q => q.kind), [...Array(18).fill("choice"), ...Array(4).fill("true_false"), ...Array(6).fill("numeric")]);
  assert.notDeepEqual(versions[0].questions.map(q => q.id), versions[1].questions.map(q => q.id));
  for (const q of versions[1].questions.filter(q => q.kind === "choice")) { const first = exam.find(x => x.id === q.id)!; assert.equal(q.options![q.answer!], first.options![first.answer!], q.id); }
  const paper = await wordText(await unifiedExamDocx(OWN_MATRIX, versions, new Map())), key = await wordText(await unifiedExamDocx(OWN_MATRIX, versions, new Map(), true));
  for (const heading of ["Phần I. Trắc nghiệm nhiều phương án lựa chọn. Câu 1 đến câu 18, mỗi câu 0,25 điểm.", "Phần II. Trắc nghiệm đúng sai. Câu 19 đến câu 22, mỗi câu 1 điểm.", "Phần III. Trắc nghiệm trả lời ngắn. Câu 23 đến câu 28, mỗi câu 0,25 điểm."]) { assert.equal(paper.split(heading).length, 3, heading); assert.equal(key.split(heading).length, 3, heading); }
  assert.doesNotMatch(paper, /Đáp án/); assert.match(key, /2 ý được 0,25 điểm/); assert.doesNotMatch(paper + key, /[a-zA-Z]_[a-zA-Z]|\$/);
  const spec = await wordText(await matrixSpecificationDocx(OWN_MATRIX, exam)), be = examOrder(exam).findIndex(q => q.kind === "true_false" && q.topic === "B22") + 1;
  assert.equal(be, 20); assert.match(spec, /Bản đặc tả đề kiểm tra/); assert.match(spec, /Bài 22\. Phản ứng hạt nhân và năng lượng liên kết/);
  // Mỗi số câu từ 1 đến 28 xuất hiện đúng một lần trong bản đặc tả.
  const listed = spec.slice(spec.indexOf("Bản đặc tả đề kiểm tra")).split("\n").filter(text => /^\d+(, \d+)*$/.test(text.trim())).flatMap(text => text.split(", ").map(Number)).sort((a, b) => a - b);
  assert.deepEqual(listed, [...Array.from({ length: 28 }, (_, i) => i + 1), 1, 2, 3, 4, 5].sort((a, b) => a - b));
});
