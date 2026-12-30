/**
 * Trên GitHub Pages, web nằm ở một thư mục con: vatliphysics-boop.github.io/nckh-physics-private.
 * scripts/web-tinh/dung.mjs đặt NEXT_PUBLIC_GOC khi dựng bản ấy. Web có địa chỉ riêng thì GOC rỗng, tuGoc trả lại đúng đường dẫn cũ.
 * next/link tự thêm thư mục con. Thẻ thường được src/web-tinh/jsx-runtime.ts lo. tuGoc dùng cho chỗ còn lại: fetch, new Image, link để chép.
 */
export const GOC = process.env.NEXT_PUBLIC_GOC ?? "";

/** "/bai-day?mon=x" thành "/thu-muc-con/bai-day/?mon=x". Tệp có đuôi như .mp4 thì không thêm dấu gạch cuối. */
export function tuGoc(path: string, goc = GOC): string {
  if (!goc || !/^\/(?!\/)/.test(path) || path === goc || path.startsWith(`${goc}/`)) return path;
  const page = path.split(/[?#]/, 1)[0];
  return `${goc}${page}${/\/$|\.[a-z0-9]+$/i.test(page) ? "" : "/"}${path.slice(page.length)}`;
}
