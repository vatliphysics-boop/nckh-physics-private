import { Fragment } from "react";

/** Nội dung bài học viết số mũ dạng ^(…); hiện thành chỉ số trên đúng chuẩn. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/\^\(([^()]*)\)/);
  return <>{parts.map((part, index) => <Fragment key={index}>{index % 2 ? <sup>{part}</sup> : part}</Fragment>)}</>;
}
