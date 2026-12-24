/** Biến kịch bản thành trục thời gian: lời thoại, điểm dừng, tiếng động, phụ đề. */
import { C, H, W, clamp, pop, smooth } from "./hinh.mjs";
export const FPS = 24;
/** Khoảng im để lớp nghĩ khi chiếu thẳng tệp mp4. Trên web, phim nhảy qua khoảng này sau khi học sinh trả lời. */
export const THINK = 3;

export function speechOf(film) {
  return film.scenes.flatMap((scene, si) => scene.beats.filter(Array.isArray).map(([who, text, o = {}], li) => ({ id: `${film.code}-${si}-${li}`, who, text, say: o.say, rate: o.rate, k: o.k })));
}
export function compile(film, voices) {
  const speech = [], sfx = [], checkpoints = {}, music = [], scenes = [], asks = [];
  let T = 0;
  film.scenes.forEach((scene, si) => {
    const start = T, lines = [], cues = {};
    let at = start + (scene.lead ?? .5);
    for (const beat of scene.beats) {
      if (Array.isArray(beat)) {
        const [who, text, o = {}] = beat, id = `${film.code}-${si}-${lines.length}`, voice = voices[id];
        if (!voice) throw new Error(`Chưa có giọng cho câu ${id}`);
        at += o.before ?? 0;
        const line = { id, who, text, start: at, end: at + voice.seconds, env: voice.env, file: voice.file };
        lines.push(line); speech.push(line);
        at = o.cut ? line.end - o.cut : line.end + (o.gap ?? .42);
        continue;
      }
      if (beat.stop) {
        const last = lines.at(-1);
        checkpoints[beat.stop] = { at: at + .1, resume: at + .1 + THINK };
        asks.push({ text: beat.ask, from: last.start + .2, stop: at + .1, to: at + .1 + THINK });
        sfx.push(...[0, 1, 2].map(n => ({ name: "tich", at: at + .35 + n * .85, gain: .5 })));
        cues[beat.stop] = at + .1 + THINK; at += .1 + THINK + .15;
        continue;
      }
      const last = lines.at(-1), when = beat.on === undefined ? at : last.start + (last.end - last.start) * beat.on;
      if (beat.cue) cues[beat.cue] = when;
      if (beat.sfx) for (const name of [beat.sfx].flat()) sfx.push({ name, at: when + (beat.delay ?? 0), gain: beat.gain ?? 1 });
      at += beat.wait ?? 0;
    }
    T = at + (scene.tail ?? .4);
    scenes.push({ start, end: T, lines, cues });
    if (scene.music) music.push({ name: scene.music, start });
    if (si) sfx.push({ name: "luot", at: start - .2, gain: .35 });
  });
  music.forEach((m, i) => { m.end = music[i + 1]?.start ?? T; });
  return { code: film.code, seconds: T, scenes, speech, sfx, music, checkpoints, asks };
}

/** Trạng thái mà cảnh dùng để vẽ ở thời điểm T. */
function stateAt(scene, T) {
  const t = T - scene.start, NEVER = -99;
  const since = key => { const at = typeof key === "number" ? scene.lines[key]?.start : scene.cues[key]; return at === undefined ? NEVER : T - at; };
  const speaking = scene.lines.find(l => T >= l.start && T < l.end);
  return {
    t, T, d: scene.end - scene.start, left: scene.end - T, since, who: speaking?.who,
    after: i => (scene.lines[i] ? T - scene.lines[i].end : NEVER),
    k: (key, dur = .45, delay = 0) => clamp((since(key) - delay) / dur),
    on: (key, dur, delay) => smooth(clamp((since(key) - (delay ?? 0)) / (dur ?? .45))),
    /** Độ mở miệng của nhân vật. */
    say: who => { if (speaking?.who !== who) return 0; const env = speaking.env, i = Math.floor((T - speaking.start) * FPS); return clamp(env[Math.min(env.length - 1, i)] ?? 0); },
  };
}

export function drawFrame(p, film, tl, T) {
  const { g } = p, index = Math.max(0, tl.scenes.findIndex(s => T < s.end)), scene = film.scenes[index], s = stateAt(tl.scenes[index], T);
  g.setTransform(p.zoom, 0, 0, p.zoom, 0, 0); g.globalAlpha = 1;
  p.fill(scene.bg ?? C.paper);
  g.save();
  for (const name of scene.shake ?? []) { const a = s.since(name); if (a >= 0 && a < .45) { const f = (1 - a / .45) * 12; g.translate(Math.sin(a * 71) * f, Math.cos(a * 53) * f); } }
  scene.draw(p, s);
  g.restore();
  const ask = tl.asks.find(a => T >= a.from && T < a.to);
  if (ask) {
    const k = pop((T - ask.from) / .4) * (T > ask.to - .2 ? clamp((ask.to - T) / .2) : 1), lines = ask.text.split("\n"), h = 58 + lines.length * 44;
    p.at(W / 2, 28 + h / 2, q => {
      q.rect(-430, -h / 2 + 7, 860, h, "rgba(0,0,0,.28)", { r: 18 }); q.rect(-430, -h / 2, 860, h, C.gamma, { r: 18, line: C.ink, width: 5 });
      lines.forEach((l, i) => q.text(l, 0, -h / 2 + 52 + i * 44, { size: 35, weight: 700, max: 810 }));
      const wait = clamp((T - ask.stop) / (ask.to - ask.stop - .3));
      for (let i = 0; i < 3; i++) q.circle(-26 + i * 26, h / 2 - 20, 7, T > ask.stop && wait * 3 > i ? C.ink : "rgba(21,33,31,.25)");
    }, { scale: Math.max(.01, k) });
  }
  const edge = .24;
  if (s.t < edge && index) wipe(p, s.t / edge, false);
  if (s.left < edge && index < tl.scenes.length - 1) wipe(p, 1 - s.left / edge, true);
}
function wipe(p, k, closing) {
  const x = smooth(k) * (W + 90);
  if (closing) p.path([[-90, 0], [x - 90, 0], [x, H], [-90, H]], C.plate, { close: true });
  else p.path([[x - 90, 0], [W + 90, 0], [W + 90, H], [x, H]], C.plate, { close: true });
}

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
