"""Nghe lại bản phim đã trộn: tách tiếng từng câu, nhận dạng và so với lời viết. Câu nào nhạc hay tiếng động che mất lời sẽ hiện ra.
Dùng: python nghe-lai.py <thư mục công cụ> <timeline.json> <phim.mp4>"""
import json, subprocess, sys
from multiprocessing import get_context
import numpy as np
tools, path, film = sys.argv[1:4]; sys.argv = ["giong.py", tools, "", ""]
import giong
SR = giong.SR

def check(job):
    line, say, x = job; k = giong.VOICES[line["who"]][1]
    # đưa giọng nhân vật về cao độ gốc để máy nghe được như người
    if abs(k - 1) > .02: x = giong.resample_poly(x, round(100 * k), 100)
    heard = giong.hear(x); return line["id"], line["text"], heard, giong.distance(giong.words(say), giong.words(heard))
if __name__ == "__main__":
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", film, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    audio, tl, voices = np.frombuffer(raw, np.float32), json.load(open(path)), json.load(open(path.replace("timeline", "voices")))
    jobs = [(line, voices[line["id"]]["say"], audio[int(max(0, line["start"] - .05) * SR): int((line["end"] + .1) * SR)].astype(np.float64)) for line in tl["speech"]]
    with get_context("fork").Pool(4, giong.ears) as pool: rows = pool.map(check, jobs)
    bad = [r for r in rows if r[3] > .25]
    print(f"{tl['code']}: {len(rows)} câu, sai trung bình {np.mean([r[3] for r in rows]):.0%}, {len(bad)} câu cần nghe lại")
    for r in bad: print(f"  {r[3]:.2f} {r[0]} viết: {r[1]}\n        nghe: {r[2]}")
