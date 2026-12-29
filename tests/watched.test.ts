import assert from "node:assert/strict";
import { test } from "node:test";
import { addSpan, gaps, parseSpans, watchedPercent, writeSpans, type Span } from "@/lib/lesson/watched";

/** Phim chạy liền: cứ một phần tư giây báo một lần. */
const run = (spans: Span[], from: number, to: number) => { for (let t = from; t < to; t += .25) spans = addSpan(spans, t, Math.min(to, t + .25)); return spans; };

test("xem liền một mạch thì đủ 100%", () => {
  const seen = run([], 0, 505.3);
  assert.equal(seen.length, 1);
  assert.deepEqual(gaps(seen, 505.3), []);
  assert.equal(watchedPercent(seen, 505.3), 100);
});
test("tua qua một đoạn thì đoạn ấy còn thiếu, xem bù rồi mới đủ", () => {
  let seen = run(run([], 0, 100), 200, 500);
  assert.deepEqual(gaps(seen, 500), [[100, 200]]);
  assert.equal(watchedPercent(seen, 500), 80);
  seen = run(seen, 98, 201);
  assert.equal(watchedPercent(seen, 500), 100);
});
test("kéo thẳng tới cuối phim không tính là đã xem", () => {
  const seen = run([], 497, 500);
  assert.deepEqual(gaps(seen, 500), [[0, 497]]);
  assert.ok(watchedPercent(seen, 500) < 1);
});
test("hụt vài giây do trình duyệt báo mốc không đều thì không bắt xem lại", () => {
  const seen = run(run([], .4, 60), 62.5, 148);
  assert.equal(watchedPercent(seen, 149.2), 100);
});
test("bản ghi trong máy đọc lại được, bản hỏng thì bỏ", () => {
  const seen = run(run([], 0, 62), 90, 130.4);
  assert.deepEqual(parseSpans(writeSpans(seen)), seen);
  assert.deepEqual(parseSpans("abc,5-2,-3,7-9"), [[7, 9]]);
  assert.deepEqual(parseSpans(undefined), []);
  assert.equal(watchedPercent([], 0), 0);
});
