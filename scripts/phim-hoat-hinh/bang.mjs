/**
 * Khung video bài giảng: bảng viết dần từng dòng, hình minh hoạ chuyển động, cô giáo ở góc.
 * Một bài là danh sách mục. Mỗi mục có tiêu đề, lời (beats), dòng bảng hiện theo lời (bang) và hình (hinh).
 * bang: [lúc hiện, kiểu, nội dung]. Lúc hiện là số thứ tự câu, thêm phần thập phân để hiện giữa câu: 2.5 là giữa câu thứ ba.
 * de: đề bài của mục có ví dụ hay bài tập, ghi trọn câu (xem de-bai.mjs). Khung đề nằm trên cùng suốt mục, bảng bên dưới chỉ viết lời giải.
 */
import { cachDoc } from "./cach-doc.mjs";
import { caoDe, deBai, kiHieu } from "./de-bai.mjs";
import { M, NEN, W, clamp, mix, mo, out, pop, sang, smooth, toi } from "./khoi.mjs";

const CAO = { y: 62, ct: 104, kq: 112, sai: 62, nho: 46, b: 64 }, MAU = [M.do, M.xanh, M.la, M.tim, "#f39a2d"];
/** Cắt chữ theo bề ngang, giữ nguyên chỗ xuống dòng của người viết. */
function cat(p, text, size, max, weight = 600) { return text.split("\n").flatMap(doan => { const dong = [""]; for (const tu of doan.split(" ")) { const thu = `${dong.at(-1)} ${tu}`.trim(); if (dong.at(-1) && p.dai(thu, size, weight) > max) dong.push(tu); else dong[dong.length - 1] = thu; } return dong; }); }
/** Chữ hiện dần từ trái sang như đang viết, kèm đầu bút sáng. */
function viet(p, dong, x, y, k, { size, color = M.ink, weight = 600, cach = 1.26 }) {
  const dai = dong.map(d => p.dai(d, size, weight)), tong = dai.reduce((a, b) => a + b, 0) || 1; let con = clamp(k) * tong;
  dong.forEach((d, i) => { if (con <= 0) return; const w = Math.min(dai[i], con), Y = y + i * size * cach; p.g.save(); p.g.beginPath(); p.g.rect(x - 4, Y - size, w + 5, size * 1.5); p.g.clip(); p.text(d, x, Y, { size, color, weight, align: "left" }); p.g.restore(); if (k < 1 && con <= dai[i]) p.quang(x + w, Y - size * .3, size * .5, M.g, .9); con -= dai[i]; });
}
/** Một hàng công thức nằm giữa dải cao h, tâm ở yc: chữ thường, chữ có màu [chữ, màu], hoặc kí hiệu hạt nhân { hn: [A, Z, X] }. */
export const rongCongThuc = (p, phan, s) => phan.reduce((n, q) => n + (q.hn ? Math.max(p.dai(String(q.hn[0]), s * .52), p.dai(String(q.hn[1]), s * .52)) + 5 + p.dai(q.hn[2], s) : p.dai(Array.isArray(q) ? q[0] : q, s)), 0);
export function congThuc(p, phan, x, yc, k, size, max, h) {
  const rong = s => rongCongThuc(p, phan, s), hn = phan.some(q => q.hn); let s = hn ? Math.min(size, h * .9) : size; while (rong(s) > max && s > 24) s -= 2;
  /* Kí hiệu hạt nhân cao hơn chữ thường vì có số khối ở trên, nên phải hạ đường chân chữ xuống mới cân giữa dải. */
  const y = yc + s * (hn ? .312 : .345);
  let X = x - rong(s) / 2; const n = phan.length; phan.forEach((q, i) => { const e = clamp(k * (n + 1) - i); if (q.hn) { X += kiHieu(p, X, y, s, q.hn, e) || Math.max(p.dai(String(q.hn[0]), s * .52), p.dai(String(q.hn[1]), s * .52)) + 5 + p.dai(q.hn[2], s); return; } const [t, c] = Array.isArray(q) ? q : [q]; if (e > 0) p.text(t, X, y + (1 - out(e)) * 18, { size: s, weight: 700, color: c ?? M.ink, align: "left", alpha: e }); X += p.dai(t, s); });
}
const luc = (s, khi, dur) => { const i = Math.floor(khi), f = khi - i, dong = s.dong?.[i]; if (!dong) return 0; return clamp((s.T - mix(dong.start, dong.end, f)) / dur); };
/** Các dòng trên bảng, xếp từ trên xuống. */
const hang = (p, [, kieu, chu], w, size, ti) => { const co = kieu === "nho" ? size * .8 : size, le = kieu === "nho" || kieu === "ct" || kieu === "kq" ? 0 : 52, dong = kieu === "ct" || kieu === "kq" ? [] : cat(p, chu, co, w - le); return { co, le, dong, cao: dong.length ? dong.length * co * 1.26 + 20 * ti : CAO[kieu] * ti }; };
/** Cỡ chữ lớn nhất để cả bảng nằm vừa chiều cao cho trước. Bảng dài quá thì báo lỗi để người viết rút câu, không thu chữ quá nhỏ. */
export function coVua(p, bang, w, cao, { lon = 43, nho: be = 35 } = {}) { for (let c = lon; c >= be; c--) if (bang.reduce((n, b) => n + hang(p, b, w, c, c / lon).cao, 0) <= cao) return c; throw new Error(`Bảng dài quá, không vừa ${Math.round(cao)} điểm: ${bang.map(b => typeof b[2] === "string" ? b[2] : b[1]).join(" | ")}`); }
export function bangChu(p, s, bang, { x, y, w, size = 42, ti = 1, mucChu = M.ink, mucNho = "#5d6b86", mucCu = "#33405c" }) {
  let Y = y; bang.forEach((b, i) => {
    const [khi, kieu, chu, o = {}] = b, { co, le, dong, cao } = hang(p, b, w, size, ti), k = luc(s, khi, dong.length ? .35 + dong.join("").length * .022 : .7), nay = luc(s, khi, .3), cuoi = bang.filter(b => luc(s, b[0], .01) > 0).length - 1;
    if (nay > 0) {
      if (kieu === "ct" || kieu === "kq") { const e = out(nay); p.rect(x - 8, Y - 6, (w + 16) * e, cao - 16, kieu === "kq" ? "#dff5e6" : "#fff3d1", { r: 18, ...(kieu === "kq" ? { line: M.la, width: 4 } : {}) }); congThuc(p, chu, x + w / 2, Y - 6 + (cao - 16) * .5, k, (o.size ?? (kieu === "kq" ? 54 : 52)) * ti, w - 40, cao - 16); }
      else {
        const c = kieu === "sai" ? M.do : o.mau ?? MAU[i % MAU.length], Yc = Y + co * .62, mo_ = i < cuoi ? .92 : 1;
        if (kieu === "b") { p.circle(x + 18, Yc, 23 * pop(nay), c); p.text(o.so ?? String(bang.slice(0, i + 1).filter(b => b[1] === "b").length), x + 18, Yc + 11, { size: 30, weight: 700, color: "#ffffff" }); }
        else if (kieu === "sai") p.at(x + 18, Yc, q => { q.net(g => { g.moveTo(-13, -13); g.lineTo(13, 13); g.moveTo(13, -13); g.lineTo(-13, 13); }, M.do, 8); }, { scale: pop(nay) });
        else if (kieu === "y") p.cau(x + 18, Yc, 12 * pop(nay), c);
        viet(p, dong, x + le, Y + co, k, { size: co, color: kieu === "nho" ? mucNho : mo_ < 1 ? mucCu : mucChu });
      }
    }
    Y += cao;
  });
  return Y;
}
/** Vẽ một cảnh khổ 1280 × 720 thu vào khung bo góc. */
export function khungHinh(p, x, y, w, h, c, ve, { r = 26 } = {}) { p.rect(x + 5, y + 9, w, h, "rgba(40,20,60,.16)", { r }); const { g } = p; g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); p.rect(x, y, w, h, p.doc(0, y, 0, y + h, [c.light, c.bg])); g.translate(x, y); ve(p); g.restore(); p.rect(x, y, w, h, null, { r, line: "#ffffff", width: 6 }); }

/** Một câu của cô: chữ cho phụ đề, sắc thái, và lời đọc khi chữ có số hay kí hiệu. */
const cau = ([text, cx = "chi", o = {}]) => { const say = o.say ?? cachDoc(text); return ["hd", text, { cx, ...o, ...(say !== text && { say }) }]; };
/** Chỗ đặt chữ: cột bên phải hình lớn (phải dừng trước chân dung cô giáo) và bảng trắng. day: mép dưới không được vượt. */
export const COT_LON = { x: 888, y: 112, w: 350, size: 36, day: 474 }, BANG = { x: 78, y: 130, w: 704, size: 43, day: 676 };
/** Bài giảng: đổi danh sách mục thành phim cho canh.mjs. lang: khoảng lặng đầu và cuối mỗi mục, chỉnh để độ dài bài giảng khớp với số phút đã ghi trong giáo án. */
export function baiGiang({ code, bai, ten, nen = NEN.troi, muc, lang = .5 }) {
  const so = muc.filter(m => m.ten).length; let dem = 0;
  return {
    code, title: `Bài giảng ${bai.toLowerCase()}: ${ten}`, kho: "bai-giang", nen, poster: [0, "ten", 2.4], muc: muc.map(m => m.ten), bang: muc.map(m => [m.ten, !!m.lon, m.bang ?? []]), de: muc.map(m => m.de?.phan ?? m.de ?? null),
    scenes: muc.map((m, i) => {
      const thu = m.ten ? ++dem : dem;
      return {
        nen: m.nen ?? nen, lead: m.lead ?? lang, tail: m.tail ?? lang, music: i ? undefined : "nhe",
        beats: [...(i ? [] : [{ cue: "ten", sfx: "len", gain: .5, wait: .9 }]), ...m.beats.flatMap(b => Array.isArray(b) ? [cau(b)] : [b])],
        draw(p, s, c) {
          const T = s.T;
          if (m.ve) { m.ve(p, s, c); return; }
          /* đầu trang: tên bài, tên mục, chấm tiến độ */
          const toi_ = c === NEN.dem || c === NEN.toi; p.rect(44, 26, 128, 52, c.ink, { r: 26 }); p.text(bai, 108, 62, { size: 28, weight: 700, color: toi_ ? M.ink : "#ffffff" }); p.text(m.ten ?? "", 192, 66, { size: 40, weight: 800, font: "Phudu", color: c.ink, align: "left", max: 820 });
          for (let j = 0; j < so; j++) p.circle(1236 - (so - 1 - j) * 26, 52, j + 1 === thu ? 10 : 7, j < thu ? c.ink : mo(c.ink, .28));
          /* Mục có đề bài: khung đề chạy hết bề ngang, cô giáo ngồi đầu khung đọc đề; bảng và hình lùi xuống dưới. Đề ra giữa mục thì mọi thứ trượt xuống đúng lúc. */
          const cot = !!m.lon, bx = 44, D = m.de && { size: 37, khi: 0, ...(Array.isArray(m.de) ? { phan: m.de } : m.de) }, KD = D && { x: 44, y: 100, w: 1192, size: D.size, le: 26, trai: 138 };
          const kd = !D ? 0 : D.khi ? luc(s, D.khi, .5) : clamp((s.t - .1) / .4), ed = !D ? 0 : D.khi ? smooth(kd) : 1, hd = D ? caoDe(p, D.phan, KD) : 0, by = 100 + (D ? (hd + 18) * ed : 0), cao = 680 - by;
          if (cot) {
            khungHinh(p, bx, by, 812, 457, c, q => { q.g.scale(812 / 1280, 812 / 1280); m.hinh(q, s, T); });
            /* Dòng chú thích dưới hình: chưa có chữ thì khung cũng không hiện. */
            const duoi = (m.duoi ?? []).map(([khi, chu, het]) => [chu, luc(s, khi, .4) * (1 - (het === undefined ? 0 : luc(s, het, .25)))]).filter(d => d[1] > 0);
            if (duoi.length) p.at(0, 0, q => { q.rect(bx + 4, 582, 812, 100, "rgba(40,20,60,.12)", { r: 22 }); q.rect(bx, 576, 812, 100, "#ffffff", { r: 22 }); for (const [chu, k] of duoi) q.text(chu, bx + 406, 642, { size: 42, weight: 700, max: 770, alpha: k }); }, { alpha: Math.max(...duoi.map(d => d[1])) });
            bangChu(p, s, m.bang ?? [], { ...COT_LON, mucChu: c.ink, mucNho: mo(c.ink, .75), mucCu: mo(c.ink, .86) });
          } else {
            p.rect(bx + 5, by + 10, 772, cao, "rgba(40,20,60,.14)", { r: 30 }); p.rect(bx, by, 772, cao, "#ffffff", { r: 30 }); for (let j = 0; 66 + j * 60 < cao - 20; j++) p.rect(bx + 24, by + 66 + j * 60, 724, 2, "#eef2fa");
            if (D) { const size = coVua(p, m.bang, BANG.w, 680 - 118 - hd - 46, { lon: BANG.size }); bangChu(p, s, m.bang, { ...BANG, y: by + 26, size, ti: size / BANG.size }); } else bangChu(p, s, m.bang ?? [], BANG);
            /* Lúc chờ em làm bài, bảng còn trống thì nhắc em làm ra giấy. */
            if (D && m.hoi) { const kn = s.k(1, .4) * (1 - clamp((s.since(m.hoi) - 5) / .3)); if (kn > 0) { p.text("Bấm dừng, làm bài ra giấy", bx + 386, by + cao / 2 - 8, { size: 40, weight: 700, color: "#7b879f", alpha: kn }); p.text("Làm xong thì xem tiếp lời giải", bx + 386, by + cao / 2 + 44, { size: 32, weight: 600, color: "#7b879f", alpha: kn }); } }
            /* Hình vẽ theo khung 392 × 360; khung thấp hơn thì thu cả hình cho vừa. */
            const cf = Math.min(360, cao), f = cf / 360; if (m.hinh) khungHinh(p, 846, by, 392, cf, m.nenHinh ?? { light: sang(c.bg, .55), bg: sang(c.bg, .2) }, q => { if (f < 1) { q.g.translate(196 * (1 - f), 0); q.g.scale(f, f); } m.hinh(q, s, T); });
          }
          const lo = s.who === "hd" && /[?]$/.test(s.dong.find(l => T >= l.start && T < l.end)?.text ?? "") ? "lo" : "vui", rd = Math.min(.64, (hd - 14) / 212);
          if (D) deBai(p, D.phan, kd, KD);
          p.nguoi("co", mix(1042, 44 + 82, ed), mix(582, 100 + hd / 2, ed), mix(.98, rd, ed), T, { vong: toi(c.bg, .12), noi: s.say("hd"), nhin: mix(-.7, .7, ed), vui: lo });
          if (m.hoi) dongHoNghi(p, s, m.hoi, D ? { y: by + Math.min(360, cao) / 2 - 8, co: .78 } : {});
        },
      };
    }),
  };
}
/** Vòng đếm năm giây ở chỗ dừng cho học sinh tự làm. */
function dongHoNghi(p, s, khoa, { y = 280, co = 1 } = {}) { const u = s.since(khoa); if (u < 0 || u > 5.2) return; const k = pop(clamp(u / .3)) * clamp((5.2 - u) / .2); p.at(1042, y, q => { q.circle(4, 10, 118, "rgba(40,20,60,.18)"); q.circle(0, 0, 118, "#ffffff"); q.net(g => g.arc(0, 0, 98, -1.571, -1.571 + 6.283 * clamp(1 - u / 5)), M.do, 16); q.text(String(Math.max(1, Math.ceil(5 - u))), 0, 34, { size: 104, weight: 800, font: "Phudu" }); }, { scale: k * co }); }
/** Màn mở đầu: tên bài, ba việc sẽ làm được. */
export const moDau = (bai, ten, viec) => (p, s, c) => {
  p.chu(ten, 74, 226, s.k("ten", .7), { size: Math.min(104, 1500 / Math.max(12, ten.length) * 1.35), color: c.ink, align: "left" }); p.nhan_(`${bai}. Bài giảng`, 208, 76, s.k("ten", .4, .3), { size: 30 });
  viec.forEach(([khi, chu], i) => { const k = pop(luc(s, khi, .4)); if (k > 0) p.at(430, 346 + i * 116, q => { q.rect(-356 + 5, -44 + 8, 760, 92, "rgba(40,20,60,.13)", { r: 26 }); q.rect(-356, -44, 760, 92, "#ffffff", { r: 26 }); q.circle(-306, 2, 30, MAU[i]); q.text(i + 1, -306, 16, { size: 38, weight: 700, color: "#ffffff" }); q.text(chu, -256, 17, { size: 40, weight: 700, align: "left", max: 640 }); }, { scale: k }); });
  p.nguoi("co", 1062, 420, 1.62, s.T, { vong: "#ffd98a", noi: s.say("hd"), nhin: -.5 });
};
