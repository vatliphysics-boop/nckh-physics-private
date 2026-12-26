import type { Metadata } from "next";
import { Suspense } from "react";
import { PlanPlayer } from "@/components/library/PlanPlayer";
export const metadata: Metadata = { title: "Bài dạy", description: "Bài do thầy cô ghép từ kho học liệu Vật lí hạt nhân 12.", robots: { index: false } };
/** Trang này không có thanh menu, để học sinh chỉ thấy bài và khi chiếu thì đủ chỗ. */
export default function PlanPage() { return <Suspense fallback={<p style={{ padding: 24 }}>Đang mở bài…</p>}><PlanPlayer /></Suspense>; }
