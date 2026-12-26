"use client";

import { useState } from "react";
import { clamp, M, NEN, rng } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { hoKhaoCo, khucGo } from "../../../../scripts/phim-hoat-hinh/dung-cu.mjs";
import { nv } from "../../../../scripts/phim-hoat-hinh/ve-minh-hoa.mjs";
import { Stage, type Draw } from "@/components/lesson/sims/Stage";
import lesson from "@/components/lesson/lesson.module.css";
import styles from "@/components/lesson/sims/sims.module.css";
import { C14, c14Age, c14Left } from "@/lib/library/sims";
import { vn } from "@/lib/library/items";

/** Hiện vật tưởng tượng, tuổi chọn sẵn. */
const FINDS = [{ name: "Cột nhà cháy", years: 2300 }, { name: "Mảnh thuyền gỗ", years: 5700 }, { name: "Than trong bếp lửa", years: 9400 }, { name: "Cán rìu bằng gỗ", years: 14200 }, { name: "Mẩu gỗ dưới hang", years: 23000 }];
const DOTS = (() => { const r = rng(9); return Array.from({ length: 100 }, () => r()); })();
export function Carbon() {
  const [find, setFind] = useState(0), [years, setYears] = useState(0), [done, setDone] = useState<number[]>([]), [tried, setTried] = useState<number | null>(null);
  const item = FINDS[find], target = c14Left(item.years), left = c14Left(years), close = Math.abs(years - item.years) <= Math.max(300, item.years * .05);
  const pick = (i: number) => { setFind(i); setYears(0); setTried(null); };
  const draw: Draw = (p, { t, w, h }) => {
    const s = Math.max(w / 1280, h / 720);
    p.at(w / 2, h / 2, q => q.at(-640, -360, z => { hoKhaoCo(z, t); khucGo(z, 820, 600, 1, { chay: 1 }); }), { scale: s });
    const r = Math.min(h * .37, w * .26), x = Math.max(r + 24, w * .28), y = h * .47;
    p.circle(x + 5, y + 12, r + 14, "rgba(40,20,60,.28)"); p.circle(x, y, r + 14, "#8a4f2a"); p.circle(x, y, r, NEN.dem.deep); p.circle(x, y, r, "#22306b");
    DOTS.forEach((d, i) => { const a = i * 2.39996, q = r * .92 * Math.sqrt((i + .5) / 100), alive = d < left, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q; p.circle(X, Y, r * .062, alive ? "#ffb35c" : "rgba(160,180,240,.22)"); });
    nv(p, "c14", Math.min(w - 74, w * .8), h * .3, 56, { t, vui: close && tried !== null ? "sung" : "vui", nhin: -1 });
    p.nhan_(`còn ${Math.round(left * 100)}% carbon-14`, x, Math.min(h - 26, y + r + 46), 1, { size: 28 }); void clamp; void M;
  };
  return <div className={`${styles.sim} ${styles.split}`} data-scene="vang">
    <Stage draw={draw} tall label={`Kính lúp trên mẩu gỗ: sau ${vn(years)} năm còn ${Math.round(left * 100)} phần trăm carbon-14`} />
    <div className={styles.panel}>
      <div className={styles.presets}>{FINDS.map((f, i) => <button key={f.name} type="button" aria-pressed={find === i} onClick={() => pick(i)}>{f.name}{done.includes(i) && " ✓"}</button>)}</div>
      <p>Máy đo cho biết mẫu <strong>{item.name.toLowerCase()}</strong> còn <strong>{vn(target * 100, 1)}%</strong> lượng carbon-14 so với cây đang sống. Kéo thời gian tới khi kính lúp cho cùng con số.</p>
      <label className={styles.slider}>Thời gian đã qua <b>{vn(years)} năm</b><input type="range" min={0} max={30000} step={100} value={years} onChange={event => { setYears(+event.target.value); setTried(null); }} /></label>
      <div className={lesson.actions}><button type="button" className={lesson.primary} disabled={!years} onClick={() => { setTried(years); if (close && !done.includes(find)) setDone([...done, find]); }}>Chốt tuổi</button></div>
      <div role="status">{tried !== null && <p className={lesson.feedback} data-state={close ? "right" : "wrong"}><strong>{close ? "Khớp." : years < item.years ? "Còn trẻ quá." : "Già quá rồi."}</strong> {close ? `Tính ra khoảng ${vn(Math.round(c14Age(target) / 100) * 100)} năm, tức ${vn(item.years / C14, 1)} chu kì bán rã.` : `Ở ${vn(tried)} năm còn ${vn(c14Left(tried) * 100, 1)}%, mà mẫu còn ${vn(target * 100, 1)}%.`}</p>}</div>
      <p className={lesson.hint}>Hiện vật và số đo là giả định. Chu kì bán rã của carbon-14 lấy 5 730 năm.</p>
    </div>
  </div>;
}
