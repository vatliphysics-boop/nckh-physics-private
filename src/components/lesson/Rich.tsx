import { Fragment } from "react";

/** Nội dung bài học viết số mũ dạng ^(…) và chỉ số dưới dạng m_p, E_lk; hiện thành chỉ số trên, chỉ số dưới đúng chuẩn. */
const MARK = /\^\(([^()]*)\)|(?<=[A-Za-zᴬ])_(lk|[A-Za-z])(?![A-Za-z])/;
export function Rich({ text }: { text: string }) {
  const parts = text.split(MARK);
  // Mỗi chỗ khớp cho ba phần: chữ trước, số mũ, chỉ số dưới.
  return <>{parts.map((part, index) => part === undefined || part === "" ? null
    : <Fragment key={index}>{index % 3 === 1 ? <sup>{part}</sup> : index % 3 === 2 ? <sub>{part}</sub> : part}</Fragment>)}</>;
}
