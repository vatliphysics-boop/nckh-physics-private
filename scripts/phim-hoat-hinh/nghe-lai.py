"""Nghe lại bản phim đã trộn: tách tiếng từng câu, nhận dạng và so với lời viết. Câu nào nhạc hay tiếng động che mất lời sẽ hiện ra.
Dùng: python nghe-lai.py <thư mục công cụ> <timeline.json> <phim.mp4>"""
import json, subprocess, sys
from multiprocessing import Pool
import numpy as np
tools, path, film = sys.argv[1:4]; sys.argv = ["giong.py", f"{tools}/tts", "", ""]
import giong
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", film, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
audio, tl = np.frombuffer(raw, np.float32), json.load(open(path)); voices = json.load(open(path.replace("timeline", "voices")))
def boot():
    giong.boot()
def check(line):
    x = audio[int((line["start"] - .05) * 16000): int((line["end"] + .1) * 16000)].astype(np.float64); k = giong.VOICES[line["who"]][0]
    # đưa giọng nhân vật về cao độ gốc để máy nghe được như người
    if abs(k - 1) > .02: x = giong.resample_poly(x, round(100 * k), 100)
    heard = giong.hear(x, 16000); return line["id"], line["text"], heard.lower(), giong.distance(giong.plain(voices[line["id"]]["say"]), giong.plain(heard))
if __name__ == "__main__":
    with Pool(4, boot) as pool: rows = pool.map(check, tl["speech"])
    bad = [r for r in rows if r[3] > .25]
    print(f"{tl['code']}: {len(rows)} câu, sai trung bình {np.mean([r[3] for r in rows]):.0%}, {len(bad)} câu cần nghe lại")
    for r in bad: print(f"  {r[3]:.2f} {r[0]} viết: {r[1]}\n        nghe: {r[2]}")
