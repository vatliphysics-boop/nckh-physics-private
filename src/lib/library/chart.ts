import { cellText, vn, type Plot } from "./items";

/** Đồ thị của các bộ số liệu, trả về chuỗi SVG để vừa chiếu trên web, vừa tải về dán vào bài soạn. */
export type ChartSpec = { cot: string[]; hang: (string | number)[][]; ve: { x: number; y: number | number[]; kieu: "diem" | "cot" | "duong"; loga?: boolean } };
const SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac"], INK = "#18213f", SOFT = "#596483", GRID = "#d9e0ef";
const safe = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const r = (n: number) => Math.round(n * 10) / 10;

/** Các vạch chia tròn số từ 0 tới giá trị lớn nhất. */
export function ticks(max: number, about = 5) {
  const raw = max / about, base = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map(k => k * base).find(s => s >= raw * .999)!;
  return Array.from({ length: Math.ceil(max / step - 1e-9) + 1 }, (_, i) => Number((i * step).toPrecision(12)));
}
const logTicks = (low: number, high: number) => { const from = Math.floor(Math.log10(low)), to = Math.ceil(Math.log10(high)); return Array.from({ length: to - from + 1 }, (_, i) => 10 ** (from + i)); };
const mark = (shape: number, x: number, y: number, color: string) => shape === 1 ? `<rect x="${r(x - 5)}" y="${r(y - 5)}" width="10" height="10" fill="${color}" stroke="#fff" stroke-width="1.5"/>`
  : shape === 2 ? `<path d="M${r(x)} ${r(y - 7)}l6.5 12h-13z" fill="${color}" stroke="#fff" stroke-width="1.5"/>` : shape === 3 ? `<path d="M${r(x)} ${r(y - 7)}l7 7-7 7-7-7z" fill="${color}" stroke="#fff" stroke-width="1.5"/>`
  : `<circle cx="${r(x)}" cy="${r(y)}" r="5.5" fill="${color}" stroke="#fff" stroke-width="1.5"/>`;

export function chartSvg(spec: ChartSpec, { points = true, name = "" }: { points?: boolean; name?: string } = {}) {
  const W = 760, ys = Array.isArray(spec.ve.y) ? spec.ve.y : [spec.ve.y], body: string[] = [];
  const text = (x: number, y: number, t: string, { size = 15, anchor = "middle", fill = SOFT, bold = false, turn = false } = {}) => body.push(`<text x="${r(x)}" y="${r(y)}" font-size="${size}" text-anchor="${anchor}" fill="${fill}"${bold ? ' font-weight="600"' : ""}${turn ? ` transform="rotate(-90 ${r(x)} ${r(y)})"` : ""}>${safe(t)}</text>`);
  let H = 420;
  if (spec.ve.kieu === "cot") {
    /* Cột nằm ngang để tên dài vẫn đọc được. */
    const rows = spec.hang.map(h => [cellText(h[spec.ve.x]), Number(h[ys[0]])] as const), left = Math.min(300, 24 + Math.max(...rows.map(x => x[0].length)) * 8.6), right = 90, top = 16, high = Math.min(44, Math.max(30, 380 / rows.length));
    H = top + rows.length * high + 62;
    const max = Math.max(...rows.map(x => x[1])), marks = spec.ve.loga ? logTicks(Math.min(...rows.map(x => x[1])), max) : ticks(max), end = marks.at(-1)!, low = spec.ve.loga ? Math.log10(marks[0]) - .35 : 0;
    const at = (v: number) => left + (W - left - right) * (spec.ve.loga ? (Math.log10(v) - low) / (Math.log10(end) - low) : v / end);
    for (const t of marks) { const x = at(t); body.push(`<path d="M${r(x)} ${top}V${r(H - 58)}" stroke="${GRID}" stroke-width="1"/>`); text(x, H - 38, spec.ve.loga && t >= 1e4 ? `10${[...String(Math.round(Math.log10(t)))].map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)]).join("")}` : vn(t)); }
    rows.forEach(([label, v], i) => { const y = top + i * high; if (points) body.push(`<rect x="${left}" y="${r(y + 5)}" width="${r(Math.max(2, at(v) - left))}" height="${r(high - 10)}" rx="3" fill="${SERIES[0]}"/>`); text(left - 10, y + high / 2 + 5, label, { anchor: "end", fill: INK, size: 16 }); if (points) text(at(v) + 8, y + high / 2 + 5, vn(v), { anchor: "start", fill: INK }); });
    body.push(`<path d="M${left} ${top}V${r(H - 58)}" stroke="${INK}" stroke-width="1.5"/>`);
    text((left + W - right) / 2, H - 12, spec.cot[ys[0]], { fill: INK, size: 16 });
  } else {
    const many = ys.length > 1, left = 78, right = many ? 92 : 26, top = 18, foot = 62, xs = spec.hang.map(h => Number(h[spec.ve.x])), xEnds = ticks(Math.max(...xs), 7), yEnds = ticks(Math.max(...ys.flatMap(k => spec.hang.map(h => Number(h[k])))));
    const X = (v: number) => left + (W - left - right) * v / xEnds.at(-1)!, Y = (v: number) => H - foot - (H - foot - top) * v / yEnds.at(-1)!;
    for (const t of yEnds) { body.push(`<path d="M${left} ${r(Y(t))}H${W - right}" stroke="${GRID}" stroke-width="1"/>`); text(left - 10, Y(t) + 5, vn(t), { anchor: "end" }); }
    for (const t of xEnds) { body.push(`<path d="M${r(X(t))} ${top}V${H - foot}" stroke="${GRID}" stroke-width="1"/>`); text(X(t), H - foot + 22, vn(t)); }
    body.push(`<path d="M${left} ${top}V${H - foot}H${W - right}" fill="none" stroke="${INK}" stroke-width="1.5"/>`);
    const ends: [number, string, string][] = [];
    if (points) ys.forEach((k, s) => {
      const line = spec.hang.map((h, i) => [X(xs[i]), Y(Number(h[k]))]), color = SERIES[s % SERIES.length];
      if (spec.ve.kieu === "duong") body.push(`<path d="${line.map(([x, y], i) => `${i ? "L" : "M"}${r(x)} ${r(y)}`).join("")}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>`);
      for (const [x, y] of line) body.push(mark(s, x, y, color));
      if (many) ends.push([line.at(-1)![1], spec.cot[k], color]);
    });
    /* Tên từng đường ghi ngay ở cuối đường, tách nhau ra cho khỏi đè. */
    ends.sort((a, b) => a[0] - b[0]).forEach((e, i, all) => { if (i) e[0] = Math.max(e[0], all[i - 1][0] + 19); }); const over = (ends.at(-1)?.[0] ?? 0) - (H - foot);
    for (const [y, label, color] of ends) { const yy = y - Math.max(0, over); body.push(mark(ys.findIndex(k => spec.cot[k] === label), W - right + 14, yy, color)); text(W - right + 25, yy + 5, label, { anchor: "start", fill: INK }); }
    text((left + W - right) / 2, H - 12, spec.cot[spec.ve.x], { fill: INK, size: 16 }); if (!many) text(20, (top + H - foot) / 2, spec.cot[ys[0]], { fill: INK, size: 16, turn: true });
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${r(H)}" role="img" aria-label="${safe(name || "Đồ thị").replace(/"/g, "&quot;")}" font-family="'Be Vietnam Pro', 'Segoe UI', Arial, sans-serif">${body.join("")}</svg>`;
}
/** Đồ thị nhỏ của câu hỏi: đường cong trơn tính từ công thức, hoặc các điểm đo. Lưới đủ thưa để đọc được số. */
export function plotSvg(plot: Plot, name = "") {
  const W = 760, H = 430, left = 84, right = 28, top = 26, foot = 62, body: string[] = [], X = (v: number) => left + (W - left - right) * v / plot.xm, Y = (v: number) => H - foot - (H - foot - top) * v / plot.ym;
  const text = (x: number, y: number, t: string, { size = 16, anchor = "middle", fill = SOFT, bold = false, turn = false } = {}) => body.push(`<text x="${r(x)}" y="${r(y)}" font-size="${size}" text-anchor="${anchor}" fill="${fill}"${bold ? ' font-weight="700"' : ""}${turn ? ` transform="rotate(-90 ${r(x)} ${r(y)})"` : ""}>${safe(t)}</text>`);
  const steps = (max: number, step: number) => Array.from({ length: Math.round(max / step) + 1 }, (_, i) => Number((i * step).toPrecision(12)));
  for (const t of steps(plot.ym, plot.yb)) { body.push(`<path d="M${left} ${r(Y(t))}H${W - right}" stroke="${GRID}" stroke-width="1.2"/>`); text(left - 10, Y(t) + 5, vn(t), { anchor: "end" }); }
  for (const t of steps(plot.xm, plot.xb)) { body.push(`<path d="M${r(X(t))} ${top}V${H - foot}" stroke="${GRID}" stroke-width="1.2"/>`); text(X(t), H - foot + 23, vn(t)); }
  body.push(`<path d="M${left} ${top}V${H - foot}H${W - right}" fill="none" stroke="${INK}" stroke-width="2"/>`);
  plot.d.forEach((curve, s) => {
    const color = SERIES[s % SERIES.length], at = (x: number) => curve.mu ? curve.mu[0] * 2 ** (-x / curve.mu[1]) : curve.tang![0] * (1 - 2 ** (-x / curve.tang![1])), line = curve.p ?? Array.from({ length: 97 }, (_, i): [number, number] => [plot.xm * i / 96, at(plot.xm * i / 96)]);
    if (!curve.cham) body.push(`<path d="${line.map(([x, y], i) => `${i ? "L" : "M"}${r(X(x))} ${r(Y(y))}`).join("")}" fill="none" stroke="${color}" stroke-width="3.2" stroke-linejoin="round"${s ? ` stroke-dasharray="${s === 1 ? "11 7" : "3 6"}"` : ""}/>`);
    if (curve.cham) for (const [x, y] of line) body.push(mark(s, X(x), Y(y), color));
    /* Tên đường đặt ở chỗ các đường tách xa nhau, trên nền trắng để không lẫn với lưới. */
    if (curve.t) { const k = Math.round((line.length - 1) * (curve.p ? .55 : .24 + .17 * s)), [x, y] = line[k], tx = X(x) + 15, ty = Y(y) - 13; body.push(`<rect x="${r(tx - 5)}" y="${r(ty - 16)}" width="${curve.t.length * 9.6 + 10}" height="22" rx="4" fill="#fff" opacity=".9"/>`); text(tx, ty, curve.t, { anchor: "start", fill: color, bold: true, size: 17 }); }
  });
  text((left + W - right) / 2, H - 12, plot.x, { fill: INK, size: 17 }); text(20, (top + H - foot) / 2, plot.y, { fill: INK, size: 17, turn: true });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${safe(name || `Đồ thị ${plot.y} theo ${plot.x}`).replace(/"/g, "&quot;")}" font-family="'Be Vietnam Pro', 'Segoe UI', Arial, sans-serif"><rect width="${W}" height="${H}" fill="#fff"/>${body.join("")}</svg>`;
}
/** Tệp CSV mở được bằng Excel tiếng Việt: dấu chấm phẩy ngăn cột, dấu phẩy thập phân, có BOM để không lỗi chữ. */
export const csvOf = (item: { cot: string[]; hang: (string | number)[][] }) => "\uFEFF" + [item.cot, ...item.hang].map(row => row.map(v => { const t = typeof v === "number" ? String(v).replace(".", ",") : v; return /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; }).join(";")).join("\r\n");
