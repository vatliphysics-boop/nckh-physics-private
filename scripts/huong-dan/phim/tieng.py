"""Ghép lời đọc và tiếng bấm chuột của phim hướng dẫn. python tieng.py <tieng.json> <ra.wav>"""
import json, sys
import numpy as np
import soundfile as sf
SR = 48000
d = json.load(open(sys.argv[1])); x = np.zeros(int(d["tong"] * SR) + SR)
for file, t in d["loi"]:
    y, _ = sf.read(file); i = int(t * SR); x[i:i + len(y)] += y
n = int(.03 * SR); k = np.arange(n) / SR; tach = np.sin(2 * np.pi * 1900 * k) * np.exp(-k * 210) * .3 + np.sin(2 * np.pi * 760 * k) * np.exp(-k * 160) * .22  # một tiếng tách ngắn
for t in d["bam"]:
    i = int(t * SR); x[i:i + n] += tach
sf.write(sys.argv[2], np.clip(x, -1, 1), SR, subtype="PCM_16")
