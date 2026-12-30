import type { Lesson, LessonCode, Stage } from "./types";
import { isLessonCode } from "./types";
import { gradablesOf, lessonGradables, requiredIds, WATCHED } from "./scoring";
import { tuGoc } from "@/lib/goc-web";

/** Một lần nộp. Không chứa họ tên, số điện thoại hay email: học sinh dùng mã số do giáo viên phát. */
export type Submission = {
  v: 1;
  id: string;
  lesson: LessonCode;
  stage: Stage;
  klass: string;
  student: string;
  at: string;
  /** Câu trả lời đầu tiên, giữ nguyên để so với bản sửa. */
  first: Record<string, string>;
  /** Câu trả lời khi nộp. */
  last: Record<string, string>;
  /** Số lần chọn lại, chỉ ghi câu phải làm từ hai lần. Bài nộp từ bản web cũ không có mục này. */
  tries?: Record<string, number>;
  /** Ngày làm xong từng hoạt động, khoá là mã hoạt động. */
  days?: Record<string, string>;
};

export const CLASS_PATTERN = /^[\p{L}\p{N}_-]{1,24}$/u;
export const STUDENT_PATTERN = /^[\p{L}\p{N}_-]{1,24}$/u;
const DEPLOYMENT = /^[A-Za-z0-9_-]{20,140}$/;
const PREFIX = "VLHN1";
const MAX_TEXT = 1500;
const MAX_KEYS = 200;

/** free: thầy cô cho cả lớp mở bước nào cũng được, không phải làm lần lượt. */
export function classLink(origin: string, lesson: LessonCode, stage: Stage, klass: string, deployment?: string, free = false) {
  const url = new URL(tuGoc(`/bai-hoc/${lesson}`), origin);
  url.searchParams.set("giai-doan", stage);
  url.searchParams.set("lop", klass);
  if (deployment) url.searchParams.set("nop", deployment);
  if (free) url.searchParams.set("mo", "1");
  return url.href;
}

/** Nhận cả đường dẫn ứng dụng web Apps Script lẫn mã triển khai; bỏ mọi địa chỉ khác. */
export function deploymentId(input: string): string | null {
  const text = input.trim();
  if (DEPLOYMENT.test(text)) return text;
  try {
    const url = new URL(text);
    if (url.protocol !== "https:" || url.hostname !== "script.google.com") return null;
    const match = url.pathname.match(/^\/(?:a\/[^/]+\/)?macros\/s\/([^/]+)\/exec$/);
    return match && DEPLOYMENT.test(match[1]) ? match[1] : null;
  } catch {
    return null;
  }
}
export function deploymentUrl(id: string) {
  return `https://script.google.com/macros/s/${id}/exec`;
}

function crc32(bytes: Uint8Array) {
  let crc = ~0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (~crc >>> 0).toString(36);
}
function toBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromBase64Url(text: string) {
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}
async function pipe(bytes: Uint8Array, transform: GenericTransformStream, limit = 2_000_000) {
  const reader = new Blob([bytes as BlobPart]).stream().pipeThrough(transform).getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) { await reader.cancel(); throw new Error("Mã kết quả quá lớn."); }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { all.set(chunk, offset); offset += chunk.length; }
  return all;
}

export async function encodeSubmission(submission: Submission) {
  const raw = new TextEncoder().encode(JSON.stringify(submission));
  const canCompress = typeof CompressionStream !== "undefined";
  const body = canCompress ? await pipe(raw, new CompressionStream("deflate-raw")) : raw;
  return `${PREFIX}${canCompress ? "z" : "p"}.${toBase64Url(body)}.${crc32(body)}`;
}

function record(value: unknown): Record<string, string> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const entries = Object.entries(value);
  if (entries.length > MAX_KEYS) return null;
  const result: Record<string, string> = {};
  for (const [key, item] of entries) {
    if (typeof item !== "string" || !/^[a-z0-9.-]{1,60}$/i.test(key)) return null;
    result[key] = item.slice(0, MAX_TEXT);
  }
  return result;
}

/** Hai mục thêm sau: sai dạng thì bỏ, không làm hỏng cả bài nộp. */
function numbers(value: unknown): Record<string, number> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const entries = Object.entries(value).filter((e): e is [string, number] => /^[a-z0-9.-]{1,60}$/i.test(e[0]) && Number.isInteger(e[1]) && e[1] > 1 && e[1] < 1000);
  return entries.length ? Object.fromEntries(entries.slice(0, MAX_KEYS)) : undefined;
}
function dates(value: unknown): Record<string, string> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const entries = Object.entries(value).filter((e): e is [string, string] => /^[a-z0-9-]{1,40}$/i.test(e[0]) && typeof e[1] === "string" && /^\d{4}-\d\d-\d\d$/.test(e[1]));
  return entries.length ? Object.fromEntries(entries.slice(0, 40)) : undefined;
}

export function validateSubmission(value: unknown): Submission | null {
  if (!value || typeof value !== "object") return null;
  const s = value as Record<string, unknown>;
  const first = record(s.first), last = record(s.last);
  if (s.v !== 1 || !first || !last) return null;
  if (typeof s.id !== "string" || !/^[a-z0-9-]{6,64}$/i.test(s.id)) return null;
  if (typeof s.lesson !== "string" || !isLessonCode(s.lesson)) return null;
  if (s.stage !== "truoc" && s.stage !== "trong" && s.stage !== "sau") return null;
  if (typeof s.klass !== "string" || !CLASS_PATTERN.test(s.klass)) return null;
  if (typeof s.student !== "string" || !STUDENT_PATTERN.test(s.student)) return null;
  if (typeof s.at !== "string" || Number.isNaN(Date.parse(s.at))) return null;
  const tries = numbers(s.tries), days = dates(s.days);
  return { v: 1, id: s.id, lesson: s.lesson, stage: s.stage, klass: s.klass, student: s.student, at: s.at, first, last, ...(tries ? { tries } : {}), ...(days ? { days } : {}) };
}

const CODE = /VLHN1([zp])\.([A-Za-z0-9_-]+)\.([a-z0-9]+)/g;

export type DecodeResult = { submissions: Submission[]; damaged: number };

/** Đọc mọi mã có trong đoạn văn bản dán vào: tin nhắn Zalo, cột Google Sheet hay tệp CSV đều được. */
export async function decodeSubmissions(text: string): Promise<DecodeResult> {
  const submissions: Submission[] = [];
  let damaged = 0;
  const matches = [...text.matchAll(CODE)];
  const started = text.match(/VLHN1[zp]\./g)?.length ?? 0;
  for (const [, mode, body, sum] of matches) {
    try {
      const bytes = fromBase64Url(body);
      if (crc32(bytes) !== sum) throw new Error("checksum");
      const raw = mode === "z" ? await pipe(bytes, new DecompressionStream("deflate-raw")) : bytes;
      const parsed = validateSubmission(JSON.parse(new TextDecoder().decode(raw)));
      if (!parsed) throw new Error("shape");
      submissions.push(parsed);
    } catch {
      damaged++;
    }
  }
  return { submissions, damaged: damaged + Math.max(0, started - matches.length) };
}

/** Mỗi học sinh giữ lần nộp cuối của từng giai đoạn; các lần trước vẫn được đếm. */
export function latestSubmissions(all: Submission[]) {
  const unique = [...new Map(all.map(s => [s.id, s])).values()].sort((a, b) => a.at.localeCompare(b.at));
  const latest = new Map<string, Submission & { attempts: number }>();
  for (const s of unique) {
    const key = [s.klass, s.student.toLocaleLowerCase("vi"), s.lesson, s.stage].join("|");
    const before = latest.get(key);
    latest.set(key, { ...s, first: { ...s.first, ...before?.first }, attempts: (before?.attempts ?? 0) + 1 });
  }
  return [...latest.values()];
}

/** Hoạt động được tính khi xét hoàn thành; phần mở rộng không tính. */
export function countedBlocks(lesson: Lesson, stage: Stage) {
  return lesson.blocks.filter(block => block.stage === stage && !block.extra && requiredIds(block).length > 0);
}
export function blockDone(block: Lesson["blocks"][number], last: Record<string, string>) {
  return requiredIds(block).every(id => (last[id] ?? "").trim() !== "");
}

/** Nơi ghi số lần học sinh hỏi trợ lí trong một chặng, tách khỏi điểm số. */
export const helperKey = (stage: Stage) => `trogiup.${stage}`;

/** Chỉ lấy câu trả lời của giai đoạn đang nộp. */
export function stageAnswers(lesson: Lesson, stage: Stage, all: Record<string, string>) {
  const ids = new Set(lesson.blocks.filter(block => block.stage === stage).map(block => block.id));
  return Object.fromEntries(Object.entries(all).filter(([id, value]) => (ids.has(id.split(".")[0]) || id === helperKey(stage)) && value.trim() !== "").map(([id, value]) => [id, value.slice(0, MAX_TEXT)]));
}

/** Phần quá trình đi kèm bài nộp: câu phải làm lại nhiều lần và ngày làm xong từng hoạt động. */
export function stageTrace(lesson: Lesson, stage: Stage, work: { last: Record<string, string>; tries: Record<string, number>; days: Record<string, string> }): Pick<Submission, "tries" | "days"> {
  const blocks = lesson.blocks.filter(block => block.stage === stage);
  const graded = new Set(blocks.flatMap(gradablesOf).map(item => item.id));
  const tries = Object.fromEntries(Object.entries(work.tries).filter(([id, n]) => graded.has(id) && n > 1));
  const days = Object.fromEntries(blocks.filter(block => requiredIds(block).length > 0 && blockDone(block, work.last)).flatMap(block => {
    const all = requiredIds(block).map(id => work.days[id]).filter(Boolean).sort();
    return all.length ? [[block.id, all[all.length - 1]]] : [];
  }));
  return { ...(Object.keys(tries).length ? { tries } : {}), ...(Object.keys(days).length ? { days } : {}) };
}

/** Bản đọc nhanh ghi thành cột trong Google Sheet, để thầy cô xem được ngay cả khi không mở web. */
export function readableRow(lesson: Lesson, submission: Submission) {
  const { students } = summarize(lesson, submission.stage, [{ ...submission, attempts: 1 }]);
  const row = students[0];
  const texts = Object.entries(submission.last).filter(([id, value]) => /\.(cauhoi|dexuat|lido|bangchung|giaithich|gioihan|tieptheo|quandiem|kehoach|ghichu|visao|sailech)$|^muctieu\.(khac|dat)$/.test(id) && value.trim());
  return { done: `${row.done}/${row.total}`, first: `${row.rightFirst}/${row.graded}`, last: `${row.rightLast}/${row.graded}`, question: submission.last["hoi.cauhoi"] ?? "",
    writing: [...texts.filter(([id]) => id !== "hoi.cauhoi").map(([, value]) => value), ...(submission.last[helperKey(submission.stage)] ? [`(Đã hỏi trợ lí ${submission.last[helperKey(submission.stage)]} lần)`] : [])].join("\n---\n") };
}

export type ItemStat = { id: string; prompt: string; slip: string; blockTitle: string; answered: number; wrongFirst: number; wrongLast: number; topWrong: { text: string; count: number }[] };
export type StudentRow = { klass: string; student: string; stage: Stage; at: string; attempts: number; done: number; total: number; rightFirst: number; rightLast: number; graded: number; film: string | null };

export function summarize(lesson: Lesson, stage: Stage, latest: (Submission & { attempts: number })[]) {
  const mine = latest.filter(s => s.lesson === lesson.code && s.stage === stage);
  const items = lessonGradables(lesson).filter(item => item.stage === stage);
  const blocks = countedBlocks(lesson, stage);
  const stats: ItemStat[] = items.map(item => {
    const wrong = new Map<string, number>();
    let answered = 0, wrongFirst = 0, wrongLast = 0;
    for (const s of mine) {
      const last = s.last[item.id], first = s.first[item.id] ?? last;
      if (last === undefined) continue;
      answered++;
      if (!item.check(first)) {
        wrongFirst++;
        const label = item.show(first);
        wrong.set(label, (wrong.get(label) ?? 0) + 1);
      }
      if (!item.check(last)) wrongLast++;
    }
    return { id: item.id, prompt: item.prompt, slip: item.slip, blockTitle: item.blockTitle, answered, wrongFirst, wrongLast,
      topWrong: [...wrong].map(([text, count]) => ({ text, count })).sort((a, b) => b.count - a.count).slice(0, 3) };
  });
  const students: StudentRow[] = mine.map(s => {
    const graded = items.filter(item => s.last[item.id] !== undefined);
    return {
      klass: s.klass, student: s.student, stage, at: s.at, attempts: s.attempts,
      /** "xem": xem hết phim; "chu": đọc bản chữ thay phim; rỗng: chưa xem hết; null: phần này không có phim. */
      film: blocks.some(block => block.type === "video") ? Object.entries(s.last).find(([id]) => id.endsWith(`.${WATCHED}`))?.[1] ?? "" : null,
      total: blocks.length,
      done: blocks.filter(block => blockDone(block, s.last)).length,
      graded: graded.length,
      rightFirst: graded.filter(item => item.check(s.first[item.id] ?? s.last[item.id])).length,
      rightLast: graded.filter(item => item.check(s.last[item.id])).length,
    };
  }).sort((a, b) => a.klass.localeCompare(b.klass, "vi") || a.student.localeCompare(b.student, "vi", { numeric: true }));
  return { stats, students };
}

function csvCell(value: string | number) {
  const text = String(value);
  // Chặn công thức khi mở bằng Excel; mã học sinh và câu trả lời là dữ liệu do người khác nhập.
  const safe = /^[=+\-@\t\r]/.test(text) && !/^-?\d+(?:\.\d+)?$/.test(text) ? `'${text}` : text;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}
export function csv(rows: (string | number)[][]) {
  return "\uFEFF" + rows.map(row => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

/** Bảng rộng cho SPSS: mỗi dòng một học sinh, mỗi câu hai cột (lần đầu, khi nộp), 1 đúng, 0 sai, trống là chưa làm. */
export function spssCsv(lesson: Lesson, stage: Stage, latest: (Submission & { attempts: number })[]) {
  const items = lessonGradables(lesson).filter(item => item.stage === stage);
  const name = (id: string, suffix: string) => `${id.replace(/[^a-z0-9]/gi, "_")}_${suffix}`;
  const { students } = summarize(lesson, stage, latest);
  const rows: (string | number)[][] = [[
    "lop", "ma_hs", "bai", "giai_doan", "thoi_diem", "so_lan_nop", "hoat_dong_xong", "tong_hoat_dong", "dung_lan_dau", "dung_khi_nop", "so_cau_da_lam", "so_lan_hoi_tro_li",
    ...items.flatMap(item => [name(item.id, "l1"), name(item.id, "l2")]),
  ]];
  for (const row of students) {
    const s = latest.find(x => x.lesson === lesson.code && x.stage === stage && x.klass === row.klass && x.student === row.student)!;
    rows.push([row.klass, row.student, lesson.code, stage, row.at, row.attempts, row.done, row.total, row.rightFirst, row.rightLast, row.graded, Number(s.last[helperKey(stage)] ?? 0) || 0,
      ...items.flatMap((item): (string | number)[] => {
        const last = s.last[item.id];
        if (last === undefined) return ["", ""];
        return [item.check(s.first[item.id] ?? last) ? 1 : 0, item.check(last) ? 1 : 0];
      })]);
  }
  return csv(rows);
}
