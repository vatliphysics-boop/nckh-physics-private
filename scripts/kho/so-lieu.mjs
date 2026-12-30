/**
 * Bộ số liệu để học sinh xử lí. Hai loại, luôn ghi rõ trên từng món:
 *  - số liệu thật, có nguồn (bảng khối lượng AME2020, chu kì bán rã NUBASE2020, UNSCEAR 2008, IPCC 2014, sách giáo khoa);
 *  - số liệu mô hình do máy tính sinh ra theo quy luật phân rã có dao động ngẫu nhiên. Không bao giờ gọi đó là số đo thật.
 * Mọi đáp số trong lời giải do mã này tính, không gõ tay.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bam } from "./doc.mjs";

const noi = path.join(path.dirname(fileURLToPath(import.meta.url)), "nguon");
const HN = JSON.parse(readFileSync(path.join(noi, "hat-nhan.json"), "utf8")), PT = JSON.parse(readFileSync(path.join(noi, "phuong-trinh.json"), "utf8"));
const mu = n => [...String(n)].map(c => c === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join(""), chiSo = n => [...String(n)].map(c => "₀₁₂₃₄₅₆₇₈₉"[c]).join("");
/** Viết số kiểu Việt Nam: 1 234,5. */
export const vn = (x, le = 0) => { const [a, b] = Math.abs(x).toFixed(le).split("."); return (x < 0 && Number(x.toFixed(le)) !== 0 ? "–" : "") + (a.length > 3 ? a.replace(/\B(?=(\d{3})+$)/g, " ") : a) + (b ? `,${b}` : ""); };
const khoaHoc = (x, le = 1) => { const n = Math.floor(Math.log10(x)); return `${vn(x / 10 ** n, le)}·10${mu(n)}`; };
const hn = (kh, a) => HN.find(h => h.kh === kh && h.a === a && !h.kich), kyHieu = h => `${mu(h.a)}${h.kich ? "ᵐ" : ""}${chiSo(h.z)}${h.kh}`;
const nuaDoi = (h0, t, T) => h0 * 2 ** (-t / T);
/** Số ngẫu nhiên theo hạt giống: chạy lại vẫn ra đúng số cũ. */
function xucXac(ten) { let a = bam(ten); const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return r; }
/** Số đếm dao động quanh trung bình như số đếm phóng xạ (phân bố Poisson). */
function dem(r, tb) { if (tb > 60) { const z = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); return Math.max(0, Math.round(tb + Math.sqrt(tb) * z)); } const L = Math.exp(-tb); let k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; }
/** Chu kì bán rã khớp nhất với dãy số, tính bằng đường thẳng ln H theo t. */
const khopT = d => { const y = d.map(([, h]) => Math.log(h)), n = d.length, mt = d.reduce((s, [t]) => s + t, 0) / n, my = y.reduce((s, v) => s + v, 0) / n; return -Math.log(2) / (d.reduce((s, [t], i) => s + (t - mt) * (y[i] - my), 0) / d.reduce((s, [t]) => s + (t - mt) ** 2, 0)); };
const MO_HINH = "Số liệu mô hình do máy tính sinh ra theo quy luật phân rã, có dao động ngẫu nhiên. Không phải số đo thật.";
const TINH = "Tính từ công thức, dùng để luyện đọc bảng và vẽ đồ thị.";
const AME = "Khối lượng lấy từ bảng khối lượng nguyên tử AME2020, đã trừ electron.";
const mon = (bai, muc, trang, chuDe, ten, nguon, cot, hang, hoi, dap, ve) => ({ loai: "b", bai, muc, trang, chuDe, ten, nguon, cot, hang, hoi, dap, ...(ve && { ve }) });

export function boSoLieu() {
  const ra = [];

  /* ---------- Bài 21 ---------- */
  { const goc = [150, 120, 90, 60, 45, 30, 15], f = g => Math.sin(75 * Math.PI / 180) ** 4 / Math.sin(g * Math.PI / 360) ** 4;
    ra.push(mon(21, "V", 92, "tan-xa", "Đếm hạt α ở bảy góc lệch", "Tính theo công thức tán xạ của Rutherford, lấy số hạt ở góc 150° làm 1 đơn vị.", ["Góc lệch (độ)", "Số hạt so với góc 150°"], goc.map(g => [g, Number(f(g).toPrecision(3))]),
      ["Số hạt thay đổi thế nào khi góc lệch tăng?", "Ở góc 30° nhiều gấp bao nhiêu lần ở góc 150°?", "Bảng này ủng hộ mô hình nguyên tử nào? Vì sao vẫn cần đo ở góc lớn dù rất ít hạt?"],
      ["Giảm rất nhanh.", `Khoảng ${vn(f(30))} lần.`, "Ủng hộ mô hình có hạt nhân nhỏ mang điện dương. Theo mô hình Thomson thì ở góc lớn gần như không có hạt nào, nên vài hạt ở góc lớn mới là bằng chứng quyết định."], { x: 0, y: 1, kieu: "cot", loga: true })); }
  { const ds = [["He", 4], ["C", 12], ["O", 16], ["Al", 27], ["Fe", 56], ["Ag", 107], ["Au", 197], ["Pb", 208], ["U", 238]].map(x => hn(...x));
    ra.push(mon(21, "H", 94, "kich-thuoc", "Bán kính của chín hạt nhân", "Tính theo công thức R = 1,2·10⁻¹⁵·A^(1/3) (m).", ["Hạt nhân", "Số khối A", "Căn bậc ba của A", "Bán kính R (fm)"], ds.map(h => [kyHieu(h), h.a, Number(Math.cbrt(h.a).toFixed(2)), Number((1.2 * Math.cbrt(h.a)).toFixed(2))]),
      ["Vẽ đồ thị R theo căn bậc ba của A. Đồ thị có dạng gì?", "Hệ số góc của đường ấy bằng bao nhiêu?", "Hạt nhân uranium có số khối gấp 59,5 lần helium. Bán kính gấp mấy lần?"],
      ["Đường thẳng đi qua gốc toạ độ.", "1,2 fm.", `Khoảng ${vn(Math.cbrt(238 / 4), 1)} lần, không phải 59,5 lần.`], { x: 2, y: 3, kieu: "duong" })); }
  { const ds = [["B", 11], ["Al", 27], ["Fe", 56], ["Au", 197], ["U", 238]].map(x => hn(...x)), kl = h => h.khoi * 1.66054e-27, tt = h => 4 / 3 * Math.PI * 1.2e-15 ** 3 * h.a;
    ra.push(mon(21, "V", 94, "kich-thuoc", "Khối lượng riêng của năm hạt nhân", `${AME} Thể tích tính từ công thức bán kính gần đúng.`, ["Hạt nhân", "Khối lượng (10⁻²⁷ kg)", "Thể tích (10⁻⁴⁵ m³)"], ds.map(h => [kyHieu(h), Number((kl(h) * 1e27).toPrecision(4)), Number((tt(h) * 1e45).toPrecision(4))]),
      ["Tính khối lượng riêng của từng hạt nhân.", "Năm kết quả khác nhau nhiều không? Điều đó nói gì về cách các nucleon xếp cạnh nhau?", "Một hạt vừng thể tích 2 mm³ làm bằng chất ấy nặng bao nhiêu?"],
      [`Đều vào khoảng ${khoaHoc(kl(ds[2]) / tt(ds[2]))} kg/m³.`, "Gần như bằng nhau: nucleon xếp sát nhau với mật độ không đổi, hạt nhân lớn chỉ là nhiều nucleon hơn.", `Khoảng ${vn(kl(ds[2]) / tt(ds[2]) * 2e-9 / 1e3 / 1e3)} nghìn tấn, bằng một toà nhà lớn.`])); }
  const TB = { Cl: ["chlorine", [[35, 34.96885, 75.76], [37, 36.9659, 24.24]], 35.45], Cu: ["đồng", [[63, 62.9296, 69.15], [65, 64.92779, 30.85]], 63.55], Mg: ["magnesium", [[24, 23.98504, 78.99], [25, 24.98584, 10], [26, 25.98259, 11.01]], 24.31], B: ["boron", [[10, 10.01294, 19.9], [11, 11.00931, 80.1]], 10.81] };
  for (const [kh, [ten, ds, bang]] of Object.entries(TB)) {
    const tb = ds.reduce((s, [, m, p]) => s + m * p, 0) / 100; if (Math.abs(tb - bang) > .02) throw new Error(`${ten}: trung bình ${tb}, bảng tuần hoàn ${bang}`);
    const nhieu = [...ds].sort((a, b) => b[2] - a[2])[0];
    ra.push(mon(21, "H", 95, "dong-vi", `Các đồng vị của ${ten} trong tự nhiên`, "Khối lượng nguyên tử theo AME2020, tỉ lệ theo bảng của IUPAC.", ["Đồng vị", "Khối lượng nguyên tử (amu)", "Tỉ lệ số nguyên tử (%)"], ds.map(([a, m, p]) => [`${mu(a)}${kh}`, m, p]),
      [`Tính khối lượng trung bình của một nguyên tử ${ten}.`, "Trung bình cộng đơn giản có cho kết quả đúng không? Vì sao?", "So với số ghi trong bảng tuần hoàn."],
      [`${ds.map(([, m, p]) => `${vn(m, 5)}·${vn(p / 100, 4)}`).join(" + ")} ≈ ${vn(tb, 2)} amu.`, `Không, vì các đồng vị không có nhiều như nhau: ${mu(nhieu[0])}${kh} chiếm tới ${vn(nhieu[2], 1)}%.`, `Khớp với ${vn(bang, 2)}.`], { x: 0, y: 2, kieu: "cot" }));
  }
  { const ds = [["Na", 23], ["P", 31], ["Ca", 40], ["Fe", 56], ["Co", 60], ["Sr", 90], ["I", 131], ["Cs", 137], ["Au", 197], ["Rn", 222]].map(x => hn(...x));
    ra.push(mon(21, "B", 94, "cau-tao", "Bảng còn trống: mười hạt nhân", "Ghi theo kí hiệu hạt nhân. Mỗi dòng để trống một ô, ghi bằng dấu hỏi.", ["Nguyên tố", "Z", "N", "A"], ds.map((h, i) => { const d = [h.kh, h.z, h.a - h.z, h.a]; d[1 + i % 3] = "?"; return d; }),
      ["Điền các ô có dấu hỏi.", "Hạt nhân nào có số neutron nhiều hơn số proton nhất?", "Từ hạt nhân nhẹ tới hạt nhân nặng, tỉ số N/Z thay đổi thế nào?"],
      [ds.map((h, i) => `${h.kh}: ${["Z", "N", "A"][i % 3]} = ${[h.z, h.a - h.z, h.a][i % 3]}`).join("; ") + ".", (() => { const m = ds.reduce((x, h) => h.a - 2 * h.z > x.a - 2 * x.z ? h : x); return `${kyHieu(m)}: nhiều hơn ${m.a - 2 * m.z} neutron.`; })(), "Tăng dần từ khoảng 1,1 lên khoảng 1,6."])); }

  /* ---------- Bài 22 ---------- */
  { const ds = [["H", 2], ["He", 4], ["N", 14], ["O", 16], ["Fe", 56], ["Ag", 107], ["Pb", 206], ["U", 235]].map(x => hn(...x)), hut = h => h.z * 1.00728 + (h.a - h.z) * 1.00866 - h.khoi;
    ra.push(mon(22, "V", 99, "hut-khoi", "Độ hụt khối của tám hạt nhân", `${AME} Dùng m_p = 1,00728 amu; m_n = 1,00866 amu.`, ["Hạt nhân", "Khối lượng hạt nhân (amu)"], ds.map(h => [kyHieu(h), h.khoi]),
      ["Tính độ hụt khối của từng hạt nhân.", "Đổi ra năng lượng liên kết, biết 1 amu ứng với 931,5 MeV.", "Hạt nhân nào có độ hụt khối lớn nhất? Nó có phải bền vững nhất không?"],
      [ds.map(h => `${kyHieu(h)}: ${vn(hut(h), 4)}`).join("; ") + " (amu).", ds.map(h => `${kyHieu(h)}: ${vn(hut(h) * 931.5, hut(h) < .1 ? 1 : 0)}`).join("; ") + " (MeV).", "²³⁵₉₂U có độ hụt khối lớn nhất nhưng không bền nhất. Phải chia cho số khối mới so được: ⁵⁶₂₆Fe đứng đầu."])); }
  { const ds = [["H", 2], ["H", 3], ["He", 3], ["He", 4], ["Li", 6], ["Be", 9], ["N", 14], ["O", 16], ["Ne", 20], ["Ca", 40], ["Fe", 56], ["Ni", 62], ["Sr", 88], ["Sn", 120], ["Au", 197], ["Pb", 208], ["U", 238]].map(x => hn(...x));
    ra.push(mon(22, "V", 98, "lien-ket", "Vẽ đồ thị năng lượng liên kết riêng", AME, ["Hạt nhân", "Số khối A", "Năng lượng liên kết riêng (MeV/nucleon)"], ds.map(h => [kyHieu(h), h.a, Number(h.lkr.toFixed(2))]),
      ["Vẽ đồ thị năng lượng liên kết riêng theo số khối.", "Đỉnh đồ thị nằm ở khoảng số khối nào?", "Đánh dấu vùng có thể toả năng lượng nhờ tổng hợp và vùng nhờ phân hạch.", "Điểm nào nhô hẳn lên so với các điểm bên cạnh ở đầu đồ thị?"],
      ["Đường cong tăng nhanh rồi giảm chậm.", "Từ 50 tới 80, quanh ⁵⁶₂₆Fe và ⁶²₂₈Ni.", "Bên trái đỉnh: tổng hợp. Bên phải đỉnh, phần hạt nhân rất nặng: phân hạch.", "⁴₂He: 7,07 MeV/nucleon, cao hơn hẳn ⁶₃Li và ⁹₄Be."], { x: 1, y: 2, kieu: "duong" })); }
  { const ds = [15, 16, 17, 18, 19].map(a => hn("O", a));
    ra.push(mon(22, "H", 98, "lien-ket", "Năm đồng vị của oxygen", `${AME} Chu kì bán rã theo NUBASE2020.`, ["Đồng vị", "Năng lượng liên kết riêng (MeV/nucleon)", "Chu kì bán rã"], ds.map(h => [kyHieu(h), Number(h.lkr.toFixed(2)), h.ben ? "bền" : h.chuKi]),
      ["Đồng vị nào bền vững nhất?", "Đồng vị nào là đồng vị phóng xạ? Thừa hay thiếu neutron so với ¹⁶₈O?", "Dự đoán ¹⁵₈O và ¹⁹₈O phân rã loại nào, rồi kiểm tra lại."],
      ["¹⁶₈O, với 7,98 MeV/nucleon.", "¹⁵₈O thiếu neutron, ¹⁹₈O thừa neutron.", "¹⁵₈O phân rã β⁺ (proton thành neutron), ¹⁹₈O phân rã β⁻ (neutron thành proton)."], { x: 0, y: 1, kieu: "cot" })); }
  { const U = 200 * 1.602e-13 * 6.022e26 / 235.04, DT = 17.59 * 1.602e-13 * 6.022e26 / 5.0301, ds = [["Củi khô", 16], ["Than đá", 27], ["Xăng", 46], ["Khí hydrogen", 120], ["Uranium-235 (phân hạch hết)", U / 1e6], ["Hỗn hợp ²H và ³H (tổng hợp hết)", DT / 1e6]];
    ra.push(mon(22, "V", 100, "phan-hach", "Một kilôgam nhiên liệu toả bao nhiêu?", "Nhiên liệu hoá học: năng suất toả nhiệt làm tròn. Hai dòng cuối tính từ 200 MeV mỗi phân hạch và 17,59 MeV mỗi phản ứng tổng hợp.", ["Nhiên liệu", "Năng lượng của 1 kg (MJ)"], ds.map(([t, v]) => [t, v < 1e3 ? v : Number(v.toPrecision(2))]),
      ["1 kg uranium-235 tương đương bao nhiêu tấn than đá?", "Tính theo một kilôgam, tổng hợp và phân hạch phản ứng nào toả nhiều hơn, gấp mấy lần?", "Muốn vẽ sáu cột trên cùng một đồ thị thì phải dùng thang chia thế nào?"],
      [`Khoảng ${vn(Math.round(U / 27e6 / 1e5) * 100)} tấn.`, `Tổng hợp, gấp khoảng ${vn(DT / U, 1)} lần.`, "Thang logarit: mỗi vạch gấp 10 lần vạch trước. Chia đều thì bốn cột đầu biến mất."], { x: 0, y: 1, kieu: "cot", loga: true })); }
  { const k = [.9, 1, 1.1, 2], hang = Array.from({ length: 11 }, (_, i) => [i, ...k.map(v => Number((100 * v ** i).toFixed(0)))]);
    ra.push(mon(22, "V", 102, "phan-hach", "Bốn hệ số k, mười thế hệ neutron", `${TINH} Bắt đầu với 100 neutron.`, ["Thế hệ", "k = 0,9", "k = 1", "k = 1,1", "k = 2"], hang,
      ["Trường hợp nào ứng với lò chạy ổn định, lò đang tắt, bom nguyên tử?", "Với k = 1,1 phải qua khoảng bao nhiêu thế hệ thì số neutron gấp đôi?", "Mỗi thế hệ trong lò chỉ kéo dài phần nhỏ của giây. Vì sao lò phải có hệ thống điều khiển tự động?"],
      ["Ổn định: k = 1. Đang tắt: k = 0,9. Bom: k = 2.", `Khoảng ${vn(Math.log(2) / Math.log(1.1), 0)} thế hệ.`, "Chỉ cần k hơn 1 một chút là số neutron tăng gấp nhiều lần trong thời gian rất ngắn, tay người không phản ứng kịp."], { x: 0, y: [1, 2, 3], kieu: "duong" })); }
  { const r = [1, 1.5, 2, 3, 5, 10], F = d => 8.988e9 * 1.602e-19 ** 2 / (d * 1e-15) ** 2;
    ra.push(mon(22, "H", 98, "luc-hat-nhan", "Hai proton đẩy nhau mạnh cỡ nào?", "Tính theo định luật Coulomb.", ["Khoảng cách (fm)", "Lực đẩy tĩnh điện (N)"], r.map(d => [d, Number(F(d).toPrecision(3))]),
      ["Khoảng cách gấp đôi thì lực đẩy thay đổi thế nào?", "Lực đẩy ở khoảng cách 1 fm bằng trọng lượng của vật nặng bao nhiêu kilôgam?", "Lực hạt nhân chỉ tác dụng tới cỡ 1 fm tới 2 fm. Vì sao hạt nhân nặng cần nhiều neutron hơn proton?"],
      ["Còn 1/4.", `${vn(F(1), 0)} N, bằng trọng lượng vật khoảng ${vn(F(1) / 9.8, 0)} kg, đặt lên một hạt proton.`, "Trong hạt nhân lớn, mỗi proton bị mọi proton khác đẩy nhưng chỉ được vài nucleon gần hút. Thêm neutron là thêm lực hút mà không thêm lực đẩy."], { x: 0, y: 1, kieu: "duong" })); }
  { const ds = [["²₁H + ³₁H → ⁴₂He + ¹₀n", 5], ["²₁H + ²₁H → ³₂He + ¹₀n", 4], ["¹₁H + ⁷₃Li → ⁴₂He + ⁴₂He", 8], ["⁴₂He + ¹⁴₇N → ¹⁷₈O + ¹₁H", 18], ["²³⁸₉₂U → ²³⁴₉₀Th + ⁴₂He", 238], ["¹₀n + ²³⁵₉₂U → ¹⁴¹₅₆Ba + ⁹²₃₆Kr + 3 ¹₀n", 236]];
    ra.push(mon(22, "V", 103, "tong-hop", "Sáu phản ứng, phản ứng nào đáng giá?", "Năng lượng tính từ bảng khối lượng nguyên tử AME2020.", ["Phản ứng", "Số nucleon tham gia", "Năng lượng toả ra (MeV)"], ds.map(([p, n]) => [p, n, PT[p]]),
      ["Phản ứng nào thu năng lượng? Dấu hiệu nào cho biết?", "Tính năng lượng toả ra trên mỗi nucleon rồi xếp hạng.", "Vì sao phân hạch toả nhiều nhất mỗi phản ứng nhưng tổng hợp lại hơn khi tính theo khối lượng nhiên liệu?"],
      ["⁴₂He + ¹⁴₇N, vì số ghi mang dấu âm.", ds.map(([p, n]) => [p, PT[p] / n]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(([p, v]) => `${p.split(" → ")[0]}: ${vn(v, 2)}`).join("; ") + " (MeV/nucleon).", "Uranium có 235 nucleon, còn deuterium và tritium chỉ có 5. Cùng một kilôgam thì số phản ứng tổng hợp nhiều hơn gần 50 lần."])); }

  /* ---------- Bài 23 ---------- */
  const doPhongXa = (bai, muc, trang, chuDe, ten, T, buoc, soLan, h0, phong, dv, dvDem, hoiThem, dapThem, tenDv) => {
    const r = xucXac(ten), hang = Array.from({ length: soLan }, (_, i) => [i * buoc, dem(r, nuaDoi(h0, i * buoc, T) + phong)]);
    const tru = hang.map(([t, h]) => [t, h - phong]).filter(([, h]) => h > phong * .6 + 8), Tk = khopT(tru), sai = Math.abs(Tk - T) / T;
    if (sai > .07) throw new Error(`${ten}: khớp ra ${Tk}, đúng là ${T}`);
    return mon(bai, muc, trang, chuDe, ten, `${MO_HINH} Phông nền trung bình ${vn(phong)} ${dvDem}.`, [`Thời gian (${dv})`, `Số đếm (${dvDem})`], hang, ["Trừ phông nền rồi vẽ đồ thị số đếm theo thời gian.", "Đọc chu kì bán rã trên đồ thị.", ...hoiThem], [`Sau khi trừ ${vn(phong)}, dãy số bắt đầu từ ${vn(hang[0][1] - phong)}.`, `Khoảng ${vn(Tk, Tk < 10 ? 1 : 0)} ${dv} (số đúng dùng để sinh dữ liệu: ${tenDv ?? `${vn(T, T % 1 ? 1 : 0)} ${dv}`}).`, ...dapThem], { x: 0, y: 1, kieu: "diem" });
  };
  ra.push(doPhongXa(23, "H", 107, "chu-ki", "Đo khí radon-220 trong bình kín", 55, 20, 13, 900, 12, "giây", "xung mỗi 5 giây", ["Đọc lại lần nữa từ một điểm khác. Hai kết quả có bằng nhau không?"], ["Gần bằng nhau. Chu kì bán rã không phụ thuộc điểm bắt đầu."]));
  ra.push(doPhongXa(23, "H", 108, "chu-ki", "Iodine-131 trong một ống nghiệm", 8, 2, 13, 1600, 20, "ngày", "xung mỗi phút", ["Sau bao nhiêu ngày thì còn dưới 10% lúc đầu?"], [`Khoảng ${vn(8 * Math.log2(10), 0)} ngày.`]));
  ra.push(doPhongXa(24, "H", 107, "y-hoc", "Technetium-99m qua một ca trực", 6, 1, 13, 2400, 15, "giờ", "xung mỗi 10 giây", ["Bệnh viện nên chụp hình vào lúc nào sau khi pha thuốc? Vì sao?"], ["Càng sớm càng tốt: sau 6 giờ chỉ còn một nửa, sau 12 giờ còn một phần tư."]));
  ra.push(doPhongXa(23, "V", 109, "do-phong-xa", "Mẫu lạ số 1: ai đang phát tia?", 110, 20, 13, 1500, 10, "phút", "xung mỗi 10 giây", ["So với bảng: ¹¹C 20 phút, ¹⁸F 110 phút, ⁹⁹ᵐTc 6 giờ. Mẫu là đồng vị nào?"], ["Fluorine-18."]));
  ra.push(doPhongXa(23, "V", 109, "do-phong-xa", "Mẫu lạ số 2: tắt rất nhanh", 2.55, .5, 14, 1400, 14, "phút", "xung mỗi 5 giây", ["So với bảng: ¹⁵O 2,04 phút, ¹³⁷ᵐBa 2,55 phút, ¹¹C 20 phút. Mẫu là đồng vị nào? Vì sao phải đo cẩn thận mới phân biệt được?"], ["Barium-137m. Hai chu kì đầu chỉ chênh nhau nửa phút nên sai số đọc đồ thị phải nhỏ hơn mức đó."], "2,55 phút"));
  ra.push(doPhongXa(23, "V", 109, "do-phong-xa", "Mẫu lạ số 3: theo dõi suốt hai tháng", 14.3, 5, 13, 2000, 25, "ngày", "xung mỗi phút", ["So với bảng: ¹³¹I 8 ngày, ³²P 14,3 ngày, ⁵¹Cr 27,7 ngày. Mẫu là đồng vị nào?"], ["Phosphorus-32."]));
  { const r = xucXac("đồng xu năm nhóm"), nhom = Array.from({ length: 5 }, () => { let n = 100; const d = [n]; for (let i = 0; i < 6; i++) { let con = 0; for (let j = 0; j < n; j++) if (r() < .5) con++; n = con; d.push(n); } return d; }), hang = Array.from({ length: 7 }, (_, i) => [i, ...nhom.map(d => d[i])]), tong = i => nhom.reduce((s, d) => s + d[i], 0);
    ra.push(mon(23, "H", 107, "chu-ki", "Năm nhóm tung đồng xu", "Số liệu mô hình do máy tính tung giúp, mỗi nhóm 100 đồng. Lớp nên tự tung rồi so sánh.", ["Lần tung", "Nhóm 1", "Nhóm 2", "Nhóm 3", "Nhóm 4", "Nhóm 5"], hang,
      ["Cộng cả năm nhóm rồi vẽ đồ thị số đồng còn lại.", "Nhóm nào lệch khỏi 50 nhiều nhất sau lần tung đầu?", "Vì sao cộng năm nhóm thì gần quy luật “còn một nửa” hơn?"],
      [Array.from({ length: 7 }, (_, i) => vn(tong(i))).join("; ") + ".", `Nhóm ${nhom.map((d, i) => [Math.abs(d[1] - 50), i]).sort((a, b) => b[0] - a[0])[0][1] + 1}.`, "Lệch lên và lệch xuống bù cho nhau. Mẫu càng nhiều hạt nhân thì quy luật càng rõ."], { x: 0, y: [1, 2, 3, 4, 5], kieu: "duong" })); }
  { const r = xucXac("ba mươi lần đếm"), ds = Array.from({ length: 30 }, () => dem(r, 20)), tb = ds.reduce((s, x) => s + x, 0) / 30, dl = Math.sqrt(ds.reduce((s, x) => s + (x - tb) ** 2, 0) / 29);
    ra.push(mon(23, "V", 105, "tu-phat", "Đếm mười giây, làm lại ba mươi lần", "Số liệu mô hình do máy tính sinh ra cho một nguồn có chu kì rất dài. Không phải số đo thật.", ["Lần đo", "Số đếm trong 10 giây"], ds.map((x, i) => [i + 1, x]),
      ["Tính số đếm trung bình.", "Số nhỏ nhất và lớn nhất là bao nhiêu? Máy có hỏng không?", "Gộp ba lần liên tiếp thành một lần đo 30 giây. Độ dao động tương đối tăng hay giảm?"],
      [`${vn(tb, 1)} xung mỗi 10 giây.`, `${Math.min(...ds)} và ${Math.max(...ds)}. Máy không hỏng, phóng xạ là ngẫu nhiên; độ lệch thường gặp khoảng ${vn(dl, 1)} xung.`, "Giảm. Đếm càng lâu thì kết quả càng ổn định."], { x: 0, y: 1, kieu: "diem" })); }
  { const r = xucXac("hai đồng vị trộn nhau"), hang = Array.from({ length: 13 }, (_, i) => { const t = i * 1; return [t, dem(r, nuaDoi(3200, t, 1) + nuaDoi(400, t, 10))]; });
    ra.push(mon(23, "V", 109, "do-phong-xa", "Đường cong lạ: hai đồng vị trộn nhau", `${MO_HINH} Đã trừ phông nền.`, ["Thời gian (phút)", "Số đếm (xung mỗi 5 giây)"], hang,
      ["Đọc chu kì ở đoạn đầu (0 tới 2 phút) và đoạn cuối (8 tới 12 phút). Có bằng nhau không?", "Vì sao một mẫu lại có hai “chu kì”?", "Ước lượng chu kì của đồng vị sống lâu hơn."],
      ["Không. Đoạn đầu giảm rất nhanh, đoạn cuối giảm rất chậm.", "Trong mẫu có hai đồng vị. Lúc đầu đồng vị sống ngắn phát mạnh, sau đó chỉ còn đồng vị sống lâu.", "Khoảng 10 phút. Đồng vị kia khoảng 1 phút."], { x: 0, y: 1, kieu: "diem" })); }
  { const vat = [["Than trong bếp lửa", .82], ["Mảnh vải liệm", .61], ["Khung thuyền gỗ", .74], ["Hạt lúa cháy", .55], ["Xương thú trong hang", .18], ["Gỗ cột nhà sàn", .9]];
    ra.push(mon(23, "V", 110, "c14", "Sáu hiện vật và carbon-14", "Hiện vật và số liệu giả định để luyện tập, không phải kết quả khảo cổ thật.", ["Hiện vật", "Tỉ lệ ¹⁴C so với vật sống ngày nay"], vat,
      ["Tính tuổi từng hiện vật, lấy T = 5 730 năm.", "Xếp từ cũ tới mới.", "Nếu tỉ lệ đo sai 0,01 thì tuổi hạt lúa sai khoảng bao nhiêu năm?"],
      [vat.map(([t, p]) => `${t}: ${vn(Math.round(-5730 * Math.log2(p) / 10) * 10)} năm`).join("; ") + ".", [...vat].sort((a, b) => a[1] - b[1]).map(x => x[0].toLowerCase()).join(", ") + ".", `Khoảng ${vn(Math.round(5730 / Math.LN2 * .01 / .55 / 10) * 10)} năm.`])); }
  { const r = xucXac("tấm chì"), hvl = .65, hang = Array.from({ length: 9 }, (_, i) => { const d = i * .3; return [Number(d.toFixed(1)), dem(r, nuaDoi(1800, d, hvl))]; }), k = khopT(hang.map(([x, y]) => [x, y]));
    ra.push(mon(23, "V", 112, "an-toan", "Tấm chì dày bao nhiêu thì đủ?", "Số liệu mô hình cho tia γ của caesium-137 đi qua chì, có dao động ngẫu nhiên. Đã trừ phông nền.", ["Bề dày chì (cm)", "Số đếm (xung mỗi 10 giây)"], hang,
      ["Bề dày nào làm số đếm còn một nửa?", "Cần dày bao nhiêu để chỉ còn 1/16?", "Có bề dày nào chặn hết hoàn toàn không?"],
      [`Khoảng ${vn(k, 2)} cm.`, `Bốn lần bề dày ấy, khoảng ${vn(4 * k, 1)} cm.`, "Không. Mỗi lớp chỉ giảm theo một tỉ lệ, nên người ta chọn bề dày đủ để dưới mức cho phép."], { x: 0, y: 1, kieu: "diem" })); }
  { const d = [.5, 1, 1.5, 2, 3, 4], h = x => 48 / x ** 2;
    ra.push(mon(23, "H", 112, "an-toan", "Lùi ra xa nguồn", "Tính theo quy luật tỉ lệ nghịch với bình phương khoảng cách, cho một nguồn nhỏ.", ["Khoảng cách (m)", "Suất liều (µSv/h)"], d.map(x => [x, Number(h(x).toPrecision(3))]),
      ["Khoảng cách gấp đôi thì suất liều còn mấy phần?", "Đứng ở 4 m trong 2 giờ thì nhận bao nhiêu?", "Đứng ở 0,5 m bao lâu thì nhận liều bằng câu trên?"],
      ["Một phần tư.", `${vn(h(4) * 2, 0)} µSv.`, `${vn(h(4) * 2 / h(.5) * 3600, 0)} giây. Lại gần 8 lần thì phải nhanh hơn 64 lần.`], { x: 0, y: 1, kieu: "duong" })); }
  { const ds = [["Khí radon trong không khí", 1.26], ["Đất, đá, tường nhà", .48], ["Tia vũ trụ", .39], ["Thức ăn, nước uống", .29]], t = ds.reduce((s, x) => s + x[1], 0);
    ra.push(mon(23, "H", 111, "an-toan", "Phông phóng xạ tự nhiên đến từ đâu?", "Trung bình thế giới mỗi năm, theo báo cáo UNSCEAR 2008 của Liên hợp quốc.", ["Nguồn", "Liều mỗi năm (mSv)"], ds,
      ["Tổng liều tự nhiên mỗi năm là bao nhiêu?", "Khí radon chiếm bao nhiêu phần trăm?", "Kể một việc đơn giản làm giảm liều do radon."],
      [`${vn(t, 2)} mSv.`, `Khoảng ${vn(ds[0][1] / t * 100, 0)}%.`, "Mở cửa thông gió, nhất là phòng kín, tầng hầm."], { x: 0, y: 1, kieu: "cot" })); }
  { const ds = [["²³⁸₉₂U", "α", "4,47 tỉ năm"], ["²³⁴₉₀Th", "β⁻", "24,1 ngày"], ["²³⁴₉₁Pa", "β⁻", "1,16 phút"], ["²³⁴₉₂U", "α", "245 500 năm"], ["²³⁰₉₀Th", "α", "75 400 năm"], ["²²⁶₈₈Ra", "α", "1 600 năm"], ["²²²₈₆Rn", "α", "3,82 ngày"], ["²¹⁸₈₄Po", "α", "3,1 phút"], ["²¹⁴₈₂Pb", "β⁻", "26,8 phút"], ["²¹⁴₈₃Bi", "β⁻", "19,9 phút"], ["²¹⁴₈₄Po", "α", "0,00016 giây"], ["²¹⁰₈₂Pb", "β⁻", "22,2 năm"], ["²¹⁰₈₃Bi", "β⁻", "5,01 ngày"], ["²¹⁰₈₄Po", "α", "138 ngày"], ["²⁰⁶₈₂Pb", "bền", "–"]];
    ra.push(mon(23, "H", 106, "ba-tia", "Mười bốn bước từ uranium tới chì", "Chu kì bán rã theo NUBASE2020 và ICRP-107. Chỉ ghi nhánh chính.", ["Hạt nhân", "Phân rã", "Chu kì bán rã"], ds,
      ["Đếm số phân rã α và β⁻ trong chuỗi.", "Kiểm tra: 8 phân rã α và 6 phân rã β⁻ làm A và Z thay đổi bao nhiêu?", "Chất nào trong chuỗi là khí? Vì sao nó đáng lo trong nhà?"],
      [`${ds.filter(x => x[1] === "α").length} phân rã α và ${ds.filter(x => x[1] === "β⁻").length} phân rã β⁻.`, "A giảm 32 (từ 238 còn 206); Z giảm 16 rồi tăng 6, còn 82.", "Radon-222. Khí thoát khỏi đất, tích trong nhà kín, hít vào rồi phân rã trong phổi."])); }
  { const ds = ["Rn-220", "O-15", "C-11", "F-18", "Tc-99m", "Rn-222", "I-131", "P-32", "Ir-192", "Co-60", "Cs-137", "Ra-226", "C-14", "U-235", "U-238"].map(t => { const [kh, a] = t.split("-"); return HN.find(h => h.kh === kh && h.a === parseInt(a) && h.kich === a.endsWith("m")); });
    ra.push(mon(23, "H", 108, "chu-ki", "Mười lăm đồng vị, mười lăm nhịp", "Chu kì bán rã theo NUBASE2020 và ICRP-107.", ["Đồng vị", "Phân rã", "Chu kì bán rã"], ds.map(h => [kyHieu(h), h.kieu.join(", "), h.chuKi]),
      ["Chọn đồng vị để chụp hình trong bệnh viện, để định tuổi gỗ, để làm nhiên liệu. Giải thích.", "Đồng vị nào sẽ hết gần như hoàn toàn trong một ngày?", "Uranium-238 còn lại bao nhiêu phần kể từ khi Trái Đất hình thành khoảng 4,5 tỉ năm trước?"],
      ["Chụp hình: technetium-99m, fluorine-18. Định tuổi gỗ: carbon-14. Nhiên liệu: uranium-235.", "²²⁰₈₆Rn, ¹⁵₈O, ¹¹₆C, ¹⁸₉F và gần hết ⁹⁹ᵐ₄₃Tc (còn khoảng 6%).", "Khoảng một nửa, vì chu kì của nó xấp xỉ tuổi Trái Đất."])); }
  { const r = xucXac("mẫu lớn, mẫu nhỏ, lượt 4"), ds = [10, 100, 1000, 10000].map(n => { let c = 0; for (let i = 0; i < n; i++) if (r() < .5) c++; return [n, c, Number((c / n * 100).toFixed(1))]; });
    ra.push(mon(23, "V", 105, "tu-phat", "Mười hạt hay mười nghìn hạt?", "Số liệu mô hình do máy tính sinh ra: mỗi hạt có đúng 50% khả năng còn lại sau một chu kì.", ["Số hạt ban đầu", "Còn lại sau một chu kì", "Phần trăm còn lại"], ds,
      ["Mẫu nào gần 50% nhất, mẫu nào xa 50% nhất?", "Có thể nói “sau một chu kì chắc chắn còn đúng một nửa” không?", "Một gam radium có khoảng 2,7·10²¹ hạt. Vì sao quy luật khi đó gần như chính xác tuyệt đối?"],
      [`Xa nhất: mẫu ${vn([...ds].sort((a, b) => Math.abs(b[2] - 50) - Math.abs(a[2] - 50))[0][0])} hạt. Gần nhất: mẫu ${vn([...ds].sort((a, b) => Math.abs(a[2] - 50) - Math.abs(b[2] - 50))[0][0])} hạt.`, "Không. Một nửa là giá trị trung bình, số thật dao động quanh đó.", "Số hạt càng lớn, dao động so với tổng số càng nhỏ."])); }

  /* ---------- Bài 24 ---------- */
  { const ds = [["Than", 820], ["Khí tự nhiên", 490], ["Điện mặt trời (trang trại)", 48], ["Điện mặt trời (mái nhà)", 41], ["Thuỷ điện", 24], ["Hạt nhân", 12], ["Gió ngoài khơi", 12], ["Gió trên bờ", 11]];
    ra.push(mon(24, "H", 115, "nha-may", "CO₂ của tám nguồn điện", "Giá trị giữa của lượng khí nhà kính tính cả vòng đời, theo Ban liên chính phủ về biến đổi khí hậu (IPCC, 2014).", ["Nguồn điện", "Khí nhà kính (g CO₂ cho mỗi kWh)"], ds,
      ["Than thải gấp bao nhiêu lần hạt nhân cho cùng một lượng điện?", "Lò hạt nhân không đốt gì, vì sao vẫn có 12 g?", "Bảng này đủ để chọn nguồn điện chưa? Còn thiếu thông tin nào?"],
      [`Khoảng ${vn(820 / 12, 0)} lần.`, "Đó là khí thải khi khai thác, làm giàu uranium, xây và tháo dỡ nhà máy.", "Chưa. Còn phải xét giá thành, chất thải, an toàn, phát điện được lúc nào, điều kiện từng nơi."], { x: 0, y: 1, kieu: "cot" })); }
  { const ds = [["Pháp", 67], ["Slovakia", 61], ["Bỉ", 42], ["Phần Lan", 39], ["Hàn Quốc", 31], ["Thuỵ Điển", 29], ["Mỹ", 18], ["Nhật Bản", 8], ["Trung Quốc", 4.5], ["Ấn Độ", 3], ["Việt Nam", 0]];
    ra.push(mon(24, "B", 114, "nha-may", "Điện hạt nhân chiếm bao nhiêu phần?", "Số làm tròn cho năm 2024. Mỗi tổ chức thống kê (IAEA, Ember) chênh nhau vài phần trăm, cần ghi nguồn khi trích dẫn.", ["Quốc gia", "Phần điện từ hạt nhân (%)"], ds,
      ["Quốc gia nào phụ thuộc nhiều nhất vào điện hạt nhân?", "Trung Quốc có hơn 50 lò mà tỉ lệ chỉ khoảng 4,5%. Vì sao?", "Tra số của năm mới nhất. Có quốc gia nào thay đổi nhiều không?"],
      ["Pháp.", "Vì tổng lượng điện của Trung Quốc rất lớn, phần lớn từ than và nguồn khác.", "Tuỳ năm tra cứu. Chấm việc ghi rõ nguồn và năm."], { x: 0, y: 1, kieu: "cot" })); }
  { const P = 1e9, u = s => P / .35 * s / (200 * 1.602e-13 * 6.022e26 / 235.04), th = s => P / .4 * s / 27e6 / 1e3, ngay = 86400, ds = [["Một giờ", 3600], ["Một ngày", ngay], ["Một tháng (30 ngày)", 30 * ngay], ["Một năm", 365 * ngay]];
    ra.push(mon(24, "V", 114, "nha-may", "Nhà máy 1 000 MW ăn gì mỗi ngày?", "Tính với hiệu suất 35% cho lò hạt nhân (200 MeV mỗi phân hạch) và 40% cho than (27 MJ mỗi kilôgam).", ["Thời gian chạy", "Uranium-235 phân hạch (kg)", "Than đá (tấn)"], ds.map(([t, s]) => [t, Number(u(s).toPrecision(2)), Number(th(s).toPrecision(2))]),
      ["Một toa tàu chở 60 tấn. Nhà máy than cần bao nhiêu toa mỗi ngày?", "Nhiên liệu trong lò chỉ có khoảng 4% là uranium-235. Mỗi năm cần khoảng bao nhiêu tấn nhiên liệu?", "Khác biệt này ảnh hưởng thế nào tới vị trí đặt nhà máy?"],
      [`Khoảng ${vn(Math.round(th(ngay) / 60))} toa.`, `Khoảng ${vn(u(365 * ngay) / .04 / 1e3, 0)} tấn, nếu phần uranium-235 phân hạch hết.`, "Nhà máy than cần gần mỏ, cảng hoặc đường sắt. Nhà máy hạt nhân cần nguồn nước làm mát và nền đất ổn định."])); }
  { const ds = [["O", 15], ["N", 13], ["C", 11], ["Ga", 68], ["F", 18]].map(x => hn(...x));
    ra.push(mon(24, "V", 116, "y-hoc", "Chọn đồng vị cho máy PET", "Chu kì bán rã theo NUBASE2020. Phần còn lại tính bằng máy.", ["Đồng vị", "Chu kì (phút)", "Còn lại sau 30 phút (%)", "Còn lại sau 2 giờ (%)"], ds.map(h => { const T = h.giay / 60; return [kyHieu(h), Number(T.toPrecision(3)), Number((100 * 2 ** (-30 / T)).toFixed(1)), Number((100 * 2 ** (-120 / T)).toFixed(1))]; }),
      ["Bệnh viện cách nơi sản xuất 2 giờ đi xe. Dùng được đồng vị nào?", "Muốn chụp dòng máu nhiều lần trong một buổi thì chọn đồng vị nào? Vì sao?", "Vì sao không dùng đồng vị sống hàng năm cho tiện?"],
      ["Fluorine-18, còn gần một nửa. Gallium-68 còn 29%, phải chở nhiều hơn. Ba đồng vị kia coi như hết.", "Oxygen-15: chỉ sau vài phút là hết, có thể chụp lại ngay.", "Người bệnh sẽ mang chất phóng xạ rất lâu, nhận liều cao không cần thiết."], { x: 0, y: 1, kieu: "cot" })); }
  { const ds = [["Khoai tây, hành, tỏi", "Ức chế nảy mầm", "0,05 – 0,15"], ["Trái cây tươi", "Diệt côn trùng để xuất khẩu", "0,15 – 1"], ["Dâu tây, cá tươi", "Giữ được lâu hơn", "1 – 3"], ["Thịt, tôm đông lạnh", "Diệt vi khuẩn gây bệnh", "1 – 7"], ["Gia vị khô", "Khử khuẩn", "10 – 30"]];
    ra.push(mon(24, "H", 118, "sinh-hoc", "Mỗi loại thực phẩm một liều chiếu", "Khoảng liều thường dùng, theo tài liệu của FAO, IAEA và WHO.", ["Thực phẩm", "Mục đích", "Liều hấp thụ (kGy)"], ds,
      ["Loại nào cần liều thấp nhất, loại nào cao nhất? Giải thích theo mục đích.", "1 kGy là bao nhiêu jun trên mỗi kilôgam? Có làm nóng thực phẩm nhiều không?", "Trái cây chịu 5 kGy thì có thể xảy ra chuyện gì?"],
      ["Thấp nhất: chống nảy mầm, chỉ cần làm hỏng tế bào đang phân chia. Cao nhất: gia vị, cần diệt nhiều vi khuẩn.", `1 000 J/kg. Chỉ làm nước nóng thêm khoảng ${vn(1000 / 4186, 2)} °C.`, "Bị mềm, đổi màu, mất vị. Vì vậy phải chọn đúng liều."])); }

  /* ---------- Bài 25 ---------- */
  { const t = [0, 30, 60, 120, 180, 240, 300, 360], h = [151, 85, 55, 31, 22, 15, 11, 9];
    ra.push(mon(25, "V", 121, "so-lieu", "Bảng 25.1 trong sách giáo khoa", "Sách giáo khoa Vật lí 12, Kết nối tri thức với cuộc sống, trang 121.", ["t (s)", "H (Bq)"], t.map((x, i) => [x, h[i]]),
      ["Vẽ đồ thị H theo t.", "Tính chu kì từ hai điểm đầu, rồi từ hai điểm 180 s và 360 s.", "Hai kết quả khác nhau nhiều. Đề xuất một lí do và cách kiểm tra."],
      ["Đường cong giảm nhanh rồi thoải dần, không về sát 0.", `Hai điểm đầu: khoảng ${vn(khopT([[0, 151], [30, 85]]), 0)} s. Hai điểm sau: khoảng ${vn(khopT([[180, 22], [360, 9]]), 0)} s.`, "Có thể số đo gồm cả phông nền, hoặc mẫu có hai đồng vị. Cất mẫu ra xa rồi đo phông nền để kiểm tra."], { x: 0, y: 1, kieu: "diem" })); }
  { const T = 5.27, ds = [0, 1, 2, 3, 4, 5, 6].map(n => [n, Number((100 * 2 ** (-n / T)).toFixed(1)), Number((60 * 2 ** (n / T)).toFixed(0))]);
    ra.push(mon(25, "V", 120, "van-dung", "Lịch chiếu của máy xạ trị cobalt", "Tính với chu kì 5,27 năm. Lúc nguồn mới, mỗi lượt chiếu 60 giây.", ["Năm thứ", "Độ phóng xạ còn lại (%)", "Thời gian mỗi lượt (giây)"], ds,
      ["Vì sao thời gian chiếu phải tăng?", "Sau bao lâu thì phải chiếu gấp đôi thời gian?", "Sau một tháng độ phóng xạ giảm khoảng bao nhiêu phần trăm? Có cần chỉnh máy hằng tháng không?"],
      ["Độ phóng xạ giảm nên mỗi giây phát ít tia hơn. Muốn đủ liều phải chiếu lâu hơn.", "Khoảng 5,27 năm, đúng một chu kì bán rã.", `Khoảng ${vn(100 * (1 - 2 ** (-1 / 12 / T)), 1)}%. Bệnh viện thường chỉnh hằng tháng để liều không sai quá mức cho phép.`], { x: 0, y: [1], kieu: "duong" })); }
  { const T = 60, t = [0, 20, 40, 60, 80, 100, 120, 150, 180]; let A, B, C, Ta, Tb, Tc, lan = 0;
    /* Lấy lượt sinh số đầu tiên mà nhóm A và nhóm C ra chu kì gần nhau, để bài có đúng một nhóm sai rõ. */
    do { const r = xucXac(`ba nhóm cùng một mẫu ${++lan}`); A = t.map(x => dem(r, nuaDoi(800, x, T))); B = t.map(x => dem(r, nuaDoi(800, x, T) + 60)); C = t.map(x => dem(r, nuaDoi(800, x, T) / 2)); [Ta, Tb, Tc] = [A, B, C].map(d => khopT(t.map((x, i) => [x, d[i]]))); } while (Math.abs(Ta - T) > 2 || Math.abs(Tc - T) > 3 || Tb < T * 1.2);
    ra.push(mon(25, "V", 121, "so-lieu", "Ba nhóm đo cùng một mẫu", `${MO_HINH} Một nhóm quên trừ phông nền, một nhóm đếm trong nửa thời gian.`, ["t (s)", "Nhóm A", "Nhóm B", "Nhóm C"], t.map((x, i) => [x, A[i], B[i], C[i]]),
      ["Tính chu kì bán rã từ số liệu của mỗi nhóm.", "Nhóm nào quên trừ phông nền? Dấu hiệu nào cho biết?", "Nhóm C đếm ít hơn một nửa. Vì sao chu kì tính ra vẫn đúng?"],
      [`A: khoảng ${vn(Ta, 0)} s; B: khoảng ${vn(Tb, 0)} s; C: khoảng ${vn(Tc, 0)} s.`, "Nhóm B: số đếm cuối không tiến về 0 và chu kì tính ra dài hơn hai nhóm kia.", "Chu kì chỉ phụ thuộc tỉ số giữa các lần đếm, không phụ thuộc số đếm lớn hay nhỏ."], { x: 0, y: [1, 2, 3], kieu: "duong" })); }
  { const ds = [["Radium-226 trong lọ, 1 mg", 226, 1600 * 31556926, 1e-3], ["Cobalt-60 trong máy xạ trị, 1 g", 60, 5.27 * 31556926, 1], ["Iodine-131 cho một bệnh nhân, 1 µg", 131, 8.02 * 86400, 1e-6], ["Potassium-40 trong cơ thể người 60 kg, 14 mg", 40, 1.25e9 * 31556926, 14e-3]], H = (a, T, m) => Math.LN2 / T * m / a * 6.022e23;
    ra.push(mon(25, "V", 122, "do-phong-xa", "Bốn nguồn: nặng bao nhiêu, mạnh bao nhiêu?", "Khối lượng chọn để luyện tập. Chu kì bán rã theo NUBASE2020.", ["Nguồn", "Số khối", "Chu kì (s)", "Khối lượng (g)"], ds.map(([t, a, T, m]) => [t, a, khoaHoc(T, 2), m < 1e-3 ? khoaHoc(m, 0) : m]),
      ["Tính độ phóng xạ của từng nguồn.", "Nguồn nào nhẹ nhất? Nó có yếu nhất không?", "Điều gì quyết định độ phóng xạ ngoài khối lượng?"],
      [ds.map(([t, a, T, m]) => `${t.split(",")[0]}: ${H(a, T, m) < 1e4 ? vn(Math.round(H(a, T, m) / 100) * 100) : khoaHoc(H(a, T, m))} Bq`).join("; ") + ".", "Iodine-131 nhẹ nhất nhưng mạnh hơn hẳn 1 mg radium.", "Chu kì bán rã: chu kì càng ngắn, cùng số hạt thì phát càng mạnh."])); }

  /* ---------- Đợt hai: thêm ở cuối để mã món cũ không đổi ---------- */
  { const ds = [["He", 4], ["O", 16], ["Al", 27], ["Ca", 40], ["Fe", 56], ["Cu", 63], ["Sr", 88], ["Ag", 107], ["Sn", 120], ["Ba", 138], ["Au", 197], ["Pb", 208]].map(x => hn(...x));
    ra.push(mon(21, "H", 94, "cau-tao", "Hạt nhân nặng cần nhiều neutron hơn", "Số proton và số neutron của mười hai hạt nhân bền.", ["Hạt nhân", "Số proton Z", "Số neutron N"], ds.map(h => [kyHieu(h), h.z, h.a - h.z]),
      ["Vẽ đồ thị số neutron theo số proton. Kẻ thêm đường N = Z.", "Tính tỉ số N/Z của ¹⁶₈O, ⁵⁶₂₆Fe và ²⁰⁸₈₂Pb.", "Từ khoảng số proton nào thì các điểm bắt đầu rời hẳn đường N = Z?"],
      ["Các điểm nhẹ nằm sát đường N = Z, càng về sau càng vồng lên trên.", [hn("O", 16), hn("Fe", 56), hn("Pb", 208)].map(h => `${kyHieu(h)}: ${vn((h.a - h.z) / h.z, 2)}`).join("; ") + ".", "Từ khoảng 20 trở lên. Càng nhiều proton đẩy nhau thì càng cần thêm neutron để giữ hạt nhân bền."], { x: 1, y: 2, kieu: "duong" })); }
  { const ds = [["Proton", 1.7e-15], ["Hạt nhân vàng", 1.4e-14], ["Nguyên tử hydrogen", 1.1e-10], ["Virus cúm", 1e-7], ["Hồng cầu", 8e-6], ["Hạt cát", 5e-4], ["Học sinh", 1.6], ["Núi Phan Xi Păng", 3.1e3], ["Trái Đất", 1.3e7]];
    ra.push(mon(21, "B", 94, "kich-thuoc", "Từ proton tới Trái Đất", "Kích thước làm tròn, dùng để so sánh độ lớn.", ["Vật", "Kích thước (m)"], ds.map(([t, v]) => [t, v < .01 || v > 1e3 ? khoaHoc(v, 1) : v]),
      ["Nguyên tử hydrogen lớn gấp khoảng bao nhiêu lần proton?", "Xếp các vật lên một trục mà mỗi vạch gấp 10 lần vạch trước. Khoảng trống lớn nhất nằm giữa hai vật nào?", "Phóng proton to bằng hạt cát thì nguyên tử hydrogen rộng bao nhiêu mét?"],
      [`Khoảng ${vn(Math.round(1.1e-10 / 1.7e-15 / 1e3) * 1e3)} lần.`, "Giữa hạt nhân vàng và nguyên tử hydrogen: cách nhau gần bốn vạch mà không có vật nào ở giữa.", `Khoảng ${vn(5e-4 * 1.1e-10 / 1.7e-15, 0)} m, rộng hơn một sân bóng chuyền.`])); }
  { const ds = [["Nhôm", 13], ["Đồng", 29], ["Bạc", 47], ["Bạch kim", 78], ["Vàng", 79]];
    ra.push(mon(21, "V", 92, "tan-xa", "Năm lá kim loại", "Tính theo công thức tán xạ của Rutherford, các lá có cùng số nguyên tử trên mỗi mét vuông, lấy lá nhôm làm 1 đơn vị.", ["Kim loại", "Số proton Z", "Số hạt α lệch 90°, so với lá nhôm"], ds.map(([t, z]) => [t, z, Number((z * z / 169).toFixed(1))]),
      ["Tính Z² của từng kim loại rồi so với cột cuối. Em thấy quy luật gì?", "Vì sao lá vàng và lá bạch kim cho kết quả gần như nhau?", "Nếu không biết Z của một kim loại, dùng thí nghiệm này tìm ra được không?"],
      ["Số hạt lệch tỉ lệ với bình phương số proton.", "Hạt nhân của chúng chỉ hơn kém nhau một proton.", "Được: đếm số hạt, so với lá đã biết rồi lấy căn bậc hai. Năm 1920 Chadwick đã đo điện tích hạt nhân của đồng, bạc, bạch kim theo cách này."], { x: 1, y: 2, kieu: "duong" })); }
  { const E = [4, 5, 5.5, 6, 7.7, 10], r = e => 1.44 * 2 * 79 / e;
    ra.push(mon(21, "V", 92, "tan-xa", "Hạt α tới gần hạt nhân vàng được bao nhiêu?", `${TINH} Hạt α bay thẳng vào tâm hạt nhân vàng, dừng lại khi động năng đã biến hết thành thế năng.`, ["Động năng hạt α (MeV)", "Khoảng cách gần nhất (fm)"], E.map(e => [e, Number(r(e).toPrecision(3))]),
      ["Động năng gấp đôi thì khoảng cách gần nhất thay đổi thế nào?", "Tính bán kính hạt nhân vàng theo R = 1,2·A^(1/3) fm. Hạt α 7,7 MeV đã chạm tới hạt nhân chưa?", "Muốn hạt α chạm được vào hạt nhân vàng thì cần động năng khoảng bao nhiêu?"],
      ["Còn một nửa: hai đại lượng tỉ lệ nghịch.", `R ≈ ${vn(1.2 * 197 ** (1 / 3), 1)} fm, còn cách ${vn(r(7.7), 0)} fm nên chưa chạm. Vì vậy Rutherford chỉ biết hạt nhân nhỏ hơn khoảng 30 fm.`, `Khoảng ${vn(1.44 * 2 * 79 / (1.2 * 197 ** (1 / 3)), 0)} MeV, phải dùng máy gia tốc.`], { x: 0, y: 1, kieu: "duong" })); }

  { const M = [.5, 1, 2, 5, 10, 20], L = m => m ** 3.5, t = m => 1e10 * m / L(m), ten = v => v >= 1e9 ? `${vn(v / 1e9, v < 1e10 ? 1 : 0)} tỉ` : `${vn(Number((v / 1e6).toPrecision(2)))} triệu`;
    ra.push(mon(22, "V", 103, "tong-hop", "Sao càng nặng càng chết sớm", "Tính theo quy luật gần đúng: độ sáng tỉ lệ với khối lượng mũ 3,5; Mặt Trời sống 10 tỉ năm.", ["Khối lượng (so với Mặt Trời)", "Độ sáng (so với Mặt Trời)", "Tuổi thọ (năm)"], M.map(m => [m, Number(L(m).toPrecision(2)), ten(t(m))]),
      ["Ngôi sao nặng gấp 10 lần Mặt Trời có nhiều nhiên liệu gấp 10 lần. Vì sao nó sống ngắn hơn?", "Khủng long biến mất 66 triệu năm trước. Những ngôi sao nào trong bảng sinh ra lúc ấy thì nay không còn?", "Vì sao người ta tìm sự sống quanh những ngôi sao cỡ Mặt Trời hoặc nhỏ hơn?"],
      [`Nó sáng gấp khoảng ${vn(Number(L(10).toPrecision(2)))} lần nên tiêu nhiên liệu nhanh hơn thế, tuổi thọ chỉ khoảng ${ten(t(10))} năm.`, "Các sao nặng gấp 10 và 20 lần Mặt Trời.", "Sự sống cần hàng tỉ năm để tiến hoá, sao nặng không đợi được lâu như vậy."])); }
  { const ds = [[85, 1.3], [90, 5.8], [95, 6.5], [99, 6.1], [105, .96], [111, .017], [115, .012], [125, .034], [131, 2.9], [135, 6.5], [137, 6.2], [140, 6.2], [144, 5.5], [147, 2.2], [151, .42], [155, .032]];
    ra.push(mon(22, "V", 101, "phan-hach", "Hai đỉnh của phân hạch", "Tỉ lệ làm tròn theo thư viện số liệu hạt nhân ENDF, cho uranium-235 phân hạch bởi neutron chậm. Mỗi lần vỡ có hai mảnh nên tổng mọi số khối là 200%.", ["Số khối của mảnh", "Tỉ lệ (% số lần phân hạch)"], ds,
      ["Vẽ đồ thị. Hai đỉnh nằm quanh số khối nào?", "Cộng hai số khối ấy với 2 hoặc 3 neutron bay ra. So với 236.", "Uranium có hay vỡ làm hai phần bằng nhau không? Dựa vào điểm nào?"],
      ["Quanh 95 và quanh 137.", "95 + 137 + 3 = 235, gần đúng 236: hai mảnh nặng nhẹ đi thành cặp.", `Rất hiếm. Ở số khối 115 chỉ có 0,012%, ít hơn ở đỉnh khoảng ${vn(Math.round(6.5 / .012 / 100) * 100)} lần.`], { x: 0, y: 1, kieu: "duong" })); }
  { const b = [["¹₁H + ¹₁H → ²₁H + ⁰₁e + neutrino", 2], ["¹₁H + ²₁H → ³₂He + γ", 2], ["³₂He + ³₂He → ⁴₂He + ¹₁H + ¹₁H", 1]], huy = 2 * 1.022, tong = b.reduce((s, [p, n]) => s + PT[p] * n, 0) + huy;
    ra.push(mon(22, "V", 103, "tong-hop", "Cộng năng lượng của Mặt Trời", "Năng lượng tính từ bảng khối lượng nguyên tử AME2020. Mỗi positron sinh ra gặp một electron, toả thêm 1,02 MeV.", ["Bước", "Số lần cần", "Năng lượng mỗi lần (MeV)"], [...b.map(([p, n]) => [p, n, PT[p]]), ["Positron gặp electron", 2, 1.02]],
      ["Vì sao hai bước đầu phải xảy ra hai lần?", "Tính tổng năng lượng khi tạo thành một hạt nhân helium-4.", "Tính cả chuỗi, có bao nhiêu proton biến mất để thành một hạt nhân helium-4?"],
      ["Bước cuối cần hai hạt nhân ³₂He.", `2 × ${vn(PT[b[0][0]], 2)} + 2 × ${vn(PT[b[1][0]], 2)} + ${vn(PT[b[2][0]], 2)} + 2 × 1,02 ≈ ${vn(tong, 1)} MeV.`, "Dùng 6 proton, trả lại 2 proton, nên hết 4 proton."])); }

  { const E = [4, 4.8, 5.5, 6, 7.7, 8.8], R = e => .325 * e ** 1.5;
    ra.push(mon(23, "H", 106, "ba-tia", "Hạt α đi được bao xa trong không khí?", "Tính theo công thức gần đúng R = 0,325·E^(3/2), R tính bằng cm, E bằng MeV.", ["Năng lượng hạt α (MeV)", "Quãng đường trong không khí (cm)"], E.map(e => [e, Number(R(e).toFixed(1))]),
      ["Hạt α của radium-226 có năng lượng 4,8 MeV. Đặt máy đếm cách nguồn 5 cm có nhận được không?", "Radon-222 phát hạt α 5,5 MeV. Trong mô cơ thể, quãng đường ngắn hơn khoảng 1 000 lần. Nó đi được bao nhiêu micrômét?", "Vì sao nguồn α ở ngoài da ít nguy hiểm mà hít vào phổi thì rất nguy hiểm?"],
      [`Không, vì nó chỉ đi được khoảng ${vn(R(4.8), 1)} cm.`, `Khoảng ${vn(R(5.5) * 10, 0)} µm, bằng bề dày vài tế bào.`, "Lớp da chết ngoài cùng đủ cản tia α. Trong phổi không có lớp che, toàn bộ năng lượng trút vào vài tế bào ngay cạnh."], { x: 0, y: 1, kieu: "duong" })); }
  { const ds = [[0, .03], [2, .1], [4, .25], [8, 2], [10, 4], [12, 6]];
    ra.push(mon(23, "V", 111, "an-toan", "Càng lên cao càng nhiều tia vũ trụ", "Giá trị cỡ độ lớn, làm tròn. Số thật thay đổi theo vĩ độ và hoạt động của Mặt Trời.", ["Độ cao (km)", "Suất liều do tia vũ trụ (µSv/h)"], ds,
      ["Chuyến bay 12 giờ ở độ cao 10 km nhận khoảng bao nhiêu µSv? So với một lần chụp X-quang phổi 100 µSv.", "Tiếp viên bay 800 giờ mỗi năm ở độ cao ấy thì nhận bao nhiêu mSv?", "Vì sao suất liều tăng theo độ cao?"],
      [`Khoảng ${vn(12 * 4)} µSv, bằng nửa lần chụp phổi.`, `Khoảng ${vn(800 * 4 / 1e3, 1)} mSv, cỡ bằng phông tự nhiên cả năm dưới mặt đất.`, "Không khí phía trên càng mỏng thì càng ít thứ cản tia vũ trụ."], { x: 0, y: 1, kieu: "duong" })); }
  { const ds = [[1955, 0], [1960, 20], [1964, 90], [1970, 53], [1975, 37], [1980, 27], [1990, 15], [2000, 9], [2010, 5], [2020, 0]];
    ra.push(mon(23, "V", 110, "c14", "Carbon-14 trong không khí suốt 65 năm", "Mức tăng so với trước khi có các vụ thử hạt nhân, số làm tròn cho Bắc bán cầu.", ["Năm", "Carbon-14 tăng thêm (%)"], ds,
      ["Vì sao đường cong vọt lên rồi hạ xuống? Các nước ngừng thử trong khí quyển vào khoảng năm nào?", "Chu kì bán rã là 5 730 năm mà sao từ năm 1970, cứ khoảng 10 năm mức tăng lại giảm gần một nửa?", "Một chiếc ngà voi có carbon-14 tăng thêm 15%. Con voi có thể sống vào những năm nào?"],
      ["Các vụ thử tạo thêm carbon-14. Hiệp ước cấm thử trong khí quyển kí năm 1963.", "Không phải do phân rã: carbon-14 tan vào biển và đi vào cây cối.", "Khoảng năm 1959 hoặc khoảng năm 1990. Phải đo thêm phần ngà mọc trước hoặc sau để biết đường cong đang lên hay xuống."], { x: 0, y: 1, kieu: "duong" })); }
  { const r = xucXac("bình phương khoảng cách"), d = [10, 15, 20, 30, 40, 60, 80], phong = 25, hang = d.map(x => [x, dem(r, 360000 / x ** 2 + phong)]);
    ra.push(mon(23, "V", 112, "an-toan", "Kiểm tra quy luật bình phương khoảng cách", `Số liệu mô hình do máy tính sinh ra cho một nguồn γ nhỏ, có dao động ngẫu nhiên. Phông nền trung bình ${phong} xung mỗi phút. Không phải số đo thật.`, ["Khoảng cách (cm)", "Số đếm (xung mỗi phút)"], hang,
      ["Trừ phông nền, rồi nhân số đếm với bình phương khoảng cách. Tích ấy có gần như không đổi không?", "Nếu quên trừ phông nền thì tích ở khoảng cách 80 cm sai nhiều hay ít?", "Điểm nào cho kết quả kém tin cậy nhất? Vì sao?"],
      [hang.map(([x, n]) => `${x} cm: ${khoaHoc((n - phong) * x * x, 1)}`).join("; ") + ". Ở gần, tích gần như không đổi; ra xa thì lệch nhiều hơn vì số đếm nhỏ.", `Sai rất nhiều: ${khoaHoc(hang[6][1] * 6400, 1)} thay vì khoảng 3,6·10⁵.`, "Điểm xa nhất: nguồn chỉ còn mạnh cỡ hai lần phông nền nên dao động ngẫu nhiên chiếm phần lớn."], { x: 0, y: 1, kieu: "diem" })); }

  { const l1 = Math.LN2 / 65.94, l2 = Math.LN2 / 6.007, f = t => 100 * .875 * l2 / (l2 - l1) * (Math.exp(-l1 * t) - Math.exp(-l2 * t)), t = [0, 3, 6, 9, 12, 18, 24, 36, 48];
    ra.push(mon(24, "V", 116, "y-hoc", "Bình sinh technetium trong bệnh viện", "Tính từ chu kì 65,9 giờ của ⁹⁹₄₂Mo và 6,0 giờ của ⁹⁹ᵐ₄₃Tc. Mỗi sáng kĩ thuật viên rút hết technetium ra khỏi bình.", ["Thời gian sau khi rút (giờ)", "Technetium-99m trong bình (% so với molybdenum lúc đầu)"], t.map(x => [x, Number(f(x).toFixed(0))]),
      ["Sau khi rút hết, vì sao technetium-99m lại xuất hiện trong bình?", "Nên rút lần tiếp theo sau khoảng bao nhiêu giờ thì được nhiều nhất?", "Vì sao mỗi tuần bệnh viện phải nhận một bình mới?"],
      ["Molybdenum-99 trong bình vẫn phân rã β⁻ và sinh ra technetium-99m.", "Khoảng 23 tới 24 giờ, vì vậy mỗi sáng rút một lần là hợp lí.", `Molybdenum-99 mất một nửa sau 66 giờ, sau 7 ngày chỉ còn khoảng ${vn(100 * 2 ** (-168 / 65.94), 0)}%.`], { x: 0, y: 1, kieu: "duong" })); }
  { const ds = [["Chụp răng", .005], ["X-quang phổi", .1], ["Chụp tuyến vú", .4], ["Cắt lớp đầu", 2], ["Cắt lớp ngực", 7], ["Cắt lớp bụng", 10], ["PET kèm cắt lớp", 25]];
    ra.push(mon(24, "H", 116, "y-hoc", "Mỗi lần chụp nhận bao nhiêu?", "Liều hiệu dụng thường gặp ở người lớn, số làm tròn theo Hội X quang Bắc Mĩ. Máy mới có thể thấp hơn.", ["Loại chụp", "Liều hiệu dụng (mSv)"], ds,
      ["Phông tự nhiên khoảng 2,4 mSv mỗi năm. Một lần cắt lớp ngực bằng bao nhiêu năm phông tự nhiên?", "Cắt lớp đầu gấp bao nhiêu lần X-quang phổi?", "Vì sao bác sĩ vẫn cho chụp PET dù liều cao nhất bảng?"],
      [`Khoảng ${vn(7 / 2.4, 1)} năm.`, "20 lần.", "Vì lợi ích lớn hơn: biết khối u đã lan tới đâu thì mới chọn đúng cách chữa. Không cần thì không chụp."], { x: 0, y: 1, kieu: "cot" })); }
  { const Q = [30, 50, 80, 120, 200], dT = q => 1.8e9 / (1000 * 4186 * q);
    ra.push(mon(24, "V", 114, "nha-may", "Con sông ấm lên mấy độ?", "Tính cho nhà máy thải 1 800 MW nhiệt vào nước sông, nhiệt dung riêng của nước 4 186 J/(kg·K).", ["Lượng nước sông chảy qua (m³ mỗi giây)", "Nước ấm thêm (°C)"], Q.map(q => [q, Number(dT(q).toFixed(1))]),
      ["Quy định chỉ cho nước ấm thêm 5 °C. Nhà máy cần ít nhất bao nhiêu mét khối nước mỗi giây?", "Mùa khô nước sông còn 50 m³ mỗi giây. Nhà máy phải làm gì?", "Nước ấm ảnh hưởng tới cá thế nào?"],
      [`Khoảng ${vn(1.8e9 / (1000 * 4186 * 5), 0)} m³ mỗi giây.`, "Giảm công suất, hoặc dùng tháp làm mát để nước bay hơi lấy bớt nhiệt.", "Nước ấm hoà tan ít oxygen hơn, cá dễ ngạt và nhiều loài phải bỏ đi."], { x: 0, y: 1, kieu: "duong" })); }
  { const r = xucXac("đường chuẩn bề dày"), hvl = .12, d = [0, .05, .1, .15, .2, .25, .3, .4], hang = d.map(x => [x, dem(r, nuaDoi(2000, x, hvl))]);
    ra.push(mon(24, "V", 117, "cong-nghiep", "Đường chuẩn của máy đo bề dày", "Số liệu mô hình do máy tính sinh ra cho tia β đi qua giấy, có dao động ngẫu nhiên. Đã trừ phông nền. Không phải số đo thật.", ["Bề dày giấy (mm)", "Số đếm (xung mỗi giây)"], hang,
      ["Vẽ đồ thị. Bề dày nào làm số đếm còn một nửa?", "Máy đang chạy bỗng đếm được 900 xung mỗi giây. Giấy lúc ấy dày bao nhiêu?", "Giấy phải dày 0,10 mm. Máy đếm được 1 300 xung mỗi giây thì phải ép mạnh hơn hay nhẹ đi?"],
      [`Khoảng ${vn(khopT(hang), 2)} mm.`, `Khoảng ${vn(.12 * Math.log2(2000 / 900), 2)} mm.`, `Ép nhẹ đi. Số đếm cao hơn mức khoảng ${vn(Math.round(nuaDoi(2000, .1, hvl) / 10) * 10)} nghĩa là giấy đang mỏng quá.`], { x: 0, y: 1, kieu: "diem" })); }

  { const r = xucXac("chia vạch máy đếm"), H = [400, 800, 1500, 3000, 6000], hs = .15, phong = 24, hang = H.map(h => [h, dem(r, h * 60 * hs + phong)]), la = dem(r, 2200 * 60 * hs + phong), hsDo = hang.reduce((s, [h, n]) => s + (n - phong) / 60 / h, 0) / H.length;
    ra.push(mon(25, "V", 121, "so-lieu", "Chia vạch cho máy đếm", `Số liệu mô hình do máy tính sinh ra, có dao động ngẫu nhiên. Phông nền ${phong} xung mỗi phút. Không phải số đo thật.`, ["Độ phóng xạ ghi trên nguồn chuẩn (Bq)", "Số đếm (xung mỗi phút)"], hang,
      ["Trừ phông nền, đổi ra xung mỗi giây rồi tính máy ghi được bao nhiêu phần trăm số tia.", `Đặt mẫu lạ vào đúng chỗ ấy, máy đếm được ${vn(la)} xung mỗi phút. Độ phóng xạ của mẫu là bao nhiêu?`, "Vì sao phải đặt mẫu lạ đúng chỗ đã đặt nguồn chuẩn?"],
      [`Khoảng ${vn(hsDo * 100, 0)}%.`, `Khoảng ${vn(Math.round((la - phong) / 60 / hsDo / 50) * 50)} Bq.`, "Đổi khoảng cách thì phần tia lọt vào máy thay đổi, tỉ lệ vừa tính không dùng được nữa."], { x: 0, y: 1, kieu: "diem" })); }
  { const T = 12, t = [0, 4, 8, 12, 16, 20, 24, 28], r = xucXac("một lần đo đáng ngờ"), hang = t.map(x => [x, dem(r, nuaDoi(1200, x, T))]); hang[5][1] = Math.round(nuaDoi(1200, 20, T) * 1.32); const sach = hang.filter((_, i) => i !== 5), Ts = khopT(sach);
    if (Math.abs(Ts - T) > .5) throw new Error(`Một lần đo đáng ngờ: ${Ts}`);
    ra.push(mon(25, "V", 121, "so-lieu", "Tìm lần đo đáng ngờ", `Số liệu mô hình do máy tính sinh ra, một lần đo được cố ý làm sai. Đã trừ phông nền. Không phải số đo thật.`, ["Thời gian (phút)", "Số đếm (xung mỗi phút)"], hang,
      ["Vẽ đồ thị rồi chỉ ra lần đo lệch hẳn khỏi đường cong.", "Số đếm N thường dao động cỡ căn bậc hai của N. Lần đo ấy lệch gấp mấy lần mức đó?", "Tính chu kì bán rã khi để riêng lần đo ấy ra. Trong báo cáo phải ghi thế nào?"],
      [`Lần đo lúc 20 phút: ${vn(hang[5][1])}, trong khi đường cong cho khoảng ${vn(nuaDoi(1200, 20, T), 0)}.`, `Lệch khoảng ${vn(hang[5][1] - nuaDoi(1200, 20, T), 0)} xung, gấp ${vn((hang[5][1] - nuaDoi(1200, 20, T)) / Math.sqrt(nuaDoi(1200, 20, T)), 0)} lần mức dao động thường gặp.`, `Khoảng ${vn(Ts, 1)} phút. Vẫn ghi đủ số đo được, nói rõ vì sao để riêng lần ấy và nên đo lại.`], { x: 0, y: 1, kieu: "diem" })); }
  { const ds = [["A", 45, "8 giờ", 60], ["B", 62, "8 giờ 30 phút", 90], ["C", 50, "9 giờ", 120], ["D", 80, "9 giờ 40 phút", 160], ["E", 55, "10 giờ 20 phút", 200]], c = p => 12 * 2 ** (-p / 110);
    ra.push(mon(25, "V", 122, "van-dung", "Lịch tiêm của một buổi sáng", "Tính với fluorine-18, chu kì 110 phút. Lúc 7 giờ, mỗi mililít thuốc có 12 mCi. Mỗi kilôgam cơ thể cần 0,10 mCi.", ["Người bệnh", "Cân nặng (kg)", "Giờ tiêm", "Độ phóng xạ mỗi mililít lúc tiêm (mCi)"], ds.map(([t, m, g, p]) => [t, m, g, Number(c(p).toFixed(1))]),
      ["Tính độ phóng xạ cần cho từng người.", "Tính số mililít thuốc phải tiêm cho từng người.", "Người E nhẹ hơn người D nhiều mà lượng thuốc gần bằng nhau. Vì sao?"],
      [ds.map(([t, m]) => `${t}: ${vn(m * .1, 1)}`).join("; ") + " (mCi).", ds.map(([t, m, , p]) => `${t}: ${vn(m * .1 / c(p), 2)}`).join("; ") + " (ml).", "Người E tiêm muộn hơn 40 phút, thuốc đã yếu đi nên phải lấy nhiều hơn."])); }
  return ra;
}
