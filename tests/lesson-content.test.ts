import test from "node:test";
import assert from "node:assert/strict";
import { LESSON_LIST, LESSONS } from "@/data/lessons/all";
import { GAME_COLUMNS } from "@/data/lessons/game";
import { SAMPLE_HALF_LIVES, samplePoints } from "@/lib/lesson/decays";
import { OUTCOMES } from "@/lib/lesson/outcomes";
import { gradablesOf, lessonGradables, parseNumber, requiredIds, withinTolerance } from "@/lib/lesson/scoring";
import { MATERIAL_KINDS, qid, type BlockOf } from "@/lib/lesson/types";

const LN2 = Math.LN2;
const exercise = (code: keyof typeof LESSONS, block: string, id: string) => {
  const found = LESSONS[code].blocks.find(b => b.id === block) as BlockOf<"exercises">;
  return found.items.find(item => item.id === id)!;
};

test("đáp số bài tập khớp phép tính độc lập", () => {
  const amu = 931.5, mp = 1.00728, mn = 1.00866, NA = 6.022e23, MeV = 1.602e-13;
  const fission = (1000 / 235) * NA * 200 * MeV;
  const year = 365 * 86400;
  const lambdaC14 = LN2 / (5730 * year);
  const expected: [keyof typeof LESSONS, string, string, number][] = [
    ["B21", "kichthuoc", "vienbi", 0.01 * (1e-10 / 1e-14)],
    ["B21", "kichthuoc", "nhom", 1.2 * Math.cbrt(27)],
    ["B21", "kichthuoc", "urani", 1.2 * Math.cbrt(238)],
    ["B21", "kihieu", "iot", 131 - 53],
    ["B21", "kihieu", "c14", 2.325e-26 / 1.66054e-27],
    ["B21", "kihieu", "f18", 18 - 1.44e-18 / 1.6e-19],
    ["B22", "canhatnhan", "dm", 2 * mp + 2 * mn - 4.00151],
    ["B22", "canhatnhan", "elk", (2 * mp + 2 * mn - 4.00151) * amu],
    ["B22", "canhatnhan", "elkr", (2 * mp + 2 * mn - 4.00151) * amu / 4],
    ["B22", "bangben", "fe", 492.3 / 56],
    ["B22", "bangben", "u", 1801.7 / 238],
    ["B22", "bangben", "o", (8 * mp + 8 * mn - 15.99053) * amu / 16],
    ["B22", "nangluong", "mo", 235 + 1 - 99 - 3],
    ["B22", "nangluong", "than", fission / 30e6 / 1000],
    ["B23", "baitap", "oxy", 244 / Math.log2(1 / 0.25)],
    ["B23", "baitap", "flo", 110 * Math.log2(10)],
    ["B23", "baitap", "iot", 3.7e9 / (LN2 / (8 * 86400)) / 1e15],
    ["B23", "baitap", "phong", 30 / Math.log2((420 - 20) / (120 - 20))],
    ["B24", "nhamay", "nhiet", 1400 / 0.36],
    ["B24", "nhamay", "khoiluong", (1400e6 * year / 0.36) / fission],
    ["B25", "baitap", "go", 5730 * Math.log2((25 * NA / 12 / 1e12) / (4 / lambdaC14))],
    ["B25", "baitap", "coban", 5.3 * Math.log2(1 / 0.93) * 12],
    ["B25", "vandung", "chieuxa", 150 * 2 ** (29 / 12 / 5.3)],
  ];
  const total = LESSON_LIST.flatMap(l => l.blocks).filter(b => b.type === "exercises").flatMap(b => (b as BlockOf<"exercises">).items).length;
  assert.equal(expected.length, total, "mọi bài tập đều phải có phép tính kiểm tra");
  for (const [code, block, id, value] of expected) {
    const item = exercise(code, block, id);
    assert.ok(Math.abs(item.answer - value) <= Math.max(item.tolerance, 1e-9), `${code} ${block}.${id}: ghi ${item.answer}, tính ra ${value}`);
  }
});

test("bài phóng xạ đủ các học liệu trong Bảng 3", () => {
  const { blocks } = LESSONS.B23;
  const at = (stage: string, period?: number) => blocks.filter(b => b.stage === stage && (period === undefined || b.period === period)).map(b => b.id);
  assert.deepEqual(at("truoc"), ["muctieu", "dudoan", "phim", "alphabeta", "quiz", "hoi"]);
  assert.deepEqual(at("trong", 1), ["nhieulan", "dothi"]);
  assert.deepEqual(at("trong", 2), ["baitap", "the", "tinhhuong"]);
  assert.deepEqual(at("sau").slice(0, 4), ["nhanh", "infographic", "soloi", "phantu"]);
  assert.equal((blocks.find(b => b.id === "quiz") as BlockOf<"quiz">).items.length, 6);
  const minutes = (stage: string, period?: number) => blocks.filter(b => b.stage === stage && !b.extra && (period === undefined || b.period === period)).reduce((n, b) => n + b.minutes, 0);
  assert.ok(minutes("trong", 1) <= 45 && minutes("trong", 2) <= 45);
  assert.ok(minutes("sau") >= 15 && minutes("sau") <= 20, `sau giờ ${minutes("sau")} phút`);
});

test("việc trước giờ và sau giờ cộng lại đúng khoảng phút đã ghi cho bài", () => {
  for (const lesson of LESSON_LIST) for (const stage of ["truoc", "sau"] as const) {
    const [from, to] = /(\d+)(?:–(\d+))? phút/.exec(lesson.minutes[stage])!.slice(1).map(Number), sum = lesson.blocks.filter(b => b.stage === stage && !b.extra && !b.period).reduce((n, b) => n + b.minutes, 0);
    assert.ok(sum >= from && sum <= (to || from), `${lesson.code} ${stage}: cộng ra ${sum} phút, ghi ${lesson.minutes[stage]}`);
  }
});

test("mỗi tiết vừa 45 phút và mỗi hoạt động gắn yêu cầu cần đạt có thật", () => {
  for (const lesson of LESSON_LIST) {
    for (let period = 1; period <= lesson.periods; period++) {
      const sum = lesson.blocks.filter(b => b.stage === "trong" && b.period === period).reduce((n, b) => n + b.minutes, 0);
      assert.ok(sum >= 35 && sum <= 45, `${lesson.code} tiết ${period}: ${sum} phút`);
    }
    for (const block of lesson.blocks) {
      assert.ok(block.yc.length > 0, `${lesson.code}.${block.id} thiếu yêu cầu cần đạt`);
      for (const id of block.yc) assert.ok(id in OUTCOMES);
      if (block.stage === "trong") assert.ok(block.period, `${lesson.code}.${block.id} thiếu số tiết`);
    }
  }
  const covered = new Set(LESSON_LIST.flatMap(l => l.blocks.flatMap(b => b.yc)));
  assert.deepEqual(Object.keys(OUTCOMES).filter(id => !covered.has(id as keyof typeof OUTCOMES)), [], "chương phải phủ đủ 15 yêu cầu cần đạt");
});

test("chương có đủ chín loại học liệu của hd.docx", () => {
  const kinds = new Set(LESSON_LIST.flatMap(l => l.blocks.map(b => b.kind)));
  assert.deepEqual(Object.keys(MATERIAL_KINDS).filter(kind => !kinds.has(kind as never)), []);
  for (const lesson of LESSON_LIST) {
    assert.ok(lesson.blocks.some(b => b.type === "video"), `${lesson.code} thiếu phim`);
    assert.ok(lesson.blocks.some(b => b.type === "branch"), `${lesson.code} thiếu quiz phân nhánh`);
    assert.ok(lesson.blocks.some(b => b.type === "reflect"), `${lesson.code} thiếu phản tư`);
  }
});

test("mã câu hỏi không trùng, đáp án nằm trong danh sách lựa chọn", () => {
  for (const lesson of LESSON_LIST) {
    const ids = lesson.blocks.flatMap(b => [...new Set([...requiredIds(b), ...gradablesOf(b).map(g => g.id)])]);
    assert.equal(new Set(ids).size, ids.length, `${lesson.code} trùng mã`);
    for (const id of ids) assert.match(id, /^[a-z0-9.-]{1,60}$/i);
    for (const block of lesson.blocks) {
      const choices = block.type === "video" ? block.checkpoints : block.type === "quiz" || block.type === "cases" ? block.items
        : block.type === "branch" ? block.nodes.flatMap(n => [n.first, n.second]) : [];
      for (const c of choices) {
        assert.ok(c.answer >= 0 && c.answer < c.options.length, `${lesson.code}.${block.id}.${c.id}`);
        assert.equal(new Set(c.options).size, c.options.length);
        assert.ok(c.explain.length > 10 && c.slip.length > 5);
      }
      if (block.type === "sort") for (const card of block.cards) assert.ok(block.bins.some(bin => bin.id === card.bin));
      if (block.type === "reflect") for (const id of block.recall ?? []) {
        const [b, q] = id.split(".");
        const source = lesson.blocks.find(x => x.id === b) as BlockOf<"predict">;
        assert.ok(source.items.some(item => item.id === q), `${lesson.code} gọi lại ${id}`);
      }
      if (block.type === "branch") for (const node of block.nodes) {
        if (!node.repair.goto.startsWith("/")) assert.ok(lesson.blocks.some(b => b.id === node.repair.goto), `${lesson.code}: ${node.repair.goto}`);
      }
    }
  }
  for (const column of GAME_COLUMNS) for (const cell of column.cells) assert.ok(cell.answer < cell.options.length);
});

test("nhận số theo cách viết tiếng Việt và từ chối cách viết mơ hồ", () => {
  assert.equal(parseNumber("0,0304"), 0.0304);
  assert.equal(parseNumber("7.44"), 7.44);
  assert.equal(parseNumber(" 1 529 "), 1529);
  assert.equal(parseNumber("1.529,5"), null);
  assert.equal(parseNumber("khoảng 5"), null);
  assert.ok(withinTolerance("365", 365.4, 2));
  assert.ok(!withinTolerance("", 0, 1));
  const first = lessonGradables(LESSONS.B23).find(g => g.id === qid("quiz", "q5"))!;
  assert.ok(first.check("1") && !first.check("0"));
});

test("mười mẫu số liệu: đọc đúng đồ thị thì ra gần chu kì đã khoá, và vẫn dao động như thật", () => {
  for (const [group, halfLife] of Object.entries(SAMPLE_HALF_LIVES)) {
    const points = samplePoints(Number(group)), after = points.findIndex(p => p.y < 400), a = points[after - 1], b = points[after];
    const read = a.t + (b.t - a.t) * Math.log(a.y / 400) / Math.log(a.y / b.y);
    assert.ok(Math.abs(read - halfLife) <= 3, `Nhóm ${group}: đọc ${read.toFixed(1)} s, khoá ${halfLife} s`);
    assert.ok(points.some(p => Math.abs(p.y - 800 * 2 ** (-p.t / halfLife)) >= 5), `Nhóm ${group}: số liệu khớp quá đẹp`);
  }
});
