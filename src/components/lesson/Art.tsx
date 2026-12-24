import Image from "next/image";
import { ART_ALT, artSrc, type ArtName } from "@/data/lessons/art";

/** Hình minh hoạ cùng nét với phim. plain: hình chỉ để trang trí, trình đọc màn hình bỏ qua. */
export function Art({ name, plain = false, className, eager = false }: { name: ArtName; plain?: boolean; className?: string; eager?: boolean }) {
  return <Image src={artSrc(name)} alt={plain ? "" : ART_ALT[name]} width={960} height={540} unoptimized loading={eager ? "eager" : "lazy"} className={className} />;
}
