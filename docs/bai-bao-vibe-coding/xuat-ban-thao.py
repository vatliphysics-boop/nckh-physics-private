"""Đổi manuscript.md và ban-tieng-viet.md thành Word. Chạy: python3 xuat-ban-thao.py . (cần pandoc)"""
import subprocess,sys,re
from pathlib import Path
from docx import Document
from docx.shared import Pt,Cm,RGBColor
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
D=Path(sys.argv[1])
for f in ('manuscript','ban-tieng-viet'):
    out=D/f'{f}.docx'; subprocess.run(['pandoc',str(D/f'{f}.md'),'-f','markdown','-o',str(out)],check=True)
    d=Document(out)
    for s in d.sections: s.page_width,s.page_height=Cm(21),Cm(29.7); s.left_margin=s.right_margin=Cm(2.5); s.top_margin=s.bottom_margin=Cm(2.3)
    for st in d.styles:
        if st.type in (1,2) and hasattr(st,'font'):
            st.font.name='Times New Roman'; rp=st.element.get_or_add_rPr(); rf=rp.find(qn('w:rFonts'))
            if rf is None: rf=OxmlElement('w:rFonts'); rp.append(rf)
            for a in list(rf.attrib): del rf.attrib[a]
            for a in ('ascii','hAnsi','cs','eastAsia'): rf.set(qn('w:'+a),'Times New Roman')
        if st.type==1 and (st.name.startswith('Heading') or st.name=='Title'):
            st.font.color.rgb=RGBColor(0,0,0); st.font.bold=True; st.font.size=Pt({'Title':17,'Heading 2':13.5,'Heading 3':12}.get(st.name,13)); st.paragraph_format.keep_with_next=True
    for p in d.paragraphs:
        n=p.style.name
        if n.startswith('Heading') or n=='Title': continue
        p.paragraph_format.line_spacing=1.25; p.paragraph_format.space_after=Pt(6); p.paragraph_format.space_before=Pt(0)
        for r in p.runs: r.font.size=Pt(12)
        if p.text.startswith(('Table ','Bảng 1.','Table 2')): p.paragraph_format.keep_with_next=True
    for t in d.tables:
        pr=t._tbl.tblPr; b=OxmlElement('w:tblBorders')
        for e in ('top','left','bottom','right','insideH','insideV'):
            x=OxmlElement('w:'+e); [x.set(qn('w:'+k),v) for k,v in (('val','single'),('sz','4'),('space','0'),('color','8A9499'))]; b.append(x)
        old=pr.find(qn('w:tblBorders')); 
        if old is not None: pr.remove(old)
        lay=pr.find(qn('w:tblLayout')); (lay.addprevious(b) if lay is not None else pr.append(b))
        for i,row in enumerate(t.rows):
            trp=row._tr.get_or_add_trPr(); c=OxmlElement('w:cantSplit'); trp.insert(0,c)
            for ce in row.cells:
                for p in ce.paragraphs:
                    p.paragraph_format.space_after=Pt(2); p.paragraph_format.space_before=Pt(2); p.paragraph_format.line_spacing=1
                    for r in p.runs: r.font.size=Pt(10); r.font.bold=True if i==0 else r.font.bold
    from docx.text.paragraph import Paragraph
    for t in d.tables:
        n=t._tbl.getnext()
        if n is not None and n.tag==qn('w:p'): Paragraph(n,d).paragraph_format.space_before=Pt(9)
    d.save(out)
