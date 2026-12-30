import test from "node:test";
import assert from "node:assert/strict";
import { TIM, chuDe, de } from "../scripts/phim-hoat-hinh/de-bai.mjs";

/* Chỗ nào video ra bài tập, ví dụ hay câu hỏi thì trên hình phải có trọn đề: đủ dữ kiện, thành câu, có điều phải tìm. Không ghi kiểu “T = 5 giờ, t = 15 giờ, còn mấy phần?”. */
type Piece = string | [string, string] | { hn: string[] };
const numbers = (text: string) => text.match(/\d+(?:[ ,]\d+)*/g) ?? [];
function whole(pieces: Piece[], where: string, spoken = "") {
  const text: string = chuDe(pieces);
  assert.ok(text.length >= 60, `${where}: đề ngắn quá: ${text}`);
  assert.match(text, /[.?]$/, `${where}: đề phải kết thúc bằng dấu câu`);
  assert.doesNotMatch(text, /[{}[\]<>~\n]/, `${where}: còn sót dấu đánh dấu trong đề`);
  assert.ok(pieces.some(p => Array.isArray(p) && p[1] === TIM), `${where}: chưa tô điều phải tìm`);
  assert.doesNotMatch(text, /(?:^|[\s,;:(])(?:T|t|H|N|Δm|H₀|N₀)\s*=|=\s*\?/, `${where}: đề còn viết kiểu tóm tắt`);
  const plain = text.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, d => String("⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(d)));
  for (const n of numbers(spoken)) assert.ok(plain.includes(n), `${where}: lời đọc có số ${n} mà đề trên hình không có`);
}

for (const n of [21, 22, 23, 24, 25]) {
  test(`bài giảng viết bảng bài ${n}: mục làm mẫu và mục tự làm đều có trọn đề`, async () => {
    const { film } = await import(`../scripts/phim-hoat-hinh/phim/g${n}.mjs`); let count = 0;
    film.muc.forEach((name: string | undefined, i: number) => {
      const board: [number, string, unknown][] = film.bang[i][2], first = film.scenes[i].beats.find(Array.isArray)[1];
      if (/^(Làm mẫu|Dạng \d|Đến lượt em)/.test(name ?? "")) { count++; assert.ok(film.de[i], `${name}: chưa có đề`); whole(film.de[i], name!, first); }
      for (const [, , row] of board) if (typeof row === "string") assert.doesNotMatch(row, /=\s*\?|^(?:Mấy|Bao nhiêu) /, `${name}: bảng còn ghi câu hỏi cụt: ${row}`);
    });
    assert.ok(count >= 1);
  });
  test(`bài giảng 3D bài ${n}: mọi đề trên hình đều trọn câu`, async () => {
    const { DE } = await import(`../scripts/phim-3d/canh/h${n}.mjs`), list = Object.entries(DE as Record<string, Piece[]>);
    assert.ok(list.length >= 1); for (const [name, pieces] of list) whole(pieces, `H${n} ${name}`);
  });
  test(`phim bài ${n}: thẻ câu hỏi ghi trọn câu`, async () => {
    const { film } = await import(`../scripts/phim-hoat-hinh/phim/b${n}.mjs`), asks = film.scenes.flatMap((s: { beats: { stop?: string; ask?: string }[] }) => s.beats.filter(b => b.stop));
    assert.ok(asks.length >= 4); for (const { stop, ask } of asks) whole(de(ask), `B${n} ${stop}`);
  });
}

test("dấu đánh dấu trong đề đổi đúng thành chữ, màu và kí hiệu", () => {
  const pieces: Piece[] = de("Hạt nhân <235,92,U> có {92 proton}. [Có bao~nhiêu neutron?]");
  assert.deepEqual(pieces[1], { hn: ["235", "92", "U"] }); assert.equal((pieces[3] as string[])[0], "92\u00a0proton"); assert.equal((pieces[5] as string[])[1], TIM);
  assert.equal(chuDe(pieces), "Hạt nhân ²³⁵₉₂U có 92 proton. Có bao nhiêu neutron?");
});
