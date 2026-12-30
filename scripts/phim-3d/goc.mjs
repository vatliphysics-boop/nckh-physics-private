/** Phần gốc của hình 3D: dùng chung cho video bài giảng và mô hình xoay được trên web. */
import * as THREE from "three";
export { THREE };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/* Phòng đèn: vài tấm sáng lớn để bi, vàng, kim loại có vệt phản chiếu mềm. */
export function phongDen(R) {
  const s = new THREE.Scene(), tam = (x, y, z, w, h, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); m.material.color.set(c).multiplyScalar(k); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  const v = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.MeshBasicMaterial({ color: "#7f8cb6", side: THREE.BackSide })); s.add(v);
  tam(0, 14, 2, 16, 12, "#ffffff", 9); tam(-14, 5, 8, 7, 14, "#fff0da", 6); tam(14, 4, 6, 6, 14, "#d8e6ff", 5); tam(0, 3, -16, 22, 5, "#ffffff", 3); tam(0, -14, 0, 26, 26, "#c9d2ee", .8);
  const pm = new THREE.PMREMGenerator(R), t = pm.fromScene(s, .03).texture; pm.dispose(); return t;
}
let TRON; export const tronMo = () => TRON ??= (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), l = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [k, a] of [[0, 1], [.18, .72], [.42, .26], [.7, .06], [1, 0]]) l.addColorStop(k, `rgba(255,255,255,${a})`); g.fillStyle = l; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
