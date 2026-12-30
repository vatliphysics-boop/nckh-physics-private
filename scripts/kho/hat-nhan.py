"""Lấy số liệu cho bộ thẻ hạt nhân từ bảng chuẩn, không gõ tay.
Khối lượng nguyên tử: AME2020. Chu kì bán rã, loại phân rã: NUBASE2020 và ICRP-107 (gói radioactivedecay). Độ phổ biến và khối lượng đồng vị bền: gói periodictable.
Chạy: pip install radioactivedecay periodictable; python scripts/kho/hat-nhan.py  → ghi scripts/kho/nguon/hat-nhan.json"""
import json, math, os, re
import radioactivedecay as rd, periodictable as pt
HERE = os.path.dirname(os.path.abspath(__file__)); ME, MP, MN, MH, U = 0.000548579909, 1.007276467, 1.008664916, 1.00782503190, 931.49410
TEN = dict(H="hydrogen", He="helium", Li="lithium", Be="beryllium", B="boron", C="carbon", N="nitrogen", O="oxygen", F="fluorine", Ne="neon", Na="sodium", Mg="magnesium", Al="aluminium", Si="silicon", P="phosphorus", S="sulfur", Cl="chlorine", Ar="argon", K="potassium", Ca="calcium", Fe="iron", Co="cobalt", Ni="nickel", Cu="copper", Ga="gallium", Kr="krypton", Sr="strontium", Y="yttrium", Zr="zirconium", Mo="molybdenum", Tc="technetium", Ag="silver", Cd="cadmium", Sn="tin", I="iodine", Xe="xenon", Cs="caesium", Ba="barium", Ce="cerium", Lu="lutetium", Hf="hafnium", Ir="iridium", Au="gold", Tl="thallium", Pb="lead", Bi="bismuth", Po="polonium", Rn="radon", Ra="radium", Th="thorium", U="uranium", Np="neptunium", Pu="plutonium", Am="americium", Cf="californium", Sc="scandium", Ti="titanium", Cr="chromium", Mn="manganese", Zn="zinc", Se="selenium", Br="bromine", Rb="rubidium", Nb="niobium", Ru="ruthenium", In="indium", Nd="neodymium", Pm="promethium", Sm="samarium", Eu="europium", Gd="gadolinium", Ho="holmium", Yb="ytterbium", W="tungsten", Re="rhenium", Pt="platinum", Hg="mercury", At="astatine", Fr="francium", Ac="actinium", Pa="protactinium", Cm="curium", La="lanthanum")
VIET = dict(Al="nhôm", Fe="sắt", Cu="đồng", Ag="bạc", Sn="thiếc", Au="vàng", Pb="chì", S="lưu huỳnh", Zn="kẽm", Hg="thuỷ ngân", Pt="bạch kim")
def vn(x, n): return f"{x:.{n}f}".replace(".", ",")
def so(x):
    """Ba chữ số có nghĩa, viết kiểu Việt Nam."""
    n = max(0, 2 - int(math.floor(math.log10(abs(x))))) if x else 0; t = f"{x:.{n}f}"; t = t.rstrip("0").rstrip(".") if "." in t else t
    a, _, b = t.partition("."); a = re.sub(r"(?<=\d)(?=(\d{3})+$)", " ", a) if len(a) > 4 or len(a) == 4 else a; return a + ("," + b if b else "")
def chuKi(n):
    s = n.half_life("s")
    for ten, dv in (("tỉ năm", 1e9 * 31556926), ("triệu năm", 1e6 * 31556926), ("năm", 31556926), ("ngày", 86400), ("giờ", 3600), ("phút", 60), ("giây", 1), ("phần nghìn giây", 1e-3), ("phần triệu giây", 1e-6), ("phần tỉ giây", 1e-9)):
        if s >= dv * (1.95 if ten in ("ngày", "giờ", "phút") else 1): x = s / dv; break
    if ten == "tỉ năm" and x > 1e4: m = int(math.floor(math.log10(x * 1e9))); return f"{vn(x * 1e9 / 10 ** m, 1)}·10^({m}) năm", s
    return f"{so(x)} {ten}", s
KIEU = {"α": "α", "β-": "β⁻", "β+": "β⁺", "β+ & EC": "β⁺", "EC": "bắt electron", "IT": "γ"}
# Bảng gộp "β⁺ và bắt electron" làm một. Những hạt nhân chủ yếu bắt electron thì ghi rõ, xếp theo tỉ lệ giảm dần (NUBASE2020).
RIENG = {"K-40": ["β⁻", "bắt electron"], "Cl-36": ["β⁻", "bắt electron"], "Cu-64": ["bắt electron", "β⁻", "β⁺"], "Zn-65": ["bắt electron"], "Eu-152": ["bắt electron", "β⁻"], "Zr-89": ["bắt electron", "β⁺"]}
ra = []
# Hai hạt nhân có trong đề đo của phần thực nghiệm: thẻ không ghi khối lượng và năng lượng liên kết, để không lộ đáp án.
DE_DO = {"Li-7", "C-12"}
for dong in open(f"{HERE}/nguon/hat-nhan.txt", encoding="utf8"):
    if dong.startswith("#") or not dong.strip(): continue
    ten, bai, muc, trang, chuDe, nho = [x.strip() for x in dong.split("|")]; m = re.match(r"([A-Z][a-z]?)-(\d+)(m?)$", ten); kh, a, kich = m[1], int(m[2]), bool(m[3]); el = getattr(pt, kh); z = el.number; phongXa = None
    try: phongXa = rd.Nuclide(ten)
    except Exception: pass
    ben = phongXa is None or phongXa.half_life("s") == math.inf
    if ten == "Bi-209": khoi, ben, T, giay, kieu, con = pt.Bi[209].mass, False, "2,0·10^(19) năm", 2.01e19 * 31556926, ["α"], "Tl-205"
    elif not ben:
        khoi = phongXa.atomic_mass; T, giay = chuKi(phongXa); cap = sorted(zip(phongXa.branching_fractions(), phongXa.decay_modes(), phongXa.progeny()), reverse=True); kieu = list(dict.fromkeys(KIEU.get(k, k) for f, k, _ in cap if f > .01 and k in KIEU)); con = next(p for f, k, p in cap if k in KIEU)
    else: khoi, T, giay, kieu, con = el[a].mass, "", 0, [], ""
    if ten in RIENG: kieu = RIENG[ten]
    if not khoi: raise SystemExit(f"thiếu khối lượng {ten}")
    hn = khoi - z * ME; hut = z * MH + (a - z) * MN - khoi; lk = hut * U
    giau = ten in DE_DO
    ra.append(dict(loai="h", bai=int(bai), muc=muc, trang=int(trang), chuDe=chuDe, kh=kh, a=a, z=z, kich=kich, ten=f"{TEN[kh]}-{a}{'m' if kich else ''}", viet=VIET.get(kh, ""), ben=bool(ben), chuKi=T, giay=float(giay), kieu=kieu, con=con, khoi=0 if giau else round(float(hn), 5 if z <= 26 else 4), hut=0 if giau or a == 1 else round(float(hut), 5), lk=0 if giau or a == 1 else round(float(lk), 1 if lk > 100 else 2), lkr=0 if giau or a == 1 else round(float(lk) / a, 3), phoBien=round(float(el[a].abundance), 2) if ben and el[a].abundance else 0, nho=nho))
json.dump(ra, open(f"{HERE}/nguon/hat-nhan.json", "w", encoding="utf8"), ensure_ascii=False, indent=0)
print(len(ra), "thẻ")
for r in ra: print(r["ten"], r["khoi"], r["lk"], r["lkr"], r["chuKi"], r["kieu"], r["con"], r["phoBien"])
