"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { buildPlate, remainingAt, type PlateDot } from "@/lib/plate-field";
import styles from "./home.module.css";

const COUNT = 800;
const SECONDS_PER_HALF_LIFE = 5;
const END = 4;
const number = new Intl.NumberFormat("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const motionQuery = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (notify: () => void) => {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};

function draw(canvas: HTMLCanvasElement, dots: readonly PlateDot[], time: number, picked: number | null) {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const width = canvas.clientWidth, height = canvas.clientHeight;
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const unit = Math.max(1.6, Math.min(width, height) / 150);
  for (const dot of dots) {
    const x = dot.x * width, y = dot.y * height, since = time - dot.life;
    if (since < 0) {
      const r = dot.r * unit * 1.12;
      ctx.fillStyle = "#ff8072";
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.78)";
      ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.34, r * 0.28, 0, 7); ctx.fill();
      continue;
    }
    ctx.strokeStyle = "rgba(147,166,232,.34)";
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(x, y, dot.r * unit * 0.8, 0, 7); ctx.stroke();
    if (since < 0.09) {
      const k = since / 0.09;
      ctx.strokeStyle = `rgba(255,216,107,${1 - k})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, dot.r * unit + k * unit * 9, 0, 7); ctx.stroke();
    }
  }
  if (picked !== null && dots[picked]) {
    const dot = dots[picked];
    ctx.strokeStyle = "#ffd23f";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(dot.x * width, dot.y * height, unit * 5, 0, 7); ctx.stroke();
  }
}

export function PlateHero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [seed, setSeed] = useState(1896);
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(true);
  const [picked, setPicked] = useState<number | null>(null);
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => false);
  const dots = useMemo(() => buildPlate(COUNT, seed), [seed]);
  const moving = running && !reduced && time < END;

  useEffect(() => {
    if (!moving) return;
    let frame = 0, before = performance.now();
    const step = (now: number) => {
      const delta = Math.min(0.1, (now - before) / 1000);
      before = now;
      setTime(t => Math.min(END, t + delta / SECONDS_PER_HALF_LIFE));
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [moving]);

  useEffect(() => { if (canvas.current) draw(canvas.current, dots, time, picked); }, [dots, time, picked]);
  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    const observer = new ResizeObserver(() => draw(node, dots, time, picked));
    observer.observe(node);
    return () => observer.disconnect();
  }, [dots, time, picked]);

  const pick = useCallback((event: React.PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height;
    let best = -1, distance = 0.0025;
    dots.forEach((dot, index) => {
      const d = (dot.x - x) ** 2 + (dot.y - y) ** 2;
      if (d < distance && dot.life > time) { best = index; distance = d; }
    });
    if (best >= 0) setPicked(best);
  }, [dots, time]);

  const left = remainingAt(dots, time);
  const mine = picked === null ? null : dots[picked];
  return <section className={styles.hero} aria-labelledby="hero-title">
    <div className={styles.heroInner}>
      <div className={styles.copy}>
        <h1 id="hero-title"><span>Một hạt thì không đoán được.</span> Tám trăm hạt thì được.</h1>
        <p className={styles.lead}>Học liệu chương Vật lí hạt nhân lớp 12: phim, mô phỏng, giáo án cho năm bài. Mở là dùng, không cần tài khoản.</p>
        <div className={styles.actions}>
          <Link href="/giao-vien" className={styles.main}><b>Dành cho giáo viên</b><small>Tải giáo án, gửi bài cho lớp</small></Link>
          <Link href="/bai-hoc" className={styles.side}><b>Học sinh vào học</b><small>Chọn một trong năm bài</small></Link>
        </div>
      </div>
      <figure className={styles.film}>
        <canvas ref={canvas} className={styles.plate} onPointerDown={pick} role="img"
          aria-label={`Mô phỏng ${COUNT} hạt nhân đang phân rã. Hiện còn ${left} hạt.`} />
        <figcaption>
          <dl className={styles.readout}>
            <div><dt>Hạt còn lại</dt><dd>{left}</dd></div>
            <div><dt>Theo quy luật</dt><dd>{Math.round(COUNT * 2 ** -time)}</dd></div>
            <div><dt>Đã qua</dt><dd>{number.format(time)}<small> chu kì</small></dd></div>
          </dl>
          <p className={styles.pick} role="status">
            {mine === null ? "Chạm vào một chấm sáng rồi đoán: nó có trụ được thêm một chu kì không?"
              : mine.life > time ? "Hạt em chọn vẫn còn. Không ai biết khi nào nó phân rã."
              : `Hạt em chọn đã phân rã sau ${number.format(mine.life)} chu kì.`}
          </p>
          <div className={styles.controls}>
            {reduced
              ? <button type="button" onClick={() => setTime(t => (t >= END ? 0 : t + 1))}>{time >= END ? "Bắt đầu lại" : "Đi tới một chu kì"}</button>
              : time < END && <button type="button" onClick={() => setRunning(r => !r)}>{running ? "Dừng" : "Chạy tiếp"}</button>}
            <button type="button" onClick={() => { setSeed(s => s + 1); setTime(0); setPicked(null); setRunning(true); }}>Mẫu mới</button>
            <span>Hình gợi lại tấm phim của Becquerel, 1896</span>
          </div>
        </figcaption>
      </figure>
    </div>
  </section>;
}
