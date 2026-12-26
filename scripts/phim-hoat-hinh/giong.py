"""Đọc lời thoại bằng giọng tổng hợp ZeroTTS (giấy phép MIT). Mỗi câu đọc liền một hơi, đọc sao giữ vậy: không kéo giãn cao độ hay nhịp sau khi đọc,
vì chính khâu ấy làm giọng méo và giả. Muốn câu biểu cảm hơn thì sửa chữ và dấu câu trong kịch bản, máy đọc theo dấu câu.
Cách chọn bản đọc:
  1. Mỗi câu đọc vài lần, máy nhận dạng nghe lại, bỏ những bản đọc sai hay nuốt chữ.
  2. Câu hào hứng, ngạc nhiên, câu hỏi (cx: hao, sung, hoi) lấy bản lên xuống nhiều nhất; câu thường lấy bản ở giữa; câu nhỏ giọng, chậm rãi (bi, cham) lấy bản thong thả nhất.
  3. Nhân vật tí hon hay khổng lồ thì phát nhanh hoặc chậm hơn một chút như quay băng, tiếng cao lên hay trầm xuống mà không méo.
Dùng: python giong.py <thư mục công cụ> <lines.json> <thư mục ra>. GIONG_KE đổi giọng người kể."""
import glob, hashlib, json, logging, os, re, sys, unicodedata, warnings
import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt

warnings.filterwarnings("ignore"); logging.disable(logging.WARNING)
TOOLS, LINES, OUT = sys.argv[1:4]
SR, FPS, TRIES = 48000, 30, int(os.environ.get("TRIES", 3))
KE = os.environ.get("GIONG_KE", "giahuy")
# Tám giọng có sẵn của ZeroTTS. Nhân vật dùng một giọng, hoặc pha hai giọng để ra một giọng mới không trùng ai; số cuối là nửa cung nâng lên hay hạ xuống.
VOICES = {
    "ke": ({KE: 1}, 0), "tt": ({"tiendat": 1}, 0), "bec": ({"huuduc": 1}, 0), "ruth": ({"huuduc": .6, "quangminh": .4}, 0), "ein": ({"huuduc": .7, "tiendat": .3}, .4),
    "bi": ({"hamy": 1}, .9), "no": ({"hamy": .5, "maichi": .5}, 1.4), "p": ({"hamy": .7, "tiendat": .3}, 1.1), "p2": ({"tiendat": .7, "hamy": .3}, 1.6), "an": ({"tiendat": 1}, 1), "be": ({"hamy": .8, "maichi": .2}, 2.6), "ga": ({"baotrang": .6, "maichi": .4}, 0),
    "u": ({"huuduc": 1}, -1.8), "fe": ({"quangminh": 1}, -.5), "ks": ({"quangminh": 1}, 0), "bs": ({"baotrang": 1}, 0), "hs": ({"maichi": 1}, .8), "xoai": ({"hamy": .55, "tiendat": .45}, 1.3), "vk": ({"hamy": .8, "tiendat": .2}, 3.6),
    "c14": ({"kimoanh": .6, "hamy": .4}, .5), "da": ({"huuduc": 1}, -2.4), "con": ({"hamy": .7, "maichi": .3}, 3.2),
}
# to nhỏ theo cảm xúc (dB) và cách chọn bản đọc
FEEL = {"": (0, "giua"), "hao": (1, "cao"), "sung": (1.8, "cao"), "hoi": (.4, "cao"), "bi": (-2, "cham"), "cham": (.4, "cham")}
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
    from zerotts import ZeroTTS
    tts = ZeroTTS.from_pretrained("zeroweight-ai/ZeroTTS"); assert tts.sample_rate == SR; ears()
def ears():
    """Mở phần nghe, dùng cho cả nghe-lai.py. Bộ nghe nhanh soát trước; câu nào nghe chưa khớp thì hỏi thêm Whisper, vì nó nghe đúng thuật ngữ nước ngoài."""
    global rec, strong
    import sherpa_onnx
    a = glob.glob(f"{TOOLS}/tts/asr/*/")[0]; f = lambda p: sorted(glob.glob(a + p))[0]
    rec = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f("encoder*.onnx"), decoder=f("decoder*.onnx"), joiner=f("joiner*.onnx"), tokens=f("tokens.txt"), num_threads=2, sample_rate=16000, feature_dim=80)
    w = glob.glob(f"{TOOLS}/tts/whisper/*encoder.int8.onnx")
    strong = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=w[0], decoder=w[0].replace("encoder", "decoder"), tokens=glob.glob(f"{TOOLS}/tts/whisper/*tokens.txt")[0], language="vi", task="transcribe", num_threads=4) if w else None
def blend(mix):
    """Pha nhiều giọng có sẵn theo tỉ lệ. Giọng pha không phải giọng của người nào."""
    return next(iter(mix)) if len(mix) == 1 else sum(np.asarray(tts.load_voice(n).emb, dtype=np.float32) * k for n, k in mix.items())
def hear(x, who=None):
    y = resample_poly(x, 1, 3); y = y / max(1e-6, np.abs(y).max()) * .8; who = who or rec
    st = who.create_stream(); st.accept_waveform(16000, np.concatenate([np.zeros(4800), y, np.zeros(4800)]).astype(np.float32))
    if who is not rec: st.set_option("max_tokens_per_second", "14")
    who.decode_stream(st); return st.result.text.lower()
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
def tape(x, semitones):
    """Phát nhanh hoặc chậm hơn như quay băng: cao độ và nhịp đổi cùng nhau, âm sắc tự nhiên."""
    if not semitones: return x
    down = 1000; up = round(down / 2 ** (semitones / 12)); return resample_poly(x, up, down)
def takes_of(text, voice, n, seed):
    want, takes = words(text), []
    for i in range(n + 2):
        np.random.seed(seed + i * 101); x = tidy(np.asarray(tts.synthesize(text, voice=voice), dtype=np.float64).reshape(-1))
        if len(x) < SR * .25: continue
        heard = hear(x); err = distance(want, words(heard))
        if err > .05 and strong:
            again = hear(x, strong); other = distance(want, words(again)); heard, err = (again, other) if other < err else (heard, err)
        takes.append({"err": err, "tune": melody(x), "len": len(x) / SR, "heard": heard, "x": x})
        if i + 1 >= n and min(t["err"] for t in takes) < .1: break
    return takes
def choose(takes, how):
    clear = min(t["err"] for t in takes); good = [t for t in takes if t["err"] <= clear + .02]; usual = float(np.median([t["len"] for t in takes])); good = [t for t in good if .8 * usual < t["len"] < 1.3 * usual] or good
    good.sort(key=lambda t: t["tune"] if how != "cham" else t["len"])
    return good[len(good) // 2] if how == "giua" else good[-1]
def make(line):
    mix, semi = VOICES[line["who"]]; gain, how = FEEL[line.get("cx") or ""]; say = line.get("say") or line["text"]
    raw = hashlib.sha1(json.dumps([sorted(mix.items()), say, how, "zero-1"], ensure_ascii=False).encode()).hexdigest()[:16]; wav, meta = f"{OUT}/tho/{raw}.wav", f"{OUT}/tho/{raw}.json"
    if not os.path.exists(meta):
        os.makedirs(f"{OUT}/tho", exist_ok=True); best = choose(takes_of(say, blend(mix), TRIES if len(words(say)) > 3 else TRIES + 1, int(raw[:6], 16)), how)
        sf.write(wav, best["x"], SR, subtype="PCM_16"); json.dump({"err": round(best["err"], 3), "tune": round(best["tune"], 1), "heard": best["heard"], "say": say}, open(meta, "w"), ensure_ascii=False)
    info = json.load(open(meta)); x = tape(sf.read(wav)[0], semi); x = sosfilt(butter(2, 60, "highpass", fs=SR, output="sos"), x)
    active = x[np.abs(x) > .02]; x *= .1 * 10 ** (gain / 20) / max(1e-4, np.sqrt(np.mean(active ** 2))); top = np.abs(x).max(); x = x * min(1, .92 / top)
    edge = SR // 200; x[:edge] *= np.linspace(0, 1, edge); x[-edge:] *= np.linspace(1, 0, edge)
    out = f"{OUT}/{hashlib.sha1(json.dumps([raw, semi, gain]).encode()).hexdigest()[:16]}.wav"; sf.write(out, x, SR, subtype="PCM_16")
    step = SR // FPS; env = [float(np.sqrt(np.mean(x[i:i + step] ** 2))) for i in range(0, len(x), step)]; high = np.percentile(env, 92) or 1
    return {"file": out, "seconds": len(x) / SR, "env": [round(min(1, e / high), 2) for e in env], **info}

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); lines = json.load(open(LINES)); result = {}; boot()
    for i, line in enumerate(lines, 1):
        result[line["id"]] = make(line)
        if i % 10 == 0: print(f"  {i}/{len(lines)} câu", flush=True)
    json.dump(result, open(f"{OUT}/voices.json", "w"), ensure_ascii=False)
    print(f"{len(lines)} câu, {sum(v['seconds'] for v in result.values()):.0f} giây lời")
    for line in lines:
        v = result[line["id"]]
        if v["err"] > .15: print(f"  {v['err']:.2f} {line['id']} đọc: {v['say']}\n        nghe: {v['heard']}")
