import { Fragment } from "react";
import { pieces } from "@/lib/lesson/markup";
import styles from "./rich.module.css";

/** Nội dung bài học viết số mũ dạng ^(…), chỉ số dưới dạng m_p, E_lk và kí hiệu hạt nhân bằng chữ số nhỏ (²³⁵₉₂U).
 * Số khối và số proton đứng liền trước kí hiệu nguyên tố thì xếp chồng như trong sách giáo khoa. */
export function Rich({ text }: { text: string }) {
  const list = pieces(text), stacked = (i: number) => list[i]?.as === "sup" && list[i + 1]?.as === "sub" && /^ ?[A-Za-zα-ω]/.test(list[i + 2]?.text ?? "");
  return <>{list.map((piece, i) => {
    if (stacked(i)) return <span key={i} className={styles.nuclide}><span>{piece.text}</span><span>{list[i + 1].text}</span></span>;
    if (i > 0 && stacked(i - 1)) return null;
    return piece.as === "sup" ? <sup key={i} className={styles.sup}>{piece.text}</sup> : piece.as === "sub" ? <sub key={i} className={styles.sub}>{piece.text}</sub> : <Fragment key={i}>{i > 1 && stacked(i - 2) ? piece.text.trimStart() : piece.text}</Fragment>;
  })}</>;
}
