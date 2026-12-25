import { ART_ALT, artSrc, type ArtName } from "@/data/lessons/art";

/** Hình minh hoạ cùng nét với phim. plain: hình chỉ để trang trí, trình đọc màn hình bỏ qua.
 * wide: hình chiếm bao nhiêu bề ngang màn hình. Mỗi hình có sẵn hai cỡ, trình duyệt dựa vào đó để tải bản nhỏ khi hình chỉ hiện thu nhỏ. */
export function Art({ name, plain = false, className, eager = false, wide = "(max-width: 700px) 92vw, 560px" }: { name: ArtName; plain?: boolean; className?: string; eager?: boolean; wide?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- hình đã nén sẵn thành hai cỡ, không cần bộ xử lí ảnh của máy chủ
  return <img src={artSrc(name)} srcSet={`${artSrc(name, true)} 480w, ${artSrc(name)} 960w`} sizes={eager ? wide : `auto, ${wide}`} alt={plain ? "" : ART_ALT[name]} width={960} height={540}
    loading={eager ? "eager" : "lazy"} decoding="async" className={className} />;
}
