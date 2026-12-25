"""Đọc lời thoại bằng giọng tổng hợp VieNeu-TTS v3 Turbo (Apache 2.0), mỗi nhân vật một giọng có sẵn của mô hình.
Cách làm cho giọng có cảm xúc:
  1. Mỗi giọng tự đọc vài câu, chọn bản lên xuống nhiều nhất, nới cao độ và nhịp rồi dùng chính bản ấy làm mẫu cách đọc cho các câu sau.
  2. Mỗi câu đọc ba lần, nghe lại bằng máy nhận dạng, giữ bản đọc đúng và lên xuống nhiều nhất.
  3. Chỉnh thêm theo cảm xúc ghi trong kịch bản (cx): hao, sung, hoi, bi, cham.
Đích đến là nhịp và độ lên xuống đo được ở các video bài giảng hay: khoảng 3,6 tiếng mỗi giây kể cả chỗ nghỉ, lên xuống hơn 13 nửa cung.
Dùng: python giong.py <thư mục công cụ> <lines.json> <thư mục ra>"""
import glob, hashlib, json, logging, os, re, sys, unicodedata, warnings
from multiprocessing import get_context
import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt

warnings.filterwarnings("ignore"); logging.disable(logging.WARNING)
TOOLS, LINES, OUT = sys.argv[1:4]
SR, FPS, TRIES, JOBS = 48000, 30, int(os.environ.get("TRIES", 3)), int(os.environ.get("JOBS", 2))
# giọng có sẵn của VieNeu, nâng cao độ (nửa cung), nhịp (lớn hơn 1 là nhanh hơn)
VOICES = {
    "ke": ("Hải Đăng", 0, 1), "tt": ("Quốc Tuấn", 0, 1.06), "bec": ("Thiện Minh", 0, 1.06), "ruth": ("Thanh Bình", 0, 1.08), "ein": ("Xuân Vĩnh", 0, 1.05),
    "bi": ("Trúc Ly", 1.6, 1.04), "no": ("Thùy Dung", 1.6, 1.04), "p": ("Ngọc Trân", 1.2, 1.04), "p2": ("Quang Sơn", .8, 1.04), "an": ("Adam bựa", .6, 1.05), "be": ("Ngọc Huyền", 2.4, 1.08), "ga": ("Mai Anh", 0, 1.04),
    "u": ("Đức Trí", -1.2, 1.1), "fe": ("Thái Sơn", 0, 1.1), "ks": ("Minh Đức", 0, 1.08), "bs": ("Quỳnh Anh", 0, 1.05), "hs": ("Ngọc Linh", 1, 1.06), "xoai": ("Mỹ Duyên", 1.6, 1.12), "vk": ("Đoan Trang", 3.8, 1.06),
    "c14": ("Kim Thanh", .5, 1.12), "da": ("Minh Triết", -2.4, 1), "con": ("Trúc Ly", 3.4, 1.02),
}
# cảm xúc: nới lên xuống, nâng cao độ (nửa cung), nhịp đích (tiếng mỗi giây trong câu), to nhỏ (dB), vút lên ở cuối câu (nửa cung)
FEEL = {"": (1.06, 0, 4.4, 0, 0), "hao": (1.14, 1, 4.5, 1.2, 0), "sung": (1.24, 2, 4.6, 2.2, 0), "hoi": (1.12, .8, 4.3, .6, 1.4), "bi": (1.02, -1, 4, -2.2, 0), "cham": (1.08, -.4, 4, .8, 0)}
WARM = ["Chào các em! Hôm nay thầy trò mình cùng làm một thí nghiệm rất nổi tiếng nha.", "Ủa, sao hầu hết đi thẳng băng vậy? Mà khoan! Có một hạt bật ngược trở lại kìa!"]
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
def lively(x, k=1., up=0., tempo=1., rise=0.):
    """Nới cao độ quanh mức giữa, nâng hoặc hạ, đổi nhịp. Mỗi vế câu lệch cao độ một chút như người nói thật. Thanh điệu giữ nguyên dáng."""
    import parselmouth
    from parselmouth.praat import call
    s = parselmouth.Sound(x, SR); m = call(s, "To Manipulation", .01, 75, 520); t = call(m, "Extract pitch tier"); n = call(t, "Get number of points")
    if n < 5: return x
    pts = [(call(t, "Get time from index", i), call(t, "Get value at index", i)) for i in range(1, n + 1)]; mid = float(np.median([np.log(v) for _, v in pts])); part, last, out = 0, pts[0][0], []
    for a, v in pts:
        if a - last > .16: part += 1
        last = a; tail = max(0., 1 - (pts[-1][0] - a) / .34); out.append((a, float(np.exp(mid + (np.log(v) - mid) * k + (up + (.7, -.6, .3, -.4)[part % 4] + rise * tail) * np.log(2) / 12))))
    call(t, "Remove points between", 0, s.duration)
    for a, v in out: call(t, "Add point", a, v)
    call([t, m], "Replace pitch tier"); d = call("Create DurationTier", "d", 0, s.duration); call(d, "Add point", 0, 1 / tempo); call([d, m], "Replace duration tier")
    return np.asarray(call(m, "Get resynthesis (overlap-add)").values[0], dtype=np.float64)
def takes_of(text, n, **how):
    want, takes = words(text), []
    for i in range(n + 2):
        x = tidy(np.asarray(tts.infer(text, **how), dtype=np.float64).reshape(-1)); heard = hear(x); takes.append((distance(want, words(heard)), melody(x), len(x) / SR, heard, x))
        if i + 1 >= n and min(t[0] for t in takes) < .1: break
    clear = min(t[0] for t in takes); usual = float(np.median([t[2] for t in takes]))
    return max((t for t in takes if t[0] <= clear + .025 and t[2] < usual * 1.3), key=lambda t: t[1], default=min(takes, key=lambda t: t[0])), len(takes)
def warm(name):
    """Mẫu cách đọc hào hứng của từng giọng, làm một lần rồi dùng lại."""
    ref = f"{OUT}/mau/{name}.wav"
    if not os.path.exists(ref):
        os.makedirs(f"{OUT}/mau", exist_ok=True); gap = np.zeros(int(.2 * SR)); x = np.concatenate([y for l in WARM for y in (takes_of(l, 3, voice=name, temperature=.95)[0][4], gap)]); x = lively(x, 1.32, 1.1, 1.1); sf.write(ref + ".tam.wav", x / np.abs(x).max() * .8, SR); os.replace(ref + ".tam.wav", ref)
    return ref
def raw(name, say, n):
    """Bản đọc được chọn, chưa chỉnh. Giữ lại để đổi cảm xúc hay nhịp mà không phải đọc lại từ đầu."""
    key = hashlib.sha1(json.dumps([name, say, "tho-1"]).encode()).hexdigest()[:16]; wav, meta = f"{OUT}/tho/{key}.wav", f"{OUT}/tho/{key}.json"
    if not os.path.exists(meta):
        os.makedirs(f"{OUT}/tho", exist_ok=True); (err, _, _, heard, x), tries = takes_of(say, n, ref_audio=warm(name), denoise=False, temperature=.95)
        sf.write(wav, x, SR, subtype="PCM_16"); json.dump({"err": round(err, 3), "heard": heard, "tries": tries, "say": say, "voice": name}, open(meta, "w"), ensure_ascii=False)
    return sf.read(wav)[0], json.load(open(meta))
def make(line):
    name, up, quick = VOICES[line["who"]]; k, lift, pace, gain, rise = FEEL[line.get("cx") or ""]; say = line.get("say") or line["text"]; pace = pace * quick / (line.get("rate") or 1)
    key = hashlib.sha1(json.dumps([name, say, up, round(pace, 3), k, lift, gain, rise, "chinh-2"]).encode()).hexdigest()[:16]; wav, meta = f"{OUT}/{key}.wav", f"{OUT}/{key}.json"
    if not os.path.exists(meta):
        x, info = raw(name, say, TRIES if line["who"] == "ke" else max(2, TRIES - 1)); tempo = float(np.clip(pace / (len(words(say)) / (len(x) / SR)), .84, 1.2))
        x = sosfilt(butter(2, 70, "highpass", fs=SR, output="sos"), lively(x, k, up + lift, tempo, rise))
        active = x[np.abs(x) > .02]; x *= .11 * 10 ** (gain / 20) / max(1e-4, np.sqrt(np.mean(active ** 2))); x = np.tanh(x * 1.15) / 1.15
        edge = SR // 200; x[:edge] *= np.linspace(0, 1, edge); x[-edge:] *= np.linspace(1, 0, edge)
        sf.write(wav, np.clip(x, -1, 1), SR, subtype="PCM_16")
        step = SR // FPS; env = [float(np.sqrt(np.mean(x[i:i + step] ** 2))) for i in range(0, len(x), step)]; top = np.percentile(env, 92) or 1
        json.dump({"file": wav, "seconds": len(x) / SR, "env": [round(min(1, e / top), 2) for e in env], "err": info["err"], "tune": round(melody(x), 1), "tempo": round(tempo, 2), "say": say, "heard": info["heard"]}, open(meta, "w"), ensure_ascii=False)
    return line["id"], json.load(open(meta))

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); lines = json.load(open(LINES)); result = {}
    with get_context("spawn").Pool(JOBS, boot) as pool:
        list(pool.imap_unordered(warm, sorted({VOICES[l["who"]][0] for l in lines})))
        for i, (key, value) in enumerate(pool.imap_unordered(make, lines), 1):
            result[key] = value
            if i % 10 == 0: print(f"  {i}/{len(lines)} câu", flush=True)
    json.dump(result, open(f"{OUT}/voices.json", "w"), ensure_ascii=False)
    print(f"{len(lines)} câu, {sum(v['seconds'] for v in result.values()):.0f} giây lời")
    for line in lines:
        v = result[line["id"]]
        if v["err"] > .15: print(f"  {v['err']:.2f} {line['id']} đọc: {v['say']}\n        nghe: {v['heard']}")
