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
/** Suất liều cách 1 m một nguồn cesium-137 độ phóng xạ 1 GBq, khoảng 90 µSv mỗi giờ. */
export const RATE_1M = 90;
/** Bề dày làm tia γ của cesium-137 còn một nửa: chì 0,65 cm, nhôm 3,4 cm. */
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
