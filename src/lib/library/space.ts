/** Phép tính của các mô hình 3D xoay được. Phần hình nằm ở src/components/library/sims/Space.tsx. */
import { rng } from "../../../scripts/phim-hoat-hinh/khoi.mjs";

/* ---------- Lõi lò: hệ số nhân neutron đổi theo độ hạ của thanh điều khiển ---------- */
/** rod: 0 là kéo hết lên, 1 là hạ hết xuống. Ở 0,5 thì mỗi phân hạch gây ra đúng một phân hạch tiếp theo. */
export const kOf = (rod: number) => 1 + .4 * (.5 - rod);
/** Công suất (phần trăm) sau dt giây. Mô hình đơn giản: tăng hay giảm theo hàm mũ, nhanh chậm tuỳ k lệch 1 bao nhiêu. */
export const nextPower = (power: number, rod: number, dt: number) => Math.min(150, Math.max(1, power * Math.exp((kOf(rod) - 1) * 2.4 * dt)));

/* ---------- Tán xạ hạt α 5,5 MeV trên hạt nhân vàng ---------- */
/** Khoảng cách gần nhất khi bay thẳng vào tâm: 2·79·1,44/5,5 (10⁻¹⁵ m). */
export const HEAD_ON = 2 * 79 * 1.44 / 5.5;
/** Góc lệch (độ) khi hạt α bay lệch tâm một khoảng b (10⁻¹⁵ m). */
export const bend = (b: number) => b <= 0 ? 180 : 2 * Math.atan(HEAD_ON / 2 / b) * 180 / Math.PI;

/* ---------- Lá vàng ---------- */
/** Hai lớp nguyên tử vàng cách nhau 0,204 nm; tính ra bề dày bằng micrômét. */
export const thickness = (layers: number) => layers * .20393 / 1000;
/** Phần diện tích bị hạt nhân che khi nhìn xuyên qua cả lá: mỗi nguyên tử chiếm một ô vuông cạnh 0,288 nm. */
export const shadow = (layers: number) => layers * Math.PI * 6.98e-15 ** 2 / 2.884e-10 ** 2;

/* ---------- Bình phương khoảng cách ---------- */
/** Số xung trung bình trong 10 giây ở khoảng cách d mét, khi ở 1 mét là 900. */
export const hitsAt = (d: number) => 900 / d ** 2;

/* ---------- Chiếu xạ trái cây ---------- */
/** Liều (kGy) khi băng chuyền chạy v mét mỗi phút. */
export const doseAt = (v: number) => 2 / v;
/** Liều phải nằm trong khoảng này: đủ diệt côn trùng, chưa làm hỏng trái. */
export const DOSE = { min: .4, max: 1 } as const;
/** Phần vi khuẩn còn sống sau liều D, khi cứ 0,3 kGy thì chỉ còn một phần mười. */
export const survive = (dose: number) => 10 ** (-dose / .3);

/* ---------- Khối một nghìn hạt ---------- */
/** Số hạt còn lại sau tau chu kì của khối mang số seed. Cùng cách gieo với khối đang vẽ nên số đếm luôn khớp với hình. */
export const leftOf = (seed: number, tau: number) => { const r = rng(seed); return Array.from({ length: 1000 }, () => -Math.log2(1 - r())).filter(x => x > tau).length; };
export const ISOTOPES = [{ id: "I131", name: "iodine-131", T: 8, unit: "ngày" }, { id: "Tc99m", name: "technetium-99m", T: 6, unit: "giờ" }, { id: "Co60", name: "cobalt-60", T: 5.27, unit: "năm" }, { id: "C14", name: "carbon-14", T: 5730, unit: "năm" }] as const;

/** Vài hạt nhân để đứng lên dãy núi năng lượng liên kết riêng. */
export const PEAKS = [{ a: 2, name: "deuterium" }, { a: 4, name: "helium-4" }, { a: 12, name: "carbon-12" }, { a: 56, name: "sắt-56" }, { a: 141, name: "barium-141" }, { a: 235, name: "uranium-235" }] as const;
