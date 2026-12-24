import test from "node:test";
import assert from "node:assert/strict";
import { BEAM, BINDING_CURVE, BOUND, chain, describe, ELEMENTS, factorOf, fireBeam, HEAD_ON, markAt, REACTIONS, scatterAngle, STABLE, sum, SYMBOLS, trajectory, trendOf } from "@/lib/lesson/sims";

test("đường bay tính bằng máy trùng công thức Rutherford", () => {
  for (const b of [5, 10, 30, 60, 100]) {
    const marks = trajectory(b, 900), last = marks[marks.length - 1], before = marks[marks.length - 2];
    const angle = Math.atan2(last.y - before.y, last.x - before.x) * 180 / Math.PI;
    assert.ok(Math.abs(angle - scatterAngle(b)) < 1.5, `b = ${b}: ${angle.toFixed(1)} so với ${scatterAngle(b).toFixed(1)}`);
  }
});

test("bắn thẳng vào tâm thì quay lại, chỗ gần nhất đúng bằng 2Ze²/E", () => {
  const marks = trajectory(0, 300), nearest = Math.min(...marks.map(m => Math.hypot(m.x, m.y)));
  assert.equal(Math.round(scatterAngle(0)), 180);
  assert.ok(Math.abs(nearest - HEAD_ON) < 0.5, `${nearest} so với ${HEAD_ON}`);
  assert.ok(marks[marks.length - 1].x < -290);
  assert.ok(Math.abs(markAt(marks, 0).x - marks[0].x) < 1e-9 && Math.abs(markAt(marks, 1).x - marks[marks.length - 1].x) < 1e-6);
});

test("chùm mười nghìn hạt: phần lớn đi gần thẳng, rất ít bật ngược", () => {
  let state = 7; const random = () => { state = (state * 1664525 + 1013904223) % 4294967296; return state / 4294967296; };
  const runs = Array.from({ length: 40 }, () => fireBeam(random));
  for (const run of runs) { assert.equal(run.straight + run.bent + run.back, BEAM); assert.ok(run.straight > 9750); }
  const back = runs.reduce((n, run) => n + run.back, 0) / runs.length;
  assert.ok(back > 0.4 && back < 1.8, `trung bình ${back} hạt bật ngược`);
});

test("hai mươi nguyên tố, mỗi nguyên tố có đồng vị bền; carbon-14 và fluorine-18 không bền", () => {
  assert.equal(ELEMENTS.length, 20); assert.equal(STABLE.length, 20);
  assert.ok(STABLE.every((list, i) => list.length > 0 && list.every(a => a >= i + 1)));
  assert.deepEqual([describe(6, 6).stable, describe(6, 8).stable, describe(9, 9).stable, describe(8, 10).stable], [true, false, false, true]);
  assert.equal(describe(8, 10).name, "oxygen-18");
});

test("năng lượng liên kết riêng: sắt-56 cao nhất trong các hạt nhân cho chọn, đường cong đi qua các điểm ấy", () => {
  assert.equal([...BOUND].sort((x, y) => y.e - x.e)[0].id, "fe56");
  for (const item of BOUND) assert.ok(BINDING_CURVE.some(([a, e]) => a === item.a && Math.abs(e - item.e) < 0.011), item.name);
  assert.ok(BINDING_CURVE.every(([, e]) => e <= 8.8));
});

test("mọi phương trình bảo toàn số nucleon và điện tích, hạt cần tìm có kí hiệu", () => {
  for (const r of REACTIONS) {
    assert.equal(sum(r.left, "a"), sum(r.right, "a"), r.id); assert.equal(sum(r.left, "z"), sum(r.right, "z"), r.id);
    assert.equal(SYMBOLS[r.right[0].z], r.right[0].symbol, r.id);
  }
});

test("cắm thanh sâu thì số phân hạch giảm, mốc 50% giữ nguyên", () => {
  assert.deepEqual([20, 50, 80].map(trendOf), ["tang", "giu", "giam"]);
  assert.ok(factorOf(0) > factorOf(100));
  assert.ok(chain(20).every((n, i, all) => i === 0 || n > all[i - 1]) && chain(80).every((n, i, all) => i === 0 || n < all[i - 1]));
  assert.ok(chain(50).every(n => Math.abs(n - 100) < 1e-9));
});
