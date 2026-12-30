"""Tính năng lượng toả ra của từng phương trình trong phuong-trinh.txt từ bảng khối lượng nguyên tử AME2020. Chạy: pip install --no-deps pynucastro; python scripts/kho/phuong-trinh.py  → ghi scripts/kho/nguon/phuong-trinh.json"""
import json, os, re
import importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ME, U = 0.000548579909, 931.49410; T, D = "⁰¹²³⁴⁵⁶⁷⁸⁹", "₀₁₂₃₄₅₆₇₈₉"
# Độ dôi khối lượng (MeV) của mọi hạt nhân: AME2020, chép nguyên trong gói pynucastro.
BANG = {}
for dong in open(os.path.join(os.path.dirname(importlib.util.find_spec("pynucastro").origin), "nucdata/AtomicMassEvaluation/mass_excess2020.txt"), encoding="utf8"):
    c = dong.split()
    if len(c) == 3 and c[0].isdigit(): BANG[int(c[0]), int(c[1])] = float(c[2])
so = lambda t, b: int("".join(str(b.index(c)) for c in t))
ra = {}
for dong in open(f"{HERE}/nguon/phuong-trinh.txt", encoding="utf8"):
    if dong.startswith("#") or not dong.strip(): continue
    pt_ = dong.split("|")[1].strip(); trai, phai = pt_.split(" → "); q = 0
    for ve, dau in ((trai, 1), (phai, -1)):
        for h in ve.split(" + "):
            m = re.match(r"(?:(\d+) )?([⁰¹²³⁴⁵⁶⁷⁸⁹]+)(₋?)([₀₁₂₃₄₅₆₇₈₉]+)([A-Za-z]+)$", h.strip())
            if not m or m[5] == "e": continue
            q += dau * int(m[1] or 1) * BANG[so(m[2], T), so(m[4], D)]
    if "⁰₁e" in phai: q -= 2 * ME * U  # khối lượng nguyên tử đã gồm electron: phân rã β⁺ mất thêm hai electron
    ra[pt_] = round(q, 2)
json.dump(ra, open(f"{HERE}/nguon/phuong-trinh.json", "w", encoding="utf8"), ensure_ascii=False, indent=0)
for k, v in ra.items(): print(f"{v:8.2f}  {k}")
