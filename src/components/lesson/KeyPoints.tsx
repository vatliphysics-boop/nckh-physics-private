"use client";

import { CHOT } from "@/data/lessons/chot";
import type { Block, LessonCode } from "@/lib/lesson/types";
import { Rich } from "./Rich";
import styles from "./lesson.module.css";

const Lines = ({ lines }: { lines: string[] }) => <ul>{lines.map(line => <li key={line}><Rich text={line} /></li>)}</ul>;
/** Phần chốt của một hoạt động trên lớp, cùng chữ với khung GV chốt kiến thức trong giáo án. Hoạt động khác thì không có. */
export const keyPointsOf = (code: LessonCode, block?: Block) => block?.stage === "trong" && block.act ? CHOT[code][block.act] : undefined;

/** Thầy cô bấm thì hiện để lớp ghi vở. Học sinh làm xong hoạt động thì phần này tự hiện.
 * onToggle vắng mặt khi trình chiếu: lúc đó nút nằm ở thanh dưới cùng, luôn nhìn thấy. */
export function KeyPoints({ lines, leader, open, done, onToggle }: { lines: string[]; leader: boolean; open: boolean; done: boolean; onToggle?: () => void }) {
  const shown = leader ? open : done;
  return <section className={styles.chot} data-open={shown} aria-label="Chốt kiến thức">
    {leader && onToggle && <button type="button" className={styles.quiet} aria-expanded={open} onClick={onToggle}>{open ? "Ẩn phần chốt kiến thức" : "Chốt kiến thức"}</button>}
    {shown ? <><h3>Chốt kiến thức, ghi vào vở</h3><Lines lines={lines} /></> : !leader && <p className={styles.hint}>Làm xong bước này, phần chốt kiến thức sẽ hiện ở đây để em chép vào vở.</p>}
  </section>;
}

/** Cả bài gom lại một chỗ, đặt dưới video bài giảng để ôn khi không tiện xem phim. */
export function LessonKeyPoints({ code }: { code: LessonCode }) {
  return <section className={styles.chot} data-open="true" aria-label="Kiến thức cần nhớ của bài">
    <h3>Kiến thức cần nhớ của bài</h3>
    <Lines lines={Object.values(CHOT[code]).flat()} />
  </section>;
}
