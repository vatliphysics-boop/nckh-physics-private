"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore, type PointerEvent } from "react";
import { But, type KieuNhan, type Nen } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import styles from "./sims.module.css";

/** Khung vẽ luôn cao 560 đơn vị, rộng theo màn hình. t: nhịp cử động của nhân vật (đứng yên khi máy tắt chuyển động); now: giây thật. */
export type Frame = { t: number; now: number; w: number; h: number };
export type Draw = (pen: But, frame: Frame) => void;
export const STAGE_H = 560;

/**
 * Bút vẽ của phim, thêm bộ nhớ hình: cụm trăm nucleon chỉ vẽ một lần rồi dán lại, để điện thoại yếu vẫn chạy mượt.
 */
class WebPen extends But {
  private sprites = new Map<string, HTMLCanvasElement>();
  nhan(x: number, y: number, A: number, Z: number, r: number, o: KieuNhan = {}) {
    if (A < 5 || r < 2 || o.rung || o.tach || o.hien || (o.a ?? 1) < 1) { super.nhan(x, y, A, Z, r, o); return; }
    if (o.bong) this.bong(x, y + r * 1.18, r * 1.1, o.bong);
    const m = this.g.getTransform(), size = Math.max(4, Math.ceil(r * Math.hypot(m.a, m.b) * 1.12)), key = [A, Z, size, o.mauP, o.mauN, o.dau].join("|");
    let sprite = this.sprites.get(key);
    if (!sprite) {
      if (this.sprites.size > 60) this.sprites.clear();
      sprite = document.createElement("canvas"); sprite.width = sprite.height = size * 2;
      const g = sprite.getContext("2d"); if (!g) return;
      new But(g).nhan(size, size, A, Z, size / 1.12, { mauP: o.mauP, mauN: o.mauN, dau: o.dau, quay: A * .7 });
      this.sprites.set(key, sprite);
    }
    this.g.drawImage(sprite, x - r * 1.12, y - r * 1.12, r * 2.24, r * 2.24);
  }
}
/** Nền cùng kiểu với phim, phóng cho kín khung. */
export function backdrop(p: But, c: Nen, { t, w, h }: Frame, seed = 1) { p.at(w / 2, h / 2, q => q.at(-640, -360, z => z.nen(c, t, seed)), { scale: Math.max(w / 1280, h / 720) }); }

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
const watchCalm = (notify: () => void) => { const media = window.matchMedia("(prefers-reduced-motion: reduce)"); media.addEventListener("change", notify); return () => media.removeEventListener("change", notify); };
/** Máy đặt giảm chuyển động thì các lượt chạy chỉ mất một phần giây. */
export const useCalm = () => useSyncExternalStore(watchCalm, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);
/** Đưa một phần vào tầm mắt khi vừa bấm chạy; đang thấy đủ rồi thì không cuộn. */
export const reveal = (node: Element | null | undefined, calm = false) => { node?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" }); };

/** started: mốc của lượt chạy hiện tại; đổi mốc thì khung vẽ tự vào tầm mắt. */
export function Stage({ draw, label, tall = false, started, onDrag }: { draw: Draw; label: string; tall?: boolean; started?: number | null; onDrag?: (x: number, y: number, frame: { w: number; h: number }) => void }) {
  const node = useRef<HTMLCanvasElement>(null), latest = useRef(draw), still = useCalm();
  useEffect(() => { if (started) reveal(node.current, still); }, [started, still]);
  useEffect(() => { latest.current = draw; });
  useEffect(() => {
    const canvas = node.current, g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    dress(g);
    const pen = new WebPen(g), calm = window.matchMedia("(prefers-reduced-motion: reduce)");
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
