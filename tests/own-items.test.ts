import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { gradeItem } from "@/lib/library/check";
import { isDone, needOf } from "@/lib/library/gate";
import type { Item } from "@/lib/library/items";
import { matchOf, writePlaces } from "@/lib/library/match";
import { readIndex, type KindId, type RawEntry } from "@/lib/library/kinds";
import { COMMON, composeModel, isModel, MODEL_IDS, MODELS, modelsFor, stepsFor, WAYS, type Model } from "@/lib/library/models";
import { blankOwn, canChange, changesFrom, cleanOwn, COMMON_FORMS, entryOfOwn, fieldsOf, FORMS, freshId, itemOf, missing, MORE_FORMS, ownFrom, packOwn, safeLink, unpackOwn, viewOf, type Own } from "@/lib/library/own";
import { decodePlan, encodePlan, minutesOf, ownPart, planLink, samePlan, type Plan } from "@/lib/library/plan";
import { linesOf, plainText } from "@/lib/library/text";
import raw from "@/data/kho/muc-luc.json";

const entries = readIndex(raw as unknown as RawEntry[], true), load = (id: string) => (JSON.parse(readFileSync(`public/kho/${id.slice(0, 2)}.json`, "utf8")) as Record<string, Item>)[id];
const mine: Own = { loai: "n", cau: "Hạt nhân ¹²₆C có mấy neutron?", chon: ["6", "12", "", "18"], dapAn: 0, giai: "12 – 6 = 6." };
const plan: Plan = { name: "Bài của tôi", kieu: "theo-cap", picks: [{ id: "n101", stage: "trong", minutes: 2 }, { id: "q001", stage: "trong", minutes: 7, own: mine }, { id: "q002", stage: "sau", minutes: 5, own: { loai: "q", ten: "Xem lại", chu: "Xem video rồi ghi hai ý.", link: "https://youtu.be/tSb32y0PZ_I" } }] };
const open = (link: string) => { const url = new URL(link, "https://web.vn"); return decodePlan(url.searchParams, url.hash.slice(1)); };

test("bài có món tự soạn đi trọn trong đường link, mở ra y như cũ", () => {
  const link = planLink("/bai-day", plan); assert.deepEqual(open(link), plan); assert.ok(samePlan(open(link), plan)); assert.ok(link.length < 700, String(link.length));
  /* Nội dung thầy cô viết chỉ nằm sau dấu #, phần gửi lên máy chủ không có. */
  const server = link.split("#")[0]; assert.ok(!decodeURIComponent(server).includes("neutron")); assert.ok(!server.includes("youtu"));
  /* Link bị cắt đuôi: món kho vẫn mở được, món tự soạn thì thiếu chứ không hiện sai. */
  assert.deepEqual(open(link.slice(0, -40)).picks.map(p => p.id), ["n101"]);
  assert.equal(ownPart({ name: "", picks: [plan.picks[0]] }), ""); assert.equal(encodePlan({ name: "", picks: [plan.picks[0]] }), "mon=-n101-");
});
test("link lạ hoặc bị sửa bậy không đưa được thứ nguy hiểm vào trang", () => {
  const bad = { q001: { loai: "q", ten: "x", chu: "y", link: "javascript:alert(1)" }, q002: { loai: "n", cau: 5, chon: "abc", dapAn: 99 }, q003: { loai: "zz" }, n101: { loai: "n" }, q004: { loai: "n", goc: "../../x" }, q005: { loai: "h", goc: "h101" }, q006: null, q007: { loai: "hasOwnProperty" } } as unknown as Record<string, Own>;
  const got = unpackOwn(packOwn(bad)); assert.equal(got.q001.link, ""); assert.deepEqual(Object.keys(got).sort(), ["q001", "q002", "q004"]); assert.deepEqual(got.q002, { loai: "n", cau: "", chon: [], dapAn: 0 }); assert.equal(got.q004.goc, undefined);
  for (const text of ["", "***", "AAAA", "a".repeat(70_000)]) assert.deepEqual(unpackOwn(text), {});
  for (const link of ["javascript:alert(1)", "data:text/html,x", "file:///etc/passwd", "ftp://a.vn/x", "khong phai link"]) assert.equal(safeLink(link), "", link); assert.equal(safeLink("youtube.com/watch?v=tSb32y0PZ_I"), "https://youtube.com/watch?v=tSb32y0PZ_I");
  assert.equal(viewOf("https://www.youtube.com/watch?v=tSb32y0PZ_I&t=5").src, "https://www.youtube-nocookie.com/embed/tSb32y0PZ_I?rel=0"); assert.equal(viewOf("https://youtube.com/shorts/tSb32y0PZ_I").as, "video"); assert.equal(viewOf("https://youtube.com.xau.vn/watch?v=tSb32y0PZ_I").as, "trang");
  assert.equal(viewOf("https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/view?usp=sharing").src, "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/preview"); assert.equal(viewOf("https://a.vn/hinh.png").as, "hinh"); assert.equal(viewOf("http://a.vn/hinh.png").as, "trang");
});
test("món tự soạn chấm, khoá bước và in như món của kho", () => {
  const item = itemOf(mine)!; assert.deepEqual((item as { chon: string[] }).chon, ["6", "12", "18"]); assert.equal(gradeItem(item, "0"), 1); assert.equal(gradeItem(item, "1"), 0); assert.equal(needOf(entryOfOwn("q001", mine), item), "kiem-tra");
  /* Phương án đúng nằm sau một ô trống thì vẫn chấm đúng ô ấy. */
  assert.equal(gradeItem(itemOf({ ...mine, dapAn: 3 })!, "2"), 1);
  const number = itemOf({ loai: "s", cau: "Tính", dapSo: "7,07", lech: "0,05", donVi: "MeV", giai: "" })!; assert.equal(gradeItem(number, "7,1"), 1); assert.equal(gradeItem(number, "7,2"), 0); assert.equal(gradeItem(itemOf({ loai: "s", cau: "Tính", dapSo: "7,07", lech: "", donVi: "", giai: "" })!, "7.07"), 1);
  const video = itemOf(plan.picks[2].own!)!; assert.equal(needOf(undefined, video), "xem-link"); assert.ok(!isDone("q002", "xem-link", { answers: {}, first: {}, seen: {} })); assert.ok(isDone("q002", "xem-link", { answers: {}, first: {}, seen: { q002: true } })); assert.equal(needOf(undefined, itemOf({ loai: "q", ten: "a", chu: "b", link: "" })!), null);
  assert.match(plainText(item, true), /Đáp án A\. 12 – 6 = 6\./); assert.ok(linesOf(video).some(l => l.text.includes("hai ý")));
});
test("sửa món của kho chỉ ghi phần đã đổi, bản gốc giữ nguyên", () => {
  for (const kind of ["n", "s", "d", "t", "l", "m", "v", "g", "w", "x", "k", "r", "c", "i", "a", "o", "y"] as KindId[]) {
    const id = entries.find(e => e.kind === kind && !e.href)!.id, original = load(id), before = JSON.stringify(original), start = ownFrom(original); assert.ok(canChange(kind), kind);
    assert.equal(changesFrom(original, id, start), null, `${id} chưa sửa gì`); assert.deepEqual(missing(start), [], `${id} thiếu ô`);
    const key = fieldsOf(kind).find(f => f.as === "doan" || f.as === "dong")!.key, change = changesFrom(original, id, { ...start, [key]: "Lời của tôi" })!; assert.deepEqual(Object.keys(change).sort(), ["goc", key, "loai"].sort(), id);
    const back = cleanOwn(JSON.parse(JSON.stringify(change)))!, made = itemOf(back, original) as unknown as Record<string, unknown>; assert.equal(made[key], "Lời của tôi"); assert.equal(JSON.stringify(original), before, `${id} bị đổi bản gốc`);
    assert.equal(itemOf(back), undefined, "thiếu bản gốc thì không dựng nửa vời");
  }
});
test("mọi dạng soạn mới đều có mẫu trống, báo thiếu bằng lời, điền đủ thì hiện được", () => {
  assert.deepEqual([...COMMON_FORMS, ...MORE_FORMS].sort(), Object.keys(FORMS).sort());
  for (const kind of [...COMMON_FORMS, ...MORE_FORMS]) {
    const blank = blankOwn(kind); assert.ok(missing(blank).length > 0, kind);
    const full: Own = { ...blank, ...Object.fromEntries(fieldsOf(kind).map(f => [f.key, f.as === "phuong-an" ? ["1", "2", "", ""] : f.as === "kieu" ? "ghep" : f.as === "danh-sach" ? (kind === "j" && f.key === "dong" ? ["Tia α = hạt nhân helium", "Tia γ = sóng điện từ"] : ["một", "hai"]) : f.as === "dung-sai" ? ["a", "b", "c", "d"].map(cau => ({ cau, dung: true, giai: "" })) : f.as === "so" ? "2,5" : f.as === "link" ? "https://a.vn" : "chữ"])) };
    assert.deepEqual(missing(full), [], kind); const item = itemOf(cleanOwn(JSON.parse(JSON.stringify(full)))!)!; assert.ok(linesOf(item).length > 0, kind); assert.ok(entryOfOwn("q001", full).title.length > 0, kind);
  }
  assert.deepEqual(missing({ ...mine, dapAn: 2 }), ["Phương án đúng đang để trống"]); assert.deepEqual(missing({ ...mine, chon: ["6", "6", "", ""] }), ["Có hai phương án giống nhau"]);
  assert.equal(freshId(["q001", "q003"]), "q002");
});
test("bài ghép và câu tự luận: thầy cô soạn được cả bốn kiểu, sửa món của kho không mất ý nào", () => {
  const make = (kieu: string, dong: string[], thua: string[] = []) => ({ ...blankOwn("j"), ten: "Thử", kieu, dong, thua }) as Own, play = (own: Own) => itemOf(cleanOwn(JSON.parse(JSON.stringify(own)))!) as Extract<Item, { loai: "j" }>;
  for (const own of [make("ghep", ["Tia α = hạt nhân helium", "E = mc² | hệ thức Einstein"], ["thẻ thừa"]), make("xep", ["một", "hai", "ba"]), make("nhom", ["tia γ = sóng", "tia α = hạt", "tia β = hạt"]), make("dien", ["Tia [α] dừng ở [giấy]."], ["nhôm"])]) {
    assert.deepEqual(missing(own), []); const item = play(own), { right, options } = matchOf(item); assert.equal(gradeItem(item, writePlaces(right)), 1); assert.ok(item.lenh.length > 5 && options.length >= 2); assert.deepEqual(unpackOwn(packOwn({ q001: own })).q001, cleanOwn(own));
  }
  assert.deepEqual(matchOf(play(make("ghep", ["E = mc² | hệ thức Einstein", "A = Z + N | số khối"]))).slots, ["E = mc²", "A = Z + N"]);
  assert.deepEqual(missing(make("ghep", ["thiếu vế", "a = b"])), ["Mỗi dòng cần đủ hai vế, ngăn bằng dấu ="]); assert.deepEqual(missing(make("dien", ["không có chỗ trống"])), ["Đặt chữ cần điền trong dấu [ ]"]);
  const pool = (kind: string) => Object.entries(JSON.parse(readFileSync(`public/kho/${kind}1.json`, "utf8")) as Record<string, Item>)[0];
  const [fid, essay] = pool("f"), before = ownFrom(essay); assert.equal(changesFrom(essay, fid, before), null); assert.ok(essay.loai === "f" && essay.y.every(y => String(before.de).includes(y.hoi) && String(before.dap).includes(y.dap)));
  const edited = changesFrom(essay, fid, { ...before, dap: "Lời giải mới" })!, shown = itemOf(edited, essay) as Extract<Item, { loai: "f" }>; assert.equal(shown.y.length, 1); assert.equal(shown.y[0].dap, "Lời giải mới"); assert.ok(essay.loai === "f" && shown.de.includes(essay.y[0].hoi));
  const [jid, set] = pool("j"), changed = changesFrom(set, jid, { ...ownFrom(set), lenh: "Câu lệnh mới" })!; assert.deepEqual(changed, { loai: "j", goc: jid, lenh: "Câu lệnh mới" }); assert.equal((itemOf(changed, set) as Extract<Item, { loai: "j" }>).lenh, "Câu lệnh mới");
});
test("mười hai kiểu dạy: bài ghép ra vừa một tiết, đủ nguồn, không bắt buộc điều gì", () => {
  assert.equal(MODEL_IDS.length, 12); assert.equal(COMMON.length, 3); assert.ok(isModel("theo-cap") && !isModel("toString") && !isModel(undefined));
  for (const id of MODEL_IDS) {
    const model: Model = MODELS[id]; assert.ok(model.sources.length && model.sources.every(s => s.href.startsWith("https://")), id); assert.ok(model.proof.length > 60 && model.care.length > 20, id);
    for (const lesson of [21, 22, 23, 24, 25]) for (const seed of [0, 1]) {
      const made = composeModel(entries, lesson, id, seed), trong = minutesOf(made.picks, "trong"); assert.ok(trong >= 34 && trong <= 45, `${id} bài ${lesson}: ${trong} phút trên lớp`); assert.equal(new Set(made.picks.map(p => p.id)).size, made.picks.length, id);
      assert.equal(made.picks.length, model.steps.flatMap(s => s.take).reduce((n, t) => n + t.count, 0), `${id} bài ${lesson} thiếu món`); assert.ok(made.picks.every(p => { const e = entries.find(x => x.id === p.id)!; return e.lesson === lesson || e.lesson === 0 || lesson === 25; }), `${id} bài ${lesson} có món lạc bài`);
      assert.deepEqual(open(planLink("/bai-day", made)), made);
    }
  }
  /* Món nào của kho cũng thuộc ít nhất một kiểu, trừ tài liệu in và vài hoạt động chỉ có trong bài học. */
  for (const e of entries.filter(e => !"eu".includes(e.kind))) assert.ok(modelsFor(e).length > 0, e.id);
  for (const [kind, ways] of Object.entries(WAYS)) for (const id of Object.keys(ways!)) assert.ok(isModel(id), `${kind} ${id}`);
  assert.ok(stepsFor(entries.find(e => e.kind === "n" && e.level === "H")!, "theo-cap").length <= 1);
  /* Bộ lọc “Kiểu dạy” của kho: bước nào ở bài nào cũng phải có món, và dạng món nào có lời chỉ cách dùng thì phải nằm trong một bước. */
  for (const id of MODEL_IDS) for (const step of MODELS[id].steps) for (const lesson of [21, 22, 23, 24, 25])
    assert.ok(entries.some(e => (e.lesson === lesson || (e.lesson === 0 && e.kind !== "e")) && stepsFor(e, id).some(s => s.name === step.name)), `${id}, ${step.name}, bài ${lesson}: trống`);
  for (const [kind, ways] of Object.entries(WAYS)) for (const id of Object.keys(ways!)) assert.ok(isModel(id) && MODELS[id].steps.some(s => s.take.some(t => t.kind === kind)), `${kind} chưa có bước trong ${id}`);
});
