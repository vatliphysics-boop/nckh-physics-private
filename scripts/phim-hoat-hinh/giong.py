"""Đọc lời thoại bằng giọng tự nhiên VieNeu-TTS v3 Turbo (Apache 2.0), mỗi nhân vật một giọng.
Mỗi câu đọc nhiều lần, nghe lại bằng máy nhận dạng rồi giữ bản rõ nhất và có nhấn nhá nhất.
Dùng: python giong.py <thư mục công cụ> <lines.json> <thư mục ra>"""
import glob, hashlib, json, logging, os, re, subprocess, sys, tempfile, unicodedata, warnings
from multiprocessing import get_context
import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt

warnings.filterwarnings("ignore"); logging.disable(logging.WARNING)
TOOLS, LINES, OUT = sys.argv[1:4]
SR, FPS, TRIES, JOBS = 48000, 24, int(os.environ.get("TRIES", 2)), int(os.environ.get("JOBS", 2))
# giọng có sẵn của VieNeu, cao độ (lớn hơn 1 là cao hơn, nghe trẻ hơn), nhịp (lớn hơn 1 là nhanh hơn)
VOICES = {
    "ke": ("Thái Sơn", 1, 1), "tt": ("Hải Đăng", 1, 1), "bec": ("Thiện Minh", 1, 1), "ruth": ("Thanh Bình", 1, 1.03), "ein": ("Xuân Vĩnh", 1, 1),
    "bi": ("Trúc Ly", 1.1, 1), "no": ("Thùy Dung", 1.1, 1), "p": ("Ngọc Trân", 1.07, 1), "p2": ("Quang Sơn", 1.05, 1), "an": ("Hải Đăng", .95, 1), "be": ("Ngọc Huyền", 1.15, 1.06), "ga": ("Mai Anh", 1, 1),
    "u": ("Đức Trí", .93, 1.08), "fe": ("Quốc Tuấn", 1, 1), "ks": ("Minh Đức", 1, 1.05), "bs": ("Quỳnh Anh", 1, 1), "hs": ("Ngọc Linh", 1.06, 1.05), "xoai": ("Mỹ Duyên", 1.1, 1.1), "vk": ("Đoan Trang", 1.25, 1.05),
    "c14": ("Kim Thanh", 1.03, 1.12), "da": ("Minh Triết", .87, .97), "con": ("Trúc Ly", 1.22, 1),
}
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
def words(text):
    """Chữ để so với bản nghe lại: đổi số thành lời, bỏ dấu câu, thống nhất vài cách viết."""
    s = unicodedata.normalize("NFC", text.lower())
    s = re.sub(r"(\d+),(\d+)", lambda m: number(int(m[1])) + " phẩy " + " ".join(DIGITS[int(c)] for c in m[2]), s)
    s = re.sub(r"\d{1,3}(?: \d{3})+", lambda m: number(int(m[0].replace(" ", ""))), s)
    s = re.sub(r"\d+", lambda m: " " + number(int(m[0])) + " ", s); s = re.sub(r"[^\w\s]", " ", s)
    swap = {"kỳ": "kì", "lý": "lí", "mỹ": "mĩ", "kỹ": "kĩ", "tỷ": "tỉ", "ngàn": "nghìn", "linh": "lẻ", "tư": "bốn"}
    return [swap.get(w, w) for w in s.split()]
def distance(a, b):
    a, b = " ".join(a), " ".join(b); row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        prev, row[0] = row[0], i
        for j, y in enumerate(b, 1): prev, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, prev + (x != y))
    return row[-1] / max(1, len(a))

def boot():
    global tts
    from vieneu import Vieneu
    tts = Vieneu(threads=max(1, (os.cpu_count() or 4) // JOBS)); ears()
def ears():
    """Chỉ mở phần nghe, dùng cho nghe-lai.py."""
    global rec
    import sherpa_onnx
    a = glob.glob(f"{TOOLS}/tts/asr/*/")[0]; f = lambda p: sorted(glob.glob(a + p))[0]
    rec = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f("encoder*.onnx"), decoder=f("decoder*.onnx"), joiner=f("joiner*.onnx"), tokens=f("tokens.txt"), num_threads=1, sample_rate=16000, feature_dim=80)
def hear(x):
    y = resample_poly(x, 1, 3); y = y / max(1e-6, np.abs(y).max()) * .8
    st = rec.create_stream(); st.accept_waveform(16000, np.concatenate([np.zeros(4800), y, np.zeros(4800)]).astype(np.float32)); rec.decode_stream(st); return st.result.text.lower()
def melody(x):
    """Độ lên xuống của giọng, tính bằng nửa cung. Đọc đều đều thì số này nhỏ."""
    y, out = resample_poly(x, 1, 3), []
    for i in range(0, len(y) - 800, 320):
        w = y[i:i + 800] * np.hanning(800)
        if np.sqrt(np.mean(w ** 2)) < .012: continue
        c = np.correlate(w, w, "full")[799:]; k = 40 + int(np.argmax(c[40:213]))
        if c[k] > .45 * c[0]: out.append(12 * np.log2(16000 / k / 100))
    return float(np.percentile(out, 90) - np.percentile(out, 10)) if len(out) > 8 else 0.
def tidy(x):
    """Bỏ khoảng lặng hai đầu, rút khoảng lặng quá dài ở giữa câu còn 0,45 giây."""
    x = x / max(1e-6, np.abs(x).max()) * .85; size = SR // 100; loud = np.array([np.abs(x[i:i + size]).max() > .02 for i in range(0, len(x), size)]); on = np.where(loud)[0]
    if not len(on): return x
    keep, quiet = [], 0
    for i in range(max(0, on[0] - 3), min(len(loud), on[-1] + 9)):
        quiet = 0 if loud[i] else quiet + 1
        if quiet <= 45: keep.append(x[i * size:(i + 1) * size])
    return np.concatenate(keep)
def shift(x, k, tempo):
    if abs(k - 1) < .005 and abs(tempo - 1) < .005: return x
    with tempfile.TemporaryDirectory() as d:
        sf.write(f"{d}/a.wav", x, SR, subtype="PCM_24"); subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", f"{d}/a.wav", "-af", f"rubberband=pitch={k}:tempo={tempo}:pitchq=quality:formant=shifted", "-ar", str(SR), f"{d}/b.wav"], check=True)
        return sf.read(f"{d}/b.wav")[0]
def make(line):
    name, k, tempo = VOICES[line["who"]]; k, tempo = line.get("k") or k, tempo / (line.get("rate") or 1)
    say = line.get("say") or line["text"]; key = hashlib.sha1(json.dumps([name, say, k, round(tempo, 3), "vieneu-1"]).encode()).hexdigest()[:16]
    wav, meta = f"{OUT}/{key}.wav", f"{OUT}/{key}.json"
    if not os.path.exists(meta):
        want, takes = words(say), []
        for n in range(TRIES + 1):
            x = tidy(np.asarray(tts.infer(say, voice=name, temperature=.8 if line["who"] == "ke" else .9), dtype=np.float64).reshape(-1)); heard = hear(x)
            takes.append((distance(want, words(heard)), melody(x), len(x) / SR, heard, x))
            if n + 1 >= TRIES and min(t[0] for t in takes) < .1: break
        clear = min(t[0] for t in takes); usual = float(np.median([t[2] for t in takes]))
        err, tune, _, heard, x = max((t for t in takes if t[0] <= clear + .025 and t[2] < usual * 1.35), key=lambda t: t[1], default=min(takes, key=lambda t: t[0]))
        x = sosfilt(butter(2, 70, "highpass", fs=SR, output="sos"), shift(x, k, tempo))
        active = x[np.abs(x) > .02]; x *= .11 / max(1e-4, np.sqrt(np.mean(active ** 2))); x = np.tanh(x * 1.15) / 1.15
        edge = SR // 200; x[:edge] *= np.linspace(0, 1, edge); x[-edge:] *= np.linspace(1, 0, edge)
        sf.write(wav, np.clip(x, -1, 1), SR, subtype="PCM_16")
        step = SR // FPS; env = [float(np.sqrt(np.mean(x[i:i + step] ** 2))) for i in range(0, len(x), step)]; top = np.percentile(env, 92) or 1
        json.dump({"file": wav, "seconds": len(x) / SR, "env": [round(min(1, e / top), 2) for e in env], "err": round(err, 3), "tune": round(tune, 1), "tries": len(takes), "say": say, "heard": heard}, open(meta, "w"), ensure_ascii=False)
    return line["id"], json.load(open(meta))

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); lines = json.load(open(LINES)); result = {}
    with get_context("spawn").Pool(JOBS, boot) as pool:
        for i, (key, value) in enumerate(pool.imap_unordered(make, lines), 1):
            result[key] = value
            if i % 10 == 0: print(f"  {i}/{len(lines)} câu", flush=True)
    json.dump(result, open(f"{OUT}/voices.json", "w"), ensure_ascii=False)
    print(f"{len(lines)} câu, {sum(v['seconds'] for v in result.values()):.0f} giây lời")
    for line in lines:
        v = result[line["id"]]
        if v["err"] > .15: print(f"  {v['err']:.2f} {line['id']} đọc: {v['say']}\n        nghe: {v['heard']}")
