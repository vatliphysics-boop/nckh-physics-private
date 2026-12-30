/**
 * Chỉ dùng khi dựng bản cho GitHub Pages (scripts/web-tinh/dung.mjs đổi jsxImportSource trong tsconfig của bản chép).
 * Ở đó web nằm trong thư mục con, nên <img src="/kho/…">, <a href="/giao-vien/…docx">, <video poster="/videos/…"> phải thêm thư mục ấy.
 * Đặt ở đây thì mọi thẻ, kể cả thẻ viết thêm sau này, đều được lo; bản có địa chỉ riêng không đụng tới tệp này.
 */
import { Fragment, jsx as one, jsxs as many } from "react/jsx-runtime";
import { tuGoc } from "@/lib/goc-web";

export type { JSX } from "react";
export { Fragment };

type Props = Record<string, unknown>;
const fixSet = (value: string) => value.split(/,\s+/).map(part => { const [url, ...size] = part.trim().split(/\s+/); return [tuGoc(url), ...size].join(" "); }).join(", ");
function fix(type: unknown, props: Props): Props {
  if (typeof type !== "string" || !props) return props;
  const next: Props = {};
  for (const name of ["src", "href", "poster"]) { const value = props[name]; if (typeof value === "string" && tuGoc(value) !== value) next[name] = tuGoc(value); }
  if (typeof props.srcSet === "string") next.srcSet = fixSet(props.srcSet);
  return Object.keys(next).length ? { ...props, ...next } : props;
}
type Make = typeof one;
export const jsx: Make = (type, props, key) => one(type, fix(type, props as Props), key);
export const jsxs: Make = (type, props, key) => many(type, fix(type, props as Props), key);
