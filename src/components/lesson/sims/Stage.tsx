"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore, type PointerEvent } from "react";
import { Pen } from "../../../../scripts/phim-hoat-hinh/hinh.mjs";
import styles from "./sims.module.css";

/** Khung vẽ luôn cao 560 đơn vị, rộng theo màn hình. t: nhịp cử động của nhân vật (đứng yên khi máy tắt chuyển động); now: giây thật. */
export type Frame = { t: number; now: number; w: number; h: number };
export type Draw = (pen: Pen, frame: Frame) => void;
export const STAGE_H = 560;

/** Bộ hình của phim gọi phông bằng tên riêng; đổi sang phông web đã tải. Trình duyệt cũ chưa có roundRect thì tự vẽ. */
function dress(g: CanvasRenderingContext2D) {
  const root = getComputedStyle(document.documentElement), family = (name: string) => root.getPropertyValue(name).trim() || "sans-serif";
  const sans = family("--font-sans"), display = family("--font-phudu"), font = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "font");
  if (font?.get && font.set) Object.defineProperty(g, "font", { configurable: true, get: () => font.get!.call(g), set: (value: string) => font.set!.call(g, value.replace(/"Phudu"/g, display).replace(/"BVP"/g, sans)) });
  if (typeof g.roundRect !== "function") g.roundRect = (x: number, y: number, w: number, h: number, r?: unknown) => {
    const k = Math.min(typeof r === "number" ? r : 0, w / 2, h / 2);
    g.moveTo(x + k, y); g.arcTo(x + w, y, x + w, y + h, k); g.arcTo(x + w, y + h, x, y + h, k); g.arcTo(x, y + h, x, y, k); g.arcTo(x, y, x + w, y, k); g.closePath();
  };
}
export function Stage({ draw, label, tall = false, onDrag }: { draw: Draw; label: string; tall?: boolean; onDrag?: (x: number, y: number, frame: { w: number; h: number }) => void }) {
  const node = useRef<HTMLCanvasElement>(null), latest = useRef(draw);
  useEffect(() => { latest.current = draw; });
  useEffect(() => {
    const canvas = node.current, g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    dress(g);
    const pen = new Pen(g), calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, seen = false;
    const paint = (stamp: number) => {
      frame = 0;
      const ratio = Math.min(2, window.devicePixelRatio || 1), cw = canvas.clientWidth, ch = canvas.clientHeight;
      if (cw && ch) {
        const width = Math.round(cw * ratio), height = Math.round(ch * ratio);
        if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
        const k = height / STAGE_H;
        g.setTransform(k, 0, 0, k, 0, 0);
        latest.current(pen, { t: calm.matches ? 0.4 : stamp / 1000, now: seconds(), w: width / k, h: STAGE_H });
      }
      if (seen) frame = requestAnimationFrame(paint);
    };
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen && !frame) frame = requestAnimationFrame(paint); });
    watch.observe(canvas);
    return () => { watch.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  const drag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!onDrag || (event.type === "pointermove" && event.buttons === 0)) return;
    const box = event.currentTarget.getBoundingClientRect(), k = STAGE_H / box.height;
    if (event.type === "pointerdown") event.currentTarget.setPointerCapture(event.pointerId);
    onDrag((event.clientX - box.left) * k, (event.clientY - box.top) * k, { w: box.width * k, h: STAGE_H });
  };
  return <canvas ref={node} className={styles.canvas} data-tall={tall} data-drag={!!onDrag} role="img" aria-label={label} onPointerDown={drag} onPointerMove={drag} />;
}

/** Giây tính từ lúc mở trang, dùng làm mốc cho các lượt chạy. */
export const seconds = () => performance.now() / 1000;

/** Hẹn giờ một việc; tự huỷ khi rời khỏi bước. */
export function useLater() {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return useCallback((run: () => void, ms: number) => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(run, ms); }, []);
}
const watchCalm = (notify: () => void) => { const media = window.matchMedia("(prefers-reduced-motion: reduce)"); media.addEventListener("change", notify); return () => media.removeEventListener("change", notify); };
/** Máy đặt giảm chuyển động thì các lượt chạy chỉ mất một phần giây. */
export const useCalm = () => useSyncExternalStore(watchCalm, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);
