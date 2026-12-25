import test from "node:test";
import assert from "node:assert/strict";
import { LESSON_LIST, LESSONS } from "@/data/lessons/all";
import { CHOT } from "@/data/lessons/chot";
import { NUDGES } from "@/data/lessons/nudges";
import { TOPICS } from "@/data/lessons/topics";
import { lessonGradables } from "@/lib/lesson/scoring";
import { findHelp, nameOf, topicsOf, type Found } from "@/lib/lesson/hint";
import { LESSON_CODES, type LessonCode } from "@/lib/lesson/types";
import questions from "./cau-hoi-hoc-sinh.json" with { type: "json" };

test("mỗi lỗi sai trong năm bài đều có câu hỏi dẫn dắt, không có câu thừa", () => {
  const slips = new Set(LESSON_LIST.flatMap(lesson => lessonGradables(lesson).map(item => item.slip)).filter(slip => !slip.startsWith("Xếp nhầm")));
  assert.deepEqual([...slips].filter(slip => !NUDGES[slip]), []);
  assert.deepEqual(Object.keys(NUDGES).filter(slip => !slips.has(slip)), []);
  for (const ask of Object.values(NUDGES)) assert.match(ask, /\?/);
});

test("mỗi ý trong phần chốt kiến thức có đúng một mục để hỏi", () => {
  for (const code of LESSON_CODES) {
    const lines = Object.entries(CHOT[code]).flatMap(([act, list]) => list.map((_, line) => `${act}.${line}`)).sort(), topics = TOPICS[code];
    assert.deepEqual(topics.map(t => `${t.act}.${t.line}`).sort(), lines, code);
    assert.equal(new Set(topics.map(t => t.name)).size, topics.length, `${code}: tên mục bị trùng`);
    for (const t of topics) { assert.match(t.ask, /\?/, t.name); assert.ok(t.name.length <= 60, `“${t.name}” dài quá, chữ trên nút sẽ tràn`); }
    for (const t of topicsOf(LESSONS[code])) assert.ok(t.text && t.see, t.name);
  }
});

const CASES: [LessonCode, string, string][] = [
  ["B23", "Em lấy 800 trừ 400 rồi trừ tiếp 400 thì bằng 0. Vì sao sau hai chu kì vẫn còn 200 hạt?", "Trừ đều một nửa số hạt ban đầu sau mỗi chu kì"],
  ["B23", "em dun nong mau xem chu ki co ngan lai khong", "Phóng xạ là gì"],
  ["B23", "em tính lam đa với T = 8 ngày mà ra số hạt sai, có phải đổi ra giây không", "Quên đổi chu kì ra giây khi tính λ"],
  ["B23", "đề hỏi số hạt đã phân rã mà em ghi số còn lại", "Nhầm số hạt còn lại với số hạt đã phân rã"],
  ["B22", "Em so tổng năng lượng liên kết thấy uranium lớn hơn nên bền hơn", "So độ bền bằng tổng năng lượng liên kết"],
  ["B22", "tính ra 0,0304 amu rồi nhưng đề hỏi MeV", "Quên đổi amu sang MeV"],
  ["B24", "hạ thanh điều khiển xuống để làm gì, em nghĩ là làm lạnh nước", "Chưa rõ vai trò thanh điều khiển"],
  ["B22", "em chia năng lượng liên kết cho số proton có đúng không", "Chia cho Z thay vì A"],
  ["B23", "độ phóng xạ 500 Bq là còn 500 hạt phải không", "Nhầm độ phóng xạ với số hạt"],
  ["B24", "trái cây chiếu xạ có bị nhiễm phóng xạ không", "Nhầm bị chiếu xạ với nhiễm chất phóng xạ"],
  ["B25", "dùng carbon 14 cho đá núi lửa được không", "Áp dụng carbon-14 cho mọi vật cổ"],
  ["B22", "lực hạt nhân là lực gì", "Lực hạt nhân"],
  ["B21", "amu la gi", "Đơn vị amu"],
  ["B23", "1 Ci bằng mấy Bq", "Độ phóng xạ, becquerel, curi"],
];
for (const [code, question, want] of CASES) test(`gợi ý đúng chỗ: ${question.slice(0, 50)}`, () => {
  const { best, near } = findHelp(LESSONS[code], question), names = [best, ...near].filter(x => x !== null).map(x => x.kind === "slip" ? x.slip : x.name);
  assert.ok(names.includes(want), `ra: ${names.join(" | ")}`);
});

test("câu lạc đề thì không trả lời bừa", () => { for (const text of ["hôm nay ăn gì", "xin chào", "em không hiểu gì hết", "cho em xin đáp án câu 3"]) for (const code of LESSON_CODES) assert.equal(findHelp(LESSONS[code], text).best, null, `${code}: ${text}`); });

/* Bộ câu viết kiểu nhắn tin, có câu không dấu, sai chính tả. Mỗi câu kèm các ý chấp nhận được: "2.3.1" là hoạt động 2.3, dòng 1 của phần chốt; chữ là đầu tên lỗi. */
test("hỏi như học sinh thật: hiếm khi trả lời lạc, gần như luôn có ý đúng để chọn", () => {
  let total = 0, wrong = 0, reached = 0; const missed: string[] = [];
  for (const [code, list] of Object.entries(questions) as [LessonCode, (string | null)[][]][]) for (const [question, ...want] of list) {
    if (want[0] === null) continue;
    const { best, near } = findHelp(LESSONS[code], question!), key = (x: Found) => { if (x.kind === "slip") return x.slip; const t = TOPICS[code].find(y => y.name === x.name)!; return `${t.act}.${t.line}`; }, hit = (x: Found | null) => !!x && want.some(w => key(x).startsWith(w!));
    total++;
    if (best && !hit(best)) { wrong++; missed.push(`${code} “${question}” → ${nameOf(best)}`); }
    if (hit(best) || near.some(hit)) reached++;
  }
  assert.ok(total >= 230, `mới có ${total} câu`);
  assert.ok(wrong / total <= .03, `trả lời lạc ${wrong}/${total}:\n${missed.join("\n")}`);
  assert.ok(reached / total >= .93, `chỉ ${reached}/${total} câu có ý đúng`);
});
