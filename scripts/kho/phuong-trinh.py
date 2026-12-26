"""Tính năng lượng toả ra của từng phương trình trong phuong-trinh.txt từ bảng khối lượng nguyên tử AME2020. Chạy cùng môi trường với hat-nhan.py."""
import json, os, re
import radioactivedecay as rd, periodictable as pt
HERE = os.path.dirname(os.path.abspath(__file__)); ME, U = 0.000548579909, 931.49410; T, D = "⁰¹²³⁴⁵⁶⁷⁸⁹", "₀₁₂₃₄₅₆₇₈₉"
# Hạt nhân sống rất ngắn không có trong hai gói trên: khối lượng nguyên tử AME2020 (amu).
THEM = {"Sn-138": 137.940860, "Zr-103": 102.927191, "Kr-92": 91.926173, "I-138": 137.922726, "Kr-95": 94.939711, "Cs-144": 143.932077, "Rb-90": 89.914798, "Y-95": 94.912820}
so = lambda t, b: int("".join(str(b.index(c)) for c in t))
def khoi(kh, a):
    if kh == "n": return 1.008664916
    ten = f"{kh}-{a}"
    if ten in THEM: return THEM[ten]
    try: return float(rd.Nuclide(ten).atomic_mass)
    except Exception: return float(getattr(pt, kh)[a].mass)
ra = {}
for dong in open(f"{HERE}/nguon/phuong-trinh.txt", encoding="utf8"):
    if dong.startswith("#") or not dong.strip(): continue
    pt_ = dong.split("|")[1].strip(); trai, phai = pt_.split(" → "); q = 0
    for ve, dau in ((trai, 1), (phai, -1)):
        for h in ve.split(" + "):
            m = re.match(r"(?:(\d+) )?([⁰¹²³⁴⁵⁶⁷⁸⁹]+)(₋?)([₀₁₂₃₄₅₆₇₈₉]+)([A-Za-z]+)$", h.strip())
            if not m or m[5] == "e": continue
            q += dau * int(m[1] or 1) * khoi(m[5], so(m[2], T))
    if "⁰₁e" in phai: q -= 2 * ME  # khối lượng nguyên tử đã gồm electron: phân rã β⁺ mất thêm hai electron
    ra[pt_] = round(q * U, 2)
json.dump(ra, open(f"{HERE}/nguon/phuong-trinh.json", "w", encoding="utf8"), ensure_ascii=False, indent=0)
for k, v in ra.items(): print(f"{v:8.2f}  {k}")
