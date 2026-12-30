import { deploymentUrl } from "./submission";
import { tuGoc } from "@/lib/goc-web";

/** Bảng tổng hợp tự đọc cột mã kết quả trong Google Sheet của thầy cô. Khoá đọc chỉ có trong máy của thầy cô và trong đoạn mã đã dán. */
export type SheetAccess = { deployment: string; key: string };
type Answer = { ok?: unknown; codes?: unknown; next?: unknown; more?: unknown; reason?: unknown; error?: unknown };
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789", KEY = /^[A-Za-z0-9]{16,40}$/, DEPLOYMENT = /^[A-Za-z0-9_-]{20,200}$/;

export function newKey() {
  /* Bỏ các số ngẫu nhiên lớn hơn bội số của bảng chữ, để mọi chữ có khả năng như nhau. */
  let key = "";
  while (key.length < 24) for (const n of crypto.getRandomValues(new Uint8Array(32))) if (n < 256 - 256 % LETTERS.length && key.length < 24) key += LETTERS[n % LETTERS.length];
  return key;
}
export const isKey = (key: string) => KEY.test(key);
export const scriptWithKey = (script: string, key: string) => script.replace("var READ_KEY = '';", `var READ_KEY = '${isKey(key) ? key : ""}';`);

export const askSheet = (deployment: string) => async (request: { read: true; key: string; from: number }): Promise<Answer> =>
  (await fetch(deploymentUrl(deployment), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(request), redirect: "follow", signal: AbortSignal.timeout(30_000) })).json();

/** Đọc từ dòng from tới hết. next là dòng cần hỏi ở lần sau. */
export async function collect(ask: (request: { read: true; key: string; from: number }) => Promise<Answer>, key: string, from = 2) {
  const codes: string[] = []; let next = from;
  for (let turn = 0; turn < 40; turn++) {
    const answer = await ask({ read: true, key, from: next });
    if (answer.ok !== true || !Array.isArray(answer.codes)) throw new Error(answer.reason === "key" ? "key" : answer.ok === false ? "old" : "unknown");
    codes.push(...answer.codes.filter((c): c is string => typeof c === "string")); next = Number(answer.next) || next + answer.codes.length;
    if (answer.more !== true) break;
  }
  return { codes, next };
}
export const readFailure = (error: unknown) => {
  const why = error instanceof Error ? error.message : "";
  if (why === "key") return "Khoá đọc trên máy này không khớp với bảng tính. Chép lại đoạn mã ở trang Nhận bài, dán đè rồi triển khai phiên bản mới.";
  if (why === "old") return "Đoạn mã trong bảng tính là bản cũ, chưa cho web đọc. Chép đoạn mã mới ở trang Nhận bài, dán đè rồi triển khai phiên bản mới.";
  return "Chưa gọi được bảng tính. Kiểm tra mạng rồi thử lại, hoặc dán cột mã như cũ.";
};

/** Link mở bảng tổng hợp ở máy khác. Phần sau dấu # không bị gửi lên máy chủ web. */
export const readLink = (origin: string, access: SheetAccess) => `${origin}${tuGoc("/giao-vien/tong-hop")}#${new URLSearchParams({ bang: access.deployment, khoa: access.key })}`;
export function takeLink(hash: string): SheetAccess | null {
  const query = new URLSearchParams(hash.replace(/^#/, "")), deployment = query.get("bang") ?? "", key = query.get("khoa") ?? "";
  return DEPLOYMENT.test(deployment) && isKey(key) ? { deployment, key } : null;
}
