import test from "node:test";
import assert from "node:assert/strict";
import { LESSON_LIST, LESSONS } from "@/data/lessons/all";
import { NUDGES } from "@/data/lessons/nudges";
import { lessonGradables } from "@/lib/lesson/scoring";
import { findHint } from "@/lib/lesson/hint";
import type { LessonCode } from "@/lib/lesson/types";

test("mỗi lỗi sai trong năm bài đều có câu hỏi dẫn dắt, không có câu thừa", () => {
  const slips = new Set(LESSON_LIST.flatMap(lesson => lessonGradables(lesson).map(item => item.slip)).filter(slip => !slip.startsWith("Xếp nhầm")));
  assert.deepEqual([...slips].filter(slip => !NUDGES[slip]), []);
  assert.deepEqual(Object.keys(NUDGES).filter(slip => !slips.has(slip)), []);
  for (const ask of Object.values(NUDGES)) assert.match(ask, /\?/);
});

const CASES: [LessonCode, string, string][] = [
  ["B23", "Em lấy 800 trừ 400 rồi trừ tiếp 400 thì bằng 0. Vì sao sau hai chu kì vẫn còn 200 hạt?", "Trừ đều một nửa số hạt ban đầu sau mỗi chu kì"],
  ["B23", "em dun nong mau xem chu ki co ngan lai khong", "Nghĩ nhiệt độ, áp suất điều khiển được phóng xạ"],
  ["B23", "em tính lam đa với T = 8 ngày mà ra số hạt sai, có phải đổi ra giây không", "Quên đổi chu kì ra giây khi tính λ"],
  ["B23", "Chạy 10 hạt mà còn 7 hạt, em tưởng phải còn 5", "Tưởng mẫu nhỏ luôn còn đúng một nửa"],
  ["B23", "đề hỏi số hạt đã phân rã mà em ghi số còn lại", "Nhầm số hạt còn lại với số hạt đã phân rã"],
  ["B22", "Em so tổng năng lượng liên kết thấy uranium lớn hơn nên bền hơn", "So độ bền bằng tổng năng lượng liên kết"],
  ["B22", "tính ra 0,0304 amu rồi nhưng đề hỏi MeV", "Quên đổi amu sang MeV"],
  ["B21", "carbon 12 thêm 2 neutron em tưởng thành nguyên tố khác", "Nhầm đồng vị là cùng số neutron"],
  ["B24", "hạ thanh điều khiển xuống để làm gì, em nghĩ là làm lạnh nước", "Chưa rõ vai trò thanh điều khiển"],
  ["B22", "em chia năng lượng liên kết cho số proton có đúng không", "Chia cho Z thay vì A"],
  ["B22", "uranium vỡ ra thì gọi là tổng hợp hay phân hạch", "Nhầm phân hạch với tổng hợp hạt nhân"],
  ["B23", "độ phóng xạ 500 Bq là còn 500 hạt phải không", "Nhầm độ phóng xạ với số hạt"],
  ["B23", "thay beta tru thi hat nhan con co so proton tang hay giam", "Viết sai A hoặc Z của hạt nhân con"],
  ["B24", "trái cây chiếu xạ có bị nhiễm phóng xạ không", "Nhầm bị chiếu xạ với nhiễm chất phóng xạ"],
  ["B25", "dùng carbon 14 cho đá núi lửa được không", "Áp dụng carbon-14 cho mọi vật cổ"],
];
for (const [code, question, slip] of CASES) test(`gợi ý đúng chỗ: ${question.slice(0, 50)}`, () => assert.equal(findHint(LESSONS[code], question)?.slip, slip));
test("câu lạc đề thì không đoán bừa", () => { for (const text of ["hôm nay ăn gì", "bài tập tiếng Anh khó quá", "xin chào"]) assert.equal(findHint(LESSONS.B23, text), null, text); });
