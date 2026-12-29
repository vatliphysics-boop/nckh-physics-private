import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import type { Item } from "@/lib/library/items";
import { readIndex, type RawEntry } from "@/lib/library/kinds";
import { drawPaper, followUp, lessonRates, markPaper, PAPERS, scoreOf, weakTopics } from "@/lib/library/practice";

const entries = readIndex(JSON.parse(readFileSync("src/data/kho/muc-luc.json", "utf8")) as RawEntry[]), all = [21, 22, 23, 24, 25];
const items = Object.assign({}, ...["n", "d", "s"].flatMap(k => [1, 2, 3, 4, 5].map(b => JSON.parse(readFileSync(`public/kho/${k}${b}.json`, "utf8"))))) as Record<string, Item>;
const right = (item: Item) => item.loai === "n" ? String(item.dapAn) : item.loai === "d" ? item.y.map(y => y.dung ? "Đ" : "S").join("") : item.loai === "s" ? item.dapSo : "";

test("each paper adds up to ten points and always has the promised number of questions", () => {
  for (const paper of PAPERS) {
    assert.ok(Math.abs(Object.entries(paper.counts).reduce((s, [k, n]) => s + n * paper.points[k as "n"], 0) - 10) < 1e-9, paper.name);
    for (let seed = 1; seed <= 60; seed++) {
      const ids = drawPaper(entries, paper, all, seed);
      assert.equal(new Set(ids).size, ids.length);
      for (const [k, n] of Object.entries(paper.counts)) assert.equal(ids.filter(id => id[0] === k).length, n, `${paper.name} ${k} ${seed}`);
    }
  }
  const final = PAPERS.find(p => p.id === "tot-nghiep")!; assert.deepEqual([final.counts, final.minutes], [{ n: 18, d: 4, s: 6 }, 50]);
});
test("a paper covers every chosen lesson, nothing else, and mixes the three levels", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const ids = drawPaper(entries, PAPERS[2], all, seed), of = (id: string) => entries.find(e => e.id === id)!;
    for (const lesson of all) assert.ok(ids.filter(id => of(id).lesson === lesson).length >= 3, `bài ${lesson}, đề ${seed}`);
    for (const level of ["B", "H", "V"]) assert.ok(ids.filter(id => of(id).level === level).length >= 4, `${level} ${seed}`);
    assert.ok(drawPaper(entries, PAPERS[2], [23], seed).every(id => of(id).lesson === 23));
  }
});
test("a new paper avoids questions the student has met while fresh ones remain", () => {
  const first = drawPaper(entries, PAPERS[2], all, 7), second = drawPaper(entries, PAPERS[2], all, 8, new Set(first));
  assert.equal(second.filter(id => first.includes(id)).length, 0);
});
test("marks follow the national exam scale", () => {
  const paper = PAPERS[2], ids = drawPaper(entries, paper, all, 3), perfect = Object.fromEntries(ids.map(id => [id, right(items[id])]));
  assert.equal(scoreOf(markPaper(ids, items, perfect, paper.points)), 10); assert.equal(scoreOf(markPaper(ids, items, {}, paper.points)), 0);
  /* Sai một ý trong bốn ý đúng sai thì câu đó còn 0,5 điểm. */
  const tf = ids.find(id => id[0] === "d")!, slip = { ...perfect, [tf]: perfect[tf].replace(/^./, c => c === "Đ" ? "S" : "Đ") };
  assert.equal(scoreOf(markPaper(ids, items, slip, paper.points)), 9.5);
  const mc = ids.find(id => id[0] === "n")!, item = items[mc]; assert.ok(item.loai === "n");
  assert.equal(scoreOf(markPaper(ids, items, { ...perfect, [mc]: String((item.loai === "n" ? item.dapAn + 1 : 0) % 4) }, paper.points)), 9.75);
});
test("the review points at the weakest topic and the next set repeats only what was missed", () => {
  const paper = PAPERS[1], ids = drawPaper(entries, paper, all, 11), answers = Object.fromEntries(ids.map(id => [id, right(items[id])])), missed = ids.filter(id => id[0] === "d").slice(0, 2);
  for (const id of missed) answers[id] = "----";
  const marks = markPaper(ids, items, answers, paper.points), weak = weakTopics(marks);
  assert.equal(weak.reduce((s, w) => s + w.wrong, 0), 2); assert.ok(missed.map(id => items[id].chuDe).includes(weak[0].topic));
  assert.ok(lessonRates(marks).every(r => r.got <= r.full + 1e-9));
  const next = followUp(entries, marks, 5, new Set(ids)); for (const id of missed) assert.ok(next.includes(id));
  assert.ok(next.filter(id => ids.includes(id)).every(id => missed.includes(id))); assert.ok(next.length > missed.length);
  assert.deepEqual(next.map(id => id[0]), [...next].map(id => id[0]).sort((a, b) => "nds".indexOf(a) - "nds".indexOf(b)));
});
