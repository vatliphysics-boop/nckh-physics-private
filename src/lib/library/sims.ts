/** Phép tính của các mô phỏng trong kho. Phần vẽ nằm ở src/components/library/sims. */

/* ---------- Hạt nhân để xoay và đếm ---------- */
export const NUCLEI = [{ id: "He4", name: "Helium-4", kh: "He", a: 4, z: 2 }, { id: "C12", name: "Carbon-12", kh: "C", a: 12, z: 6 }, { id: "C14", name: "Carbon-14", kh: "C", a: 14, z: 6 }, { id: "U235", name: "Uranium-235", kh: "U", a: 235, z: 92 }, { id: "U238", name: "Uranium-238", kh: "U", a: 238, z: 92 }] as const;
/** Bán kính theo SGK: R = 1,2·10⁻¹⁵·A^(1/3) m, tính bằng 10⁻¹⁵ m. */
export const radiusFm = (a: number) => 1.2 * Math.cbrt(a);

/* ---------- Một phân hạch ---------- */
/** Phương trình ví dụ của SGK trang 100: uranium-235 nuốt một neutron rồi vỡ thành yttrium-95, iodine-138 và ba neutron. */
export const FISSION = { target: { kh: "U", a: 235, z: 92 }, middle: { kh: "U", a: 236, z: 92 }, light: { kh: "Y", a: 95, z: 39 }, heavy: { kh: "I", a: 138, z: 53 }, free: 3 } as const;

/* ---------- Gieo đồng xu, xúc xắc thay cho phân rã ---------- */
export const TOSS = { xu: { name: "Đồng xu", gone: "ra mặt sấp", chance: 1 / 2 }, xucxac: { name: "Xúc xắc", gone: "ra mặt số 1", chance: 1 / 6 } } as const;
export type TossKind = keyof typeof TOSS;
/** Sau bao nhiêu lượt thì trung bình còn một nửa: 1 lượt với đồng xu, khoảng 3,8 lượt với xúc xắc. */
export const halfTurns = (chance: number) => Math.log(.5) / Math.log(1 - chance);
/** gone[i]: lượt mà hạt i biến mất, 0 là còn. */
export const tossOnce = (gone: number[], chance: number, turn: number, random: () => number) => gone.map(g => g || (random() < chance ? turn : 0));

/* ---------- Carbon-14 ---------- */
export const C14 = 5730;
export const c14Left = (years: number) => 2 ** (-years / C14);
export const c14Age = (share: number) => -C14 * Math.log2(share);

/* ---------- Khoảng cách, thời gian, che chắn ---------- */
/** Suất liều cách 1 m một nguồn caesium-137 độ phóng xạ 1 GBq, khoảng 90 µSv mỗi giờ. */
export const RATE_1M = 90;
/** Bề dày làm tia γ của caesium-137 còn một nửa: chì 0,65 cm, nhôm 3,4 cm. */
export const SHIELDS = [
  { id: "khong", name: "Không che", pass: 1, color: "" }, { id: "nhom", name: "Nhôm 1 cm", pass: 2 ** (-1 / 3.4), color: "#b9c6da" },
  { id: "chi2", name: "Chì 2 cm", pass: 2 ** (-2 / .65), color: "#5d6a80" }, { id: "chi5", name: "Chì 5 cm", pass: 2 ** (-5 / .65), color: "#3d4860" },
] as const;
export const doseRate = (metres: number, pass: number) => RATE_1M / metres ** 2 * pass;
export const doseOf = (metres: number, pass: number, minutes: number) => doseRate(metres, pass) * minutes / 60;

/* ---------- Chuỗi phân rã của uranium-238, chỉ nhánh chính ---------- */
export const URANIUM_CHAIN: { kh: string; a: number; z: number; ten: string; T: string }[] = [
  { kh: "U", a: 238, z: 92, ten: "uranium-238", T: "4,47 tỉ năm" }, { kh: "Th", a: 234, z: 90, ten: "thorium-234", T: "24,1 ngày" }, { kh: "Pa", a: 234, z: 91, ten: "protactinium-234", T: "1,16 phút" },
  { kh: "U", a: 234, z: 92, ten: "uranium-234", T: "245 500 năm" }, { kh: "Th", a: 230, z: 90, ten: "thorium-230", T: "75 400 năm" }, { kh: "Ra", a: 226, z: 88, ten: "radium-226", T: "1 600 năm" },
  { kh: "Rn", a: 222, z: 86, ten: "radon-222", T: "3,82 ngày" }, { kh: "Po", a: 218, z: 84, ten: "polonium-218", T: "3,1 phút" }, { kh: "Pb", a: 214, z: 82, ten: "chì-214", T: "26,8 phút" },
  { kh: "Bi", a: 214, z: 83, ten: "bismuth-214", T: "19,9 phút" }, { kh: "Po", a: 214, z: 84, ten: "polonium-214", T: "0,00016 giây" }, { kh: "Pb", a: 210, z: 82, ten: "chì-210", T: "22,2 năm" },
  { kh: "Bi", a: 210, z: 83, ten: "bismuth-210", T: "5,01 ngày" }, { kh: "Po", a: 210, z: 84, ten: "polonium-210", T: "138 ngày" }, { kh: "Pb", a: 206, z: 82, ten: "chì-206", T: "bền" },
];
/** Tia nào vừa bay ra giữa hai hạt nhân liền nhau của chuỗi. */
export const rayBetween = (from: { a: number; z: number }, to: { a: number; z: number }) => from.a - to.a === 4 && from.z - to.z === 2 ? "α" : from.a === to.a && to.z - from.z === 1 ? "β⁻" : "?";

/* ---------- Tổng hợp deuterium và tritium theo nhiệt độ ---------- */
/** Tốc độ phản ứng ⟨σv⟩ (cm³/s) theo nhiệt độ (triệu độ), đổi từ bảng của Bosch và Hale 1992: 1, 2, 5, 10, 15, 20 keV. */
const REACTIVITY: [number, number][] = [[11.6, 6.86e-21], [23.2, 2.98e-19], [58, 1.37e-17], [116, 1.14e-16], [174, 2.74e-16], [232, 4.33e-16]];
export function reactivity(millions: number) {
  if (millions <= 0) return 0;
  const i = Math.max(1, Math.min(REACTIVITY.length - 1, REACTIVITY.findIndex(([t]) => t >= millions) < 0 ? REACTIVITY.length - 1 : REACTIVITY.findIndex(([t]) => t >= millions)));
  const [t0, r0] = REACTIVITY[i - 1], [t1, r1] = REACTIVITY[i], slope = Math.log(r1 / r0) / Math.log(t1 / t0);
  return r0 * (millions / t0) ** slope;
}
/** Số phản ứng mỗi giây hiện trên màn hình, giữ đúng tỉ lệ với tốc độ phản ứng thật. Ở 200 triệu độ khoảng hai lần mỗi giây. */
export const fusionsPerSecond = (millions: number) => 2 * reactivity(millions) / reactivity(200);

/* ---------- Ống thuốc trong y học hạt nhân ---------- */
export const TUBES = [{ id: "O", full: "O-15", name: "¹⁵O", half: 2.04, color: "#ff6a4a" }, { id: "C", full: "C-11", name: "¹¹C", half: 20.4, color: "#ffb02e" }, { id: "F", full: "F-18", name: "¹⁸F", half: 109.8, color: "#2fb87a" }, { id: "Tc", full: "Tc-99m", name: "⁹⁹ᵐTc", half: 360.9, color: "#23a6e8" }] as const;
export const tubeLeft = (half: number, minutes: number) => 2 ** (-minutes / half);

/* ---------- Máy đếm Geiger ---------- */
/** Cửa sổ ống đếm bán kính 1 cm. Phần tia bay trúng cửa sổ khi nguồn cách d cm, tính theo góc khối của một đĩa tròn. */
export const gmShare = (d: number) => (1 - d / Math.hypot(d, 1)) / 2;
/** Phông tự nhiên với ống đếm nhỏ: khoảng 24 xung mỗi phút. */
export const GM_BACKGROUND = .4;
/** Số xung trung bình đếm được trong một khoảng thời gian. bq = 0 là đã cất nguồn. */
export const gmMean = (bq: number, d: number, seconds: number) => (bq * gmShare(d) + GM_BACKGROUND) * seconds;
/** Số xung của một lần đếm: phân bố Poisson, lần nào cũng lệch một chút quanh trung bình. */
export function poisson(mean: number, random: () => number) {
  if (mean <= 0) return 0;
  if (mean > 60) return Math.max(0, Math.round(mean + Math.sqrt(mean) * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())));
  const stop = Math.exp(-mean); let n = 0, product = random();
  while (product > stop) { n++; product *= random(); }
  return n;
}

/* ---------- Ba nguồn bí ẩn và các tấm chắn ---------- */
export type Ray = "α" | "β⁻" | "γ";
/** Phần tia còn lại sau tấm chắn. β của yttrium-90 bay xa nhất khoảng 4 mm trong nhôm; γ của caesium-137 qua 3,4 cm nhôm hoặc 0,65 cm chì thì còn một nửa. */
export const BARRIERS: { id: string; name: string; pass: Record<Ray, number> }[] = [
  { id: "khong", name: "Không chắn", pass: { "α": 1, "β⁻": 1, "γ": 1 } }, { id: "giay", name: "Tờ giấy", pass: { "α": 0, "β⁻": .95, "γ": 1 } },
  { id: "nhom", name: "Nhôm 5 mm", pass: { "α": 0, "β⁻": 0, "γ": 2 ** (-.5 / 3.4) } }, { id: "chi", name: "Chì 2 cm", pass: { "α": 0, "β⁻": 0, "γ": 2 ** (-2 / .65) } },
];

/* ---------- Soi mối hàn ---------- */
/** Tia γ của iridium-192 qua 1,3 cm thép thì còn một nửa. Tấm thép 2 cm, chỗ rỗ khuyết 0,8 cm. */
export const WELD = { half: 1.3, plate: 2, hole: .8, width: .055 };
export const weldPass = (x: number, at: number) => 2 ** (-(WELD.plate - WELD.hole * Math.exp(-(((x - at) / WELD.width) ** 2))) / WELD.half);

/* ---------- Máy PET ---------- */
/** Đường nối hai đầu dò cùng kêu: đi qua chỗ positron gặp electron, lệch vài milimét. Toạ độ tính theo bán kính vòng đầu dò. */
export function petLine(spot: [number, number], random: () => number): { angle: number; x: number; y: number } {
  const blur = () => (random() + random() + random() - 1.5) * .05;
  return { angle: random() * Math.PI, x: spot[0] + blur(), y: spot[1] + blur() };
}
/** Hai điểm mà đường thẳng qua (x, y) theo góc angle cắt vòng đầu dò bán kính 1. */
export function petEnds({ angle, x, y }: { angle: number; x: number; y: number }): [[number, number], [number, number]] {
  const c = Math.cos(angle), s = Math.sin(angle), b = x * c + y * s, d = Math.sqrt(Math.max(0, b * b - (x * x + y * y - 1)));
  return [[x + (-b + d) * c, y + (-b + d) * s], [x + (-b - d) * c, y + (-b - d) * s]];
}

/* ---------- So bán kính ---------- */
export const SIZES = [{ kh: "He", a: 4, z: 2 }, { kh: "C", a: 12, z: 6 }, { kh: "Al", a: 27, z: 13 }, { kh: "S", a: 32, z: 16 }, { kh: "Fe", a: 56, z: 26 }, { kh: "Ag", a: 107, z: 47 }, { kh: "Au", a: 197, z: 79 }, { kh: "U", a: 238, z: 92 }] as const;

/* ---------- Hộp kín ---------- */
/** Vật giấu trong hộp. Toạ độ mỗi chiều từ –1 tới 1; bi luôn vào từ bên trái, chạy sang phải. */
export type Hidden = { id: string; name: string; clue: string; points: [number, number][] | null };
const corners = (n: number, r: number, turn: number) => Array.from({ length: n }, (_, i): [number, number] => [r * Math.cos(turn + i / n * 2 * Math.PI), r * Math.sin(turn + i / n * 2 * Math.PI)]);
export const ROUND = .46;
export const HIDDEN: Hidden[] = [
  { id: "tron", name: "Hình tròn", clue: "Bi trúng gần giữa thì bật ngược, trúng sát mép thì chỉ lệch ít. Góc lệch đổi dần.", points: null },
  { id: "vuong", name: "Hình vuông", clue: "Viên nào trúng cũng bật thẳng trở lại.", points: corners(4, .6, Math.PI / 4) },
  { id: "thoi", name: "Hình thoi", clue: "Viên nào trúng cũng rẽ vuông góc, lên hoặc xuống.", points: corners(4, .56, 0) },
  { id: "tamgiac", name: "Hình tam giác", clue: "Viên nào trúng cũng lệch cùng một góc nhọn, lên hoặc xuống.", points: corners(3, .6, Math.PI) },
];
/** Đường đi của viên bi vào ở độ cao y, vật có tâm ở độ cao tam. Không trúng thì hit rỗng. */
export function rollBall(shape: Hidden, y: number, tam = 0): { hit: [number, number] | null; dir: [number, number] } {
  /* Trúng đúng đỉnh nhọn thì coi như chạm mép ngay bên cạnh. */
  const h = Math.abs(y - tam) < 1e-9 ? 1e-6 : y - tam; let x = Infinity, n: [number, number] = [0, 0];
  if (!shape.points) { if (Math.abs(h) < ROUND) { x = -Math.sqrt(ROUND ** 2 - h * h); n = [x / ROUND, h / ROUND]; } }
  else shape.points.forEach((p, i, all) => {
    const q = all[(i + 1) % all.length]; if ((p[1] - h) * (q[1] - h) >= 0) return;
    const at = p[0] + (h - p[1]) / (q[1] - p[1]) * (q[0] - p[0]); if (at >= x) return;
    const e = [q[0] - p[0], q[1] - p[1]], long = Math.hypot(e[0], e[1]), side = e[1] > 0 ? 1 : -1; x = at; n = [-side * e[1] / long, side * e[0] / long];
  });
  return Number.isFinite(x) ? { hit: [x, y], dir: [1 - 2 * n[0] * n[0], -2 * n[0] * n[1]] } : { hit: null, dir: [1, 0] };
}

/* ---------- Máy khối phổ ---------- */
/** Độ phổ biến của đồng vị bền (tỉ lệ số nguyên tử). from, to: khoảng khối lượng cần quét, tính bằng amu. */
export const SPECIMENS = [
  { id: "Cl", name: "Chlorine", from: 33, to: 39, isotopes: [{ a: 35, share: .758 }, { a: 37, share: .242 }] },
  { id: "Cu", name: "Đồng", from: 61, to: 67, isotopes: [{ a: 63, share: .692 }, { a: 65, share: .308 }] },
  { id: "Mg", name: "Magnesium", from: 22, to: 28, isotopes: [{ a: 24, share: .79 }, { a: 25, share: .1 }, { a: 26, share: .11 }] },
  { id: "B", name: "Boron", from: 8, to: 14, isotopes: [{ a: 10, share: .199 }, { a: 11, share: .801 }] },
] as const;
export type Specimen = (typeof SPECIMENS)[number];
export const averageMass = (s: Specimen) => s.isotopes.reduce((sum, i) => sum + i.a * i.share, 0);
/** Phần ion lọt vào khe khi từ trường chỉnh cho khối lượng m. Khe rộng nên vạch có bề ngang. */
export const slitShare = (s: Specimen, m: number) => s.isotopes.reduce((sum, i) => sum + i.share * Math.exp(-(((m - i.a) / .22) ** 2)), 0);

/* ---------- Bảng hạt nhân ---------- */
export type Nuclide = { kh: string; a: number; z: number; m: boolean; ways: string[]; T: string; to: string; name: string };
export const nuclideId = (n: { kh: string; a: number; m?: boolean }) => `${n.kh}-${n.a}${n.m ? "m" : ""}`;
/** Loại dùng để tô màu: bền, α, β⁻, còn lại (β⁺, bắt electron, γ). */
export const nuclideKind = (n: Nuclide) => !n.ways.length ? "ben" : n.ways[0] === "α" ? "α" : n.ways[0] === "β⁻" ? "β⁻" : n.ways[0] === "γ" ? "γ" : "β⁺";
/** Hạt nhân gần điểm chạm nhất. */
export const nearestNuclide = (list: Nuclide[], neutrons: number, protons: number) => list.reduce((best, n, i) => { const d = (n.a - n.z - neutrons) ** 2 + (n.z - protons) ** 2; return d < best.d ? { i, d } : best; }, { i: 0, d: Infinity }).i;
