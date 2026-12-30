"use client";

import type { Plan } from "@/lib/library/plan";
import type { Sheet } from "@/lib/library/plan-docx";
import { createWordDownload, startWordDownload } from "@/lib/word-download";
import { toPng } from "./download";
import { entryOfPick, loadPicks } from "./load";
import { pictureOf } from "./picture";

/** Tạo tệp Word của một bài dạy ngay trong máy: bản giáo viên có đáp án, hoặc phiếu học sinh có chỗ viết. */
export async function planWord(plan: Plan, forTeacher: boolean) {
  const [{ Packer }, { planDocx }, items] = await Promise.all([import("docx"), import("@/lib/library/plan-docx"), loadPicks(plan.picks)]), sheets = new Map<string, Sheet>();
  for (const pick of plan.picks) {
    const entry = entryOfPick(pick); if (!entry) continue;
    const item = items[pick.id], from = pictureOf(item, forTeacher);
    const image = from ? await toPng(from.src, from.wide).then(async x => ({ data: await x.blob.arrayBuffer(), width: x.width, height: x.height }), () => undefined) : undefined;
    sheets.set(pick.id, { entry, item, minutes: pick.minutes, picture: image });
  }
  startWordDownload(await createWordDownload(await Packer.toBlob(await planDocx(plan, sheets, forTeacher, window.location.origin)), forTeacher ? "Bai-day-ban-giao-vien.docx" : "Phieu-hoc-tap.docx"));
}
