"""Nhạc nền, tiếng động và trộn tiếng. Mọi âm thanh do đoạn mã này tự tổng hợp, không lấy từ nguồn có bản quyền.
Dùng: python am-thanh.py <timeline.json> <ra.wav>"""
import json, sys, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000
rng = np.random.default_rng(23)
def T(d): return np.arange(int(d * SR)) / SR
def f(midi): return 440 * 2 ** ((midi - 69) / 12)
def band(x, lo, hi):
    kind = "bandpass" if lo and hi else "lowpass" if hi else "highpass"
    return sosfilt(butter(2, [lo, hi] if lo and hi else hi or lo, kind, fs=SR, output="sos"), x)
def marimba(m, d=.7, v=1.): t = T(d); w = 2 * np.pi * f(m) * t; return v * (np.sin(w) * np.exp(-t * 6) + .28 * np.sin(3.93 * w) * np.exp(-t * 17) + .08 * np.sin(9.2 * w) * np.exp(-t * 40)) * np.minimum(1, t / .003)
def pizz(m, d=.45, v=1.): t = T(d); return v * sum(np.sin(2 * np.pi * f(m) * n * t) * np.exp(-t * (6 + 4 * n)) / n for n in range(1, 7)) * np.minimum(1, t / .002)
def pad(m, d, v=1.): t = T(d); a = np.minimum(1, t / .5) * np.minimum(1, (d - t) / .6); return v * a * sum(np.sin(2 * np.pi * f(m) * r * t + p) for r, p in ((1, 0), (1.004, 1), (.996, 2), (2, .5))) / 4
def bass(m, d=.5, v=1.): t = T(d); w = 2 * np.pi * f(m) * t; return v * (np.sin(w) + .35 * np.sin(2 * w)) * np.exp(-t * 3.2) * np.minimum(1, t / .006)
def kick(v=1.): t = T(.22); return v * np.sin(2 * np.pi * (48 * t + 70 / 28 * (1 - np.exp(-28 * t)))) * np.exp(-t * 17)
def hat(v=1.): t = T(.06); return v * band(rng.normal(size=len(t)), 7000, None) * np.exp(-t * 70)
def snap(v=1.): t = T(.12); return v * band(rng.normal(size=len(t)), 1200, 4200) * np.exp(-t * 38)
def put(track, at, x, gain=1., pan=0.):
    i = int(at * SR)
    if i >= track.shape[1] or i < 0: return
    x = x[: track.shape[1] - i]; track[0, i:i + len(x)] += x * gain * np.sqrt((1 - pan) / 2 + .0) * 1.414; track[1, i:i + len(x)] += x * gain * np.sqrt((1 + pan) / 2) * 1.414

MOODS = {  # nhịp, hợp âm (nốt gốc, ba nốt), thang âm cho giai điệu
    "vui": (108, [(48, (60, 64, 67)), (45, (57, 60, 64)), (41, (57, 60, 65)), (43, (59, 62, 67))], (72, 74, 76, 79, 81, 84)),
    "bi-an": (84, [(45, (57, 60, 64)), (41, (57, 60, 65)), (38, (57, 62, 65)), (40, (56, 59, 64))], (69, 71, 72, 76, 77, 81)),
    "hanh-dong": (138, [(38, (62, 65, 69)), (46, (62, 65, 70)), (41, (60, 65, 69)), (36, (60, 64, 67))], (74, 77, 79, 81, 84, 86)),
    "am-ap": (76, [(41, (60, 65, 69)), (48, (60, 64, 67)), (43, (59, 62, 67)), (45, (60, 64, 69))], (72, 74, 77, 79, 81, 84)),
}
def song(mood, seconds):
    bpm, chords, scale = MOODS[mood]; beat = 60 / bpm; out = np.zeros((2, int((seconds + 3) * SR))); r = np.random.default_rng(len(mood) * 7)
    motif = [(0, 0), (.75, 2), (1.5, 1), (2.5, 3)]; bars = int(seconds / (4 * beat)) + 1
    for bar in range(bars):
        at = bar * 4 * beat; root, triad = chords[bar % 4]; part = bar % 16
        if mood in ("bi-an", "am-ap"):
            for n in triad: put(out, at, pad(n, 4 * beat + .5, .11), pan=(n % 3 - 1) * .4)
        if mood == "vui":
            for b, n in ((0, root), (2, root + 7)): put(out, at + b * beat, bass(n, .45, .5))
            for b in range(4): put(out, at + (b + .5) * beat, marimba(triad[b % 3], .4, .22), pan=-.3); put(out, at + (b + .5) * beat, hat(.05), pan=.3)
            if part >= 4: put(out, at + 1 * beat, snap(.06)); put(out, at + 3 * beat, snap(.06))
        elif mood == "bi-an":
            for b in (0, 1.5, 2.5): put(out, at + b * beat, pizz(root + (0 if b != 1.5 else 7), .5, .3))
            for b in (1, 3): put(out, at + b * beat, pizz(triad[int(b) % 3], .3, .12), pan=.4)
        elif mood == "hanh-dong":
            for b in range(8): put(out, at + b * beat / 2, bass(root + (12 if b % 4 == 3 else 0), .22, .4)); put(out, at + b * beat / 2, hat(.07 if b % 2 else .04), pan=.3)
            for b in (0, 2): put(out, at + b * beat, kick(.5))
            for b in (1, 3): put(out, at + b * beat, snap(.16))
            for b in range(4): put(out, at + b * beat, marimba(triad[(b * 2) % 3] + 12, .3, .14), pan=-.4)
        else:
            put(out, at, bass(root, 1.2, .3))
            for b in (0, 1, 2, 3): put(out, at + b * beat, marimba(triad[b % 3], .9, .14), pan=-.3 + .2 * b)
        if part not in (0, 1, 7, 15):  # chừa chỗ nghỉ để nhạc không đè lời
            shift = [0, 1, 0, 2][(bar // 2) % 4]
            for b, d in motif if bar % 2 == 0 else motif[:2] + [(2, 4)]:
                if r.random() < .82: put(out, at + b * beat, marimba(scale[(d + shift) % len(scale)], .8, .2 if mood != "bi-an" else .12), pan=.25)
    return out[:, : int(seconds * SR)]

def sweep(a, b, d, decay=6, v=1.): t = T(d); return v * np.sin(2 * np.pi * np.cumsum(a * (b / a) ** (t / d)) / SR) * np.exp(-t * decay) * np.minimum(1, t / .004)
def noise(d, lo, hi, a=.01, v=1.): t = T(d); return v * band(rng.normal(size=len(t)), lo, hi) * np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) * 5 / d)
def join(*parts):
    n = max(int(at * SR) + len(x) for at, x in parts); out = np.zeros(n)
    for at, x in parts: i = int(at * SR); out[i:i + len(x)] += x
    return out
def clicks(times, v=.5): return join(*[(t, v * noise(.018, 1500, 6000, .001) * 2.4) for t in times])
SFX = {
    "pop": lambda: sweep(320, 980, .11, 12, .6), "bup": lambda: join((0, sweep(900, 120, .3, 9, .8)), (0, noise(.25, 300, 4000, .003, .7))), "nay": lambda: join((0, sweep(180, 420, .16, 6, .5)), (.12, sweep(420, 240, .22, 8, .4))),
    "tich": lambda: join((0, marimba(84, .12, .5)), (0, noise(.02, 2500, 7000, .001, .3))), "ding": lambda: join((0, marimba(88, 1.2, .5)), (.09, marimba(93, 1.4, .5))), "sai": lambda: join((0, sweep(240, 180, .22, 4, .5)), (.2, sweep(190, 130, .34, 5, .5))),
    "tada": lambda: join(*[(i * .085, marimba(n, 1.1, .45)) for i, n in enumerate((72, 76, 79, 84))]), "luot": lambda: noise(.42, 500, 3200, .16, .55), "vut": lambda: join((0, noise(.3, 900, 6000, .05, .6)), (0, sweep(500, 1500, .22, 8, .2))),
    "thinh": lambda: join((0, sweep(120, 46, .42, 8, 1.1)), (0, noise(.1, 100, 900, .002, .6))), "cua": lambda: join((0, noise(.32, 180, 1200, .12, .5)), (.34, sweep(130, 60, .22, 12, 1.0)), (.34, noise(.06, 200, 2500, .001, .7))),
    "trong": lambda: join(*[(i * .055, kick(.22 + .5 * i / 26) + 0) for i in range(26)], (1.48, marimba(76, 1.2, .5)), (1.48, kick(.9))), "lua": lambda: noise(1.4, 200, 1400, .3, .5), "bang": lambda: join(*[(i * .07, marimba(90 + (i * 5) % 9, .5, .16)) for i in range(9)]),
    "ep": lambda: join((0, sweep(90, 200, .7, 1.2, .4)), (.7, noise(.3, 800, 3000, .02, .4))), "bip": lambda: join((0, .3 * np.sin(2 * np.pi * 880 * T(.12))), (.2, .3 * np.sin(2 * np.pi * 880 * T(.12)))),
    "geiger": lambda: clicks(np.cumsum(np.random.default_rng(5).exponential(.11, 26))), "geiger-it": lambda: clicks(np.cumsum(np.random.default_rng(8).exponential(.5, 7))), "ran": lambda: clicks(np.cumsum(np.random.default_rng(9).exponential(.026, 190)), .22),
    "chay": lambda: join(*[(i * .13, noise(.03, 300, 1500, .002, .4)) for i in range(12)]), "coi": lambda: join((0, .25 * np.sin(2 * np.pi * (2100 * T(.5) + 3 * np.sin(2 * np.pi * 28 * T(.5)))) * np.minimum(1, (.5 - T(.5)) / .08))),
    "bao-dong": lambda: join(*[(i * .34, .22 * np.sign(np.sin(2 * np.pi * (620 if i % 2 else 820) * T(.3))) * np.minimum(1, (.3 - T(.3)) / .03)) for i in range(6)]), "nuoc": lambda: join(*[(i * .09, sweep(300 + 60 * (i % 4), 600 + 90 * (i % 3), .09, 18, .25)) for i in range(14)]), "dien": lambda: join((0, noise(.2, 1800, 8000, .002, .4)), (.1, sweep(90, 700, .5, 3, .25))),
    "mo-man": lambda: join((0, noise(1.6, 120, 900, 1.2, .5)), (.25, sweep(70, 45, .8, 3, .9)), *[(.5 + i * .16, marimba(n, 1.6, .3)) for i, n in enumerate((57, 64, 69, 72, 76))]),
    "can": lambda: join((0, noise(.05, 500, 3000, .001, .6)), (.05, sweep(160, 90, .25, 10, .6))), "cham": lambda: marimba(67, .5, .35), "len": lambda: join(*[(i * .07, marimba(n, .4, .3)) for i, n in enumerate((67, 69, 72, 74, 76))]), "mua": lambda: noise(3.2, 600, 5000, .8, .16),
}
def smooth_gain(active, up=.09, down=.4):
    step = SR // 100; a = active[::step].astype(float); y = np.zeros_like(a); s = 0.
    for i, x in enumerate(a): s += (x - s) * (1 - np.exp(-.01 / (up if x > s else down))); y[i] = s
    return np.interp(np.arange(len(active)), np.arange(len(y)) * step, y)

def main(path, target):
    tl = json.load(open(path)); n = int((tl["seconds"] + .2) * SR); voice, music, fx = np.zeros((2, n)), np.zeros((2, n)), np.zeros((2, n)); talking = np.zeros(n)
    for s in tl["speech"]:
        w = wave.open(s["file"]); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; put(voice, s["start"], x); talking[int(s["start"] * SR): int(s["end"] * SR)] = 1
    for m in tl["music"]:
        d = m["end"] - m["start"]
        if d <= .5 or m["name"] not in MOODS: continue
        x = song(m["name"], d); fade = np.minimum(1, np.minimum(np.arange(x.shape[1]) / (.5 * SR), (x.shape[1] - np.arange(x.shape[1])) / (.7 * SR))); i = int(m["start"] * SR); x = (x * fade)[:, : n - i]; music[:, i:i + x.shape[1]] += x
    for e in tl["sfx"]: put(fx, e["at"], SFX[e["name"]](), .55 * e["gain"])
    for a in tl["asks"]: talking[int(a["stop"] * SR): int(a["to"] * SR)] = .9
    room = noise(.5, 300, 5000, .002) ; room /= np.sqrt(np.sum(room ** 2)); wet = np.stack([fftconvolve(c, room)[:n] for c in fx + .5 * music]) * .12
    out = voice + fx + wet + music * (.62 - .43 * smooth_gain(talking)); out = np.tanh(out * 1.05)
    w = wave.open(target, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out.T * 30000).astype(np.int16).tobytes()); w.close()
if __name__ == "__main__": main(*sys.argv[1:3])
