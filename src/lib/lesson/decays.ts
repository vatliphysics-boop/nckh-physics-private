import { createDecaySample } from "@/lib/radioactive-decay-model";

/** Bốn hạt nhân lấy từ câu hỏi SGK trang 106–107. */
export type DecayCase = {
  id: string; ray: "alpha" | "beta" | "gamma"; label: string;
  parent: { symbol: string; name: string; a: number; z: number };
  child: { symbol: string; name: string; a: number; z: number };
  particle: string; equation: string; note: string;
};
export const DECAY_CASES: DecayCase[] = [
  {
    id: "u235", ray: "alpha", label: "Phân rã α",
    parent: { symbol: "U", name: "uranium-235", a: 235, z: 92 }, child: { symbol: "Th", name: "thorium-231", a: 231, z: 90 },
    particle: "hạt α (hạt nhân helium-4)",
    equation: String.raw`{}^{235}_{92}\mathrm{U}\to{}^{231}_{90}\mathrm{Th}+{}^{4}_{2}\mathrm{He}`,
    note: "Hạt α mang đi 2 proton và 2 neutron, nên A giảm 4 và Z giảm 2.",
  },
  {
    id: "sr90", ray: "beta", label: "Phân rã β⁻",
    parent: { symbol: "Sr", name: "strontium-90", a: 90, z: 38 }, child: { symbol: "Y", name: "yttrium-90", a: 90, z: 39 },
    particle: "electron và phản neutrino",
    equation: String.raw`{}^{90}_{38}\mathrm{Sr}\to{}^{90}_{39}\mathrm{Y}+{}^{0}_{-1}\mathrm{e}+{}^{0}_{0}\tilde{\nu}`,
    note: "Trong hạt nhân, một neutron biến thành proton. Tổng số nucleon không đổi, số proton tăng 1. Electron sinh ra lúc phân rã, không nằm sẵn trong hạt nhân.",
  },
  {
    id: "f18", ray: "beta", label: "Phân rã β⁺",
    parent: { symbol: "F", name: "fluorine-18", a: 18, z: 9 }, child: { symbol: "O", name: "oxygen-18", a: 18, z: 8 },
    particle: "positron và neutrino",
    equation: String.raw`{}^{18}_{9}\mathrm{F}\to{}^{18}_{8}\mathrm{O}+{}^{0}_{1}\mathrm{e}+{}^{0}_{0}\nu`,
    note: "Một proton biến thành neutron. A không đổi, Z giảm 1. Đây là đồng vị dùng khi chụp PET.",
  },
  {
    id: "tc99", ray: "gamma", label: "Phát tia γ",
    parent: { symbol: "Tc*", name: "technetium-99 ở trạng thái kích thích", a: 99, z: 43 }, child: { symbol: "Tc", name: "technetium-99", a: 99, z: 43 },
    particle: "photon γ",
    equation: String.raw`{}^{99}_{43}\mathrm{Tc}^{*}\to{}^{99}_{43}\mathrm{Tc}+\gamma`,
    note: "Hạt nhân chỉ giảm năng lượng. Không nucleon nào rời đi nên A và Z giữ nguyên.",
  },
];

/** Số phần đã khoá cho mười mẫu số liệu. Mỗi nhóm một mẫu nên không chép kết quả của nhau được. */
export const SAMPLE_HALF_LIVES: Record<number, number> = { 1: 60, 2: 75, 3: 50, 4: 90, 5: 65, 6: 45, 7: 80, 8: 55, 9: 70, 10: 85 };
export const SAMPLE_COUNT = 800;
export const SAMPLE_TIMES = [0, 30, 60, 90, 120, 150, 180, 210, 240];
/**
 * Hạt giống của từng mẫu. Mẫu nào cũng dao động ngẫu nhiên như thật, nhưng được chọn sao cho chỗ còn 400 hạt
 * nằm gần chu kì đã khoá; nếu không, nhóm đọc đúng đồ thị vẫn bị báo lệch.
 */
const SAMPLE_SEEDS: Record<number, number> = { 1: 2601, 2: 2302, 3: 2403, 4: 2404, 5: 2505, 6: 2306, 7: 2607, 8: 2308, 9: 2509, 10: 2410 };
/** Số liệu của một nhóm. Web và bảng in trong giáo án cùng gọi hàm này nên luôn trùng nhau. */
export function samplePoints(group: number) {
  const { lifetimes } = createDecaySample({ initialCount: SAMPLE_COUNT, halfLifeSeconds: SAMPLE_HALF_LIVES[group], seed: SAMPLE_SEEDS[group] });
  return SAMPLE_TIMES.map(t => ({ t, y: lifetimes.filter(life => life > t).length }));
}

/** Câu phải viết ở cuối mỗi mô phỏng, để thao tác luôn đi kèm lập luận. */
export const LAB_PROMPTS: Record<string, { id: string; label: string; hint: string }[]> = {
  "alpha-beta": [],
  "one-many": [{ id: "giaithich", label: "Vì sao không đoán được một hạt, mà lại đoán được tám trăm hạt? Dẫn số liệu các lượt chạy của nhóm.", hint: "Ví dụ: Với 1 hạt, ba lượt phân rã ở 0,3T; 2,1T; 0,8T, không lượt nào giống nhau. Còn với 800 hạt…" }],
  "decay-table": [{ id: "giaithich", label: "Số hạt giảm đều hay giảm theo tỉ lệ? Lấy hai cặp số trong bảng để chứng minh.", hint: "So hiệu hai lần đọc liên tiếp, rồi so thương hai lần đọc liên tiếp." }],
  "measured-table": [{ id: "sailech", label: "Điểm đo nào lệch xa đường lí thuyết nhất? Nhóm đoán vì sao?", hint: "Nghĩ tới phông nền, chất phóng xạ khác lẫn trong nguồn, sai số khi đếm." }],
};
