/** Phần chung của bài giảng 3D: đổi lời thành dạng mà bộ dựng phim hoạt hình đã có (thu giọng, trục thời gian, phụ đề) hiểu được. */
import { cachDoc } from "../phim-hoat-hinh/cach-doc.mjs";
export const FPS3 = 24;
export const VAI = { k: "ke", r: "ro" }, GIONG = { ro: "bi" };
export async function phim(code) {
  const { default: L } = await import(`./loi/${code.toLowerCase()}.mjs`);
  return { ...L, title: `Bài giảng 3D ${L.bai.toLowerCase()}: ${L.ten}`, muc: L.canh.map(c => c.ten), scenes: L.canh.map((c, i) => ({ music: c.nhac, lead: c.lead ?? (i ? .5 : 1.6), tail: c.tail ?? .45, beats: [...(i ? [] : [{ cue: "ten", sfx: "mo-man", gain: .7 }]), ...c.beats.map(b => { if (!Array.isArray(b)) return b; const [v, chu, cx, o = {}] = b, say = o.say ?? cachDoc(chu); return [VAI[v], chu, { cx, ...o, ...(say !== chu && { say }) }]; })] })) };
}
