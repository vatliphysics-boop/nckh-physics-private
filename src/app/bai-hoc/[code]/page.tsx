import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PublicShell } from "@/app/PublicShell";
import { LessonPage } from "@/components/lesson/LessonPage";
import { LessonRoute } from "@/components/lesson/LessonRoute";
import shell from "@/components/lesson/step.module.css";
import { LESSONS } from "@/data/lessons/all";
import { isLessonCode, LESSON_CODES } from "@/lib/lesson/types";

type Props = { params: Promise<{ code: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => LESSON_CODES.map(code => ({ code }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  return isLessonCode(code) ? { title: `Bài ${code.slice(1)}. ${LESSONS[code].title}`, description: LESSONS[code].question } : {};
}

/* Trang dựng sẵn hiện ngay phần Trước giờ trong lúc mã đang tải. Link mở phần khác thì che lại, để không loé nhầm phần. */
const OTHER_STAGE = `if(/[?&]giai-doan=(trong|sau)/.test(location.search))document.currentScript.parentNode.dataset.other="1"`;

export default async function Page({ params }: Props) {
  const { code } = await params;
  if (!isLessonCode(code)) notFound();
  return <PublicShell hideFooter>
    <Suspense fallback={<div className={shell.opening}><script dangerouslySetInnerHTML={{ __html: OTHER_STAGE }} /><LessonPage code={code} stage="truoc" klass="-" /></div>}><LessonRoute code={code} /></Suspense>
  </PublicShell>;
}
