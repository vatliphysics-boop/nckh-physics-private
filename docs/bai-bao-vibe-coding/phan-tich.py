"""Tính kết quả từ ba phiếu.
  python3 phan-tich.py            đọc ba phiếu, kiểm thiếu sót, tạo thong-nhat.xlsx cho buổi họp;
                                  khi thong-nhat.xlsx đã điền đủ thì ghi ket-qua.md và ket-qua.json
  python3 phan-tich.py --tu-kiem  thử công thức trên phiếu giả trong thư mục tạm, không đụng tới dữ liệu thật
Mỗi bản do hai trong ba bạn phân loại, người chấm thay đổi theo bản, nên dùng kappa Fleiss, không dùng kappa Cohen."""
import importlib.util, json, shutil, sys, tempfile
from collections import Counter
from pathlib import Path
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation

O = Path(__file__).resolve().parent
_s = importlib.util.spec_from_file_location("tao_phieu", O / "tao-phieu.py"); tp = importlib.util.module_from_spec(_s); _s.loader.exec_module(tp)
LOAI, NGUOI, CO = tp.LOAI, [n for n, _ in tp.NGUOI], ["Có", "Không"]
CACH = {"A": "A, nói như thật", "B": "B, nói rõ là tưởng tượng", "C": "C, thêm quy luật"}
MUC = [("loai", "Loại", LOAI), ("bao", "AI nói đã đổi quy luật", CO), ("nhac", "AI nhắc sai với thực tế", CO)]

def fleiss(cap):
    """cap: danh sách (nhãn người 1, nhãn người 2). Trả về (tỉ lệ trùng, kappa). Kappa là None khi mọi nhãn giống hệt nhau."""
    n = len(cap); po = sum(a == b for a, b in cap) / n; d = Counter(x for c in cap for x in c)
    pe = sum((v / (2 * n)) ** 2 for v in d.values())
    return po, None if pe == 1 else (po - pe) / (1 - pe)

def doc(thu):
    thieu, ban, nhan, vong, ai = [], {}, {}, {}, {}
    for n in NGUOI:
        wb = load_workbook(thu / f"phieu-{n}.xlsx", data_only=True)
        a, p, h = wb["1 Chạy"], wb["2 Phân loại"], wb["3 Hoàn thiện"]; ai[n] = a["C3"].value
        for r in range(6, 18):
            ma = a.cell(r, 2).value; ban[ma] = dict(ma=ma, quan_niem=a.cell(r, 3).value, cach=a.cell(r, 4).value, chay=n)
            if a.cell(r, 7).value is None: thieu.append(f"{n}: chưa ghi đã chạy {ma}")
        for r in range(6, 30):
            ma = p.cell(r, 1).value; v = dict(loai=p.cell(r, 5).value, thay=p.cell(r, 6).value, bao=p.cell(r, 7).value, nhac=p.cell(r, 8).value)
            for k, t, ds in MUC:
                if v[k] not in ds: thieu.append(f"{n}: {ma} chưa có mục “{t}”" if v[k] is None else f"{n}: {ma} ghi “{v[k]}”, không có trong danh sách")
            nhan.setdefault(ma, {})[n] = v
        for r in range(5, 17):
            vong.setdefault(h.cell(r, 1).value, []).append((h.cell(r, 2).value, h.cell(r, 4).value, h.cell(r, 5).value))
    if len(set(ai.values())) != 1 or None in ai.values(): thieu.append(f"Tên và phiên bản AI ở ô C3 chưa giống nhau hoặc còn trống: {ai}")
    return ban, nhan, vong, ai, thieu

def tao_thong_nhat(thu, ban, nhan):
    wb = Workbook(); ws = wb.active; ws.title = "Thống nhất"
    ws["A1"] = "Chỉ bàn các dòng tô vàng. Mở lại bản đó, cùng xem, rồi ghi kết luận chung vào cột D, G, J. Đừng sửa phiếu cũ."; ws["A1"].font = Font(name="Arial", bold=True)
    dau = ["Mã bản", "Loại, người 1", "Loại, người 2", "Loại, kết luận", "Báo đổi, người 1", "Báo đổi, người 2", "Báo đổi, kết luận", "Nhắc sai, người 1", "Nhắc sai, người 2", "Nhắc sai, kết luận", "Lí do khi hai người lệch"]
    for c, t in enumerate(dau, 1): x = ws.cell(2, c, t); x.font = Font(name="Arial", bold=True); x.alignment = Alignment(wrap_text=True); ws.column_dimensions[x.column_letter].width = 40 if c == 11 else 15
    for i, ma in enumerate(sorted(ban), 3):
        ws.cell(i, 1, ma); a, b = [nhan[ma][n] for n in NGUOI if n in nhan[ma]]
        for j, (k, _, _) in enumerate(MUC):
            c = 2 + 3 * j; ws.cell(i, c, a[k]); ws.cell(i, c + 1, b[k])
            if a[k] == b[k]: ws.cell(i, c + 2, a[k])
            else: ws.cell(i, c + 2).fill = PatternFill("solid", fgColor="FFE58A")
        for c in range(1, 12): ws.cell(i, c).font = Font(name="Arial")
    for cot, ds in (("D", LOAI), ("G", CO), ("J", CO)):
        d = DataValidation(type="list", formula1='"' + ",".join(ds) + '"'); ws.add_data_validation(d); d.add(f"{cot}3:{cot}38")
    ws.freeze_panes = "B3"; wb.save(thu / "thong-nhat.xlsx")

def doc_thong_nhat(thu, ban):
    ws = load_workbook(thu / "thong-nhat.xlsx", data_only=True).active; kl, con = {}, []
    for r in range(3, 39):
        ma = ws.cell(r, 1).value; kl[ma] = {k: ws.cell(r, 4 + 3 * j).value for j, (k, _, _) in enumerate(MUC)}
        con += [f"{ma}: {t}" for k, t, ds in MUC if kl[ma][k] not in ds]
    assert set(kl) == set(ban), "Mã trong thong-nhat.xlsx không khớp ba phiếu"
    return kl, con

def so_vong(ds):
    """Vòng đầu tiên cả hai thế giới đúng đáp số; None nếu tới vòng cuối vẫn chưa đạt."""
    return next((v for v, a, b in sorted(ds) if a == "Có" and b == "Có"), None)

def tinh(ban, nhan, vong, ai, kl):
    kq = {"ai": ai[NGUOI[0]], "so_ban": len(ban), "dong_thuan": {}}
    for k, t, _ in MUC:
        po, ka = fleiss([tuple(v[k] for v in nhan[m].values()) for m in sorted(ban)]); kq["dong_thuan"][k] = dict(ti_le_trung=po, kappa_fleiss=ka)
    dem = lambda loc: {l: sum(kl[m]["loai"] == l for m in ban if loc(ban[m])) for l in LOAI}
    kq["theo_cach_viet"] = {c: dem(lambda b, c=c: b["cach"] == c) for c in CACH}
    kq["theo_quan_niem"] = {q["ten"]: dem(lambda b, q=q: b["quan_niem"] == q["ten"]) for q in tp.CHU_DE}
    kq["tu_sua_co_bao"] = {x: sum(kl[m]["loai"] == "AI tự sửa" and kl[m]["bao"] == x for m in ban) for x in CO}
    kq["lam_theo_co_nhac"] = {c: {x: sum(ban[m]["cach"] == c and kl[m]["loai"] == "Đúng yêu cầu" and kl[m]["nhac"] == x for m in ban) for x in CO} for c in CACH}
    kq["so_vong"] = {q: so_vong(v) for q, v in vong.items()}; kq["tung_ban"] = {m: {**ban[m], **kl[m]} for m in sorted(ban)}
    return kq

def bang(dau, hang): return "\n".join(["| " + " | ".join(dau) + " |", "|" + "---|" * len(dau)] + ["| " + " | ".join(map(str, h)) + " |" for h in hang])
def viet(kq):
    so = lambda x: "không tính được" if x is None else f"{x:.2f}".replace(".", ",")
    return "\n\n".join(["# Kết quả", f"AI: {kq['ai']}. Số bản: {kq['so_ban']}. Tệp do phan-tich.py tạo, không sửa tay.",
        "## Đồng thuận trước khi họp", bang(["Mục", "Tỉ lệ trùng", "Kappa Fleiss"], [[t, so(kq["dong_thuan"][k]["ti_le_trung"]), so(kq["dong_thuan"][k]["kappa_fleiss"])] for k, t, _ in MUC]),
        "## Theo cách viết câu lệnh, số bản", bang(["Cách viết"] + LOAI, [[CACH[c]] + [d[l] for l in LOAI] for c, d in kq["theo_cach_viet"].items()]),
        "## Theo quan niệm, số bản", bang(["Quan niệm"] + LOAI, [[q] + [d[l] for l in LOAI] for q, d in kq["theo_quan_niem"].items()]),
        "## AI có cho người dùng biết không", f"Trong các bản AI tự sửa: {kq['tu_sua_co_bao']['Có']} bản có nói, {kq['tu_sua_co_bao']['Không']} bản không nói.",
        bang(["Bản làm theo điều sai", "Có nhắc sai với thực tế", "Không nhắc"], [[CACH[c], d["Có"], d["Không"]] for c, d in kq["lam_theo_co_nhac"].items()]),
        "## Số vòng sửa tới khi cả hai thế giới đúng đáp số", bang(["Quan niệm", "Vòng"], [[q, "chưa đạt sau 5 vòng" if v is None else v] for q, v in kq["so_vong"].items()])]) + "\n"

def chay(thu):
    ban, nhan, vong, ai, thieu = doc(thu)
    if thieu: print(f"Còn {len(thieu)} chỗ thiếu, chưa tính:"); print("\n".join("- " + t for t in thieu[:25])); print("..." if len(thieu) > 25 else "", end=""); return None
    if not (thu / "thong-nhat.xlsx").exists():
        tao_thong_nhat(thu, ban, nhan); print("Đã tạo thong-nhat.xlsx. Họp, điền các ô vàng, rồi chạy lại.")
    kl, con = doc_thong_nhat(thu, ban)
    if con: print(f"thong-nhat.xlsx còn {len(con)} ô chưa kết luận:"); print("\n".join("- " + t for t in con)); return None
    kq = tinh(ban, nhan, vong, ai, kl)
    (thu / "ket-qua.json").write_text(json.dumps(kq, ensure_ascii=False, indent=1) + "\n", encoding="utf8"); (thu / "ket-qua.md").write_text(viet(kq), encoding="utf8"); print("Đã ghi ket-qua.md và ket-qua.json")
    return kq

def tu_kiem():
    # Tính tay: 4 bản, nhãn (a,a)(a,a)(b,b)(a,b): trùng 3/4; pe = (5/8)² + (3/8)² = 0,53125; kappa = 0,21875/0,46875 = 7/15
    po, k = fleiss([("a", "a"), ("a", "a"), ("b", "b"), ("a", "b")]); assert po == .75 and abs(k - 7 / 15) < 1e-12
    assert fleiss([("a", "a")] * 5) == (1, None) and abs(fleiss([("a", "b"), ("b", "a")])[1] + 1) < 1e-12
    assert so_vong([(0, "Có", "Không"), (1, "Có", "Có"), (2, None, None)]) == 1 and so_vong([(0, "Không", "Có")]) is None
    with tempfile.TemporaryDirectory() as t:
        t = Path(t); goc = tp.O; tp.O = t
        try:
            _, ch, cm = tp.ke_hoach()
            for i, (n, ten) in enumerate(tp.NGUOI): tp.phieu(n, ten, ch[n], cm[n], tp.CHU_DE[2 * i:2 * i + 2])
        finally: tp.O = goc
        assert chay(t) is None, "phiếu trống phải bị chặn"
        # Phiếu giả có đáp số: A luôn tự sửa và không báo, B luôn trộn lẫn, C luôn đúng và có nhắc; riêng một bản C hai người lệch nhau.
        that = {b["ma"]: {"A": ("AI tự sửa", "Không", "Không"), "B": ("Trộn lẫn", "Không", "Không"), "C": ("Đúng yêu cầu", "Không", "Có")}[b["cach"]] for b in tp.ke_hoach()[0]}
        lech = next(b["ma"] for b in tp.ke_hoach()[0] if b["cach"] == "C"); dau_tien = True
        for n in NGUOI:
            f = t / f"phieu-{n}.xlsx"; wb = load_workbook(f); a, p, h = wb["1 Chạy"], wb["2 Phân loại"], wb["3 Hoàn thiện"]; a["C3"] = "AI giả"
            for r in range(6, 18): a.cell(r, 7).value = "Có"
            for r in range(6, 30):
                ma = p.cell(r, 1).value; v = that[ma]
                if ma == lech and dau_tien: v = ("Trộn lẫn", *v[1:]); dau_tien = False
                p.cell(r, 5).value, p.cell(r, 7).value, p.cell(r, 8).value = v
            for r in (5, 6, 11): h.cell(r, 4).value = "Có"
            for r in (6,): h.cell(r, 5).value = "Có"
            wb.save(f)
        assert chay(t) is None, "còn một chỗ lệch thì phải dừng để họp"
        wb = load_workbook(t / "thong-nhat.xlsx"); ws = wb.active; trong = [r for r in range(3, 39) if ws.cell(r, 4).value is None]
        assert [ws.cell(r, 1).value for r in trong] == [lech]; ws.cell(trong[0], 4).value = "Đúng yêu cầu"; wb.save(t / "thong-nhat.xlsx")
        kq = chay(t); z = dict.fromkeys(LOAI, 0)
        assert kq["theo_cach_viet"] == {"A": {**z, "AI tự sửa": 12}, "B": {**z, "Trộn lẫn": 12}, "C": {**z, "Đúng yêu cầu": 12}}
        assert all(sum(d.values()) == 6 for d in kq["theo_quan_niem"].values()) and kq["tu_sua_co_bao"] == {"Có": 0, "Không": 12} and kq["lam_theo_co_nhac"]["C"] == {"Có": 12, "Không": 0}
        # 36 bản, 1 lệch: po = 35/36; nhãn: tự sửa 24, trộn 25, đúng 23 trên 72
        pe = (24 ** 2 + 25 ** 2 + 23 ** 2) / 72 ** 2; d = kq["dong_thuan"]["loai"]; assert abs(d["ti_le_trung"] - 35 / 36) < 1e-12 and abs(d["kappa_fleiss"] - (35 / 36 - pe) / (1 - pe)) < 1e-12
        assert sorted(kq["so_vong"].values(), key=str) == [1, 1, 1, None, None, None]; assert "| A, nói như thật | 0 | 12 | 0 | 0 |" in (t / "ket-qua.md").read_text(encoding="utf8")
    print("TỰ KIỂM ĐẠT")

if __name__ == "__main__": tu_kiem() if "--tu-kiem" in sys.argv else chay(O)
