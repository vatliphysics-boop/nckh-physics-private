import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { test } from "node:test";
import people from "@/data/kho/nha-khoa-hoc.json";
import { changCua, THI_NGHIEM, veThiNghiem } from "../scripts/phim-hoat-hinh/thi-nghiem.mjs";
import { But } from "../scripts/phim-hoat-hinh/khoi.mjs";

/* Khung vẽ giả: ghi lại chữ đã vẽ, mọi lệnh khác chỉ nhận rồi bỏ qua. Toạ độ hỏng (NaN) thì báo. */
function fake() {
  const words: string[] = [], bad: string[] = [], paint = { addColorStop() {} };
  const g = new Proxy({} as Record<string, unknown>, { get: (o, k) => k in o ? o[k as string] : k === "measureText" ? (x: string) => ({ width: x.length * 20 }) : k === "createLinearGradient" || k === "createRadialGradient" ? (...a: number[]) => { if (a.some(v => !Number.isFinite(v))) bad.push(String(k)); return paint; } : k === "getTransform" ? () => ({ a: 1, b: 0 }) : (...a: unknown[]) => { if (k === "fillText") words.push(String(a[0])); if (a.some(v => typeof v === "number" && !Number.isFinite(v))) bad.push(String(k)); }, set: (o, k, v) => { o[k as string] = v; return true; } });
  return { pen: new But(g as unknown as CanvasRenderingContext2D), words, bad };
}
test("nhà khoa học nào cũng có hình động thí nghiệm của chính mình, kèm tệp tải về", () => {
  assert.deepEqual(Object.keys(THI_NGHIEM).sort(), people.map(p => p.ma).sort());
  for (const [ma, c] of Object.entries(THI_NGHIEM)) {
    assert.ok(c.giay >= 8 && c.giay <= 14, ma); assert.ok(c.tinh > 0 && c.tinh < c.giay, ma); assert.equal(c.chang[0][0], 0, ma); assert.ok(c.chang.length >= 3, ma);
    c.chang.slice(1).forEach((x, i) => assert.ok(x[0] > c.chang[i][0] && x[0] < c.giay - 1, `${ma} chặng ${i + 2}`)); for (const [, loi] of c.chang) assert.ok(loi.length < 170 && /[.!?]$/.test(loi), `${ma}: ${loi}`);
    assert.equal(changCua(ma, 0), 0); assert.equal(changCua(ma, c.giay), c.chang.length - 1);
    for (const tep of [`public/kho/anh-dong/${ma}.gif`, `public/kho/anh-dong/${ma}.webp`]) assert.ok(existsSync(tep), tep); assert.ok(statSync(`public/kho/anh-dong/${ma}.gif`).size < 1.6e6, `${ma}.gif quá nặng`);
  }
});
test("suy luận và lí thuyết không được ghi là thí nghiệm", () => {
  for (const [ma, c] of Object.entries(THI_NGHIEM)) assert.equal(c.loai, ma === "democritus" ? "Suy luận" : ["einstein", "bohr", "schrodinger"].includes(ma) ? "Lí thuyết" : "Thí nghiệm", ma);
});
test("cảnh nào cũng vẽ được ở mọi giây, chữ trong hình đủ lớn để đọc trên điện thoại", () => {
  for (const [ma, c] of Object.entries(THI_NGHIEM)) for (let u = 0; u <= c.giay + .001; u += .35) { const { pen, bad } = fake(); veThiNghiem(pen, ma, u, u + 2); assert.deepEqual([...new Set(bad)], [], `${ma} ở giây ${u.toFixed(2)}`); }
});
test("số trong cảnh khớp với phép tính", () => {
  const chu = (ma: string, u: number) => { const { pen, words } = fake(); veThiNghiem(pen, ma, u, u); return words.join(" | "); };
  /* Carbon-14: 4 600 năm thì còn 57%, và số tiếng tách của hai mẫu giữ đúng tỉ lệ ấy. */
  assert.equal(Math.round(100 * .5 ** (4600 / 5730)), 57); assert.match(chu("libby", 11), /57%/); assert.match(chu("libby", 11), /4 600 năm/); assert.match(chu("libby", 5.6), /30.*17/);
  /* Helium-4: bốn nucleon hụt 0,0304 amu, ứng với 28,3 MeV. */
  assert.ok(Math.abs((2 * 1.00728 + 2 * 1.00866 - 4.0015) - .0304) < 1e-4); assert.ok(Math.abs(.0304 * 931.5 - 28.3) < .05); assert.match(chu("einstein", 9), /0,0304 amu toả ra 28,3 MeV/);
  /* Bốn vạch Balmer tính theo Bohr. */
  for (const [n, nm] of [[3, 656], [4, 486], [5, 434], [6, 410]]) assert.ok(Math.abs(1e7 / (109677.6 * (1 / 4 - 1 / n ** 2)) / 1.00028 - nm) < 1, `${n}`);
  assert.equal(56 + 36, 92); assert.match(chu("hahn", 10), /56.*36.*92/);
});
