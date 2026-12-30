/** Máy quay 3D cho bài giảng: dựng cảnh bằng three.js trong trình duyệt, ghép nền và chữ vẽ phẳng. Khung chữ tính theo 1280 × 720 như phim hoạt hình. */
import * as THREE from "three";
import { congThuc, rongCongThuc } from "../phim-hoat-hinh/bang.mjs";
import { stateAt } from "../phim-hoat-hinh/canh.mjs";
import { But, H, M, NEN, W, clamp, mix, mo, out, pha, pop, rng, smooth } from "../phim-hoat-hinh/khoi.mjs";
export { H, M, W, clamp, mix, mo, out, pha, pop, rng, smooth, THREE };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Nền cảnh: lấy bảng màu của phim hoạt hình. toi: cảnh tối, chữ sáng. */
export const NEN3 = Object.fromEntries(Object.entries(NEN).map(([k, c]) => [k, { ...c, toi: k === "dem" || k === "toi" }]));

/* Phòng đèn: vài tấm sáng lớn để bi, vàng, kim loại có vệt phản chiếu mềm. */
function phongDen(R) {
  const s = new THREE.Scene(), tam = (x, y, z, w, h, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); m.material.color.set(c).multiplyScalar(k); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  const v = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.MeshBasicMaterial({ color: "#7f8cb6", side: THREE.BackSide })); s.add(v);
  tam(0, 14, 2, 16, 12, "#ffffff", 9); tam(-14, 5, 8, 7, 14, "#fff0da", 6); tam(14, 4, 6, 6, 14, "#d8e6ff", 5); tam(0, 3, -16, 22, 5, "#ffffff", 3); tam(0, -14, 0, 26, 26, "#c9d2ee", .8);
  const pm = new THREE.PMREMGenerator(R), t = pm.fromScene(s, .03).texture; pm.dispose(); return t;
}
const hat = (() => { let c; return () => { if (c) return c; c = document.createElement("canvas"); c.width = c.height = 220; const g = c.getContext("2d"), d = g.createImageData(220, 220), r = rng(3); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 9; } g.putImageData(d, 0, 0); return c; }; })();
let TRON; export const tronMo = () => TRON ??= (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), l = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [k, a] of [[0, 1], [.18, .72], [.42, .26], [.7, .06], [1, 0]]) l.addColorStop(k, `rgba(255,255,255,${a})`); g.fillStyle = l; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();

export class May {
  constructor(zoom = 1.5) {
    this.zoom = zoom; const c = this.ra = document.createElement("canvas"); c.width = W * zoom; c.height = H * zoom; this.p = new But(c.getContext("2d", { willReadFrequently: true })); this.p.zoom = zoom;
    const R = this.R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setSize(W * zoom, H * zoom, false); R.setClearColor(0, 0); R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
    this.env = phongDen(R); this.cam = new THREE.PerspectiveCamera(35, W / H, .05, 400); this.canh = [];
  }
  /** Dựng một cảnh: đèn chính có bóng, đèn viền, sàn chỉ nhận bóng. */
  moCanh(dung, c) {
    const s3 = new THREE.Scene(); s3.environment = this.env; s3.environmentIntensity = c.toi ? .5 : .62;
    const chinh = new THREE.DirectionalLight("#fff4e2", c.toi ? 2 : 2.3); chinh.position.set(5, 9, 7); chinh.castShadow = true; chinh.shadow.mapSize.set(2048, 2048); chinh.shadow.radius = 7; chinh.shadow.bias = -.0006; chinh.shadow.normalBias = .03; const o = chinh.shadow.camera; o.left = o.bottom = -9; o.right = o.top = 9; o.near = .5; o.far = 40;
    const vien = new THREE.DirectionalLight(c.toi ? "#86a8ff" : "#ffffff", c.toi ? 2 : 1); vien.position.set(-6, 5, -8); s3.add(chinh, vien, new THREE.HemisphereLight(c.toi ? "#9fb2ff" : "#ffffff", c.toi ? "#1a1440" : c.deep, c.toi ? .5 : .85));
    const K = { may: this, s3, chinh, vien, c, them: (...x) => { s3.add(...x); return x[0]; }, san: (y = 0, a = .24) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: a, color: c.toi ? "#000010" : c.ink })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; s3.add(m); return m; } };
    return { s3, K, ...dung(K) };
  }
  /** Đặt máy quay. Máy lắc rất nhẹ cho cảnh có hơi thở. */
  nhin(vt, dich, goc = 35, T = 0, lac = 1) { const { cam } = this; cam.fov = goc; cam.up.set(0, 1, 0); cam.position.set(vt[0] + Math.sin(T * .43) * .05 * lac, vt[1] + Math.sin(T * .31 + 1) * .04 * lac, vt[2]); cam.lookAt(dich[0], dich[1], dich[2]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
  /** Chuyển giữa hai chỗ đặt máy [vị trí, đích, góc]. */
  luot(a, b, k, T, lac) { k = smooth(k); const v = i => a[i].map((x, j) => mix(x, b[i][j], k)); this.nhin(v(0), v(1), mix(a[2] ?? 35, b[2] ?? 35, k), T, lac); }
  /** Điểm 3D rơi vào đâu trên khung chữ. */
  chieu(v) { const q = v.clone().project(this.cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H, q.z]; }
  coTai(v, r) { const a = this.chieu(v), d = this.cam.position.distanceTo(v); return r / d / Math.tan(this.cam.fov * Math.PI / 360) * H / 2 * (a[2] < 1 ? 1 : 0); }

  ve(film, tl, T) {
    const { p, R } = this, g = p.g, i = Math.max(0, tl.scenes.findIndex(s => T < s.end)), sc = tl.scenes[i], s = stateAt(sc, T), c = NEN3[film.nen[i]];
    const canh = this.canh[i] ??= this.moCanh(film.dung[i], c);
    g.setTransform(this.zoom, 0, 0, this.zoom, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    canh.ve(s, T); nen(p, canh.nen?.(s) ?? c, T, i); R.render(canh.s3, this.cam); g.drawImage(R.domElement, 0, 0, W, H);
    dauTrang(p, film, i, s, c, tl.scenes.length); canh.chu?.(p, s, T);
    const h = hat(); g.globalCompositeOperation = "overlay"; for (let x = 0; x < W; x += 220) for (let y = 0; y < H; y += 220) g.drawImage(h, x + (i * 37 + Math.floor(T * 12) * 71) % 97 - 97, y - (Math.floor(T * 12) * 53) % 89, 220, 220); g.globalCompositeOperation = "source-over";
    const e = .34, mau = j => NEN3[film.nen[j]].deep; if (s.t < e && i) sap(p, 1 - s.t / e, mau(i)); if (s.left < e && i < tl.scenes.length - 1) sap(p, 1 - s.left / e, mau(i + 1));
    if (s.t < .5 && !i) p.rect(0, 0, W, H, mo("#0b1030", 1 - s.t / .5)); if (s.left < .7 && i === tl.scenes.length - 1) p.rect(0, 0, W, H, mo("#0b1030", 1 - s.left / .7));
  }
}
/** Nền phông chụp: sáng ở giữa, vài đốm mờ trôi chậm; cảnh tối thì có sao. */
function nen(p, c, T, i) {
  const { g } = p, r = rng(i * 71 + 5); g.fillStyle = c.toi ? p.toa(W * .5, H * .44, W * .72, [pha(c.light, c.pale, .12), c.bg, c.deep]) : p.doc(0, 0, 0, H, [[0, pha(c.bg, c.light, .25)], [.62, c.light], [.78, c.pale], [1, pha(c.light, c.bg, .5)]]); g.fillRect(0, 0, W, H);
  if (c.toi) for (let n = 0; n < 90; n++) { const x = r() * W, y = r() * H, a = .25 + .5 * r(), v = 1 + r() * 2.2; p.circle((x + T * v * 2) % W, y, .7 + r() * 1.5, mo("#ffffff", a * (.6 + .4 * Math.sin(T * v + n)))); }
  else for (let n = 0; n < 9; n++) { const d = 40 + r() * 120, x = (r() * (W + 300) + T * (4 + r() * 9)) % (W + 300) - 150, y = r() * H * .9; p.circle(x, y + Math.sin(T * .3 + n) * 12, d, mo(r() < .5 ? "#ffffff" : c.deep, .1)); }
}
/** Cửa sập tròn giữa hai cảnh. */
function sap(p, k, mau) { const { g } = p; g.beginPath(); g.rect(-10, -10, W + 20, H + 20); const r = Math.max(.01, mix(760, 0, smooth(k))); g.moveTo(W / 2 + r, H / 2); g.arc(W / 2, H / 2, r, 0, 6.2832, true); g.closePath(); g.fillStyle = mau; g.fill("evenodd"); }
function dauTrang(p, film, i, s, c, n) {
  const ten = film.muc[i]; if (!ten) return; const k = pop(clamp((s.t - .15) / .45)); if (k <= 0) return;
  p.at(108, 52, q => { q.rect(-64, -26, 128, 52, c.ink, { r: 26 }); q.text(film.bai, 0, 10, { size: 28, weight: 700, color: c.toi ? M.ink : "#ffffff" }); }, { scale: k }); p.text(ten, 192, 66, { size: 40, weight: 800, font: "Phudu", color: c.ink, align: "left", max: 800, alpha: clamp((s.t - .25) / .3) });
  for (let j = 1; j < n; j++) p.circle(1236 - (n - 1 - j) * 26, 52, j === i ? 10 : 7, j <= i ? c.ink : mo(c.ink, .28));
}
/** Nhãn bo tròn. */
export function nhan(p, chu, x, y, k, { size = 32, mau = "#ffffff", chuMau = M.ink, dot } = {}) { if (k <= 0) return; const w = p.dai(chu, size, 700) + 44 + (dot ? 26 : 0), h = size * 1.62; x = clamp(x, w / 2 + 22, W - w / 2 - 22); y = clamp(y, h / 2 + 88, H - h / 2 - 14); p.at(x, y, q => { q.rect(-w / 2 + 2, -h / 2 + 6, w, h, "rgba(20,12,50,.22)", { r: h / 2 }); q.rect(-w / 2, -h / 2, w, h, mau, { r: h / 2 }); if (dot) q.circle(-w / 2 + 30, 0, size * .27, dot); q.text(chu, dot ? 14 : 0, size * .35, { size, weight: 700, color: chuMau }); }, { scale: pop(k) }); }
/** Nhãn có đường dẫn tới một điểm trong cảnh 3D. */
export function tro(p, may, chu, v, dx, dy, k, o = {}) { if (k <= 0) return; const [x, y, z] = may.chieu(v); if (z >= 1) return; const e = out(clamp(k * 1.6)), X = x + dx, Y = y + dy; p.net(g => { g.moveTo(x, y); g.lineTo(mix(x, X, e), mix(y, Y, e)); }, mo(o.day ?? "#ffffff", .95), 5); p.circle(x, y, 9 * e, "#ffffff"); p.circle(x, y, 5.5 * e, o.dot ?? M.do); nhan(p, chu, X, Y, clamp(k * 1.6 - .5), o); }
/** Thẻ công thức nền trắng, tâm ở (x, y). phan viết như trong bang.mjs: chữ, [chữ, màu], { hn: [A, Z, X] }. */
export function the(p, phan, x, y, k, { size = 58, max = 1100, nen: n = "#ffffff" } = {}) { if (k <= 0) return; const hn = phan.some(q => q.hn), h = size * (hn ? 1.75 : 1.5), w = Math.min(max, rongCongThuc(p, phan, size)) + 64; p.at(x, y, q => { q.rect(-w / 2 + 3, -h / 2 + 9, w, h, "rgba(20,12,50,.24)", { r: 24 }); q.rect(-w / 2, -h / 2, w, h, n, { r: 24 }); }, { scale: pop(clamp(k * 1.5)) }); congThuc(p, phan, x, y, clamp(k * 1.35 - .25), size, max, h); }
/** Vòng đếm lúc chờ em làm bài. */
export function cho(p, s, x, y, giay = 5) { const t = s.since("nghi"); if (t < 0 || t > giay) return; const u = t / giay, k = Math.min(1, t * 4, (giay - t) * 4); p.at(x, y, q => { q.circle(0, 0, 54, "#ffffff"); q.net(g => g.arc(0, 0, 44, -1.571, -1.571 + 6.283 * (1 - u)), M.do, 11); q.text(String(Math.ceil(giay - t)), 0, 17, { size: 46, weight: 700 }); }, { scale: k }); }
/** Dòng chữ lớn có gạch đầu dòng tròn, dùng ở phần chốt. */
export function dong(p, chu, x, y, k, mau, c, { size = 38, max = 640 } = {}) { if (k <= 0) return; const tu = chu.split(" "), hang = [""]; for (const t of tu) { const thu = `${hang.at(-1)} ${t}`.trim(); if (hang.at(-1) && p.dai(thu, size, 700) > max) hang.push(t); else hang[hang.length - 1] = thu; } const e = out(k); p.at(x - (1 - e) * 40, y, q => { q.circle(0, 0, 15, mau); hang.forEach((h, i) => q.text(h, 34, size * .35 + i * size * 1.22, { size, weight: 700, color: c.ink, align: "left" })); }, { alpha: e }); }
