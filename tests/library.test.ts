import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { soatChu, soatKiHieu, soatPhuongTrinh, timTrung, tinhLai } from "../scripts/kho/kiem.mjs";
import { nhieuLuaChon, traLoiNgan, tuLuan } from "../scripts/kho/doc.mjs";
import { dungKho } from "../scripts/kho/dung.mjs";
import { ART_ALT } from "@/data/lessons/art";
import { chartSvg, csvOf, plotSvg, ticks } from "@/lib/library/chart";
import { gradeItem, isFilled, readNumber } from "@/lib/library/check";
import { matchOf, matchProblem, writePlaces } from "@/lib/library/match";
import { vn, type Item } from "@/lib/library/items";
import { ID, KINDS, LEVELS, readIndex, SHELVES, TOPICS, type Entry, type RawEntry } from "@/lib/library/kinds";
import { compose, decodePlan, encodePlan, minutesOf, newPick, RECIPES, shift } from "@/lib/library/plan";
import { hiddenEquation, linesOf, plainText } from "@/lib/library/text";
import { MATERIAL_KINDS } from "@/lib/lesson/types";

const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));
const built = dungKho() as unknown as { tep: Record<string, Record<string, Item>>; mucLuc: RawEntry[]; trongBai: string[]; cauHoi: unknown[] };
const entries: Entry[] = readIndex(read("src/data/kho/muc-luc.json")), items = Object.assign({}, ...Object.values(built.tep)) as Record<string, Item>;
const words = (value: unknown): string[] => typeof value === "string" ? [value] : Array.isArray(value) ? value.flatMap(words) : value && typeof value === "object" ? Object.values(value).flatMap(words) : [];

test("generated library files are in step with their sources", () => {
  assert.deepEqual(read("src/data/kho/muc-luc.json"), JSON.parse(JSON.stringify(built.mucLuc)), "chạy lại scripts/kho/dung.mjs");
  assert.deepEqual(read("src/data/kho/cau-hoi.json"), JSON.parse(JSON.stringify(built.cauHoi)));
  for (const [name, content] of Object.entries(built.tep)) assert.deepEqual(read(`public/kho/${name}.json`), JSON.parse(JSON.stringify(content)), name);
});
test("the library holds at least 1000 separate materials without counting any question twice", () => {
  /* Câu hỏi đã nằm trong hoạt động của bài học thì không tính thêm lần nữa. */
  const inside = new Set(built.trongBai), separate = entries.filter(e => !inside.has(e.id));
  assert.ok(separate.length >= 1000, `mới có ${separate.length} món`);
  assert.equal(new Set(entries.map(e => e.id)).size, entries.length);
});
test("every entry can be opened, filtered and shown", () => {
  for (const e of entries) {
    assert.match(e.id, ID); assert.ok(e.kind in KINDS, e.id); assert.ok(e.shelf in SHELVES, e.id); assert.ok(e.title.length > 1, e.id);
    if (e.href) { assert.match(e.href, /^(https:\/\/|\/)/); continue; }
    assert.ok(items[e.id], `${e.id} thiếu nội dung`); assert.ok(e.topic in TOPICS, e.id); assert.ok(e.level in LEVELS, e.id);
    if (e.art.startsWith("hn/")) assert.ok(existsSync(`public/kho/hat-nhan/${e.art.slice(3)}.webp`), e.art); else if (e.art.startsWith("nkh/")) { const who = items[e.id] as unknown as { anh: string[]; nguonAnh: string }; assert.ok(who.anh.every(x => existsSync(`public/nha-khoa-hoc/${x}.webp`)) && who.nguonAnh.length > 8, e.id); } else if (e.art.startsWith("ba-chieu/")) assert.ok(existsSync(`public/kho/${e.art}.webp`), e.art); else if (e.art.startsWith("bai-giang")) assert.ok(existsSync(`public/videos/${e.art}.webp`), e.art); else assert.ok(e.art in ART_ALT, `${e.id}: ${e.art}`);
  }
  /* Chín loại học liệu của đề tài, loại nào cũng phải có món. */
  for (const shelf of Object.keys(MATERIAL_KINDS)) assert.ok(entries.some(e => e.shelf === shelf), shelf);
  for (const lesson of [21, 22, 23, 24, 25]) for (const level of ["B", "H", "V"]) assert.ok(entries.filter(e => e.lesson === lesson && e.level === level).length >= 5, `${lesson} ${level}`);
});
test("nuclide symbols, equations and spelling are right in every item", () => {
  /* Phương án sai của câu hỏi được phép viết sai kí hiệu, vì đó là lỗi cần nhận ra. */
  const checked = (item: Item) => item.loai === "n" ? [item.cau, item.chon[item.dapAn], item.giai] : words(item);
  for (const [id, item] of Object.entries(items)) for (const text of checked(item)) {
    assert.deepEqual(soatKiHieu(text), [], id);
    /* Bài tìm lỗi và câu hỏi về phương trình viết sai thì cố ý không cân bằng. */
    if (item.loai !== "l" && !/viết sai|sai ở đâu|không đúng/.test(text) && !/viết sai/.test("cau" in item ? item.cau : "")) assert.deepEqual(soatPhuongTrinh(text), [], id);
    assert.deepEqual(soatChu(text.replace(/ (→|\+) \?/g, " $1 X")), [], id);
  }
});
test("short answers match a fresh calculation and fit the four boxes of the exam sheet", () => {
  for (const q of traLoiNgan()) {
    assert.ok(Math.abs(tinhLai(q.tinh) - q.so) <= q.lech + Math.abs(q.so) * 1e-6 + 1e-9, `${q.cau}: ${q.dapSo}, tính ra ${tinhLai(q.tinh)}`);
    assert.ok(q.dapSo.replace(/\s/g, "").length <= 4, `${q.cau}: ${q.dapSo}`);
  }
});
test("essay parts add up, and their numbers match a fresh calculation", () => {
  for (const q of tuLuan()) {
    const total = q.y.reduce((sum, y) => sum + y.diem, 0); assert.ok(total >= .5 && total <= 3 && q.y.every(y => (y.diem * 4) % 1 === 0), `${q.ten}: ${total} điểm`);
    /* Điểm ghi trong lời giải cộng lại đúng bằng điểm của ý. */
    for (const y of q.y) { const parts = [...y.dap.matchAll(/\((0,25|0,5|0,75|1|1,25|1,5|2)\)/g)].reduce((sum, m) => sum + Number(m[1].replace(",", ".")), 0); assert.ok(Math.abs(parts - y.diem) < 1e-9, `${q.ten}, “${y.hoi.slice(0, 40)}”: ý ${y.diem} điểm, lời giải ghi ${parts}`); }
    for (const [value, sum] of q.tinh) assert.ok(Math.abs(tinhLai(sum) - value) <= Math.abs(value) * .011 + 1e-12, `${q.ten}: ${value}, tính ra ${tinhLai(sum)}`);
  }
});
test("matching sets can be solved, never start solved, and grade themselves", () => {
  for (const [id, item] of Object.entries(items)) if (item.loai === "j") {
    const { slots, options, right, once, parts } = matchOf(item); assert.equal(matchProblem(item), "", id);
    assert.ok(slots.length >= 3 && slots.length <= 9 && options.length <= 12 && right.every(x => x >= 0), `${id}: ${slots.length} ô, ${options.length} thẻ`); assert.equal(new Set(options).size, options.length, id); assert.equal(new Set(slots).size, slots.length, id);
    assert.equal(gradeItem(item, writePlaces(right)), 1, id); assert.ok(isFilled(item, writePlaces(right))); assert.ok(!isFilled(item, writePlaces(right.map((x, i) => i ? x : -1))), id);
    if (item.kieu === "ghep" || item.kieu === "xep") { assert.ok(once, id); assert.notDeepEqual(right, right.map((_, i) => i), `${id} chưa trộn`); }
    if (item.kieu === "nhom") assert.ok(options.length >= 2 && options.length <= 4, id); if (item.kieu === "dien") assert.equal(parts!.length, slots.length + 1, id);
  }
});
test("pictures and plots that come with a question can be drawn", () => {
  for (const [id, item] of Object.entries(items)) { const shown = item as { hinh?: string; dt?: Parameters<typeof plotSvg>[0] }; if (item.loai !== "i" && shown.hinh) assert.ok(shown.hinh in ART_ALT, `${id}: ${shown.hinh}`); if (shown.dt) assert.doesNotMatch(plotSvg(shown.dt), /NaN|Infinity|undefined/, id); }
});
test("wrong options are never equal to the right one, and the right one does not stand out by length", () => {
  const list = nhieuLuaChon(), value = (t: string) => { const m = /^([\d ]+(?:,\d+)?)(?:·10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))? ?(.*)$/.exec(t); return m ? [Number(m[1].replace(/ /g, "").replace(",", ".")) * 10 ** Number([...(m[2] ?? "0")].map(c => c === "⁻" ? "-" : "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c) < 0 ? c : "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).join("")), m[3]] as const : null; };
  for (const q of list) { const v = q.chon.map(value); for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) if (v[a] && v[b] && v[a]![1] === v[b]![1]) assert.ok(Math.abs(v[a]![0] - v[b]![0]) > 1e-3 * Math.max(v[a]![0], v[b]![0]), `${q.cau}: ${q.chon[a]} bằng ${q.chon[b]}`); }
  const long = list.filter(q => { const size = q.chon.map((c: string) => c.length), other = Math.max(...size.filter((_: number, i: number) => i !== q.dapAn)); return size[q.dapAn] - other >= 8; }); assert.deepEqual(long.map(q => q.cau), []);
});
test("answer letters are spread out and the correct option is not always the longest", () => {
  const list = nhieuLuaChon(), at = [0, 1, 2, 3].map(i => list.filter(q => q.dapAn === i).length);
  for (const n of at) assert.ok(n > list.length * .15 && n < list.length * .35, at.join(", "));
  const longest = list.filter(q => q.chon.every((c: string, i: number) => i === q.dapAn || c.length < q.chon[q.dapAn].length)).length;
  assert.ok(longest < list.length * .5, `${longest}/${list.length}`);
});
test("nothing from the measurement tests is in the public library", () => {
  const all = JSON.stringify([built.tep, built.mucLuc]);
  for (const secret of ["Voyager", "7,01436", "7.01436", "11,99671", "11.99671", "1,0·10⁵", "0,200 amu", "0,180 amu", "⁹⁴₃₈Sr + ", "⁹⁵₃₇Rb"]) assert.ok(!all.includes(secret), secret);
  for (const q of traLoiNgan()) if (!q.donVi) assert.match(q.cau, /[Tt]ìm (?:[kxyZA]|số)|[Tt]ính (?:[kxyZA]|số)|bao nhiêu/, q.cau);
});
test("no two items ask the same thing", () => {
  const text = (item: Item) => "cau" in item ? [item.cau, ...(item.loai === "n" ? item.chon : item.loai === "d" ? item.y.map(y => y.cau) : [])].join(" ") : words(item).join(" ");
  const twins = timTrung(Object.entries(items).filter(([, i]) => !"hpbk".includes(i.loai)).map(([ma, i]) => ({ ma, chu: text(i) })), .85).filter(([, a, b]) => a[0] === b[0]);
  assert.deepEqual(twins.map(t => t.slice(0, 3)), []);
});
test("data sets say where their numbers come from and never pass a model off as a measurement", () => {
  for (const item of Object.values(items)) if (item.loai === "b") {
    assert.ok(item.nguon.length > 15, item.ten); assert.equal(item.hoi.length, item.dap.length, item.ten);
    for (const row of item.hang) assert.equal(row.length, item.cot.length, item.ten);
    if (/máy tính sinh ra|máy tính tung/.test(item.nguon)) assert.match(item.nguon, /mô hình/i, item.ten);
    if (item.ve) { const svg = chartSvg({ cot: item.cot, hang: item.hang, ve: item.ve }); assert.doesNotMatch(svg, /NaN|Infinity|undefined/, item.ten); }
    assert.match(csvOf(item), /^\uFEFF/);
  }
});
test("equation cards hide exactly one thing and the balance gives it back", () => {
  for (const item of Object.values(items)) if (item.loai === "p") {
    const total = (key: "a" | "z", side: typeof item.trai) => side.reduce((sum, p) => sum + p.heSo * p[key], 0);
    assert.equal(total("a", item.trai), total("a", item.phai), item.pt); assert.equal(total("z", item.trai), total("z", item.phai), item.pt);
    assert.match(hiddenEquation(item), item.che < 0 ? / x ¹₀n/ : /\?/, item.pt);
    const hidden = item.che < 0 ? String(item.phai.find(p => p.kh === "n")!.heSo) : (() => { const p = [...item.trai, ...item.phai][item.che]; return `${p.a},${p.z}`; })();
    assert.equal(gradeItem(item, hidden), 1, item.pt); assert.equal(gradeItem(item, "99,7"), 0);
  }
});
test("grading accepts how students really type numbers", () => {
  assert.equal(readNumber("7,07"), 7.07); assert.equal(readNumber("7.07"), 7.07); assert.equal(readNumber("1 400"), 1400); assert.equal(readNumber("1.400"), 1400); assert.equal(readNumber("–2"), -2); assert.ok(Number.isNaN(readNumber("bảy")));
  const tf = Object.values(items).find(i => i.loai === "d")!; if (tf.loai !== "d") return;
  const good = tf.y.map(y => y.dung ? "Đ" : "S").join(""), flip = (s: string, n: number) => [...s].map((c, i) => i < n ? (c === "Đ" ? "S" : "Đ") : c).join("");
  assert.deepEqual([0, 1, 2, 3, 4].map(n => gradeItem(tf, flip(good, n))), [1, .5, .25, .1, 0]);
  assert.equal(isFilled(tf, "ĐS-S"), false); assert.equal(isFilled(tf, "ĐSSS"), true);
  for (const item of Object.values(items)) if (item.loai === "s") assert.equal(gradeItem(item, item.dapSo), 1, item.cau); else if (item.loai === "n") assert.equal(gradeItem(item, String(item.dapAn)), 1);
});
test("a plan survives the trip through a link", () => {
  const plan = { name: "Ôn chu kì, 12A1", picks: [{ id: "k301", stage: "truoc" as const, minutes: 1 }, { id: "n312", stage: "trong" as const, minutes: 7 }, { id: "b301", stage: "trong" as const, minutes: 15 }, { id: "r302", stage: "sau" as const, minutes: 4 }] };
  assert.deepEqual(decodePlan(new URLSearchParams(encodePlan(plan))), plan);
  assert.deepEqual(decodePlan(new URLSearchParams("mon=n101")).picks, [newPick("n101")]);
  /* Link bị sửa bậy thì chỉ lấy phần hiểu được. */
  assert.deepEqual(decodePlan(new URLSearchParams("mon=<script>.n101.n101.zzz-r302_9999-")).picks.map(p => [p.id, p.minutes]), [["n101", 2], ["r302", 180]]);
  assert.deepEqual(shift(plan.picks, "b301", -1).map(p => p.id), ["k301", "b301", "n312", "r302"]);
  assert.equal(shift(plan.picks, "n312", -1), plan.picks);
});
test("each sample lesson fills exactly one 45-minute period and changes with the seed", () => {
  for (const recipe of RECIPES) {
    const plan = compose(entries, recipe);
    assert.equal(minutesOf(plan.picks, "trong"), 45, recipe.name); assert.equal(new Set(plan.picks.map(p => p.id)).size, plan.picks.length);
    assert.ok(plan.picks.filter(p => p.id[0] !== "c").every(p => p.id[1] === String(recipe.lesson - 20)), recipe.name);
    assert.notDeepEqual(compose(entries, recipe, 1).picks, plan.picks);
  }
});
test("student sheets carry no answers", () => {
  for (const [id, item] of Object.entries(items)) {
    const sheet = plainText(item, false), full = plainText(item, true), hidden = linesOf(item).filter(l => l.answer);
    if (!"hi".includes(item.loai)) assert.ok(hidden.length > 0, id);
    for (const line of hidden) assert.ok(!sheet.includes(line.text), id);
    assert.ok(full.length >= sheet.length);
  }
});
test("numbers are written the Vietnamese way", () => {
  assert.equal(vn(1234.5), "1 234,5"); assert.equal(vn(-1.19), "–1,19"); assert.equal(vn(82000000), "82 000 000"); assert.deepEqual(ticks(259), [0, 100, 200, 300]);
});
test("nhà khoa học: đủ mười bốn người, xếp theo thời gian, ghi nguồn ảnh, không trùng", async () => {
  const people = (await import("@/data/kho/nha-khoa-hoc.json")).default as { ma: string; ten: string; nam: string; anh: string[]; nguonAnh: string; bai: number }[];
  assert.equal(people.length, 14); assert.equal(new Set(people.map(p => p.ma)).size, 14);
  const years = people.slice(1).map(p => Number(p.nam.slice(0, 4))); assert.deepEqual(years, [...years].sort((a, b) => a - b));
  /* Giải Nobel năm 1944 chỉ trao cho Hahn: bản web cũ ghi cho cả hai người. */
  assert.match(JSON.stringify(people.find(p => p.ma === "hahn")), /chỉ trao cho Hahn/);
});
