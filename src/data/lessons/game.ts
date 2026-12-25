import type { Choice } from "@/lib/lesson/types";

/** Trò chơi đồng đội theo hd.docx: củng cố độ hụt khối, năng lượng liên kết, năng lượng phản ứng ΔE = Δm·c². */
export type GameColumn = { id: string; name: string; cells: (Choice & { points: number })[] };
const cell = (id: string, points: number, prompt: string, options: string[], answer: number, explain: string) => ({ id, points, prompt, options, answer, explain, slip: "" });

export const GAME_COLUMNS: GameColumn[] = [
  { id: "c1", name: "Hạt nhân", cells: [
    cell("c1a", 10, "Hạt nhân nguyên tử gồm những hạt nào?", ["Proton và electron", "Neutron và electron", "Proton và neutron"], 2, "Proton và neutron gọi chung là nucleon."),
    cell("c1b", 20, "²³⁸₉₂U có bao nhiêu neutron?", ["92", "146", "238"], 1, "238 – 92 = 146."),
    cell("c1c", 30, "Hai hạt nhân cùng A = 14 nhưng khác Z. Chúng có phải đồng vị không?", ["Không, vì khác số proton", "Có, vì cùng số khối", "Có, vì cùng số nucleon"], 0, "Đồng vị phải cùng Z."),
  ] },
  { id: "c2", name: "Độ hụt khối", cells: [
    cell("c2a", 10, "Độ hụt khối là gì?", ["Khối lượng hạt nhân trừ đi số khối", "Tổng khối lượng nucleon rời trừ khối lượng hạt nhân", "Khối lượng các electron bị mất khi tạo hạt nhân"], 1, "Tổng khối lượng các nucleon rời luôn lớn hơn khối lượng hạt nhân."),
    cell("c2b", 20, "Δm = 0,20 amu. E = Δm·c² khoảng bao nhiêu? (1 amu·c² = 931,5 MeV)", ["18,6 MeV", "186 MeV", "4 657 MeV"], 1, "0,20 × 931,5 = 186,3 MeV."),
    cell("c2c", 30, "Δm của deuterium là 0,0024 amu, của helium-4 là 0,0304 amu. Tách hạt nhân nào thành nucleon rời cần nhiều năng lượng hơn?", ["Helium-4", "Deuterium", "Như nhau"], 0, "Năng lượng cần để tách bằng Δm·c²."),
  ] },
  { id: "c3", name: "Năng lượng liên kết", cells: [
    cell("c3a", 10, "Đơn vị của năng lượng liên kết riêng là", ["MeV", "amu", "MeV/nucleon"], 2, "Chia năng lượng cho số nucleon."),
    cell("c3b", 20, "E_lk = 340 MeV, A = 40. Năng lượng liên kết riêng là bao nhiêu MeV/nucleon?", ["0,12", "8,5", "13 600"], 1, "340 : 40 = 8,5 MeV/nucleon."),
    cell("c3c", 30, "Hạt nhân nào bền vững hơn: X (7,6 MeV/nucleon) hay Y (8,6 MeV/nucleon)?", ["X, vì con số nhỏ hơn", "Y, vì liên kết chặt hơn", "Như nhau, vì gần bằng nhau"], 1, "Năng lượng liên kết riêng lớn hơn thì bền vững hơn."),
  ] },
  { id: "c4", name: "Phản ứng", cells: [
    cell("c4a", 10, "Phản ứng nào đang diễn ra trong Mặt Trời?", ["Phản ứng cháy", "Phân hạch", "Tổng hợp hạt nhân"], 2, "Hydrogen tổng hợp thành helium."),
    cell("c4b", 20, "Tổng khối lượng nghỉ trước phản ứng lớn hơn sau phản ứng. Phản ứng này", ["Toả năng lượng", "Thu năng lượng", "Không xảy ra"], 0, "Q = (m trước – m sau)·c² dương."),
    cell("c4c", 30, "²₁H + ²₁H → ³₂He + X. X là", ["proton", "electron", "neutron"], 2, "A: 4 – 3 = 1. Z: 2 – 2 = 0."),
  ] },
  { id: "c5", name: "Phóng xạ", cells: [
    cell("c5a", 10, "Sau một chu kì bán rã, phần còn lại theo quy luật là", ["1/2", "1/4", "0"], 0, "Đó chính là định nghĩa chu kì bán rã."),
    cell("c5b", 20, "Phân rã β⁻ làm Z của hạt nhân", ["Giảm 2", "Giảm 1", "Tăng 1"], 2, "Một neutron thành proton."),
    cell("c5c", 30, "Mẫu còn 1/16 lượng ban đầu sau 20 ngày. Chu kì bán rã là", ["4 ngày", "5 ngày", "10 ngày"], 1, "1/16 là 4 chu kì: 20 : 4 = 5 ngày."),
  ] },
];
