"use client";

import { useEffect, useRef, useState } from "react";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { phongDen, THREE } from "../../../../scripts/phim-3d/goc.mjs";
import { useCalm } from "@/components/lesson/sims/Stage";
import styles from "./space.module.css";

export type Point3 = [number, number, number];
/** Chỗ đặt máy quay: đứng ở đâu, nhìn vào đâu. */
export type View = { from: Point3; at: Point3 };
export type Tag = { text: string; at: THREE.Vector3; hot?: boolean };
/** Một mô hình: step chạy mỗi khung hình (t là nhịp cử động, đứng yên khi máy tắt chuyển động; dt là giây thật vừa trôi qua), tags trả về nhãn chữ. */
export type Model<S> = { step: (t: number, dt: number, state: S, camera: THREE.PerspectiveCamera) => void; tags?: (state: S) => Tag[] };
export type Build<S> = (scene: THREE.Scene) => Model<S>;

const TURN = .35, NEAR = 1.18;
/** Khung 3D: kéo ngang để xoay, có nút xoay và phóng cho máy chiếu hay chuột không có bánh lăn. */
export function SpaceStage<S>({ build, state, view, label, theme = "sang" }: { build: Build<S>; state: S; view: View; label: string; theme?: "sang" | "toi" }) {
  const host = useRef<HTMLDivElement>(null), layer = useRef<HTMLDivElement>(null), latest = useRef(state), aim = useRef(view), orbit = useRef<OrbitControls | null>(null), [failed, setFailed] = useState(false), calm = useCalm();
  useEffect(() => { latest.current = state; });
  useEffect(() => { aim.current = view; }, [view]);
  useEffect(() => {
    const box = host.current, tags = layer.current; if (!box || !tags) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { const wait = setTimeout(() => setFailed(true)); return () => clearTimeout(wait); }
    const small = window.matchMedia("(max-width: 700px), (pointer: coarse)").matches, dark = theme === "toi", canvas = renderer.domElement;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.25 : 1.6)); renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = !small; canvas.setAttribute("aria-hidden", "true"); box.prepend(canvas);
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 16 / 9, .1, 300), env = phongDen(renderer); scene.environment = env; scene.environmentIntensity = dark ? .5 : .62;
    const key = new THREE.DirectionalLight("#fff4e2", dark ? 2 : 2.3); key.position.set(5, 9, 7); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.normalBias = .04; Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 40 }); const rim = new THREE.DirectionalLight(dark ? "#86a8ff" : "#ffffff", dark ? 2 : 1); rim.position.set(-6, 5, -8); scene.add(key, rim, new THREE.HemisphereLight("#ffffff", dark ? "#1a1440" : "#9cc3ea", dark ? .5 : .85));
    const model = build(scene), controls = new OrbitControls(camera, canvas); orbit.current = controls; controls.enablePan = controls.enableZoom = false; controls.enableDamping = true; controls.minPolarAngle = .25; controls.maxPolarAngle = Math.PI / 2 + .12; canvas.style.touchAction = "pan-y";
    let moving: { from: THREE.Vector3; at: THREE.Vector3; k: number } | null = null, shown = aim.current; camera.position.set(...shown.from); controls.target.set(...shown.at); controls.addEventListener("start", () => { moving = null; });
    const fit = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = Math.max(36, 2 * Math.atan(.4663 / camera.aspect) * 180 / Math.PI); camera.updateProjectionMatrix(); }; const size = new ResizeObserver(fit); size.observe(box); fit();
    let seen = true, frame = 0, last = performance.now(), t = 0; const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }); watch.observe(box); const spans: HTMLSpanElement[] = [], v = new THREE.Vector3();
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now; if (!seen || document.hidden) return; if (!calm) t += dt;
      if (aim.current !== shown) { shown = aim.current; moving = { from: camera.position.clone(), at: controls.target.clone(), k: 0 }; }
      if (moving) { moving.k = calm ? 1 : Math.min(1, moving.k + dt / 1.1); const e = moving.k * moving.k * (3 - 2 * moving.k); camera.position.lerpVectors(moving.from, v.set(...shown.from), e); controls.target.lerpVectors(moving.at, v.set(...shown.at), e); if (moving.k === 1) moving = null; }
      controls.update(); model.step(t, dt, latest.current, camera); renderer.render(scene, camera);
      const list = model.tags?.(latest.current) ?? []; while (spans.length < list.length) { const s = document.createElement("span"); tags.append(s); spans.push(s); }
      spans.forEach((s, i) => { const tag = list[i]; if (!tag) { s.hidden = true; return; } v.copy(tag.at).project(camera); s.hidden = v.z > 1; if (s.textContent !== tag.text) s.textContent = tag.text; s.dataset.hot = String(!!tag.hot); const half = s.offsetWidth / 2 + 6, x = Math.min(box.clientWidth - half, Math.max(half, (v.x + 1) / 2 * box.clientWidth)); s.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${Math.max(38, (1 - v.y) / 2 * box.clientHeight).toFixed(1)}px)`; });
    };
    frame = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(frame); size.disconnect(); watch.disconnect(); controls.dispose(); orbit.current = null; spans.forEach(s => s.remove()); scene.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); for (const x of [m.material].flat()) x?.dispose?.(); }); env.dispose(); renderer.dispose(); canvas.remove(); };
  }, [build, theme, calm]);
  const nudge = (turn: number, zoom: number) => { const c = orbit.current; if (!c) return; const off = c.object.position.clone().sub(c.target); off.applyAxisAngle(new THREE.Vector3(0, 1, 0), turn).multiplyScalar(zoom); const far = off.length(); if (far < 2.2 || far > 24) return; c.object.position.copy(c.target).add(off); };
  if (failed) return <p className={styles.failed}>Máy này không mở được hình 3D. Thầy cô dùng video bài giảng 3D trong ngăn Bài giảng để thay.</p>;
  return <div className={styles.space} data-theme={theme}>
    <div ref={host} className={styles.view} role="img" aria-label={label} />
    <div ref={layer} className={styles.tags} aria-hidden="true" />
    <div className={styles.keys} role="group" aria-label="Xoay và phóng hình">
      <button type="button" aria-label="Xoay sang trái" onClick={() => nudge(-TURN, 1)}>↺</button><button type="button" aria-label="Xoay sang phải" onClick={() => nudge(TURN, 1)}>↻</button>
      <button type="button" aria-label="Lại gần" onClick={() => nudge(0, 1 / NEAR)}>+</button><button type="button" aria-label="Lùi ra" onClick={() => nudge(0, NEAR)}>–</button>
    </div>
  </div>;
}
