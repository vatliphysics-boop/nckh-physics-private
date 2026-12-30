"""Tách bản giáo án đã nộp giảng viên hướng dẫn thành năm giáo án, năm phụ lục cho web, giữ nguyên nội dung.
   python3 scripts/giao-an/tach-ban-nop.py
Nguồn: docs/thuc-nghiem/ban-nop/giao-an-va-phu-luc-bai-21-25.docx. Muốn sửa giáo án thì sửa tệp này trong Word rồi chạy lại.
Cần python-docx và LibreOffice (bản PDF đọc ngay, phiếu in)."""
import copy, pathlib, shutil, subprocess, sys, tempfile
from docx import Document
from docx.oxml.ns import qn

GOC = pathlib.Path(__file__).resolve().parents[2]
NGUON, KHO, WEB = GOC / "docs/thuc-nghiem/ban-nop/giao-an-va-phu-luc-bai-21-25.docx", GOC / "docs/thuc-nghiem", GOC / "public/giao-vien"
BAI = {21: ("Cấu trúc hạt nhân", "cau-truc-hat-nhan"), 22: ("Phản ứng hạt nhân và năng lượng liên kết", "phan-ung-hat-nhan-va-nang-luong-lien-ket"), 23: ("Hiện tượng phóng xạ", "hien-tuong-phong-xa"), 24: ("Công nghiệp hạt nhân", "cong-nghiep-hat-nhan"), 25: ("Bài tập về vật lí hạt nhân", "bai-tap-ve-vat-li-hat-nhan")}
chu = lambda e: "".join(t.text or "" for t in e.iter(qn("w:t"))).strip()

def cat(dau, cuoi, ra, ten):
    """Giữ các phần tử [dau, cuoi) của thân tài liệu, bỏ phần còn lại và những hình không còn dùng."""
    d = Document(NGUON); than = d.element.body
    for i, e in enumerate(list(than.iterchildren())):
        if not dau <= i < cuoi and e.tag != qn("w:sectPr"): than.remove(e)
    xml = than.xml
    for ma, moi in list(d.part.rels.items()):
        if moi.reltype.endswith("/image") and f'"{ma}"' not in xml: del d.part.rels[ma]
    p = d.core_properties; p.title, p.author, p.last_modified_by, p.comments = ten, "", "", ""
    d.save(ra); return ra

L = list(Document(NGUON).element.body.iterchildren()); T = [chu(e) for e in L]
ga, pl = [i for i, t in enumerate(T) if t == "KẾ HOẠCH BÀI DẠY"], [i for i, t in enumerate(T) if t == "PHỤ LỤC GIÁO ÁN"]
assert len(ga) == len(pl) == 5, (ga, pl)
dau = []
for i in ga:  # giáo án bắt đầu từ bảng Trường, Tổ, Giáo viên, Lớp nằm ngay trên tên bài
    while L[i].tag != qn("w:tbl"): i -= 1
    dau.append(i)
def het(i):  # bỏ các dòng trống cuối phần
    while not T[i - 1] and L[i - 1].tag == qn("w:p") and L[i - 1].find(".//" + qn("w:drawing")) is None: i -= 1
    return i
tam, tep, phieu = pathlib.Path(tempfile.mkdtemp(prefix="tach-")), [], []
for k, (bai, (ten, ma)) in enumerate(BAI.items()):
    cuoi = dau[k + 1] if k < 4 else len(L) - 1
    for loai, a, b, tieude in (("giao-an", dau[k], pl[k], "Kế hoạch bài dạy"), ("phu-luc", pl[k], cuoi, "Phụ lục giáo án")):
        ra = cat(a, het(b), KHO / f"{loai}-bai-{bai}-{ma}.docx", f"{tieude} bài {bai}: {ten}"); shutil.copyfile(ra, WEB / ra.name); tep.append(WEB / ra.name)
    d = next(i for i in range(pl[k], cuoi) if T[i].startswith("D. PHIẾU")); e = next(i for i in range(d, cuoi) if T[i].startswith("E. RUBRIC"))
    phieu.append(cat(d + 1, het(e), tam / f"B{bai}-worksheet.docx", f"Phiếu học tập bài {bai}: {ten}"))
def pdf(ds, noi): subprocess.run(["soffice", "--headless", "--convert-to", "pdf", "--outdir", str(noi), *map(str, ds)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
pdf(tep, WEB / "doc-ngay"); pdf(phieu, GOC / "public/learning"); shutil.rmtree(tam)
for f in tep: print(f.name, f.stat().st_size // 1024, "KB")
