"""Đọc lời thoại bằng giọng tổng hợp VAIS-1000 (Piper, CC BY 4.0) rồi nghe lại bằng máy nhận dạng để chọn bản rõ nhất.
Dùng: python giong.py <thư mục công cụ> <lines.json> <thư mục ra>"""
import glob, hashlib, json, os, re, sys, unicodedata, warnings, wave
from multiprocessing import Pool
import numpy as np
from scipy.signal import resample_poly, butter, sosfilt

warnings.filterwarnings("ignore")
TOOLS, LINES, OUT = sys.argv[1:4]
SR, FPS, TRIES = 48000, 24, int(os.environ.get("TRIES", 4))
# cao độ (k > 1 là cao hơn) và nhịp đọc của từng nhân vật
VOICES = {"ke": (1.0, 1.27), "bi": (1.27, 1.04), "no": (1.36, 1.0), "p": (1.2, 1.0), "an": (.86, 1.05), "be": (1.42, .95), "ga": (1.12, .98), "bec": (.78, 1.08), "ruth": (.76, 1.06), "ein": (.82, 1.1),
          "tt": (.84, 1.06), "u": (.72, 1.08), "fe": (.9, 1.06), "ks": (.8, 1.02), "bs": (1.08, 1.06), "xoai": (1.3, 1.02), "da": (.66, 1.12), "con": (1.5, 1.0), "c14": (1.24, 1.04), "vk": (1.6, .95), "hs": (1.12, 1.05), "p2": (1.1, 1.0)}
WORDS = [("becquerel", "béc cơ ren"), ("rutherford", "rơ dơ pho"), ("geiger", "gai gơ"), ("einstein", "anh xtanh"), ("manchester", "man chét tơ"), ("henri", "hăng ri"), ("ernest", "ơ nét"), ("paris", "pa ri"), ("wilson", "uyn xơn"),
         ("electronvolt", "e lếch tron vôn"), ("electron", "e lếch tron"), ("neutron", "nơ trông"), ("proton", "prô tông"), ("positron", "pô di trông"), ("nucleon", "nu cờ lê ôn"), ("uranium", "u ra ni um"), ("helium", "hê li um"), ("hydrogen", "hi đrô"), ("cobalt", "cô ban"),
         ("alpha", "an pha"), ("beta", "bê ta"), ("gamma", "ga ma"), ("lambda", "lam đa"), ("delta", "đen ta"), ("milimét", "mi li mét"), ("centimét", "xen ti mét"), ("mega", "mê ga"), ("robot", "rô bốt"), ("tua-bin", "tua bin"), ("iodine", "ai ốt"), ("kali", "ka li"), ("dna", "a đê en"), ("marsden", "mác đần"), ("technetium 99m", "tếch nê ti um chín mươi chín em"), ("thorium", "tho ri um"), ("carbonic", "các bô ních"), ("x-quang", "ích quang")]
DIGITS = "không một hai ba bốn năm sáu bảy tám chín".split()

def under1000(n, full):
    h, r = divmod(n, 100); t, u = divmod(r, 10); out = []
    if h or full: out += [DIGITS[h], "trăm"]
    if t == 0:
        if u: out += (["lẻ"] if h or full else []) + [DIGITS[u]]
    elif t == 1: out += ["mười"] + ([] if u == 0 else ["lăm" if u == 5 else DIGITS[u]])
    else: out += [DIGITS[t], "mươi"] + ([] if u == 0 else ["mốt" if u == 1 else "lăm" if u == 5 else DIGITS[u]])
    return out
def number(n):
    if n == 0: return "không"
    out, full = [], False
    for unit, name in ((10**9, "tỉ"), (10**6, "triệu"), (1000, "nghìn"), (1, "")):
        q, n = divmod(n, unit)
        if q: out += under1000(q, full) + ([name] if name else []); full = True
    return " ".join(out)
def spoken(text):
    s = text.lower()
    for a, b in WORDS: s = s.replace(a, b)
    s = re.sub(r"(\d+),(\d+)", lambda m: number(int(m[1])) + " phẩy " + " ".join(DIGITS[int(c)] for c in m[2]), s)
    s = re.sub(r"\d{1,3}(?: \d{3})+", lambda m: number(int(m[0].replace(" ", ""))), s)
    s = re.sub(r"\d+", lambda m: number(int(m[0])), s)
    return s
def plain(s):
    s = unicodedata.normalize("NFC", s.lower()); s = re.sub(r"[^\w\s]", " ", s)
    swap = {"kỳ": "kì", "lý": "lí", "mỹ": "mĩ", "kỹ": "kĩ", "tỷ": "tỉ", "ty": "ti", "ngàn": "nghìn", "linh": "lẻ", "sy": "si", "hy": "hi"}
    return [swap.get(w, w) for w in s.split()]
def distance(a, b):
    a, b = " ".join(a), " ".join(b); row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        prev, row[0] = row[0], i
        for j, y in enumerate(b, 1): prev, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, prev + (x != y))
    return row[-1] / max(1, len(a))

def boot():
    global voice, rec, Config
    from piper import PiperVoice, SynthesisConfig
    import sherpa_onnx
    Config = SynthesisConfig
    voice = PiperVoice.load(glob.glob(f"{TOOLS}/m1/*/*.onnx")[0])
    a = glob.glob(f"{TOOLS}/asr/*/")[0]; f = lambda p: sorted(glob.glob(a + p))[0]
    rec = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f("encoder*.onnx"), decoder=f("decoder*.onnx"), joiner=f("joiner*.onnx"), tokens=f("tokens.txt"), num_threads=1, sample_rate=16000, feature_dim=80)
def hear(x, sr):
    y = resample_poly(x, 320, 441) if sr == 22050 else x
    st = rec.create_stream(); st.accept_waveform(16000, np.concatenate([np.zeros(4800), y, np.zeros(4800)]).astype(np.float32)); rec.decode_stream(st); return st.result.text
def trim(x, sr):
    loud = np.where(np.abs(x) > .012)[0]
    return x if not len(loud) else x[max(0, loud[0] - int(.03 * sr)): loud[-1] + int(.07 * sr)]
def make(line):
    k0, rate0 = VOICES[line["who"]]; k, rate = line.get("k") or k0, rate0 * (line.get("rate") or 1)
    say = line.get("say") or spoken(line["text"])
    key = hashlib.sha1(json.dumps([say, k, round(rate, 3), "v5"]).encode()).hexdigest()[:16]
    wav, meta = f"{OUT}/{key}.wav", f"{OUT}/{key}.json"
    if not os.path.exists(meta):
        best = None
        for _ in range(TRIES):
            chunks, sr = [], voice.config.sample_rate
            for c in voice.synthesize(say, Config(length_scale=rate * k, noise_scale=.62, noise_w_scale=.8)): chunks += [trim(c.audio_float_array.astype(np.float64), sr), np.zeros(int(.3 * k * sr))]
            x = np.concatenate(chunks[:-1]); heard = hear(x, sr); err = distance(plain(say), plain(heard))
            if best is None or err < best[0]: best = (err, x, heard)
            if err < .05: break
        err, x, heard = best
        x = resample_poly(x, 480, round(220.5 * k)); x = sosfilt(butter(2, 70, "highpass", fs=SR, output="sos"), x)
        active = x[np.abs(x) > .02]; x *= .11 / max(1e-4, np.sqrt(np.mean(active ** 2))); x = np.tanh(x * 1.15) / 1.15
        w = wave.open(wav, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
        step = SR // FPS; env = [float(np.sqrt(np.mean(x[i:i + step] ** 2))) for i in range(0, len(x), step)]; top = np.percentile(env, 92) or 1
        json.dump({"file": wav, "seconds": len(x) / SR, "env": [round(min(1, e / top), 2) for e in env], "err": round(err, 3), "say": say, "heard": heard.lower()}, open(meta, "w"), ensure_ascii=False)
    return line["id"], json.load(open(meta))

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); lines = json.load(open(LINES))
    with Pool(4, boot) as pool: result = dict(pool.imap_unordered(make, lines))
    json.dump(result, open(f"{OUT}/voices.json", "w"), ensure_ascii=False)
    print(f"{len(lines)} câu, {sum(v['seconds'] for v in result.values()):.0f} giây lời")
    for line in lines:
        v = result[line["id"]]
        if v["err"] > .12: print(f"  {v['err']:.2f} {line['id']} đọc: {v['say']}\n        nghe: {v['heard']}")
