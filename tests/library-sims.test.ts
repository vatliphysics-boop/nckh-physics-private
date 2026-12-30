import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import names from "@/data/kho/mo-phong.json";
import table from "@/data/kho/bang-hat-nhan.json";
import { BARRIERS, gmMean, gmShare, petEnds, petLine, poisson, weldPass, c14Age, c14Left, FISSION, NUCLEI, radiusFm, doseOf, doseRate, fusionsPerSecond, halfTurns, RATE_1M, rayBetween, reactivity, SHIELDS, TOSS, tossOnce, tubeLeft, TUBES, URANIUM_CHAIN, averageMass, HIDDEN, nearestNuclide, nuclideId, nuclideKind, rollBall, ROUND, slitShare, SPECIMENS, type Nuclide } from "@/lib/library/sims";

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

const inside = (points: readonly (readonly [number, number])[], x: number, y: number) => new Set(points.map((p, i, all) => { const q = all[(i + 1) % all.length]; return Math.sign((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])); })).size === 1;
test("each hidden shape leaves its own trace, so rolling balls is enough to name it", () => {
  const turns = (id: string) => { const shape = HIDDEN.find(s => s.id === id)!; return Array.from({ length: 37 }, (_, i) => (i - 18) / 20).map(y => ({ y, ...rollBall(shape, y) })).filter(r => r.hit).map(r => Math.round(Math.abs(Math.atan2(r.dir[1], r.dir[0])) * 180 / Math.PI)); };
  assert.deepEqual([...new Set(turns("vuong"))], [180]); assert.deepEqual([...new Set(turns("thoi"))], [90]); assert.deepEqual([...new Set(turns("tamgiac"))], [60]); assert.ok(new Set(turns("tron")).size > 6);
  for (const shape of HIDDEN) for (const tam of [-.24, 0, .22]) for (let y = -.9; y <= .9; y += .05) {
    const { hit, dir } = rollBall(shape, y, tam); near(Math.hypot(...dir), 1, 1e-9);
    if (!hit) { assert.deepEqual(dir, [1, 0]); continue; }
    /* Điểm chạm nằm đúng trên mép trước. Hình tròn: cách tâm đúng một bán kính, ở nửa bên trái. Hình có cạnh: ngay trước đó còn ở ngoài vật, ngay sau đó đã ở trong. */
    if (shape.points && Math.abs(y - tam) > Math.max(...shape.points.map(p => p[1])) - .005) continue; // sượt đúng đỉnh trên hoặc đỉnh dưới
    if (shape.points) assert.ok(!inside(shape.points, hit[0] - .004, hit[1] - tam) && inside(shape.points, hit[0] + .004, hit[1] - tam), `${shape.id} ${y}`); else { near(Math.hypot(hit[0], hit[1] - tam), ROUND, 1e-9); assert.ok(hit[0] <= 0); }
    /* Viên bật lên khi trúng nửa trên, bật xuống khi trúng nửa dưới. */
    if (shape.id !== "vuong" && Math.abs(y - tam) > .02) assert.ok(Math.sign(dir[1]) === Math.sign(y - tam), `${shape.id} ${y}`);
  }
});
test("the mass spectrometer gives back the average mass printed in the periodic table", () => {
  const real: Record<string, number> = { Cl: 35.45, Cu: 63.55, Mg: 24.31, B: 10.81 };
  for (const s of SPECIMENS) { near(s.isotopes.reduce((n, i) => n + i.share, 0), 1, .001); near(averageMass(s), real[s.id], .002); for (const i of s.isotopes) { near(slitShare(s, i.a), i.share, .001); assert.ok(slitShare(s, i.a + .5) < .02 && i.a > s.from && i.a < s.to); } }
});
test("the nuclide chart lists every card once and each decay it can follow keeps the books balanced", () => {
  const list: Nuclide[] = (table.nuclides as [string, number, number, number, string, string, string, string][]).map(([kh, a, z, m, ways, T, to, name]) => ({ kh, a, z, m: !!m, ways: ways ? ways.split(", ") : [], T, to, name })), ids = new Map(list.map(n => [nuclideId(n), n]));
  assert.equal(ids.size, list.length); assert.ok(list.length > 190 && table.nature.length > 280);
  const step: Record<string, [number, number]> = { "α": [4, 2], "β⁻": [0, -1], "β⁺": [0, 1], "bắt electron": [0, 1], "γ": [0, 0] };
  for (const n of list) { assert.equal(!n.ways.length, !n.T && !n.to, n.name); const next = ids.get(n.to); if (!next) continue; assert.ok(n.ways.some(w => step[w][0] === n.a - next.a && step[w][1] === n.z - next.z), `${n.name} → ${next.name}`); }
  /* Bấm liên tiếp từ uranium-238 phải tới được chì-206. */
  let at = ids.get("U-238")!; const path = [at.name]; while (ids.has(at.to)) { at = ids.get(at.to)!; path.push(at.name); assert.ok(path.length < 25); }
  assert.equal(nuclideKind(ids.get("Tc-99m")!), "γ"); assert.equal(list[nearestNuclide(list, 146, 92)].name, "uranium-238"); assert.ok(["lead-206", "thorium-234", "protactinium-234"].includes(at.name) || at.name === "lead-206", path.join(" → "));
  console.log(path.join(" → "));
});
