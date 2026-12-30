"use client";

import { useSearchParams } from "next/navigation";
import { isLessonCode } from "@/lib/lesson/types";
import { PlanComposer } from "./PlanComposer";

/** Bài cần soạn nằm trong địa chỉ: ?bai=B23. Link cũ dùng ?template=. */
export function PlanComposerRoute() {
  const query = useSearchParams(), code = query.get("bai") ?? query.get("template") ?? "";
  return <PlanComposer key={code} initial={isLessonCode(code) ? code : undefined} />;
}
