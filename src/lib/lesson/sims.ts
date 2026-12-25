/** Số liệu và phép tính của năm mô phỏng trong bài học. Phần vẽ nằm ở src/components/lesson/sims. */

/* ---------- Tán xạ hạt α trên hạt nhân vàng ---------- */
/** Động năng hạt α, MeV. Đây là hạt α của polonium-214, loại Geiger và Marsden đã dùng. */
export const ALPHA_ENERGY = 7.7;
/** Khoảng cách gần nhất khi bay thẳng vào tâm, fm: 2Z·e²/E với e² = 1,44 MeV·fm. */
export const HEAD_ON = 1.44 * 2 * 79 / ALPHA_ENERGY;
export const MAX_B = 100;
/** Góc lệch (độ) theo khoảng cách b (fm) từ đường bay tới tâm hạt nhân, công thức Rutherford. */
export const scatterAngle = (b: number) => 2 * Math.atan2(HEAD_ON, 2 * b) * 180 / Math.PI;
export type Bend = "thang" | "lech" | "bat";
export const bendOf = (angle: number): Bend => angle < 30 ? "thang" : angle <= 90 ? "lech" : "bat";

export type Mark = { x: number; y: number; t: number };
/** Đường bay trong lực đẩy Coulomb, hạt nhân vàng đứng yên ở gốc. Trả về phần nằm trong khoảng |x|, |y| ≤ reach, đơn vị fm. */
export function trajectory(b: number, reach: number): Mark[] {
  let x = -4000, y = b, vx = 1, vy = 0, t = 0;
  const marks: Mark[] = [], push = (px: number, py: number) => { const r = Math.hypot(px, py), a = HEAD_ON / 2 / (r * r); return [a * px / r, a * py / r]; };
  let [ax, ay] = push(x, y);
  for (let i = 0; i < 20000; i++) {
    const r = Math.hypot(x, y), dt = Math.max(0.05, r / 120);
    vx += ax * dt / 2; vy += ay * dt / 2; x += vx * dt; y += vy * dt; [ax, ay] = push(x, y); vx += ax * dt / 2; vy += ay * dt / 2; t += dt;
    if (Math.abs(x) <= reach && Math.abs(y) <= reach) marks.push({ x, y, t });
    else if (marks.length || Math.hypot(x, y) > 4100) break;
  }
  return marks;
}
/** Vị trí ở tỉ lệ thời gian k của đường bay, k từ 0 tới 1. */
export function markAt(marks: Mark[], k: number): Mark {
  const from = marks[0].t, want = from + (marks[marks.length - 1].t - from) * Math.min(1, Math.max(0, k));
  let low = 0, high = marks.length - 1;
  while (high - low > 1) { const middle = (low + high) >> 1; if (marks[middle].t <= want) low = middle; else high = middle; }
  const a = marks[low], c = marks[high], f = c.t > a.t ? (want - a.t) / (c.t - a.t) : 0;
  return { x: a.x + (c.x - a.x) * f, y: a.y + (c.y - a.y) * f, t: want };
}
/** Chùm hạt rải đều lên lá vàng rất mỏng. Bề rộng chọn sao cho trung bình một hạt trong 10 000 lệch quá 90°. */
export const BEAM = 10000;
export const BEAM_RADIUS = HEAD_ON / 2 * Math.sqrt(BEAM);
export function fireBeam(random: () => number) {
  const angles = Array.from({ length: BEAM }, () => scatterAngle(BEAM_RADIUS * Math.sqrt(random())));
  return { angles, straight: angles.filter(a => a < 10).length, bent: angles.filter(a => a >= 10 && a <= 90).length, back: angles.filter(a => a > 90).length };
}

/* ---------- Dựng hạt nhân ---------- */
export const ELEMENTS: [symbol: string, name: string][] = [["H", "hydrogen"], ["He", "helium"], ["Li", "lithium"], ["Be", "beryllium"], ["B", "boron"], ["C", "carbon"], ["N", "nitrogen"], ["O", "oxygen"], ["F", "fluorine"], ["Ne", "neon"],
  ["Na", "sodium"], ["Mg", "magnesium"], ["Al", "aluminium"], ["Si", "silicon"], ["P", "phosphorus"], ["S", "sulfur"], ["Cl", "chlorine"], ["Ar", "argon"], ["K", "potassium"], ["Ca", "calcium"]];
/** Số khối của các đồng vị bền, theo Z từ 1 tới 20 (IAEA LiveChart). */
export const STABLE: number[][] = [[1, 2], [3, 4], [6, 7], [9], [10, 11], [12, 13], [14, 15], [16, 17, 18], [19], [20, 21, 22], [23], [24, 25, 26], [27], [28, 29, 30], [31], [32, 33, 34, 36], [35, 37], [36, 38, 40], [39, 41], [40, 42, 43, 44, 46]];
/** Đồng vị phóng xạ hay gặp, để ghi chú khi học sinh dựng trúng. */
export const KNOWN: Record<string, string> = {
  "1-3": "tritium, dùng trong phản ứng tổng hợp hạt nhân", "6-11": "dùng khi chụp PET", "6-14": "dùng để định tuổi cổ vật", "7-13": "dùng khi chụp PET", "8-15": "dùng khi chụp PET", "9-18": "dùng khi chụp PET",
  "11-24": "dùng để dò rò rỉ đường ống", "15-32": "dùng để theo dõi cây hấp thụ phân bón", "19-40": "có sẵn trong quả chuối và trong cơ thể",
};
export function describe(z: number, n: number) {
  const [symbol, name] = ELEMENTS[z - 1], a = z + n;
  return { a, symbol, name: `${name}-${a}`, stable: STABLE[z - 1].includes(a), note: KNOWN[`${z}-${a}`], radius: 1.2 * Math.cbrt(a) };
}

/* ---------- Năng lượng liên kết riêng ---------- */
export type Bound = { id: string; symbol: string; name: string; a: number; z: number; e: number };
/** MeV trên một nucleon, theo bảng khối lượng nguyên tử AME2020. */
export const BOUND: Bound[] = [
  { id: "h2", symbol: "H", name: "hydrogen-2", a: 2, z: 1, e: 1.11 }, { id: "he4", symbol: "He", name: "helium-4", a: 4, z: 2, e: 7.07 }, { id: "c12", symbol: "C", name: "carbon-12", a: 12, z: 6, e: 7.68 }, { id: "o16", symbol: "O", name: "oxygen-16", a: 16, z: 8, e: 7.98 },
  { id: "fe56", symbol: "Fe", name: "sắt-56", a: 56, z: 26, e: 8.79 }, { id: "ag107", symbol: "Ag", name: "bạc-107", a: 107, z: 47, e: 8.55 }, { id: "au197", symbol: "Au", name: "vàng-197", a: 197, z: 79, e: 7.92 }, { id: "u235", symbol: "U", name: "uranium-235", a: 235, z: 92, e: 7.59 },
];
/** Các điểm để nối thành đường cong. */
export const BINDING_CURVE: [a: number, e: number][] = [[1, 0], [2, 1.11], [3, 2.83], [4, 7.07], [6, 5.33], [7, 5.61], [9, 6.46], [12, 7.68], [16, 7.98], [20, 8.03], [27, 8.33], [40, 8.55], [56, 8.79], [62, 8.79], [84, 8.72], [107, 8.55], [120, 8.5], [138, 8.39], [165, 8.15], [197, 7.92], [208, 7.87], [235, 7.59], [238, 7.57]];

/* ---------- Phương trình phản ứng hạt nhân ---------- */
export type Particle = { symbol: string; a: number; z: number; count?: number };
export type Reaction = { id: string; story: string; left: Particle[]; right: Particle[]; name: string; note: string };
const alpha: Particle = { symbol: "He", a: 4, z: 2 }, neutron: Particle = { symbol: "n", a: 1, z: 0 }, proton: Particle = { symbol: "H", a: 1, z: 1 };
/** Hạt cần tìm luôn là hạt đầu tiên ở vế phải. */
export const REACTIONS: Reaction[] = [
  { id: "n14", name: "Rutherford, 1919", story: "Lần đầu con người biến nguyên tố này thành nguyên tố khác.", left: [alpha, { symbol: "N", a: 14, z: 7 }], right: [{ symbol: "O", a: 17, z: 8 }, proton], note: "Nitrogen biến thành oxygen-17, bắn ra một proton." },
  { id: "be9", name: "Chadwick, 1932", story: "Phản ứng giúp tìm ra neutron.", left: [alpha, { symbol: "Be", a: 9, z: 4 }], right: [{ symbol: "C", a: 12, z: 6 }, neutron], note: "Hạt bay ra không mang điện nên trước đó người ta tưởng là tia γ." },
  { id: "al27", name: "Phóng xạ nhân tạo, 1934", story: "Irène và Frédéric Joliot-Curie bắn hạt α vào nhôm.", left: [alpha, { symbol: "Al", a: 27, z: 13 }], right: [{ symbol: "P", a: 30, z: 15 }, neutron], note: "Phosphorus-30 không có sẵn trong tự nhiên, nó phóng xạ β⁺." },
  { id: "dt", name: "Tổng hợp hạt nhân", story: "Hai đồng vị nặng của hydrogen nhập lại.", left: [{ symbol: "H", a: 2, z: 1 }, { symbol: "H", a: 3, z: 1 }], right: [alpha, neutron], note: "Mỗi lần toả khoảng 17,6 MeV. Các lò thử nghiệm tổng hợp hạt nhân nhắm tới phản ứng này." },
  { id: "u235", name: "Phân hạch", story: "Một kiểu vỡ của uranium-235 sau khi nhận neutron.", left: [neutron, { symbol: "U", a: 235, z: 92 }], right: [{ symbol: "Kr", a: 89, z: 36 }, { symbol: "Ba", a: 144, z: 56 }, { ...neutron, count: 3 }], note: "Ba neutron mới có thể gây phân hạch tiếp theo." },
  { id: "u238", name: "Tự phát", story: "Không có hạt nào bắn vào, uranium-238 tự biến đổi.", left: [{ symbol: "U", a: 238, z: 92 }], right: [{ symbol: "Th", a: 234, z: 90 }, alpha], note: "Vế trái chỉ có một hạt nhân: đó là phản ứng tự phát. Các phản ứng kia đều phải có hạt bắn vào, gọi là phản ứng kích thích." },
];
export const SYMBOLS: Record<number, string> = { 0: "n", ...Object.fromEntries(ELEMENTS.map(([symbol], i) => [i + 1, symbol])), 30: "Zn", 31: "Ga", 32: "Ge", 33: "As", 34: "Se", 35: "Br", 36: "Kr", 37: "Rb", 38: "Sr", 39: "Y", 40: "Zr", 41: "Nb", 42: "Mo", 88: "Ra", 89: "Ac", 90: "Th", 91: "Pa", 92: "U" };
export const sum = (side: Particle[], key: "a" | "z") => side.reduce((total, p) => total + p[key] * (p.count ?? 1), 0);

/* ---------- Thanh điều khiển ---------- */
export const GENERATIONS = 8;
/** Mô hình đơn giản: mức cắm 50% được chọn làm mốc giữ nguyên, không phải thông số của lò thật. */
export const factorOf = (depth: number) => 1.25 - depth * 0.005;
export type Trend = "tang" | "giu" | "giam";
export const trendOf = (depth: number): Trend => { const k = factorOf(depth); return k > 1.01 ? "tang" : k < 0.99 ? "giam" : "giu"; };
/** Số phân hạch của từng thế hệ, thế hệ đầu là 100. */
export const chain = (depth: number) => Array.from({ length: GENERATIONS + 1 }, (_, i) => 100 * factorOf(depth) ** i);
