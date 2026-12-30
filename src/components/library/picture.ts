import { artSrc, type ArtName } from "@/data/lessons/art";
import { chartSvg, plotSvg } from "@/lib/library/chart";
import type { Item } from "@/lib/library/items";
import { nuclideArt } from "./ItemView";

const svg = (text: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
/** Hình đi kèm một món, để tải về hoặc đặt vào tệp Word. points: vẽ sẵn các điểm của bộ số liệu. */
export function pictureOf(item: Item | undefined, points = true): { src: string; wide?: number } | null {
  switch (item?.loai) {
    case "i": return { src: artSrc(item.hinh as ArtName) };
    case "h": return { src: nuclideArt(item) };
    case "y": return { src: `/kho/anh-dong/${item.ma}.webp` };
    case "b": return item.ve ? { src: svg(chartSvg({ cot: item.cot, hang: item.hang, ve: item.ve }, { points, name: item.ten })), wide: 1520 } : null;
    case "n": case "d": case "s": case "f": return item.dt ? { src: svg(plotSvg(item.dt)), wide: 1520 } : item.hinh ? { src: artSrc(item.hinh as ArtName) } : null;
    default: return null;
  }
}
