import assert from "node:assert/strict";
import test from "node:test";
import { khoiHat, nangRieng, tanXa } from "../scripts/phim-3d/do-vat.mjs";
import { bend, DOSE, doseAt, HEAD_ON, hitsAt, ISOTOPES, kOf, leftOf, nextPower, PEAKS, shadow, survive, thickness } from "../src/lib/library/space";

test("reactor core: power holds only when one fission causes exactly one more", () => {
  assert.equal(kOf(.5), 1);
  const after = (rod: number) => { let p = 60; for (let i = 0; i < 50; i++) p = nextPower(p, rod, .1); return p; };
  assert.equal(after(.5), 60); assert.ok(after(.3) > 60); assert.ok(after(.7) < 60);
});

test("alpha scattering: the drawn path bends by the angle of Rutherford's formula", () => {
  assert.ok(Math.abs(HEAD_ON - 41.4) < .1); assert.equal(Math.round(bend(HEAD_ON / 2)), 90);
  for (const b of [10, 20, 30, 60, 120]) {
    // Bắt đầu từ rất xa để so với công thức (công thức tính cho hạt đến từ vô cực).
    const path = tanXa(b * .01, HEAD_ON * .01, -6, 5), [x1, y1] = path.at(-30)!, [x2, y2] = path.at(-1)!, angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    assert.ok(Math.abs(angle - bend(b)) < 3, `b = ${b}: hình ${angle.toFixed(1)}°, công thức ${bend(b).toFixed(1)}°`);
  }
});

test("gold foil: 2 000 layers make 0.0004 mm and the nuclei cover about four millionths of the area", () => {
  assert.ok(Math.abs(thickness(2000) - .4) < .01); const s = shadow(2000) * 1e6; assert.ok(s > 3.5 && s < 4, String(s));
});

test("decay cube: the number shown is the number drawn, and one half-life leaves about 500", () => {
  for (const seed of [41, 42, 43]) for (const tau of [0, .5, 1, 2.35, 5]) assert.equal(khoiHat(10, .34, seed).dat(tau), leftOf(seed, tau));
  const runs = Array.from({ length: 60 }, (_, i) => leftOf(41 + i, 1)), mean = runs.reduce((a, b) => a + b) / runs.length;
  assert.ok(Math.abs(mean - 500) < 8, String(mean)); assert.ok(runs.every(n => Math.abs(n - 500) < 64)); assert.ok(new Set(runs).size > 20);
  assert.deepEqual(ISOTOPES.map(x => `${x.T} ${x.unit}`), ["8 ngày", "6 giờ", "5.27 năm", "5730 năm"]);
});

test("inverse square, irradiation dose and binding energy ridge keep their numbers", () => {
  assert.equal(hitsAt(2), hitsAt(1) / 4); assert.equal(hitsAt(3), hitsAt(1) / 9);
  assert.ok(doseAt(8) < DOSE.min); assert.ok(doseAt(1.5) > DOSE.max); assert.ok([2.5, 3, 4, 5].every(v => doseAt(v) >= DOSE.min && doseAt(v) <= DOSE.max));
  assert.ok(Math.abs(survive(.3) - .1) < 1e-9);
  // Năng lượng liên kết riêng tính từ AME2020 (MeV mỗi nucleon).
  for (const [a, e] of [[2, 1.11], [4, 7.07], [12, 7.68], [56, 8.79], [141, 8.33], [235, 7.59]]) assert.ok(Math.abs(nangRieng(a) - e) < .03, `A = ${a}: ${nangRieng(a)}`);
  assert.equal(PEAKS.reduce((top, p) => nangRieng(p.a) > nangRieng(top.a) ? p : top).a, 56);
});
