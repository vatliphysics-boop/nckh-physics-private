"use client";

import { tuGoc } from "@/lib/goc-web";

const clean = (name: string) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/[^A-Za-z0-9.]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob), link = document.createElement("a");
  link.href = url; link.download = name; document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
export const saveText = (text: string, name: string, type = "text/plain;charset=utf-8") => saveBlob(new Blob([text], { type }), clean(name));
/** Đổi hình sang PNG ngay trong máy, vì Word và PowerPoint đời cũ không chèn được hình webp. */
export async function toPng(src: string, width?: number): Promise<{ blob: Blob; width: number; height: number }> {
  const image = new Image(); image.decoding = "async"; image.src = tuGoc(src); await image.decode();
  const wide = width ?? image.naturalWidth, high = Math.round(wide * image.naturalHeight / image.naturalWidth), canvas = document.createElement("canvas");
  canvas.width = wide; canvas.height = high; const draw = canvas.getContext("2d")!; draw.fillStyle = "#ffffff"; if (src.startsWith("data:")) draw.fillRect(0, 0, wide, high); draw.drawImage(image, 0, 0, wide, high);
  const blob = await new Promise<Blob | null>(done => canvas.toBlob(done, "image/png")); if (!blob) throw new Error("Không đổi được hình.");
  return { blob, width: wide, height: high };
}
export const savePng = async (src: string, name: string, width?: number) => saveBlob((await toPng(src, width)).blob, `${clean(name)}.png`);
