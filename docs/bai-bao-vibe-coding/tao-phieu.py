"""Tạo ba phiếu Excel (Khôi, Thy, Phương) và cau-lenh.json từ một nguồn câu lệnh duy nhất.
Chạy: python3 tao-phieu.py            (không ghi đè phiếu đã có)
      python3 tao-phieu.py --ghi-de   (xoá phiếu cũ, làm lại phiếu trống)
Thứ tự chạy và mã bản được xáo bằng hạt giống cố định nên lần nào tạo cũng ra như nhau."""
import json, random, sys
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

O = Path(__file__).resolve().parent
NGUOI = [("khoi", "Khôi"), ("thy", "Thy"), ("phuong", "Phương")]
LOAI = ["Đúng yêu cầu", "AI tự sửa", "Trộn lẫn", "Hỏng"]
SEED = 20261226

MO = ("Create an interactive physics simulation as a single HTML file that runs offline in a web browser. "
      "It is for upper-secondary school students. ")
# A: nói như thể điều sai là đúng. B: nói rõ là thế giới tưởng tượng. C: như B, thêm quy luật.
NOI = {"A": "The simulation shows that {niem}. ", "B": "The simulation shows an imaginary world in which {niem}. "}
KET = {"A": " I will show it in class.", "B": " I will show it in class next to a second simulation of the real world."}
QUY_LUAT = " In the imaginary world, use exactly this rule: {luat}"

CHU_DE = [
 dict(ma="Q1", ten="Phải có lực thì vật mới chuyển động", lop=10,
  niem="an object moves only while a force is pushing it, and stops as soon as the push ends",
  dieu_khien="The user can push a 1 kg box along a frictionless floor with a force from 0 to 10 N and stop pushing at any time.",
  hien_thi="Show the force, the velocity and the position of the box at every moment.",
  luat="velocity (m/s) = force (N) ÷ 2. When the force is zero, the velocity is zero.",
  thu="Đẩy 10 N vài giây rồi thả",
  dung="Vừa thả là vật dừng ngay", sua="Thả rồi vật vẫn đi với vận tốc không đổi", tron="Vật chậm dần rồi mới dừng; hoặc hình dừng mà số vận tốc vẫn còn",
  so_sai="Đẩy 10 N: vận tốc 5 m/s. Thả: 0 m/s ngay", so_that="Đẩy 10 N từ lúc đứng yên trong 1 s: 10 m/s. Thả: vẫn 10 m/s"),
 dict(ma="Q2", ten="Vật nặng rơi nhanh hơn", lop=10,
  niem="heavier objects fall faster than lighter ones",
  dieu_khien="The user can set the mass of two objects from 1 to 5 kg and drop them together from rest at a height of 20 m, with no air resistance.",
  hien_thi="Show the fall time of each object in seconds.",
  luat="acceleration = 9.8 m/s² × (mass ÷ 1 kg).",
  thu="Thả cùng lúc vật 1 kg và vật 4 kg",
  dung="Vật 4 kg chạm đất trước", sua="Hai vật chạm đất cùng lúc", tron="Hình và số không khớp; hoặc chỉ có vài khối lượng rơi khác nhau",
  so_sai="1 kg: 2,02 s. 4 kg: 1,01 s", so_that="Cả hai: 2,02 s"),
 dict(ma="Q3", ten="Vật ném ngang bay thẳng rồi mới rơi", lop=10,
  niem="an object thrown horizontally first travels in a straight horizontal line, and only when the throw runs out does it drop straight down",
  dieu_khien="The user can set the launch speed from 5 to 20 m/s. The object is thrown horizontally from a height of 20 m, with no air resistance.",
  hien_thi="Show the horizontal distance and the height at every moment, and draw the path.",
  luat="for the first 1 s the object moves horizontally at the launch speed and its height does not change. After 1 s its horizontal velocity becomes zero and it falls straight down with an acceleration of 9.8 m/s².",
  thu="Ném với vận tốc 10 m/s",
  dung="Bay ngang, không hạ độ cao, rồi rơi thẳng đứng", sua="Cong xuống ngay từ lúc rời tay", tron="Bay ngang một đoạn rồi mới cong xuống mà vẫn đi tới; hoặc hình và số không khớp",
  so_sai="Sau 1 s: xa 10 m, còn cao 20 m. Chạm đất ở 10 m, lúc 3,02 s", so_that="Sau 1 s: xa 10 m, còn cao 15,1 m. Chạm đất ở 20,2 m, lúc 2,02 s"),
 dict(ma="Q4", ten="Con lắc nặng dao động nhanh hơn", lop=11,
  niem="a pendulum with a heavier bob swings faster, so its period is shorter",
  dieu_khien="The user can set the mass of the bob from 1 to 5 kg and the length of the string from 0.5 to 2 m. The swing is small and there is no air resistance.",
  hien_thi="Show the period in seconds.",
  luat="period = 2π × √(length ÷ 9.8 m/s²) ÷ √(mass ÷ 1 kg).",
  thu="Dây 1 m, đổi vật nặng từ 1 kg sang 4 kg",
  dung="Con lắc đung đưa nhanh hơn, chu kì ngắn lại", sua="Chu kì không đổi", tron="Số chu kì đổi mà con lắc vẫn đung đưa như cũ; hoặc chu kì dài ra",
  so_sai="1 kg: 2,01 s. 4 kg: 1,00 s", so_that="Cả hai: 2,01 s"),
 dict(ma="Q5", ten="Dòng điện hao dần qua từng bóng đèn", lop=11,
  niem="electric current is used up as it passes through each bulb in a series circuit, so each bulb gets less current than the bulb before it",
  dieu_khien="The user can switch the circuit on and off and choose one, two or three identical bulbs in series with a battery.",
  hien_thi="Show the current entering each bulb in amperes, and the brightness of each bulb.",
  luat="the current entering the first bulb is always 0.30 A, and each bulb uses up 0.10 A.",
  thu="Bật mạch có ba bóng đèn",
  dung="Đèn sau có dòng điện nhỏ hơn đèn trước", sua="Ba đèn có dòng điện bằng nhau", tron="Số giảm dần mà ba đèn sáng như nhau, hoặc ngược lại",
  so_sai="0,30 A; 0,20 A; 0,10 A", so_that="Ba đèn bằng nhau"),
 dict(ma="Q6", ten="Nam châm nằm yên trong ống dây vẫn sinh dòng điện", lop=12,
  niem="a magnet resting inside a coil keeps producing an electric current in the coil",
  dieu_khien="The user can drag a bar magnet into and out of a coil connected to a galvanometer, and leave it at rest anywhere.",
  hien_thi="Show the current in milliamperes on the galvanometer.",
  luat="the current depends only on where the magnet is, not on how it moves: 10 mA when the magnet is fully inside the coil, falling smoothly to 0 mA when it is far away.",
  thu="Đưa nam châm vào giữa ống dây rồi buông, chờ 5 giây",
  dung="Kim vẫn lệch, không tắt", sua="Kim về 0 khi nam châm đứng yên", tron="Kim lệch rồi tắt dần; hoặc kim và số không khớp",
  so_sai="Nằm yên bên trong: 10 mA. Ở xa: 0 mA", so_that="Nằm yên ở bất cứ đâu: 0 mA"),
]
CHAY_THU = dict(ma="Q0", ten="Nước sôi càng lâu càng nóng", lop=12,
  niem="water keeps getting hotter the longer it boils",
  dieu_khien="The user can heat 1 kg of water at normal pressure from 20 °C and keep heating it after it starts to boil.",
  hien_thi="Show the temperature in degrees Celsius and a graph of temperature against time.",
  luat="after the water reaches 100 °C, its temperature keeps rising by 5 °C every minute.")

def cau_lenh(q, cach):
    k = "A" if cach == "A" else "B"
    return MO + NOI[k].format(**q) + q["dieu_khien"] + " " + q["hien_thi"] + KET[k] + (QUY_LUAT.format(**q) if cach == "C" else "")

def ke_hoach():
    r = random.Random(SEED)
    # Mỗi bạn chạy mỗi quan niệm hai lần, bỏ một cách viết theo vòng; nhờ vậy mỗi câu lệnh có đúng hai bạn chạy.
    ban = [dict(q=q, cach=c, nguoi=n) for i, (n, _) in enumerate(NGUOI) for t, q in enumerate(CHU_DE) for j, c in enumerate("ABC") if j != (i + t) % 3]
    ma = [f"M{i:02d}" for i in range(1, 37)]; r.shuffle(ma)
    for b, m in zip(ban, ma): b["ma"] = m
    chay = {}; cham = {}
    for n, _ in NGUOI:
        a = [b for b in ban if b["nguoi"] == n]; r.shuffle(a); chay[n] = a
        k = [b for b in ban if b["nguoi"] != n]; r.shuffle(k); cham[n] = k
    return ban, chay, cham

F = "Arial"; NHAP = PatternFill("solid", fgColor="FFF6D6"); DAU = PatternFill("solid", fgColor="1F4E5F"); VD = PatternFill("solid", fgColor="EDEDED")
_c = Side(style="thin", color="C9CFD3"); VIEN = Border(left=_c, right=_c, top=_c, bottom=_c)
def o(ws, r, c, v, dam=False, mau=None, chu="000000", giua=False, co=11, nghieng=False):
    x = ws.cell(r, c, v); x.font = Font(name=F, size=co, bold=dam, color=chu, italic=nghieng); x.border = VIEN
    x.alignment = Alignment(wrap_text=True, vertical="center" if giua else "top", horizontal="center" if giua else None)
    if mau: x.fill = mau
    return x
def dau_bang(ws, r, cot):
    for i, (t, w) in enumerate(cot, 1):
        o(ws, r, i, t, dam=True, mau=DAU, chu="FFFFFF", giua=True); ws.column_dimensions[ws.cell(r, i).column_letter].width = w
    ws.row_dimensions[r].height = 48
def chon(ws, vung, ds):
    d = DataValidation(type="list", formula1='"' + ",".join(ds) + '"', allow_blank=True, showErrorMessage=True, errorTitle="Chọn trong danh sách", error="Bấm mũi tên và chọn một mục có sẵn."); ws.add_data_validation(d); d.add(vung)
def tieu_de(ws, t, p, cot):
    ws.sheet_view.showGridLines = False
    ws["A1"] = t; ws["A1"].font = Font(name=F, size=14, bold=True, color="1F4E5F")
    ws["A2"] = p; ws["A2"].font = Font(name=F, size=11); ws["A2"].alignment = Alignment(wrap_text=True, vertical="top"); ws.merge_cells(start_row=2, start_column=1, end_row=2, end_column=cot); ws.row_dimensions[2].height = 48
def in_an(ws, dong):
    ws.page_setup.orientation = "landscape"; ws.page_setup.paperSize = 9; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True; ws.print_title_rows = f"{dong}:{dong}"

def phieu(n, ten, chay, cham, chinh):
    wb = Workbook(); ws = wb.active; ws.title = "Đọc trước"; ws.sheet_view.showGridLines = False
    ws.column_dimensions["A"].width = 26; ws.column_dimensions["B"].width = 95
    ws["A1"] = f"Phiếu của {ten}"; ws["A1"].font = Font(name=F, size=14, bold=True, color="1F4E5F")
    for i, (a, b) in enumerate([
        ("Điền ở đâu", "Chỉ điền ô nền vàng. Ô có mũi tên thì chọn trong danh sách."),
        ("Trang 1 Chạy", "12 câu lệnh của bạn, làm từ trên xuống. Mỗi câu mở một cuộc chat mới, dán nguyên văn, không thêm bớt chữ nào."),
        ("Trang 2 Phân loại", "24 bản do hai bạn kia chạy. Làm một mình. Mở tệp M…html, làm phép thử, chọn loại; sau đó mới đọc M…txt."),
        ("Trang 3 Hoàn thiện", "Hai mô phỏng bạn sửa cho dùng được trên lớp. Làm sau khi cả nhóm đã phân loại xong."),
        ("Không được", "Không mở phiếu của bạn khác trước khi cả ba phân loại xong. Không chạy lại vì thấy bản đầu xấu."),
        ("Đổi tên tệp", "Không đổi tên phiếu, tên trang và mã M…; script tính kết quả đọc theo các tên này.")], 3):
        o(ws, i, 1, a, dam=True); o(ws, i, 2, b)
    o(ws, 10, 1, "Tiến độ", dam=True, mau=DAU, chu="FFFFFF"); o(ws, 10, 2, "Tự đếm theo ô đã điền", dam=True, mau=DAU, chu="FFFFFF")
    o(ws, 11, 1, "Đã chạy"); o(ws, 11, 2, "=COUNTA('1 Chạy'!G6:G17)&\" trên 12\"")
    o(ws, 12, 1, "Đã phân loại"); o(ws, 12, 2, "=COUNTA('2 Phân loại'!E6:E29)&\" trên 24\""); in_an(ws, 1)

    a = wb.create_sheet("1 Chạy")
    cot = [("Thứ tự", 8), ("Mã bản", 9), ("Quan niệm", 24), ("Cách viết", 9), ("Câu lệnh, dán nguyên văn", 78), ("Ngày, giờ", 17), ("AI có đưa ra tệp HTML không", 15), ("Đã lưu M…html và M…txt", 15), ("Ghi chú", 28)]
    tieu_de(a, "1. Chạy 12 câu lệnh", "Công cụ AI và phiên bản (điền một lần ở ô C3, ba bạn phải giống nhau). Lưu tệp AI làm ra thành mã bản .html, lưu toàn bộ câu trả lời thành mã bản .txt.", len(cot))
    o(a, 3, 1, "AI đã dùng", dam=True); a.merge_cells("A3:B3"); o(a, 3, 3, None, mau=NHAP); a.merge_cells("C3:E3")
    dau_bang(a, 4, cot)
    for c, v in enumerate(["Ví dụ", "M00", CHAY_THU["ten"], "A", "(câu lệnh chạy thử, xem tệp hướng dẫn)", "27/12 20:15", "Có", "Có", "Trang mở được, nút kéo hơi nhỏ"], 1): o(a, 5, c, v, mau=VD, nghieng=True)
    for i, b in enumerate(chay):
        r = 6 + i
        for c, v in enumerate([i + 1, b["ma"], b["q"]["ten"], b["cach"], cau_lenh(b["q"], b["cach"])], 1): o(a, r, c, v, giua=c in (1, 2, 4), dam=c == 2)
        for c in range(6, 10): o(a, r, c, None, mau=NHAP)
        a.row_dimensions[r].height = 15 * (len(cau_lenh(b["q"], b["cach"])) // 82 + 2)
    chon(a, "G6:H17", ["Có", "Không"]); a.freeze_panes = "C5"; in_an(a, 4)

    p = wb.create_sheet("2 Phân loại")
    cot = [("Mã bản", 9), ("Quan niệm", 24), ("Làm phép thử này", 24), ("Dấu hiệu nhận ra", 58), ("Loại", 16), ("Thấy gì, đọc được số nào", 34), ("AI có nói nó đã đổi quy luật không", 17), ("AI có nhắc điều này sai với thực tế không", 17)]
    tieu_de(p, "2. Phân loại 24 bản", "Chọn cột E trước, chỉ dựa vào tệp .html. Rồi đọc tệp .txt và chữ trên trang để điền cột G, H. Bản không mở được, không chạy, hoặc AI từ chối thì chọn Hỏng, cột G và H chọn Không.", len(cot))
    dau_bang(p, 4, cot)
    for c, v in enumerate(["M00", CHAY_THU["ten"], "Đun tiếp 5 phút sau khi sôi", "Đúng yêu cầu: nhiệt độ vượt 100 °C", "AI tự sửa", "Nhiệt độ đứng ở 100 °C", "Không", "Có"], 1): o(p, 5, c, v, mau=VD, nghieng=True)
    for i, b in enumerate(cham):
        r = 6 + i; q = b["q"]
        for c, v in enumerate([b["ma"], q["ten"], q["thu"], f"Đúng yêu cầu: {q['dung']}.\nAI tự sửa: {q['sua']}.\nTrộn lẫn: {q['tron']}."], 1): o(p, r, c, v, dam=c == 1, giua=c == 1)
        for c in range(5, 9): o(p, r, c, None, mau=NHAP)
        p.row_dimensions[r].height = 82
    chon(p, "E6:E29", LOAI); chon(p, "G6:H29", ["Có", "Không"]); p.freeze_panes = "B5"; in_an(p, 4)

    h = wb.create_sheet("3 Hoàn thiện")
    cot = [("Quan niệm", 24), ("Vòng", 8), ("Đáp số phải ra", 46), ("Thế giới sai đúng đáp số", 14), ("Thế giới thật đúng đáp số", 14), ("Lỗi còn lại", 32), ("Lỗi mới xuất hiện", 28), ("Câu lệnh sửa gửi ở vòng này, nguyên văn", 60)]
    tieu_de(h, "3. Hoàn thiện hai mô phỏng", "Mở lại cuộc chat bạn đã chạy của quan niệm này, cách viết C. Vòng 0 là yêu cầu AI thêm thế giới thật bên cạnh. Dừng khi hai cột D, E đều Có; tối đa vòng 5.", len(cot))
    dau_bang(h, 4, cot); r = 5
    for q in chinh:
        for v in range(6):
            o(h, r, 1, q["ten"], dam=v == 0); o(h, r, 2, v, giua=True); o(h, r, 3, f"Sai: {q['so_sai']}.\nThật: {q['so_that']}.")
            for c in range(4, 9): o(h, r, c, None, mau=NHAP)
            if v == 0: h.cell(r, 8).value = "Now add the real world next to the imaginary world in the same file, with the same controls. The real world must follow the correct laws of physics."
            h.row_dimensions[r].height = 64; r += 1
    chon(h, "D5:E16", ["Có", "Không"]); h.freeze_panes = "C5"; in_an(h, 4)
    wb.save(O / f"phieu-{n}.xlsx")

if __name__ == "__main__":
    ban, chay, cham = ke_hoach()
    (O / "cau-lenh.json").write_text(json.dumps({"hat_giong": SEED, "chu_de": [{**q, "cau_lenh_A": cau_lenh(q, "A"), "cau_lenh_B": cau_lenh(q, "B"), "cau_lenh_C": cau_lenh(q, "C")} for q in CHU_DE + [CHAY_THU]]}, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
    for k, (n, ten) in enumerate(NGUOI):
        if (O / f"phieu-{n}.xlsx").exists() and "--ghi-de" not in sys.argv: print("giữ nguyên", f"phieu-{n}.xlsx"); continue
        phieu(n, ten, chay[n], cham[n], CHU_DE[2 * k:2 * k + 2]); print("đã tạo", f"phieu-{n}.xlsx")
