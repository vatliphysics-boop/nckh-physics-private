/** Biến kịch bản thành trục thời gian: lời thoại, điểm dừng, tiếng động, phụ đề. */
import { H, M, NEN, W, clamp, mix, out, pop, smooth } from "./khoi.mjs";
import { de, vietDe, xepDe } from "./de-bai.mjs";
export const FPS = 30;
/** Khoảng im để lớp nghĩ khi chiếu thẳng tệp mp4. Trên web, phim nhảy qua khoảng này sau khi học sinh trả lời. */
export const THINK = 3;

export function speechOf(film) {
  return film.scenes.flatMap((scene, si) => scene.beats.filter(Array.isArray).map(([who, text, o = {}], li) => ({ id: `${film.code}-${si}-${li}`, who, text, say: o.say, rate: o.rate, cx: o.cx })));
}
export function compile(film, voices) {
  const speech = [], sfx = [], checkpoints = {}, music = [], scenes = [], asks = [];
  let T = 0;
  film.scenes.forEach((scene, si) => {
    const start = T, lines = [], cues = {};
    let at = start + (scene.lead ?? .4);
    for (const beat of scene.beats) {
      if (Array.isArray(beat)) {
        const [who, text, o = {}] = beat, id = `${film.code}-${si}-${lines.length}`, voice = voices[id];
        if (!voice) throw new Error(`Chưa có giọng cho câu ${id}`);
        at += o.before ?? 0;
        const line = { id, who, text, start: at, end: at + voice.seconds, env: voice.env, file: voice.file };
        lines.push(line); speech.push(line);
        at = o.cut ? line.end - o.cut : line.end + (o.gap ?? .24);
        continue;
      }
      if (beat.stop) {
        const last = lines.at(-1);
        checkpoints[beat.stop] = { at: at + .1, resume: at + .1 + THINK };
        /* Thẻ hiện từ câu cuối. Đề dài thì ghi tu để thẻ hiện từ câu nêu dữ kiện, hoặc som để hiện sớm hơn mấy giây cho kịp đọc. rong: bề rộng tối đa của chữ. thu: thu cảnh nhỏ lại khi thẻ che mất hình. */
        asks.push({ text: beat.ask, rong: beat.rong, thu: beat.thu, from: lines.at(beat.tu ?? -1).start + .2 - (beat.som ?? 0), stop: at + .1, to: at + .1 + THINK });
        sfx.push(...[0, 1, 2].map(n => ({ name: "tich", at: at + .35 + n * .85, gain: .5 })));
        cues[beat.stop] = at + .1 + THINK; at += .1 + THINK + .15;
        continue;
      }
      const last = lines.at(-1), when = beat.on === undefined ? at : last.start + (last.end - last.start) * beat.on;
      if (beat.cue) cues[beat.cue] = when;
      if (beat.sfx) for (const name of [beat.sfx].flat()) sfx.push({ name, at: when + (beat.delay ?? 0), gain: beat.gain ?? 1 });
      at += beat.wait ?? 0;
    }
    T = at + (scene.tail ?? .35);
    scenes.push({ start, end: T, lines, cues });
    if (scene.music) music.push({ name: scene.music, start });
    if (si) sfx.push({ name: "luot", at: start - .2, gain: .35 });
  });
  music.forEach((m, i) => { m.end = music[i + 1]?.start ?? T; });
  return { code: film.code, seconds: T, scenes, speech, sfx, music, checkpoints, asks };
}

/** Trạng thái mà cảnh dùng để vẽ ở thời điểm T. */
export function stateAt(scene, T) {
  const t = T - scene.start, NEVER = -99;
  const since = key => { const at = typeof key === "number" ? scene.lines[key]?.start : scene.cues[key]; return at === undefined ? NEVER : T - at; };
  const speaking = scene.lines.find(l => T >= l.start && T < l.end);
  return {
    t, T, dong: scene.lines, d: scene.end - scene.start, left: scene.end - T, since, who: speaking?.who,
    after: i => (scene.lines[i] ? T - scene.lines[i].end : NEVER),
    k: (key, dur = .45, delay = 0) => clamp((since(key) - delay) / dur),
    on: (key, dur, delay) => smooth(clamp((since(key) - (delay ?? 0)) / (dur ?? .45))),
    /** Độ mở miệng của nhân vật. */
    say: who => { if (speaking?.who !== who) return 0; const env = speaking.env, i = Math.floor((T - speaking.start) * FPS); return clamp(env[Math.min(env.length - 1, i)] ?? 0); },
  };
}

export function drawFrame(p, film, tl, T) {
  const { g } = p, index = Math.max(0, tl.scenes.findIndex(s => T < s.end)), scene = film.scenes[index], s = stateAt(tl.scenes[index], T), nen = x => x?.nen ?? film.nen ?? NEN.vang, c = nen(scene);
  g.setTransform(p.zoom, 0, 0, p.zoom, 0, 0); g.globalAlpha = 1;
  g.save();
  for (const name of scene.shake ?? []) { const a = s.since(name); if (a >= 0 && a < .45) { const f = (1 - a / .45) * 13; g.translate(Math.sin(a * 71) * f, Math.cos(a * 53) * f); } }
  if (!scene.tuNen) p.nen(c, T, index + 1);
  const ask = tl.asks.find(a => T >= a.from && T < a.to), thu = ask?.thu ? mix(1, ask.thu, smooth(clamp((T - ask.from) / .5)) * smooth(clamp((ask.to - T) / .4))) : 1;
  if (thu < 1) { g.translate(W / 2, H); g.scale(thu, thu); g.translate(-W / 2, -H); }
  scene.draw(p, s, c);
  g.restore();
  if (ask) theHoi(p, ask, T);
  const edge = .3;
  if (s.t < edge && index) quet(p, s.t / edge, false, c);
  if (s.left < edge && index < tl.scenes.length - 1) quet(p, 1 - s.left / edge, true, nen(film.scenes[index + 1]));
}
const DE = new Map(), doiDe = chu => { if (!DE.has(chu)) DE.set(chu, de(chu)); return DE.get(chu); };
/** Thẻ câu hỏi ở điểm dừng: ghi trọn câu hỏi kèm dữ kiện, có vòng đếm thời gian nghĩ. Thẻ rộng vừa bằng dòng dài nhất. */
function theHoi(p, ask, T) {
  const k = pop((T - ask.from) / .4) * (T > ask.to - .2 ? clamp((ask.to - T) / .2) : 1), xep = xepDe(p, doiDe(ask.text), { size: 34, max: ask.rong ?? 960 }), w = xep.rong + 164, h = Math.max(116, xep.cao + 34), wait = clamp((T - ask.stop) / (ask.to - ask.stop - .3));
  p.at(W / 2, 22 + h / 2, q => {
    q.rect(-w / 2 + 5, -h / 2 + 12, w, h, "rgba(40,20,60,.2)", { r: 24 }); q.rect(-w / 2, -h / 2, w, h, "#ffffff", { r: 24 });
    q.circle(-w / 2 + 66, 0, 38, q.doc(0, -38, 0, 38, ["#ffd86b", "#ffb21f"])); q.text("?", -w / 2 + 66, 19, { size: 54, weight: 700, color: "#ffffff" }); if (T > ask.stop) q.net(g => g.arc(-w / 2 + 66, 0, 46, -1.571, -1.571 + 6.283 * (1 - wait)), M.do, 6);
    vietDe(q, xep, -w / 2 + 132, -xep.cao / 2);
  }, { scale: Math.max(.01, k) });
}
/** Chuyển cảnh: hai lớp màu lượn sóng quét ngang, lớp sau mang màu nền của cảnh kế tiếp. */
function quet(p, k, dong, c) {
  const lop = (e, color) => { const x = mix(W + 160, -260, smooth(e)); p.hinh(g => { if (dong) { g.moveTo(x + 130, -10); g.bezierCurveTo(x - 60, H * .3, x + 170, H * .62, x + 20, H + 10); g.lineTo(W * 1.4, H + 10); g.lineTo(W * 1.4, -10); } else { g.moveTo(x + 130, -10); g.bezierCurveTo(x - 60, H * .3, x + 170, H * .62, x + 20, H + 10); g.lineTo(-400, H + 10); g.lineTo(-400, -10); } g.closePath(); }, color); };
  if (dong) { lop(clamp(k * 1.35), c.deep); lop(clamp(k * 1.35 - .35), c.bg); } else { lop(clamp(k * 1.35 - .35), c.deep); lop(clamp(k * 1.35), c.bg); }
}
void out;

/** Phụ đề: câu dài tách ở dấu câu để mỗi lần hiện không quá hai dòng. */
export function captions(tl) {
  const stamp = x => { const h = Math.floor(x / 3600), m = Math.floor(x / 60) % 60, s = x % 60; return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${s.toFixed(3).padStart(6, "0")}`; };
  const cues = tl.speech.flatMap(line => {
    const parts = [];
    for (const piece of line.text.split(/(?<=[.!?…:;,])\s+/)) { const last = parts.at(-1); if (last && (last + " " + piece).length <= 78) parts[parts.length - 1] = `${last} ${piece}`; else parts.push(piece); }
    const total = parts.reduce((n, x) => n + x.length, 0); let at = line.start;
    return parts.map(text => { const from = at; at += (line.end - line.start) * text.length / total; return { from, to: at, text }; });
  });
  return `WEBVTT\n\n${cues.map((c, i) => `${i + 1}\n${stamp(c.from)} --> ${stamp(c.to)}\n${c.text}`).join("\n\n")}\n`;
}
