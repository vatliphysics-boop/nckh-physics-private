"use client";

import type { DecayCase } from "@/lib/lesson/decays";
import { M, mix, mo, NEN, out, type KieuNv, type Point } from "../../../../scripts/phim-hoat-hinh/khoi.mjs";
import { backdrop, Stage, type Draw } from "./Stage";

export type DecayPhase = { kind: "idle" } | { kind: "waiting" | "done"; wait: number; at: number };
const CON: KieuNv = { mau: "#2f9fc4", mauP: "#45b9dd", mauN: "#c9ecf7" };
/** Màu của hạt nhân mẹ và hạt nhân con, để học sinh thấy ngay nó đã đổi. Phát tia γ thì vẫn là hạt nhân ấy nên không đổi màu. */
const LOOK: Record<string, [KieuNv, KieuNv]> = { u235: [{}, CON], sr90: [{ mau: "#8d63e0", mauP: "#a77cf0", mauN: "#d9c8ff" }, { mau: "#2fa88f", mauP: "#35bfae", mauN: "#b8efe6" }], f18: [{ mau: "#f39a2d", mauP: "#ffb04d", mauN: "#ffe3b8" }, CON], tc99: [{ mau: "#e0a21e", mauP: "#ffc94a", mauN: "#fff0b8" }, { mau: "#e0a21e", mauP: "#ffc94a", mauN: "#fff0b8" }] };

export function Decay({ item, phase }: { item: DecayCase; phase: DecayPhase }) {
  const draw: Draw = (p, frame) => {
    const { t, now, w, h } = frame, done = phase.kind === "done", waiting = phase.kind === "waiting", age = phase.kind === "idle" ? 0 : now - phase.at, k = done ? out(age / 1.1) : 0;
    const nucleus = done ? item.child : item.parent, r = 58 + 13.5 * Math.cbrt(nucleus.a), cy = h * .43, cx = mix(w * .5, 40 + r, k), shake = waiting ? Math.sin(t * 43) * Math.min(5, 1 + age * 2) : 0, positron = item.id === "f18";
    backdrop(p, NEN.dem, frame, 4); p.quang(cx, cy, r * 1.8, done ? "#7ad8ff" : "#ff8a5c", .5);
    p.nv("nn", cx + shake, cy, r, t, { ...LOOK[item.id][done ? 1 : 0], A: nucleus.a, Z: nucleus.z, bong: 0, tay: false, vui: waiting ? "sung" : done && age < 1.4 ? "lo" : "vui", nhin: done ? .8 : 0 });
    if (!done) return;
    const from: Point = [w * .5, cy], to: Point = [w * .82, h * .27], at = (q: number): Point => [mix(from[0], to[0], q), mix(from[1], to[1], q)], [x, y] = at(k), color = item.ray === "alpha" ? M.p : item.ray === "beta" ? positron ? M.pos : M.e : M.g;
    p.loe(from[0], from[1], age / .6, "#ffd86b", 130);
    if (item.ray === "gamma") { const start = Math.min(.9, r / (w * .32)); if (k > start) p.wave(...at(start * .75), x, y, color, { amp: 10, width: 8, phase: t * -20 }); p.quang(x, y, 62, color, 1); p.mat(x, y, 34, t); }
    else {
      p.vet(Array.from({ length: 14 }, (_, i) => at(k * (.45 + .55 * i / 13))), color, item.ray === "alpha" ? 22 : 13);
      if (item.ray === "alpha") p.nv("an", x, y, 50, t, { tay: false, bong: 0, vui: "vui" });
      else { p.cau(x, y, 36, color); p.mat(x, y, 35, t); p.dau(x, y + 25, 13, positron ? "+" : "-"); }
    }
    p.nhan_(item.ray === "alpha" ? "hạt α" : item.ray === "beta" ? positron ? "positron β⁺" : "electron β⁻" : "photon γ", Math.min(w - 96, x), y + 92, Math.min(1, age / 1.2), { size: 28 });
    if (item.ray === "beta") { const [nx, ny] = [mix(from[0], w * .84, k), mix(cy, h * .8, k)]; p.circle(nx, ny, 7, "#ffffff"); p.nhan_(positron ? "neutrino" : "phản neutrino", Math.min(w - 108, nx), ny + 38, Math.max(0, Math.min(1, age / 1.2 - .3)), { size: 24, color: "#51607a", back: mo("#ffffff", .92) }); }
  };
  return <Stage draw={draw} started={phase.kind === "waiting" ? phase.at : undefined} label={phase.kind === "done" ? `Hạt nhân ${item.parent.name} đã phân rã, phát ra ${item.particle}` : `Hạt nhân ${item.parent.name} có ${item.parent.z} proton và ${item.parent.a - item.parent.z} neutron, chưa phân rã`} />;
}
