"use client";

import { useSearchParams } from "next/navigation";
import { STAGES, type LessonCode } from "@/lib/lesson/types";
import { LessonPage } from "./LessonPage";

/** Đọc phần sau dấu ? của link lớp: chặng, tên lớp, nơi nộp bài. Đọc ngay ở trình duyệt, nên trang bài học là tệp dựng sẵn, đặt ở đâu cũng chạy. */
export function LessonRoute({ code }: { code: LessonCode }) {
  const query = useSearchParams(), on = (name: string) => query.get(name) === "1";
  const stage = STAGES.find(s => s.id === query.get("giai-doan"))?.id ?? "truoc";
  return <LessonPage key={`${code}-${stage}`} code={code} stage={stage} klass={query.get("lop") ?? undefined} deployment={query.get("nop") ?? undefined} teacherView={on("gv")} startPresent={on("chieu")} open={on("mo")} student={on("hs")} />;
}
