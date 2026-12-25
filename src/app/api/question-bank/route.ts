import { readFile } from "node:fs/promises";
import path from "node:path";
import authored from "@/data/unified-question-bank.json";
import { canReadBookBank, BOOK_BANK_ROOT } from "@/lib/book-bank-server";
import { ownQuestionBank } from "@/lib/lesson/own-bank";
export const runtime = "nodejs";
const headers = { "Cache-Control": "private, no-store" };

/** Câu chép từ sách chỉ dành cho giáo viên đã đăng nhập. Người chưa đăng nhập dùng ngân hàng nhóm tự soạn. */
export async function GET(request: Request) {
  if (!await canReadBookBank(request)) return Response.json({ questions: ownQuestionBank(), note: "Đang dùng ngân hàng do nhóm đề tài tự soạn. Thầy cô duyệt lại mức độ trước khi ra đề." }, { headers });
  try {
    const questions = JSON.parse(await readFile(path.join(/* turbopackIgnore: true */ BOOK_BANK_ROOT, "unified.json"), "utf8"));
    return Response.json({ questions }, { headers });
  } catch {
    return Response.json({ questions: [...ownQuestionBank(), ...authored], note: "Máy chủ chưa cài dữ liệu trích xuất từ ba sách." }, { headers });
  }
}
