import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import names from "@/data/kho/mo-phong.json";
import { BARRIERS, gmMean, gmShare, petEnds, petLine, poisson, weldPass, c14Age, c14Left, FISSION, NUCLEI, radiusFm, doseOf, doseRate, fusionsPerSecond, halfTurns, RATE_1M, rayBetween, reactivity, SHIELDS, TOSS, tossOnce, tubeLeft, TUBES, URANIUM_CHAIN } from "@/lib/library/sims";

const near = (a: number, b: number, share = .02) => assert.ok(Math.abs(a - b) <= Math.abs(b) * share, `${a} khác ${b}`);
const random = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

test("the fission example keeps both sums and the nuclei to count are written correctly", () => {
  const { target, middle, light, heavy, free } = FISSION;
  assert.equal(target.a + 1, middle.a); assert.equal(light.a + heavy.a + free, middle.a); assert.equal(light.z + heavy.z, middle.z); assert.equal(target.z, middle.z);
  assert.deepEqual(NUCLEI.map(x => [x.id, x.a - x.z]), [["He4", 2], ["C12", 6], ["C14", 8], ["U235", 143], ["U238", 146]]); for (const x of NUCLEI) assert.ok(x.id === `${x.kh}${x.a}` && x.name.endsWith(String(x.a)));
  near(radiusFm(27), 3.6); near(radiusFm(238), 7.44);
});
test("a Geiger tube sees a small, falling share of the source and its counts scatter like a Poisson variable", () => {
  near(gmShare(0), .5); near(gmShare(10), .25 / 100, .02); near(gmMean(0, 5, 60), 24); assert.ok(gmShare(4) / gmShare(8) > 3.7 && gmShare(4) / gmShare(8) < 4.1);
  for (const mean of [4, 24, 200]) { const next = random(mean + 3), list = Array.from({ length: 6000 }, () => poisson(mean, next)), m = list.reduce((a, b) => a + b) / list.length, v = list.reduce((a, b) => a + (b - m) ** 2, 0) / list.length; near(m, mean, .05); near(v, mean, .12); assert.ok(list.every(n => Number.isInteger(n) && n >= 0)); }
});
test("each hidden source can be told apart by paper, aluminium and lead", () => {
  const pass = Object.fromEntries(BARRIERS.map(b => [b.id, b.pass]));
  assert.equal(pass.giay["α"], 0); assert.ok(pass.giay["β⁻"] > .9); assert.equal(pass.nhom["β⁻"], 0); assert.ok(pass.nhom["γ"] > .85); assert.ok(pass.chi["γ"] > .08 && pass.chi["γ"] < .15);
});
test("PET lines cross the ring at two opposite points and pass close to the tumour; a hollow weld lets more rays through", () => {
  const next = random(9), spot: [number, number] = [.24, -.16];
  for (let i = 0; i < 300; i++) { const line = petLine(spot, next), [a, b] = petEnds(line); near(Math.hypot(...a), 1, 1e-9); near(Math.hypot(...b), 1, 1e-9); const away = Math.abs((spot[0] - a[0]) * Math.sin(line.angle) - (spot[1] - a[1]) * Math.cos(line.angle)); assert.ok(away < .12, String(away)); }
  assert.ok(weldPass(.5, .5) / weldPass(0, .5) > 1.4); near(weldPass(0, .9), 2 ** (-2 / 1.3));
});
test("tossing follows its chance and never brings a decayed item back", () => {
  near(halfTurns(TOSS.xu.chance), 1); near(halfTurns(TOSS.xucxac.chance), 3.8);
  for (const { chance } of Object.values(TOSS)) {
    let gone = Array<number>(20000).fill(0); const next = random(5);
    for (let turn = 1; turn <= 6; turn++) { const after = tossOnce(gone, chance, turn, next); assert.ok(gone.every((g, i) => !g || after[i] === g)); gone = after; near(gone.filter(g => !g).length / 20000, (1 - chance) ** turn, .06); }
  }
});
test("carbon-14 ages and shares are inverse of each other", () => {
  near(c14Left(5730), .5); near(c14Left(11460), .25); for (const years of [100, 2300, 9400, 23000]) near(c14Age(c14Left(years)), years, 1e-9);
});
test("distance, time and shielding each act the way the textbook says", () => {
  near(doseRate(1, 1), RATE_1M); near(doseRate(2, 1), doseRate(1, 1) / 4, 1e-9); near(doseOf(1, 1, 60), 2 * doseOf(1, 1, 30), 1e-9);
  const pass = Object.fromEntries(SHIELDS.map(s => [s.id, s.pass])); assert.equal(pass.khong, 1); assert.ok(pass.nhom > .75 && pass.nhom < .9); near(pass.chi2, .1185); assert.ok(pass.chi5 < .006);
  /* Nhiệm vụ trong mô phỏng làm được bằng nhiều cách, nhưng không che, đứng gần thì không đạt. */
  assert.ok(doseOf(.5, 1, 10) > 1); assert.ok(doseOf(5, 1, 15) <= 1); assert.ok(doseOf(2, pass.chi2, 20) <= 1); assert.ok(doseOf(1, pass.chi5, 60) <= 1);
});
test("the uranium chain has 8 alpha and 6 beta steps and every step balances", () => {
  const rays = URANIUM_CHAIN.slice(1).map((c, i) => rayBetween(URANIUM_CHAIN[i], c));
  assert.deepEqual([rays.length, rays.filter(r => r === "α").length, rays.filter(r => r === "β⁻").length], [14, 8, 6]);
  assert.deepEqual([URANIUM_CHAIN[0].a, URANIUM_CHAIN[0].z, URANIUM_CHAIN[14].a, URANIUM_CHAIN[14].z], [238, 92, 206, 82]);
});
test("fusion rate climbs with temperature like the measured reactivity", () => {
  near(reactivity(116), 1.14e-16); near(reactivity(232), 4.33e-16); near(reactivity(58), 1.37e-17);
  let last = 0; for (let t = 5; t <= 230; t += 5) { const r = reactivity(t); assert.ok(r > last, String(t)); last = r; }
  assert.ok(reactivity(150) / reactivity(15) > 1000); near(fusionsPerSecond(200), 2); assert.ok(fusionsPerSecond(15) < .001);
});
test("each hospital request has exactly one tube that fits", () => {
  const left = (id: string, minutes: number) => tubeLeft(TUBES.find(t => t.id === id)!.half, minutes);
  near(left("F", 120), .469); assert.ok(left("C", 120) < .02 && left("O", 120) < 1e-6); near(left("Tc", 360), .5); near(left("O", 2.04), .5); assert.ok(left("O", 15) < .01);
});
test("every simulation named in the library exists on the site", () => {
  const known = readFileSync("src/components/library/sims/index.tsx", "utf8") + readFileSync("src/components/library/SimulationView.tsx", "utf8") + readFileSync("src/lib/curriculum.ts", "utf8");
  for (const key of Object.keys(names)) assert.ok(known.includes(`"${key}"`), key);
});
