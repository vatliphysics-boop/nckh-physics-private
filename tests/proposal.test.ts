import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { inflateRawSync } from "node:zlib";

/** Đọc word/document.xml từ tệp .docx bằng thư viện có sẵn của Node. */
function documentXml(file: string) {
  const zip = readFileSync(file); let at = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6]));
  const count = zip.readUInt16LE(at + 10); at = zip.readUInt32LE(at + 16);
  for (let i = 0; i < count; i++) {
    const method = zip.readUInt16LE(at + 10), size = zip.readUInt32LE(at + 20), n = zip.readUInt16LE(at + 28), e = zip.readUInt16LE(at + 30), c = zip.readUInt16LE(at + 32), local = zip.readUInt32LE(at + 42), name = zip.subarray(at + 46, at + 46 + n).toString();
    if (name === "word/document.xml") { const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28), data = zip.subarray(start, start + size); return (method ? inflateRawSync(data) : data).toString("utf8"); }
    at += 46 + n + e + c;
  }
  throw new Error("Không thấy word/document.xml");
}
const plain = (xml: string) => [...xml.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map(m => m[1]).join("").replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("\u00a0", " ");
const FILE = "DE_CUONG_NGHIEN_CUU_HOAN_CHINH.docx", xml = documentXml(FILE), paragraphs = xml.split("</w:p>").map(part => ({ level: Number(/<w:pStyle w:val="Heading(\d)"/.exec(part)?.[1] ?? 0), text: plain(part) }));
const flat = (text: string) => text.toLowerCase().replaceAll("vật lý", "vật lí").replaceAll("lý luận", "lí luận").replaceAll("hóa", "hoá").replace(/[–-]/g, "-").replace(/\s+/g, " ").replace(/[.:]\s*$/, "").trim();

/** Các mục trong mẫu đề tài của giảng viên hướng dẫn. Mẫu nhảy số ở phần mở đầu (2 sang 4), đề cương đánh lại cho liền nên ở đây chỉ so tên mục. */
const TEMPLATE = ["Lí do chọn đề tài", "Yêu cầu phát triển năng lực tự học trong giáo dục phổ thông", "Tiềm năng của học liệu số và mô hình lớp học đảo ngược", "Khoảng trống nghiên cứu", "Mục tiêu nghiên cứu", "Giả thuyết khoa học", "Nhiệm vụ nghiên cứu", "Phương pháp nghiên cứu", "Cấu trúc của đề tài",
  "1.1.1. Nghiên cứu trong nước về lớp học đảo ngược và phát triển năng lực tự học", "1.1.4. Nghiên cứu trên thế giới về lớp học đảo ngược", "1.1.7. Đánh giá chung và xác định khoảng trống nghiên cứu", "1.2.2. Cấu trúc năng lực tự học của học sinh THPT", "1.2.4. Các mức độ và tiêu chí đánh giá năng lực tự học", "1.3.5. Yêu cầu đối với học liệu số dùng trong lớp học đảo ngược", "1.4.4. Độ chính xác, an toàn, đạo đức và bảo vệ dữ liệu khi sử dụng AI", "1.5.5. Khả năng phát triển năng lực tự học thông qua lớp học đảo ngược", "1.6.3. Cơ chế phát triển năng lực tự học qua ba giai đoạn lớp học đảo ngược", "1.7.4. Thực trạng sử dụng học liệu số và lớp học đảo ngược của giáo viên", "1.7.7. Đánh giá chung về thực trạng và vấn đề đặt ra cho đề tài", "1.8.1. Yêu cầu về xây dựng học liệu số", "1.8.2. Nguyên tắc thiết kế bộ học liệu số với sự hỗ trợ của AI", "1.8.3. Quy trình thiết kế bộ học liệu số với sự hỗ trợ của AI", "1.9.4. Cơ chế theo dõi và phản hồi trong toàn bộ tiến trình", "1.10. Kết luận Chương 1",
  "2.1.5. Ma trận sơ bộ mục tiêu - nội dung - hoạt động - đánh giá", "2.2.1. Hướng dẫn học tập, mục tiêu và checklist tự học", "2.2.7. Dữ liệu theo dõi và tài liệu hướng dẫn giáo viên", "2.3.5. Học liệu về ứng dụng, công nghiệp hạt nhân và an toàn bức xạ", ...[["2.4", "1: Cấu trúc hạt nhân - độ hụt khối và năng lượng liên kết"], ["2.5", "2: Hiện tượng phóng xạ - định luật phóng xạ - chu kì bán rã"], ["2.6", "3: Phản ứng hạt nhân - năng lượng - ứng dụng và an toàn bức xạ"]].flatMap(([k, name]) => [`${k}. Kế hoạch bài dạy ${name}`, `${k}.1. Mục tiêu, yêu cầu cần đạt và chỉ báo năng lực tự học`, `${k}.2. Hoạt động trước giờ học`, `${k}.3. Hoạt động trong giờ học`, `${k}.4. Hoạt động sau giờ học`, `${k}.5. Kiểm tra, đánh giá và minh chứng năng lực tự học`]), "2.7.3. Kiểm thử kĩ thuật, khả năng truy cập và chức năng AI", "2.8. Kết luận Chương 2",
  "3.1.1. Đánh giá tính khả thi của bộ học liệu và tiến trình lớp học đảo ngược", "3.2.3. Thu thập dữ liệu trước, trong và sau can thiệp", "3.3.3. Giáo viên thực nghiệm và điều kiện tổ chức dạy học", "3.4.1. Thiết kế bán thực nghiệm tiền kiểm - hậu kiểm có nhóm đối chứng", "3.4.3. Quy trình triển khai can thiệp", "3.5.3. Giai đoạn sau thực nghiệm", "3.6.1. Kết quả kiểm tra mức tương đương trước thực nghiệm", "3.6.4. Kết quả về mức độ sử dụng học liệu và phản hồi của giáo viên, học sinh", "3.6.6. Hạn chế của thực nghiệm và điều kiện áp dụng", "3.7. Kết luận Chương 3", "Tài liệu tham khảo", "Phụ lục"];

test("đề cương đủ và đúng thứ tự các mục trong mẫu của giảng viên hướng dẫn", () => {
  const headings = paragraphs.filter(p => p.level && p.text).map(p => flat(p.text)); let at = -1;
  for (const name of TEMPLATE) { const next = headings.findIndex((h, i) => i > at && (h === flat(name) || h.replace(/^[\d.]+ /, "") === flat(name))); assert.ok(next > at, `Thiếu hoặc sai chỗ: ${name}`); at = next; }
});
test("nguồn nào trong danh mục cũng được nhắc tới, nguồn nào nhắc tới cũng có trong danh mục", async () => {
  type Source = { tg: string[]; nam: string | number; dung: string };
  const file = "../scripts/de-cuong/nguon.mjs", sources = Object.values((await import(file)).NGUON as Record<string, Source>);
  for (const [kind, path] of [["d", FILE], ["b", "docs/bai-bao/ban-thao-an-danh.docx"], ["b", "docs/bai-bao/ban-thao-du-thong-tin-tac-gia.docx"]]) {
    const parts = documentXml(path).split("</w:p>").map(plain), end = parts.findLastIndex(t => /^tài liệu tham khảo$/i.test(t.trim())), body = parts.slice(0, end).join("\n"), own = sources.filter(s => s.dung.includes(kind));
    const first = (s: Source) => s.tg[0].split(",")[0].replace(/ \(Tổng.*$/, "");
    for (const s of own) assert.match(body, new RegExp(`${first(s)}[^.;()]{0,60}[ (]${s.nam}(?!\\d)`), `${path}: không thấy chỗ nhắc ${first(s)} (${s.nam})`);
    for (const m of body.matchAll(/\(([^()]*(?:19|20)\d\d[ab]?)\)/g)) for (const chunk of m[1].split(";")) {
      const year = /(?:^|, |\s)((?:19|20)\d\d[ab]?)$/.exec(chunk.trim())?.[1]; if (!year || /\/|tháng|mục|bản ngày/.test(chunk)) continue;
      const near = body.slice(Math.max(0, m.index - 90), m.index) + chunk;
      assert.ok(own.some(s => String(s.nam) === year && near.includes(first(s))), `${path}: “${near.slice(-90)}” chưa có trong danh mục`);
    }
  }
});
test("đề cương không có số điện thoại, thư điện tử, mã số sinh viên; phần kết quả còn để trống", () => {
  const text = paragraphs.map(p => p.text).join("\n");
  assert.doesNotMatch(text, /(?<![\d/.])0\d{9}(?!\d)/); assert.doesNotMatch(text, /[\w.]+@[\w.]+\.\w+/); assert.doesNotMatch(text, /(?<!\d)31\d{8}(?!\d)/);
  assert.match(text, /Chưa có lớp nào học thực nghiệm/);
});
test("đoạn mã tạo Biểu mẫu Google chạy được và có đủ câu như bản in", async () => {
  const code = readFileSync("docs/khao-sat/tao-bieu-mau-google.gs", "utf8"), asked: string[] = [], made: string[] = [];
  const item = (): Record<string, (value?: unknown) => unknown> => new Proxy({}, { get: (_, key) => (value?: unknown) => { if (key === "setTitle") asked.push(String(value)); return item(); } });
  const form = () => new Proxy({}, { get: (_, key) => (value?: unknown) => { if (key === "getPublishedUrl") return "link"; void value; return String(key).startsWith("add") ? item() : form(); } });
  const FormApp = { create: (name: string) => { made.push(name); return form(); }, createCheckboxValidation: () => ({ requireSelectAtMost: () => ({ build: () => 0 }) }) };
  new Function("FormApp", "Logger", `${code}\ntaoPhieu();`)(FormApp, { log: () => undefined });
  const file = "../scripts/de-cuong/khao-sat.mjs", { GV01, HS01 } = await import(file) as Record<"GV01" | "HS01", { ten: string; phan: [string, { hoi: string }[]][] }>;
  assert.deepEqual(made, [GV01.ten, HS01.ten]);
  for (const form of [GV01, HS01]) for (const [, items] of form.phan) for (const { hoi } of items) assert.ok(asked.includes(hoi), hoi);
});
