"""Thu lời thoại cho phim bằng mô hình giọng nói mở VoxCPM2 (giấy phép Apache-2.0).
  1. Mỗi câu có một sắc thái (cx trong kịch bản). Bảng SAC_THAI đổi sắc thái thành lời đạo diễn, độ sôi nổi mong muốn và mức to nhỏ.
  2. Mỗi vai có một bộ mẫu giọng trong thư mục giong-mau: lúc bình thường, lúc hào hứng, sửng sốt, thì thầm, buồn, trêu, nghiêm. Mẫu do máy tạo từ lời tả, không phải giọng của người nào.
  3. Mỗi câu đọc bốn lượt. Máy nghe lại, chấm đúng chữ, đúng người, đúng cảm xúc, tự nhiên, lên xuống, rồi giữ lượt hợp nhất. Không kéo giãn tiếng sau khi đọc vì làm vậy giọng méo.
Dùng: python giong.py <thư mục công cụ> <lines.json> <thư mục ra>. Câu đã thu thì lấy lại, nên dừng giữa chừng rồi chạy tiếp được."""
import glob, hashlib, json, logging, os, re, sys, unicodedata, warnings
import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt

warnings.filterwarnings("ignore"); logging.disable(logging.WARNING)
TOOLS, LINES, OUT = sys.argv[1:4]
HERE = os.path.dirname(os.path.abspath(__file__))
SR, FPS, TAKES = 48000, 30, int(os.environ.get("TAKES", 4))
# sắc thái: (lời đạo diễn, độ sôi nổi mong muốn 0–1, to nhỏ dB, bộ mẫu, nhịp tối thiểu tiếng/giây). Mô hình hiểu lời đạo diễn tiếng Trung chắc nhất, nghĩa tiếng Việt ghi bên cạnh.
SAC_THAI = {
    "ke": ("生动亲切，语速较快，像给朋友讲故事", 0.64, 0, "goc", 3.9),  # kể chuyện cho bạn bè, sinh động
    "mo": ("像电影开场一样，引人入胜，充满悬念", 0.62, 0, "goc", 3.4),  # mở đầu câu chuyện, gợi tò mò
    "hao": ("兴奋热情，带着笑意，语速较快", 0.76, 1, "hao", 3.9),  # hào hứng, mỉm cười
    "sung": ("震惊不已，难以置信，声音很大", 0.86, 1.8, "sung", 3.9),  # sửng sốt, không tin nổi
    "hoang": ("惊慌失措，大声尖叫", 0.92, 1.8, "sung", 3.9),  # hoảng hốt, hét lên
    "bi": ("神秘低沉，压低声音，充满悬念", 0.42, -2, "bi", 0),  # bí ẩn, hạ giọng
    "hoi": ("好奇俏皮，语速较快，像在考观众，语调上扬", 0.68, 0.4, "treu", 3.9),  # đố người nghe, tinh nghịch
    "nga": ("恍然大悟，惊喜激动，语速较快", 0.78, 1, "hao", 3.9),  # vỡ lẽ, vui sướng
    "reo": ("欢呼胜利，兴奋激动，声音响亮", 0.86, 1.5, "hao", 3.9),  # reo mừng
    "khoe": ("骄傲得意，炫耀的语气，语速较快", 0.74, 0.8, "hao", 3.9),  # khoe khoang, đắc ý
    "treu": ("俏皮调侃，坏笑着说，语速较快", 0.66, 0.4, "treu", 3.9),  # trêu chọc
    "buc": ("烦躁恼火，大声抱怨", 0.74, 1, "sung", 3.9),  # bực bội, càu nhàu
    "buon": ("悲伤失落，叹气", 0.36, -1, "buon", 0),  # buồn, thở dài
    "lo": ("担心紧张，声音发抖", 0.6, 0, "buon", 3.9),  # lo lắng, run run
    "ngo": ("困惑不解，犹犹豫豫", 0.56, 0, "treu", 3.9),  # ngơ ngác
    "gap": ("急促紧张，语速很快，气氛越来越紧张", 0.82, 1, "hao", 3.9),  # gấp gáp, căng thẳng
    "cham": ("字字强调，铿锵有力，重点突出", 0.58, 0.4, "nghiem", 3.4),  # nhấn từng ý
    "nghiem": ("严肃郑重，关切地警告", 0.52, 0, "nghiem", 0),  # nghiêm túc, cảnh báo
    "kinh": ("惊叹不已，充满敬畏，语调起伏很大", 0.64, 0, "hao", 3.9),  # trầm trồ, ngỡ ngàng
    "am": ("温暖真诚，微笑着说，语速自然流畅", 0.52, 0, "goc", 3.9),  # ấm áp, chân thành
    "moi": ("热情邀请，满怀期待，语速较快", 0.7, 0.6, "hao", 3.9),  # mời gọi, mong gặp lại
    "ra": ("命令的语气，大声下令", 0.84, 1.5, "sung", 3.9),  # ra lệnh thật to
    "goi": ("大声呼喊朋友，欢快活泼", 0.84, 1.2, "hao", 3.9),  # gọi to, rủ bạn
    "cai": ("委屈地大声辩解，快要哭了", 0.8, 1, "sung", 3.9),  # cãi, ấm ức sắp khóc
    "phao": ("松了一口气，咯咯地笑", 0.7, 0.6, "treu", 3.9),  # thở phào, khúc khích
    "thach": ("满不在乎，调皮挑衅", 0.72, 0.8, "treu", 3.9),  # bất cần, thách thức
    "mc": ("体育解说员，激情澎湃，语速飞快", 0.9, 1.4, "hao", 3.9),  # bình luận viên thể thao
    "chi": ("温柔耐心，吐字清晰，像老师微笑着慢慢指导", 0.52, 0, "goc", 0),  # chỉ dẫn từng bước, dịu dàng, rõ chữ
    "diem": ("从容淡定，自信优雅", 0.45, 0, "nghiem", 0),  # điềm đạm, tự tin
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

D = None
def boot():
    """Mở mô hình mất hơn một phút, nên chỉ mở khi có câu mới phải thu."""
    global D, K
    if D: return
    import giamkhao as K, maydoc as D
    D.boot(f"{TOOLS}/voxcpm/model"); K.boot(f"{TOOLS}/voxcpm/giam-khao"); ears()
def ears():
    """Mở phần nghe, dùng cho cả nghe-lai.py. Bộ nghe nhanh soát trước; câu nào nghe chưa khớp thì hỏi thêm Whisper, vì nó nghe đúng thuật ngữ nước ngoài."""
    global rec, strong
    import sherpa_onnx
    a = glob.glob(f"{TOOLS}/tts/asr/*/")[0]; f = lambda p: sorted(glob.glob(a + p))[0]
    rec = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f("encoder*.onnx"), decoder=f("decoder*.onnx"), joiner=f("joiner*.onnx"), tokens=f("tokens.txt"), num_threads=2, sample_rate=16000, feature_dim=80)
    w = glob.glob(f"{TOOLS}/tts/whisper/*encoder.int8.onnx")
    strong = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=w[0], decoder=w[0].replace("encoder", "decoder"), tokens=glob.glob(f"{TOOLS}/tts/whisper/*tokens.txt")[0], language="vi", task="transcribe", num_threads=4) if w else None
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
def drop_stray(x):
    """Máy đọc đôi khi thêm một tiếng lạc rất ngắn sau khi đã dứt câu. Tiếng cuối ngắn hơn 0,2 giây mà cách phần lời hơn 0,35 giây thì cắt bỏ."""
    size = SR // 100; loud = [np.abs(x[i:i + size]).max() > .02 for i in range(0, len(x), size)]; end = max((i for i, on in enumerate(loud) if on), default=0); i = end
    while i > 0 and any(loud[max(0, i - 6):i]): i -= 1
    j = i - 1
    while j > 0 and not loud[j]: j -= 1
    return x[:min(len(x), (j + 9) * size)] if j > 20 and end - i < 20 and i - j > 35 else x
def sample_of(who, mood):
    """Mẫu giọng của vai theo cảm xúc; vai nào không có mẫu riêng cho cảm xúc ấy thì dùng mẫu thường."""
    own = f"{HERE}/giong-mau/{who}-{mood}.flac"; return own if mood != "goc" and os.path.exists(own) else f"{HERE}/giong-mau/{who}.flac"
prints = {}
def print_of(who):
    if who not in prints: x, sr = sf.read(f"{HERE}/giong-mau/{who}.flac"); prints[who] = K.who(x if sr == 16000 else resample_poly(x, 16000, sr))
    return prints[who]
def judge(x, text, who, whole):
    want, heard = words(text), hear(x); err = distance(want, words(heard))
    if err > .04 and strong:
        again = hear(x, strong); other = distance(want, words(again)); heard, err = (again, other) if other < err else (heard, err)
    return {**K.judge(resample_poly(x, 1, 3), print_of(who)), "err": round(err, 3), "heard": heard, "tune": round(melody(x), 1), "pace": round(len(want) / (len(x) / SR), 2), "whole": whole}
def fault(t, aim, pace):
    """Điểm trừ của một lượt đọc, càng thấp càng hợp."""
    return 6 * max(0, t["err"] - .03) + 1.3 * abs(t["soi"] - aim) + 1.2 * max(0, .7 - t["giong"]) + .34 * max(0, 3.4 - t["that"]) - .012 * min(14, t["tune"]) + .35 * max(0, pace - t["pace"]) + (0 if t["whole"] else 3)
def make(line):
    how, aim, gain, mood, pace = SAC_THAI[line.get("cx") or "ke"]; say = line.get("say") or line["text"]; voice = sample_of(line["who"], mood)
    raw = hashlib.sha1(json.dumps([say, how, hashlib.sha1(open(voice, "rb").read()).hexdigest(), "vox-1"], ensure_ascii=False).encode()).hexdigest()[:16]; wav, meta = f"{OUT}/tho/{raw}.wav", f"{OUT}/tho/{raw}.json"
    if not os.path.exists(meta):
        boot(); os.makedirs(f"{OUT}/tho", exist_ok=True); takes = []
        for turn in range(2):  # lượt nào cũng đọc sai chữ thì thu thêm một mẻ nữa
            for x, whole in D.read(say, how, voice, TAKES, int(raw[:6], 16) + turn): x = tidy(x); takes.append((judge(x, say, line["who"], whole), x))
            if min(t["err"] for t, _ in takes) < .1: break
        best, x = min(takes, key=lambda p: fault(p[0], aim, pace)); sf.write(wav, x, SR, subtype="PCM_16"); json.dump({**best, "say": say}, open(meta, "w"), ensure_ascii=False)
    info = json.load(open(meta)); x = sosfilt(butter(2, 60, "highpass", fs=SR, output="sos"), drop_stray(sf.read(wav)[0]))
    active = x[np.abs(x) > .02]; x *= .1 * 10 ** (gain / 20) / max(1e-4, np.sqrt(np.mean(active ** 2))); x *= min(1, .92 / np.abs(x).max())
    edge = SR // 200; x[:edge] *= np.linspace(0, 1, edge); x[-edge:] *= np.linspace(1, 0, edge)
    out = f"{OUT}/{hashlib.sha1(json.dumps([raw, gain]).encode()).hexdigest()[:16]}.wav"; sf.write(out, x, SR, subtype="PCM_16")
    step = SR // FPS; env = [float(np.sqrt(np.mean(x[i:i + step] ** 2))) for i in range(0, len(x), step)]; high = np.percentile(env, 92) or 1
    return {"file": out, "seconds": len(x) / SR, "env": [round(min(1, e / high), 2) for e in env], **info}

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); lines = json.load(open(LINES)); result = {}
    for i, line in enumerate(lines, 1):
        result[line["id"]] = make(line)
        if i % 10 == 0: print(f"  {i}/{len(lines)} câu", flush=True)
    json.dump(result, open(f"{OUT}/voices.json", "w"), ensure_ascii=False)
    mean = lambda k: np.mean([v[k] for v in result.values()])
    print(f"{len(lines)} câu, {sum(v['seconds'] for v in result.values()):.0f} giây lời; sôi nổi {mean('soi'):.2f}, tự nhiên {mean('that'):.2f}, lên xuống {mean('tune'):.1f} nửa cung")
    for line in lines:
        v = result[line["id"]]
        if v["err"] > .12: print(f"  {v['err']:.2f} {line['id']} đọc: {v['say']}\n        nghe: {v['heard']}")
