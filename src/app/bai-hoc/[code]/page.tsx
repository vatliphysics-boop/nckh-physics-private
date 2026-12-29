import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/app/PublicShell";
import { LessonPage } from "@/components/lesson/LessonPage";
import { LESSONS } from "@/data/lessons/all";
import { isLessonCode, STAGES, type Stage } from "@/lib/lesson/types";

type Props = { params: Promise<{ code: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  return isLessonCode(code) ? { title: `Bài ${code.slice(1)}. ${LESSONS[code].title}`, description: LESSONS[code].question } : {};
}

export default async function Page({ params, searchParams }: Props) {
  const { code } = await params, query = await searchParams;
  if (!isLessonCode(code)) notFound();
  const wanted = one(query["giai-doan"]);
  const stage: Stage = STAGES.find(s => s.id === wanted)?.id ?? "truoc";
  return <PublicShell hideFooter>
    <LessonPage key={`${code}-${stage}`} code={code} stage={stage} klass={one(query.lop)} deployment={one(query.nop)} teacherView={one(query.gv) === "1"} startPresent={one(query.chieu) === "1"} open={one(query.mo) === "1"} />
  </PublicShell>;
}
