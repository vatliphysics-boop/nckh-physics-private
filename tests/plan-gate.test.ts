import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { isDone, NEED_TEXT, needOf, playedThrough } from "@/lib/library/gate";
import type { Item } from "@/lib/library/items";

const NONE = { answers: {}, first: {}, seen: {} };
const spans = (...list: [number, number][]) => ({ length: list.length, start: (i: number) => list[i][0], end: (i: number) => list[i][1] });
test("món nào cũng có đường làm xong: chưa làm thì chưa qua, làm rồi thì qua", () => {
  const files = readdirSync("public/kho").filter(f => /\.json$/.test(f)), items = files.flatMap(f => Object.values(JSON.parse(readFileSync(`public/kho/${f}`, "utf8")) as Record<string, Item>)).filter(x => x && typeof x === "object" && "loai" in x), kinds = new Set<string>();
  assert.ok(items.length > 900, `đọc được ${items.length} món`);
  for (const item of items) {
    const need = needOf({}, item); kinds.add(`${item.loai}:${need}`);
    if (!need) { assert.ok(isDone("a", need, NONE)); continue; }
    assert.ok(NEED_TEXT[need]); assert.ok(!isDone("a", need, NONE), item.loai);
    const work = need === "kiem-tra" ? { ...NONE, first: { a: "1" } } : need === "viet" ? { ...NONE, answers: { a: "em nghĩ là vì hạt nhân rất nhỏ" } } : { ...NONE, seen: { a: true } };
    assert.ok(isDone("a", need, work), item.loai);
  }
  assert.ok(kinds.has("a:xem"), "đoạn hoạt hình phải xem hết"); assert.ok(kinds.has("n:kiem-tra")); assert.ok(kinds.has("k:null"));
});
test("viết vài chữ cho có thì chưa qua; bị kẹt thì để lại được; món mở trang khác phải bấm mở", () => {
  assert.ok(!isDone("a", "viet", { ...NONE, answers: { a: "ok      " } })); assert.ok(isDone("a", "viet", { ...NONE, left: { a: true } }));
  assert.equal(needOf({ href: "/x" }, undefined), "mo"); assert.ok(!isDone("a", "mo", NONE)); assert.ok(isDone("a", "mo", { ...NONE, seen: { a: true } }));
});
test("kéo thẳng tới cuối đoạn hình thì chưa tính là xem hết", () => {
  assert.ok(playedThrough(spans([0, 8]), 8)); assert.ok(playedThrough(spans([0, 4], [4.2, 8]), 8)); assert.ok(!playedThrough(spans([0, .4], [7.5, 8]), 8)); assert.ok(!playedThrough(spans(), 0));
});
