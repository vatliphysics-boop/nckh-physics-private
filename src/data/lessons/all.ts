import type { Lesson, LessonCode } from "@/lib/lesson/types";
import { B21 } from "./b21";
import { B22 } from "./b22";
import { B23 } from "./b23";
import { B24 } from "./b24";
import { B25 } from "./b25";

export const LESSONS: Record<LessonCode, Lesson> = { B21, B22, B23, B24, B25 };
export const LESSON_LIST: Lesson[] = [B21, B22, B23, B24, B25];
