import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import JSZip from "jszip";
import { LESSONS } from "@/data/lessons/all";
import { CHOT } from "@/data/lessons/chot";
import { GUIDE, LESSON_PLANS, PROJECT_FILES, readable } from "@/components/teacher/plans";
import { SAMPLE_HALF_LIVES, samplePoints } from "@/lib/lesson/decays";
import { LESSON_CODES } from "@/lib/lesson/types";

/** Bỏ khác biệt về cách ghi chỉ số để so chữ trên web với chữ trong Word. */
const flat = (text: string) => text.normalize("NFKC").replace(/\^\(([^)]*)\)|_\(([^)]*)\)/g, "$1$2").replace(/_(?=[A-Za-z])/g, "").replace(/−/g, "–").replace(/\s+/g, "");
const xmlText = async (file: string) => {
  const zip = await JSZip.loadAsync(readFileSync(`public${file}`));
  const xml = await zip.file("word/document.xml")!.async("string");
  return xml.replace(/<\/w:p>/g, "\n").replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&apos;/g, "'").replace(/&amp;/g, "&").replace(/\u00a0/g, " ");
};
const wordText = async (file: string) => flat(await xmlText(file));

test("mỗi bài có đúng một giáo án và một phụ lục, mọi tệp mời tải đều có thật", () => {
  assert.deepEqual(LESSON_PLANS.map(p => p.lesson), [...LESSON_CODES]);
  const offered = [...LESSON_PLANS.flatMap(p => [p.file, p.appendix]), ...PROJECT_FILES.map(f => f.file)];
  for (const file of offered) assert.ok(existsSync(`public${file}`), file);
  for (const plan of LESSON_PLANS) for (const file of [plan.file, plan.appendix]) assert.ok(existsSync(`public${readable(file)}`), `thiếu bản đọc ngay của ${file}`);
  const left = readdirSync("public/giao-vien").filter(name => name.endsWith(".docx") && !offered.includes(`/giao-vien/${name}`));
  assert.deepEqual(left, [], "còn tệp Word cũ không được dẫn tới");
});

test("số hoạt động, số phút trên web trùng với giáo án; mỗi tiết đủ 45 phút", async () => {
  for (const plan of LESSON_PLANS) {
    const lesson = LESSONS[plan.lesson], text = await xmlText(plan.file);
    assert.equal(plan.periods, lesson.periods, plan.lesson);
    const minutes = new Map([...text.matchAll(/^Hoạt động (\d\.\d)(?: và (\d\.\d))?\. .*\((\d+) phút\)$/gm)].flatMap(m => [m[1], m[2]].filter(Boolean).map(act => [act, Number(m[3])] as const)));
    const inClass = [...minutes].filter(([act]) => act.startsWith("2.")).reduce((sum, [, n]) => sum + n, 0);
    assert.equal(inClass, 45 * plan.periods, `${plan.lesson}: tổng số phút trên lớp`);
    for (const block of lesson.blocks) {
      if (block.extra) continue;
      assert.ok(block.act && minutes.has(block.act), `${plan.lesson}: “${block.title}” chưa có hoạt động trong giáo án`);
      if (block.stage === "trong") assert.equal(block.minutes, minutes.get(block.act), `${plan.lesson}, hoạt động ${block.act}: số phút`);
    }
  }
});

/** Các hoạt động trong giáo án, kèm đoạn chữ của từng hoạt động. */
const RUBRIC = "E. RUBRIC ĐÁNH GIÁ CÁC HOẠT ĐỘNG";
function activities(text: string) {
  const heads = [...text.matchAll(/^Hoạt động (\d\.\d)\. .*\((\d+) phút\)$/gm)];
  return heads.map((m, i) => ({ so: m[1], at: m.index, body: text.slice(m.index, heads[i + 1]?.index ?? text.length) }));
}
const codes = (text: string) => [...new Set([...text.matchAll(/\b(TH\d+|HT|[NTV]\d)\b/g)].map(m => m[1]))].sort();
/** Cắt mục E của phụ lục thành từng rubric: số thứ tự, các hoạt động dùng nó, nội dung. */
const rubricsOf = (text: string) => text.slice(text.lastIndexOf(RUBRIC)).split(/^(?=Rubric \d\. )/m).slice(1).map(body => { const title = body.slice(0, body.indexOf("\n")), acts: string[] = title.match(/\d\.\d/g) ?? []; return { title, acts, body }; });

test("giáo án, phụ lục trên web là bản đã nộp giảng viên hướng dẫn, đủ từng chữ", async () => {
  const lines = async (file: string) => { const xml = await (await JSZip.loadAsync(readFileSync(file))).file("word/document.xml")!.async("string"); return [...xml.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map(m => m[1]).join(""); };
  const parts = await Promise.all(LESSON_PLANS.flatMap(plan => [plan.file, plan.appendix]).map(file => lines(`public${file}`)));
  assert.equal(parts.join(""), await lines("docs/thuc-nghiem/ban-nop/giao-an-va-phu-luc-bai-21-25.docx"), "chạy lại scripts/giao-an/tach-ban-nop.py");
});

test("giáo án: một bảng tóm tắt, mỗi hoạt động đủ bốn mục, bốn bước, bốn cột; rubric là mục cuối của phụ lục", async () => {
  for (const plan of LESSON_PLANS) {
    const text = await xmlText(plan.file), acts = activities(text), summary = ["Bước thực hiện", "Mục tiêu", "Phương pháp và kĩ thuật dạy học", "Sản phẩm dự kiến"].join("\n");
    assert.ok(text.indexOf(summary) > 0 && text.indexOf(summary) < acts[0].at, `${plan.lesson}: đủ cột trong bảng tóm tắt`);
    for (const { so, body } of acts) for (const part of ["a) Mục tiêu:", "b) Nội dung:", "c) Sản phẩm:", "d) Tổ chức thực hiện", ["Bước thực hiện", "Hoạt động giáo viên", "Hoạt động học sinh", "Sản phẩm dự kiến"].join("\n"), "Bước 1", "Chuyển giao nhiệm vụ", "Bước 2", "Thực hiện nhiệm vụ", "Bước 3", "Báo cáo, thảo luận", "Bước 4", "Kết luận, nhận định"]) assert.ok(body.includes(part), `${plan.lesson}, hoạt động ${so}: thiếu “${part}”`);
    const more = await xmlText(plan.appendix), last = more.slice(more.lastIndexOf(RUBRIC) + RUBRIC.length);
    assert.ok(more.includes(RUBRIC) && !/^[A-F]\. /m.test(last), `${plan.lesson}: rubric là mục cuối cùng của phụ lục`);
  }
});

test("mã năng lực ở mục tiêu, hoạt động và rubric trùng nhau", async () => {
  for (const plan of LESSON_PLANS) {
    const text = await xmlText(plan.file), rubrics = rubricsOf(await xmlText(plan.appendix)), goals = codes(text.slice(text.indexOf("2. Về năng lực"), text.indexOf("Mã N, T, V")));
    assert.deepEqual(codes(rubrics.map(r => r.body).join("\n")), goals, `${plan.lesson}: mã trong rubric và trong mục tiêu`);
    const used = new Set<string>();
    for (const { so, body } of activities(text)) {
      const mine = codes(body.slice(body.indexOf("a) Mục tiêu:"), body.indexOf("b) Nội dung:"))), scored = codes(rubrics.filter(r => r.acts.includes(so)).map(r => r.body).join("\n"));
      for (const code of mine) { used.add(code); assert.ok(scored.includes(code), `${plan.lesson}, hoạt động ${so}: ${code} chưa có dòng rubric`); }
    }
    assert.deepEqual(goals.filter(code => !used.has(code)), [], `${plan.lesson}: năng lực chưa gắn với hoạt động nào`);
  }
});

test("mỗi phiếu học tập có rubric chấm đủ từng câu", async () => {
  for (const plan of LESSON_PLANS) {
    const text = await xmlText(plan.file), rubrics = rubricsOf(await xmlText(plan.appendix)), sheets = [...text.matchAll(/^PHIẾU HỌC TẬP SỐ (\d)\./gm)];
    assert.ok(sheets.length >= 1, plan.lesson);
    for (const m of sheets) {
      const asked = [...text.slice(m.index, text.indexOf("c) Sản phẩm:", m.index)).matchAll(/^Câu (\d) \(/gm)].map(x => x[1]), scoring = rubrics.find(r => r.title.includes(`PHT số ${m[1]}`));
      assert.ok(scoring, `${plan.lesson}: thiếu rubric cho phiếu số ${m[1]}`);
      const scored = /dùng chung cho/.test(scoring.title) ? asked : [...scoring.body.matchAll(/câu (\d(?:, \d)*)/g)].flatMap(x => x[1].match(/\d/g) ?? []);
      assert.deepEqual([...new Set(scored)].sort(), asked, `${plan.lesson}, phiếu số ${m[1]}: câu có trong rubric`);
    }
  }
});

test("phụ lục khớp với web: hoạt động, câu hỏi, thẻ và đáp án", async () => {
  for (const plan of LESSON_PLANS) {
    const text = await wordText(plan.appendix);
    for (const block of LESSONS[plan.lesson].blocks) {
      if (block.extra) continue;
      assert.ok(text.includes(flat(block.title)), `Phụ lục ${plan.lesson} thiếu “${block.title}”`);
      if (block.type === "exercises") for (const item of block.items) assert.ok(text.includes(flat(item.solution)), `Phụ lục ${plan.lesson}: lời giải “${item.title}” khác với web`);
      if (block.type === "sort") for (const card of block.cards) assert.ok(text.includes(flat(card.text)), `Phụ lục ${plan.lesson} thiếu thẻ “${card.text}”`);
      if (block.type === "cases") for (const item of block.items) assert.ok(text.includes(flat(item.options[item.answer])), `Phụ lục ${plan.lesson}: ${item.id}`);
      if (block.type === "video") for (const stop of block.checkpoints) assert.ok(text.includes(flat(stop.prompt)), `Phụ lục ${plan.lesson}: điểm dừng ${stop.id}`);
    }
  }
});

test("bảng số liệu in trong phụ lục bài 23 trùng với web", async () => {
  const text = await wordText(LESSON_PLANS.find(p => p.lesson === "B23")!.appendix);
  for (const [group, halfLife] of Object.entries(SAMPLE_HALF_LIVES)) assert.ok(text.includes(`${group}${samplePoints(Number(group)).map(p => p.y).join("")}${halfLife}`), `Nhóm ${group}`);
});

test("cuốn hướng dẫn: có đủ hình, tên nút trùng với chữ trên web", async () => {
  assert.ok(existsSync(`public${GUIDE}`));
  type Part = { anh?: string; cap?: string[]; dienThoai?: [string, string][]; buoc?: string[]; y?: string[]; mau?: string[]; chu?: string; nho?: string };
  const script = "../scripts/huong-dan/noi-dung.mjs", pages = (await import(script)).TRANG as { dan: string; khoi: Part[] }[];
  const parts = pages.flatMap(page => page.khoi);
  for (const name of parts.flatMap(k => [k.anh, ...(k.cap ?? []), ...(k.dienThoai ?? []).map(d => d[0])])) if (name) assert.ok(existsSync(`scripts/huong-dan/hinh/${name}.jpg`), name);
  const web = ["src/app", "src/components", "src/lib", "src/data/lessons"].flatMap(dir => readdirSync(dir, { recursive: true, encoding: "utf8" }).filter(f => /\.tsx?$/.test(f)).map(f => readFileSync(`${dir}/${f}`, "utf8"))).join("\n").replace(/(^|[\s{(;])\/\*[\s\S]*?\*\//g, "$1").toLowerCase(); // bỏ chú thích trong mã, kẻo tên nút chỉ có ở chú thích cũng được tính
  /* Chữ in đậm trong sách là tên nút, tên mục trên web, trừ các nút của Google. */
  const quick = (await import(script)).TRA_NHANH as { dan: string; gv: string[][]; hs: string[][] };
  const google = ["nâng cao", "đi tới", "cho phép"], text = [quick.dan, ...[...quick.gv, ...quick.hs].flat(), ...parts.flatMap(k => ((k as { bang?: string[][] }).bang ?? []).flat()), ...pages.map(page => page.dan), ...parts.flatMap(k => [...(k.buoc ?? []), ...(k.y ?? []), ...(k.dienThoai ?? []).map(d => d[1]), k.chu ?? "", k.nho ?? ""])].join("\n");
  for (const [, name] of text.matchAll(/\*\*(.+?):?\*\*/g)) { const label = name.toLowerCase(); if (!google.includes(label)) assert.ok(web.includes(label), `Web không có chữ “${name}”`); }
});

test("bản phương án trên web không lộ đề đo và đáp án", async () => {
  const text = await wordText("/giao-vien/phuong-an-thuc-nghiem-su-pham.docx");
  assert.ok(text.includes(flat("không kèm đề TH, VL và đáp án")));
  for (const secret of ["Voyager", "strontium-90", "7,01436", "11,99671", "693 Bq"]) assert.ok(!text.includes(flat(secret)), secret);
});

test("phần chốt kiến thức: hoạt động nào trên lớp cũng có, web và giáo án dùng cùng một câu chữ", async () => {
  for (const plan of LESSON_PLANS) {
    const lesson = LESSONS[plan.lesson], inClass = [...new Set(lesson.blocks.filter(b => b.stage === "trong").map(b => b.act))].sort();
    assert.deepEqual(Object.keys(CHOT[plan.lesson]).sort(), inClass, `${plan.lesson}: hoạt động có phần chốt`);
    const text = await xmlText(plan.file);
    for (const { so, body } of activities(text)) for (const line of CHOT[plan.lesson][so] ?? []) {
      const step = flat(body.slice(body.indexOf("GV chốt kiến thức, HS ghi vở")));
      assert.ok(step.includes(flat(line)), `${plan.lesson}, hoạt động ${so}: giáo án chưa có “${line}”`);
    }
  }
});

test("phần chốt kiến thức phủ các ý trong mục “Em đã học” của sách giáo khoa", () => {
  const need: Record<string, string[]> = {
    B21: ["khoảng trống", "mô hình hành tinh", "10⁴ lần", "nucleon", "amu", "1,66054·10⁻²⁷ kg", "Đồng vị"],
    B22: ["Lực hạt nhân", "Độ hụt khối", "E = mc²", "năng lượng tối thiểu", "E_lk/A", "phản ứng kích thích", "phản ứng tự phát", "số khối) và điện tích được bảo toàn", "Phân hạch", "dây chuyền", "Tổng hợp hạt nhân", "10⁸ K"],
    B23: ["tự phát", "ngẫu nhiên", "hạt nhân mẹ", "Chu kì bán rã", "N₀e^(–λt)", "λ = ln2/T", "1 Bq", "1 Ci", "⁴₂He", "positron", "sóng điện từ", "khoảng cách", "che chắn", "thời gian"],
    B24: ["tua-bin", "Thanh điều khiển", "Chu trình thứ nhất", "hàng trăm năm", "chẩn đoán", "ung thư", "đột biến", "bảo quản", "Nhiễm phóng xạ"],
    B25: ["đồ thị H(t)", "log₂", "Carbon-14"],
  };
  for (const [code, words] of Object.entries(need)) { const text = Object.values(CHOT[code as keyof typeof CHOT]).flat().join("\n").toLowerCase(); for (const word of words) assert.ok(text.includes(word.toLowerCase()), `${code} thiếu “${word}”`); }
});

test("bảng tra nhanh gọn đúng một trang và có trong thư mục tải xuống của giáo viên", () => {
  const pdf = readFileSync("public/giao-vien/bang-tra-nhanh.pdf").toString("latin1");
  assert.equal(pdf.match(/\/Type\s*\/Page[^s]/g)?.length, 1);
  assert.ok(existsSync("docs/huong-dan/bang-tra-nhanh.docx"));
});
