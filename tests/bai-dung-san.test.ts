import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { asStudent, readIndex, type Entry, type RawEntry } from "@/lib/library/kinds";
import { MODEL_IDS, MODELS, stepOf, type ModelStep } from "@/lib/library/models";
import { addPicks, blocksOf, decodePlan, minutesOf, newPick, planLink, settle, shiftBlock, unstep, type Plan } from "@/lib/library/plan";
import { placesOf, READY_LESSONS, readyPlan, VERSIONS } from "@/lib/library/ready";
import type { Stage } from "@/lib/lesson/types";

const entries: Entry[] = readIndex(JSON.parse(readFileSync("src/data/kho/muc-luc.json", "utf8")) as RawEntry[], true), byId = new Map(entries.map(e => [e.id, e]));
const RERUN = "chạy lại scripts/kho/bai-dung-san.mjs", isFilm = (e: Entry) => !!e.href?.endsWith("#phim"), isVideo = (id: string) => { const e = byId.get(id)!; return e.kind === "a" || isFilm(e); };
const all = READY_LESSONS.flatMap(lesson => MODEL_IDS.flatMap(kieu => VERSIONS.map((_, version) => ({ lesson, kieu, version, name: `bài ${lesson}, ${kieu}, bản ${version + 1}`, plan: readyPlan(lesson, kieu, version) }))));
/** Nhiệm vụ nhóm và đề luyện cả buổi là việc làm nhiều ngày, không tính vào số phút tự học của một buổi. */
const long = (id: string) => id[0] === "w" || id.startsWith("u0");
const open = (link: string) => { const url = new URL(link); return decodePlan(url.searchParams, url.hash.slice(1)); };

test("học liệu của bài nào chia hết cho các bản dựng sẵn của bài ấy, không bỏ sót và không trùng", () => {
  assert.equal(all.length, 5 * 12 * 3);
  for (const lesson of READY_LESSONS) {
    const used = new Map<string, number>(); for (const x of all.filter(a => a.lesson === lesson)) for (const p of x.plan.picks) used.set(p.id, (used.get(p.id) ?? 0) + 1);
    const mine = entries.filter(e => !e.step && (e.lesson === lesson || (lesson === 25 && e.lesson === 0 && /Đề luyện tập/.test(e.title))));
    assert.ok(mine.length > 300, `bài ${lesson}`); assert.deepEqual(mine.filter(e => !used.has(e.id)).map(e => e.id), [], `bài ${lesson}: món chưa có chỗ, ${RERUN}`);
    /* Chỉ ba video, phiếu ra về và bước khuôn của bài học được dùng lại. */
    assert.deepEqual([...used].filter(([id, n]) => n > 1 && !isVideo(id) && id[0] !== "r" && !byId.get(id)!.step).map(([id]) => id), [], `bài ${lesson}: món dùng hai lần`);
    /* Chỉ bài ôn mới mượn món của bài khác. */
    if (lesson !== 25) assert.deepEqual([...used.keys()].filter(id => byId.get(id)!.lesson !== lesson), [], `bài ${lesson}: món của bài khác`);
  }
});

test("mỗi kiểu ba bản: cùng các bước, khác video, khác món; bước nào cũng có việc", () => {
  for (const { kieu, version, name, plan } of all) {
    const steps = MODELS[kieu].steps as ModelStep[], films = plan.picks.filter(p => isVideo(p.id)).map(p => byId.get(p.id)!);
    assert.equal(films.length, 1, `${name}: đúng một video`);
    assert.ok(version === 0 ? isFilm(films[0]) : films[0].title.startsWith(VERSIONS[version]), `${name}: ${films[0].title}`);
    assert.equal(plan.kieu, kieu); assert.equal(new Set(plan.picks.map(p => p.id)).size, plan.picks.length, `${name}: món lặp`);
    for (const step of steps) assert.ok(plan.picks.some(p => stepOf(kieu, p) === step), `${name}: bước “${step.name}” trống`);
  }
  for (const lesson of READY_LESSONS) for (const kieu of MODEL_IDS) { const three = VERSIONS.map((_, v) => readyPlan(lesson, kieu, v).picks.filter(p => !byId.get(p.id)!.step).map(p => p.id)); assert.equal(new Set(three.flat()).size, three.flat().length, `bài ${lesson}, ${kieu}: hai bản trùng món`); }
});

test("bản nào cũng vừa một tiết, việc ở nhà vừa sức, có câu kiểm tra trước giờ và chạm đủ phần chính của bài", () => {
  const CORE: Record<number, string[]> = { 21: ["tan-xa", "mo-hinh", "cau-tao", "kich-thuoc", "dong-vi"], 22: ["phan-ung", "hut-khoi", "lien-ket", "phan-hach", "tong-hop"], 23: ["tu-phat", "ba-tia", "chu-ki", "do-phong-xa", "an-toan"], 24: ["nha-may", "y-hoc", "sinh-hoc", "cong-nghiep"], 25: ["van-dung", "so-lieu", "on-chuong"] };
  for (const { lesson, kieu, version, name, plan } of all) {
    assert.equal(minutesOf(plan.picks, "trong"), 45, name);
    const home = minutesOf(plan.picks, "truoc"), after = minutesOf(plan.picks.filter(p => !long(p.id)), "sau");
    /* Kiểu thử sức có 15 phút làm ở cuối tiết trước. Kiểu đảo tại lớp không giao việc ở nhà. */
    assert.ok(kieu === "tai-lop" ? home === 0 : home >= 10 && home <= (kieu === "thu-suc" ? 34 : kieu === "kham-pha" ? 31 : 28), `${name}: ${home} phút trước giờ`); assert.ok(after <= 22, `${name}: ${after} phút sau giờ`);
    const asked = plan.picks.filter(p => p.stage === "truoc").reduce((n, p) => n + (byId.get(p.id)!.href?.endsWith("#quiz") ? 6 : "njpd".includes(p.id[0]) || byId.get(p.id)!.href?.match(/#(the|canbang|bando)$/) ? 1 : 0), 0);
    if (kieu !== "tai-lop") assert.ok(asked >= (version ? 3 : 1), `${name}: ${asked} câu kiểm tra trước giờ`);
    for (const p of plan.picks) if (p.stage === "truoc" && "nd".includes(p.id[0])) assert.notEqual(byId.get(p.id)!.level, "V", `${name}: câu khó ${p.id} giao trước giờ`);
    const topics = new Set(plan.picks.map(p => byId.get(p.id)!.topic)); for (const topic of CORE[lesson]) assert.ok(topics.has(topic as Entry["topic"]), `${name}: chưa chạm phần ${topic}`);
    if (kieu === "theo-cap") { const main = plan.picks.filter(p => stepOf(kieu, p)?.name === "Câu hỏi khái niệm"); assert.ok(main.length >= 4 && main.every(p => p.id[0] === "n" && byId.get(p.id)!.level === "H"), name); }
    if (kieu === "tranh-luan") assert.ok(plan.picks.some(p => p.stage === "trong" && (p.id[0] === "v" || byId.get(p.id)!.href?.endsWith("#hoidong"))), name);
    if (kieu === "tro-choi") assert.ok(plan.picks.some(p => p.stage === "trong" && (p.id[0] === "g" || byId.get(p.id)!.href?.endsWith("#trochoi"))), name);
  }
});

test("link của bản dựng sẵn mở lại đúng từng bước, đủ ngắn để làm mã QR", () => {
  for (const { lesson, name, plan } of all) {
    const link = planLink("https://vatliphysics-boop.github.io/nckh-physics-private/bai-day/", plan); assert.ok(link.length <= 900, `${name}: link ${link.length} kí tự`); assert.deepEqual(open(link), plan, name);
    for (const stage of ["truoc", "sau"] as Stage[]) { const picks = plan.picks.filter(p => p.stage === stage); if (!picks.length) continue; const sent = open(planLink("https://web.vn/bai-day", { ...plan, name: "", picks }, `&bai=${lesson}`)); assert.equal(sent.name, `Bài ${lesson}`); assert.deepEqual(sent.picks.map(p => [p.id, p.stage, p.minutes]), picks.map(p => [p.id, p.stage, p.minutes]), name); }
  }
  assert.ok(placesOf("n101").length === 1 && placesOf("a1201").length === 12 && placesOf("khong-co").length === 0);
  const [where] = placesOf("n101"); assert.ok(readyPlan(where.lesson, where.kieu, where.version).picks.some(p => p.id === "n101"));
});

test("hoạt động của bài học mở từ bài dạy: mở thẳng, học sinh không thấy phần của thầy cô", () => {
  const films = entries.filter(isFilm); assert.equal(films.length, 5);
  for (const e of films) { assert.match(e.href!, /\?giai-doan=truoc&mo=1#phim$/); assert.match(asStudent(e.href!), /\?giai-doan=truoc&mo=1&hs=1#phim$/); }
  assert.equal(asStudent("https://phet.colorado.edu/x#a"), "https://phet.colorado.edu/x#a");
  assert.match(readFileSync("src/components/lesson/LessonPage.tsx", "utf8"), /const pupil = \(!!klass \|\| !!student\) && !teacherView/);
});

test("sửa bài có chia bước: thêm, dời, đổi kiểu đều giữ đúng thứ tự bước", () => {
  const ids = ["n101", "n102", "b101", "n103"], plan: Plan = { name: "", kieu: "theo-cap", picks: ids.map((id, i) => ({ ...newPick(id), stage: "trong", step: i < 2 ? 0 : 1 })) };
  assert.deepEqual(open(planLink("https://web.vn/x", plan)).picks, plan.picks);
  /* Câu của hai bước khác nhau không gộp thành một bộ. */
  assert.deepEqual(blocksOf(plan.picks).map(b => b.picks.length), [2, 1, 1]);
  /* Món đầu của bước sau, bấm Lên thì sang cuối bước trước, chưa vượt món nào. */
  const moved = shiftBlock(plan.picks, "b101", -1); assert.deepEqual(moved.map(p => [p.id, p.step]), [["n101", 0], ["n102", 0], ["b101", 0], ["n103", 1]]);
  assert.deepEqual(shiftBlock(moved, "b101", -1).map(p => p.id), ["b101", "n101", "n102", "n103"]);
  /* Câu hỏi mới vào sau câu cuối, cùng bước với câu ấy. Món khác vào cuối, theo bước cuối. */
  const more = addPicks(plan.picks, ["n104", "g101"]); assert.deepEqual(more.map(p => [p.id, p.step]), [["n101", 0], ["n102", 0], ["b101", 1], ["n103", 1], ["n104", 1], ["g101", 1]]);
  assert.ok(unstep(plan.picks).every(p => !("step" in p))); assert.deepEqual(settle(unstep(plan.picks)), unstep(plan.picks));
});
