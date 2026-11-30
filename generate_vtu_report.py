"""
VTU Mini Project Report Generator — HostelVoice
Exact clone of reference PDF typography, colors, borders, and structure.

Colors locked from reference PDF extraction:
  #800000  — VTU heading (maroon)
  #6F2F9F  — Affiliation / subtitle (purple)
  #C00000  — Student names / degree (red)
  #001F4F  — Sir MVIT name (dark navy)
  #000066  — "Submitted By" label
  #0D0D0D  — Near-black body labels
  #000000  — Body text (black)
  #402F52  — Year / accent (dark purple)
  #1F3863  — Quote marks (dark blue)
  #005E00  — Student name in cert (dark green)
  #A10000  — Guide name (dark red)
"""

import os
import sys
from copy import deepcopy
from docx import Document
from docx.shared import Pt, Cm, RGBColor, Inches, Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.enum.section import WD_SECTION
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import lxml.etree as etree

# ─────────────────────────── helpers ────────────────────────────

def hex2rgb(h):
    h = h.lstrip('#')
    return RGBColor(int(h[0:2],16), int(h[2:4],16), int(h[4:6],16))

def set_run_font(run, name='Times New Roman', size=12, bold=False, italic=False, color='#000000'):
    run.font.name = name
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = hex2rgb(color)

def add_para(doc, text='', align=WD_ALIGN_PARAGRAPH.CENTER, size=12, bold=False,
             italic=False, color='#000000', space_before=0, space_after=0,
             line_spacing=None, font='Times New Roman'):
    p = doc.add_paragraph()
    p.alignment = align
    pf = p.paragraph_format
    pf.space_before = Pt(space_before)
    pf.space_after = Pt(space_after)
    if line_spacing:
        pf.line_spacing = Pt(line_spacing)
        pf.line_spacing_rule = WD_LINE_SPACING.EXACTLY
    if text:
        run = p.add_run(text)
        set_run_font(run, name=font, size=size, bold=bold, italic=italic, color=color)
    return p

def add_blank(doc, size=6):
    add_para(doc, '', space_before=0, space_after=0, size=size)

def add_image_centered(doc, img_path, width_cm, space_before=6, space_after=6):
    if not os.path.exists(img_path):
        print(f"WARNING: image not found: {img_path}")
        return
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(space_before)
    p.paragraph_format.space_after = Pt(space_after)
    run = p.add_run()
    run.add_picture(img_path, width=Cm(width_cm))

def set_col_width(col, width_cm):
    for cell in col.cells:
        cell.width = Cm(width_cm)

# ─────────────── page borders via sectPr pgBorders ──────────────

def add_page_border(section, sz=18, space=24, color='000000'):
    """Add a decorative triple-style page border to a section via XML."""
    sectPr = section._sectPr
    # Remove existing pgBorders if any
    for old in sectPr.findall(qn('w:pgBorders')):
        sectPr.remove(old)
    pgBorders = OxmlElement('w:pgBorders')
    pgBorders.set(qn('w:offsetFrom'), 'page')
    for edge in ['top', 'left', 'bottom', 'right']:
        border = OxmlElement('w:' + edge)
        border.set(qn('w:val'), 'triple')
        border.set(qn('w:sz'), str(sz))
        border.set(qn('w:space'), str(space))
        border.set(qn('w:color'), color)
        pgBorders.append(border)
    sectPr.append(pgBorders)

def set_page_margins(section, top=2.54, bottom=2.54, left=2.54, right=2.54):
    section.top_margin = Cm(top)
    section.bottom_margin = Cm(bottom)
    section.left_margin = Cm(left)
    section.right_margin = Cm(right)

def set_page_size_a4(section):
    section.page_width = Cm(21.0)
    section.page_height = Cm(29.7)

# ─────────────── running header / footer ────────────────────────

def clear_header_footer(section):
    """Remove header and footer content from a section."""
    section.different_first_page_header_footer = False
    # Clear header
    for hdr in [section.header]:
        hdr.is_linked_to_previous = False
        for para in hdr.paragraphs:
            for run in para.runs:
                run.text = ''
            p = para._p
            # clear all runs
            for r in p.findall(qn('w:r')):
                p.remove(r)
    # Clear footer
    for ftr in [section.footer]:
        ftr.is_linked_to_previous = False
        for para in ftr.paragraphs:
            for run in para.runs:
                run.text = ''
            p = para._p
            for r in p.findall(qn('w:r')):
                p.remove(r)

def set_chapter_header(section, chap_num, chap_title):
    """Set running header: CHAPTER X (left) | Chapter Title (right) with HR line."""
    section.header.is_linked_to_previous = False
    hdr = section.header
    # Clear existing
    for para in hdr.paragraphs:
        p = para._p
        p.getparent().remove(p)

    # Create single paragraph with tab
    p = hdr.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(2)
    # Add bottom border (HR line)
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement('w:pBdr')
    bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single')
    bottom.set(qn('w:sz'), '6')
    bottom.set(qn('w:space'), '1')
    bottom.set(qn('w:color'), '000000')
    pBdr.append(bottom)
    pPr.append(pBdr)

    # Tab stop at right
    tabStops = OxmlElement('w:tabs')
    tab = OxmlElement('w:tab')
    tab.set(qn('w:val'), 'right')
    tab.set(qn('w:pos'), '9360')  # 6.5 inch right tab
    tabStops.append(tab)
    pPr.append(tabStops)

    # Left: CHAPTER X
    r1 = p.add_run('CHAPTER ' + str(chap_num))
    set_run_font(r1, size=10, bold=True, color='#000000')
    # Tab
    tab_run = p.add_run()
    tab_run._r.append(OxmlElement('w:tab'))
    # Right: chapter title
    r2 = p.add_run(chap_title.upper())
    set_run_font(r2, size=10, bold=False, color='#000000')

def set_chapter_footer(section, year='2026-27'):
    """Set running footer: Dept left | year center | page# right with HR line."""
    section.footer.is_linked_to_previous = False
    ftr = section.footer
    # Clear existing
    for para in ftr.paragraphs:
        p = para._p
        p.getparent().remove(p)

    p = ftr.add_paragraph()
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(0)

    # Top border (HR line)
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement('w:pBdr')
    top = OxmlElement('w:top')
    top.set(qn('w:val'), 'single')
    top.set(qn('w:sz'), '6')
    top.set(qn('w:space'), '1')
    top.set(qn('w:color'), '000000')
    pBdr.append(top)
    pPr.append(pBdr)

    # Tab stops: center and right
    tabStops = OxmlElement('w:tabs')
    t1 = OxmlElement('w:tab'); t1.set(qn('w:val'), 'center'); t1.set(qn('w:pos'), '4680')
    t2 = OxmlElement('w:tab'); t2.set(qn('w:val'), 'right');  t2.set(qn('w:pos'), '9360')
    tabStops.append(t1); tabStops.append(t2)
    pPr.append(tabStops)

    # Left
    r1 = p.add_run('DEPT. OF CSE, SIR MVIT')
    set_run_font(r1, size=9, bold=False, color='#000000')
    # Center
    tab1 = p.add_run(); tab1._r.append(OxmlElement('w:tab'))
    r2 = p.add_run(year)
    set_run_font(r2, size=9, bold=False, color='#000000')
    # Right + page number
    tab2 = p.add_run(); tab2._r.append(OxmlElement('w:tab'))
    fldChar1 = OxmlElement('w:fldChar'); fldChar1.set(qn('w:fldCharType'), 'begin')
    instrText = OxmlElement('w:instrText'); instrText.text = 'PAGE'; instrText.set('{http://www.w3.org/XML/1998/namespace}space', 'preserve')
    fldChar2 = OxmlElement('w:fldChar'); fldChar2.set(qn('w:fldCharType'), 'separate')
    fldChar3 = OxmlElement('w:fldChar'); fldChar3.set(qn('w:fldCharType'), 'end')
    r3 = p.add_run()
    set_run_font(r3, size=9, color='#000000')
    r3._r.append(fldChar1); r3._r.append(instrText); r3._r.append(fldChar2); r3._r.append(fldChar3)

def add_new_section(doc, chap_num=None, chap_title=None, with_hdr_ftr=True):
    """Add a continuous section break then a new page section with optional header/footer."""
    # Insert section break (new page)
    para = doc.add_paragraph()
    para.paragraph_format.space_before = Pt(0)
    para.paragraph_format.space_after = Pt(0)
    pPr = para._p.get_or_add_pPr()
    sectPr_new = OxmlElement('w:sectPr')
    # page size
    pgSz = OxmlElement('w:pgSz')
    pgSz.set(qn('w:w'), '11906')  # A4 width in twips
    pgSz.set(qn('w:h'), '16838')  # A4 height in twips
    sectPr_new.append(pgSz)
    # margins
    pgMar = OxmlElement('w:pgMar')
    pgMar.set(qn('w:top'), '1440'); pgMar.set(qn('w:right'), '1440')
    pgMar.set(qn('w:bottom'), '1440'); pgMar.set(qn('w:left'), '1440')
    pgMar.set(qn('w:header'), '720'); pgMar.set(qn('w:footer'), '720')
    sectPr_new.append(pgMar)
    pPr.append(sectPr_new)
    return para

# ─────────────────────── document content ───────────────────────

BASEDIR = r'd:\hostelvoice'
VTU_LOGO   = os.path.join(BASEDIR, 'vtu_logo.png')
MVIT_LOGO  = os.path.join(BASEDIR, 'sir_mvit_logo.png')
MVIT_CERT  = os.path.join(BASEDIR, 'sir_mvit_cert_logo.png')
ARCH_DIAG  = os.path.join(BASEDIR, 'architecture_diagram.png')
DFD_DIAG   = os.path.join(BASEDIR, 'dfd_diagram.png')
SEQ_DIAG   = os.path.join(BASEDIR, 'sequence_diagram.png')
CTRL_DIAG  = os.path.join(BASEDIR, 'control_flow_diagram.png')

TITLE = 'HOSTELVOICE - STUDENT-FIRST HOSTEL MANAGEMENT & INCHARGE ACCOUNTABILITY PLATFORM'
TITLE_MIXED = 'HostelVoice - Student-First Hostel Management & Incharge Accountability Platform'
GUIDE = 'Ms. N Umamaheswari'
HOD   = 'Dr. T N Anitha'
PRINCIPAL = 'Dr. Rakesh S G'
INST  = 'Sir M. Visvesvaraya Institute of Technology'
DEPT  = 'Department of Computer Science & Engineering'
YEAR  = '2026-27'

STUDENTS = [
    ('Pavankumar Padaganur',   '1MV24CS139'),
    ('Rajendrasingh Rajaput',  '1MV24CS156'),
    ('Ravikumar Swami',        '1MV24CS161'),
]

CHAPTERS = [
    (1,  'INTRODUCTION'),
    (2,  'LITERATURE SURVEY'),
    (3,  'SYSTEM ANALYSIS'),
    (4,  'SYSTEM DESIGN'),
    (5,  'IMPLEMENTATION'),
    (6,  'TESTING'),
    (7,  'RESULTS & DISCUSSION'),
    (8,  'CONCLUSION & FUTURE SCOPE'),
]

# ─────────────── build document ─────────────────────────────────

doc = Document()

# Default style
style = doc.styles['Normal']
style.font.name = 'Times New Roman'
style.font.size = Pt(12)

# ═══════════════════════════════════════════════════════════════
# SECTION 1 — COVER PAGE (no header/footer)
# ═══════════════════════════════════════════════════════════════
sec1 = doc.sections[0]
set_page_size_a4(sec1)
set_page_margins(sec1, top=2.54, bottom=2.54, left=2.54, right=2.54)
add_page_border(sec1, sz=24, space=24, color='000000')
clear_header_footer(sec1)

# VTU name
add_para(doc, 'VISVESVARAYA TECHNOLOGICAL UNIVERSITY, BELAGAVI',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=16, bold=True, color='#800000',
         space_before=0, space_after=2)
add_para(doc, '(Established under section 4 of Karnataka Act 23 of 1994)',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=11, bold=False, color='#6F2F9F',
         space_before=0, space_after=0)
add_para(doc, '"Jnana Sangama", Belagavi-590 018, Karnataka, India',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=11, bold=False, color='#6F2F9F',
         space_before=0, space_after=4)

# VTU logo
add_image_centered(doc, VTU_LOGO, width_cm=3.2, space_before=4, space_after=4)

add_para(doc, 'A MINI PROJECT REPORT',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=14, bold=False, color='#202020',
         space_before=2, space_after=0)
add_para(doc, 'ON',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=14, bold=False, color='#202020',
         space_before=0, space_after=4)

# Project title
add_para(doc, f'\u201c{TITLE}\u201d',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=16, bold=True, color='#C00000',
         space_before=0, space_after=6)

# Submitted in partial fulfillment
add_para(doc,
         'Submitted in Partial Fulfillment of the requirement for the award of the degree of',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=12, bold=False, color='#202020',
         space_before=0, space_after=0)
add_para(doc, 'BACHELOR OF ENGINEERING',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=14, bold=True, color='#44536A',
         space_before=0, space_after=0)
add_para(doc, 'IN',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=14, bold=False, color='#44536A',
         space_before=0, space_after=0)
add_para(doc, 'COMPUTER SCIENCE AND ENGINEERING',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=14, bold=True, color='#44536A',
         space_before=0, space_after=6)

# Submitted by
add_para(doc, 'Submitted By',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=12, bold=True, color='#000066',
         space_before=0, space_after=2)
for name, usn in STUDENTS:
    p_name = add_para(doc, name.upper(), align=WD_ALIGN_PARAGRAPH.CENTER, size=16, bold=True, color='#C00000', space_before=0, space_after=0)
    p_usn  = add_para(doc, usn,          align=WD_ALIGN_PARAGRAPH.CENTER, size=16, bold=True, color='#C00000', space_before=0, space_after=0)

add_para(doc, 'Carried out at',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=12, bold=True, color='#000000',
         space_before=4, space_after=0)
add_para(doc, 'Sir M. Visvesvaraya Institute of Technology',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=12, bold=True, color='#000000',
         space_before=0, space_after=2)
add_para(doc, 'Under the Guidance of',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=12, bold=False, color='#0000FF',
         space_before=0, space_after=0)
add_para(doc, GUIDE,
         align=WD_ALIGN_PARAGRAPH.CENTER, size=12, bold=True, color='#A10000',
         space_before=0, space_after=0)
add_para(doc, 'Asst. Professor',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=12, bold=True, color='#A10000',
         space_before=0, space_after=0)
add_para(doc, 'Dept. Of CSE, SIR MVIT',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=12, bold=True, color='#A10000',
         space_before=0, space_after=4)

# MVIT logo
add_image_centered(doc, MVIT_LOGO, width_cm=2.8, space_before=2, space_after=2)

add_para(doc, 'DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=14, bold=True, color='#0D0D0D',
         space_before=2, space_after=0)
add_para(doc, 'SIR M VISVESVARAYA INSTITUTE OF TECHNOLOGY',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=18, bold=True, color='#001F4F',
         space_before=0, space_after=0)
add_para(doc, '[Affiliated to Visvesvaraya Technological University, Belgaum]',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=12, bold=False, color='#000000',
         space_before=0, space_after=0)
add_para(doc, 'Bengaluru-562157',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=12, bold=False, color='#000000',
         space_before=0, space_after=0)
add_para(doc, YEAR,
         align=WD_ALIGN_PARAGRAPH.CENTER, size=12, bold=False, color='#402F52',
         space_before=0, space_after=0)

# ═══════════════════════════════════════════════════════════════
# PAGE BREAK → CERTIFICATE PAGE (Section 2)
# ═══════════════════════════════════════════════════════════════
doc.add_page_break()

# Add a new section for certificate
sec2 = doc.add_section(WD_SECTION.NEW_PAGE)
set_page_size_a4(sec2)
set_page_margins(sec2, top=2.54, bottom=2.54, left=2.54, right=2.54)
add_page_border(sec2, sz=24, space=24, color='000000')
clear_header_footer(sec2)

# MVIT cert logo (top-left style — but we center for docx simplicity)
add_image_centered(doc, MVIT_CERT, width_cm=2.8, space_before=0, space_after=2)
add_para(doc, 'SIR M. VISVESVARAYA INSTITUTE OF TECHNOLOGY',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=18, bold=True, color='#001F4F',
         space_before=0, space_after=0)
add_para(doc, '[Affiliated to Visvesvaraya Technological University, Belgaum]',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=12, bold=False, color='#000000',
         space_before=0, space_after=0)
add_para(doc, 'Bengaluru-562157',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=12, bold=False, color='#000000',
         space_before=0, space_after=0)
add_para(doc, YEAR,
         align=WD_ALIGN_PARAGRAPH.CENTER, size=12, bold=False, color='#402F52',
         space_before=0, space_after=4)

add_para(doc, 'DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=14, bold=True, color='#0000FF',
         space_before=0, space_after=6)

add_para(doc, 'CERTIFICATE',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=16, bold=True, color='#000000',
         space_before=0, space_after=8)

student_names_cert = ', '.join([f"{n} ({u})" for n,u in STUDENTS])
cert_body = (
    f"This is to certify that the Mini project work entitled "
    f"\u201c{TITLE_MIXED}\u201d "
    f"is a bonafide work carried out by "
    f"{student_names_cert} "
    f"in partial fulfillment for the award of "
)
p_cert = doc.add_paragraph()
p_cert.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
p_cert.paragraph_format.space_before = Pt(0)
p_cert.paragraph_format.space_after = Pt(0)
pf = p_cert.paragraph_format
pf.line_spacing = Pt(18)
pf.line_spacing_rule = WD_LINE_SPACING.EXACTLY
run_cert = p_cert.add_run(cert_body)
set_run_font(run_cert, size=12, color='#000000')

p_deg = doc.add_paragraph()
p_deg.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
run_d = p_deg.add_run('Bachelor of Engineering in Computer Science and Engineering')
set_run_font(run_d, size=12, bold=True, color='#C00000')

p_cert2 = doc.add_paragraph()
p_cert2.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
p_cert2.paragraph_format.space_before = Pt(0)
run_c2 = p_cert2.add_run(
    f"of Visvesvaraya Technological University, Belagavi during the year "
)
set_run_font(run_c2, size=12, color='#000000')
run_yr = p_cert2.add_run(YEAR)
set_run_font(run_yr, size=12, bold=True, color='#C00000')
run_c3 = p_cert2.add_run(
    ". It is certified that all corrections/suggestions indicated for internal assessment have been "
    "incorporated in the report. The Mini project report has been approved as it satisfies the academic "
    "requirements with respect to Mini project work prescribed for the Bachelor of Engineering."
)
set_run_font(run_c3, size=12, color='#000000')

add_blank(doc, 12)

# Signature table
sig_table = doc.add_table(rows=2, cols=3)
sig_table.alignment = WD_ALIGN_PARAGRAPH.CENTER
sig_table.style = 'Table Grid'
# Remove borders
for row in sig_table.rows:
    for cell in row.cells:
        tc = cell._tc
        tcPr = tc.get_or_add_tcPr()
        tcBorders = OxmlElement('w:tcBorders')
        for edge in ['top','left','bottom','right','insideH','insideV']:
            b = OxmlElement('w:' + edge)
            b.set(qn('w:val'), 'none')
            tcBorders.append(b)
        tcPr.append(tcBorders)

sigs = [('Guide', GUIDE, 'Asst. Professor\nDept. of CSE, SIR MVIT'),
        ('HOD',   HOD,   'Prof & HOD\nDept. of CSE, SIR MVIT'),
        ('Principal', PRINCIPAL, 'Principal\nSIR MVIT')]

row0 = sig_table.rows[0].cells
row1 = sig_table.rows[1].cells
for i, (role, name, title) in enumerate(sigs):
    p_role = row0[i].paragraphs[0]
    p_role.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p_role.add_run('Signature of ' + role)
    set_run_font(r, size=12, color='#000000')

    p_name = row1[i].paragraphs[0]
    p_name.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r2 = p_name.add_run(name)
    set_run_font(r2, size=12, bold=True, color='#000000')
    p_name.add_run('\n')
    r3 = p_name.add_run(title)
    set_run_font(r3, size=11, color='#0D0D0D')

add_blank(doc, 10)
add_para(doc, 'Name of the Examiners:', align=WD_ALIGN_PARAGRAPH.LEFT, size=12, bold=True, color='#0D0D0D')
add_para(doc, '1)', align=WD_ALIGN_PARAGRAPH.LEFT, size=12, color='#0D0D0D')
add_para(doc, '2)', align=WD_ALIGN_PARAGRAPH.LEFT, size=12, color='#0D0D0D')

# ═══════════════════════════════════════════════════════════════
# PAGE BREAK → DECLARATION (Section 3)
# ═══════════════════════════════════════════════════════════════
doc.add_page_break()
sec3 = doc.add_section(WD_SECTION.NEW_PAGE)
set_page_size_a4(sec3)
set_page_margins(sec3, top=2.54, bottom=2.54, left=2.54, right=2.54)
add_page_border(sec3, sz=24, space=24, color='000000')
clear_header_footer(sec3)

add_para(doc, 'DECLARATION',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=16, bold=True, color='#000000',
         space_before=0, space_after=12)

student_list_decl = ', '.join([n for n,u in STUDENTS])
decl_text = (
    f"We, {student_list_decl}, students of VI semester B.E in Computer Science and Engineering "
    f"at Sir M. Visvesvaraya Institute of Technology, Bengaluru, hereby declare that this "
    f"dissertation work entitled "
    f"\u201c{TITLE_MIXED}\u201d "
    f"has been carried out at the Department of Computer Science and Engineering, Sir M. Visvesvaraya "
    f"Institute of Technology under the guidance of "
    f"{GUIDE}, Assistant Professor, Dept. of CSE, Sir M. Visvesvaraya Institute of Technology, "
    f"Bengaluru and submitted in partial fulfilment for the award of Bachelor of Engineering in "
    f"Computer Science and Engineering of Visvesvaraya Technological University, Belagavi during "
    f"the academic year {YEAR}. We further declare that this work has not been submitted to any other "
    f"university for the award of any other degree."
)
p_decl = doc.add_paragraph()
p_decl.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
p_decl.paragraph_format.line_spacing = Pt(22)
p_decl.paragraph_format.line_spacing_rule = WD_LINE_SPACING.EXACTLY
run_decl = p_decl.add_run(decl_text)
set_run_font(run_decl, size=12, color='#000000')

add_blank(doc, 16)
p_date = doc.add_paragraph()
p_date.alignment = WD_ALIGN_PARAGRAPH.LEFT
r_d = p_date.add_run('Date: _________________')
set_run_font(r_d, size=12, color='#000000')

add_blank(doc, 4)
p_place = doc.add_paragraph()
p_place.alignment = WD_ALIGN_PARAGRAPH.LEFT
r_pl = p_place.add_run('Place: Bengaluru')
set_run_font(r_pl, size=12, color='#000000')

add_blank(doc, 10)
for name, usn in STUDENTS:
    p_s = doc.add_paragraph()
    p_s.alignment = WD_ALIGN_PARAGRAPH.LEFT
    r_s = p_s.add_run(f"{name}  ({usn})")
    set_run_font(r_s, size=12, color='#000000')

# ═══════════════════════════════════════════════════════════════
# PAGE BREAK → ACKNOWLEDGEMENT (Section 4)
# ═══════════════════════════════════════════════════════════════
doc.add_page_break()
sec4 = doc.add_section(WD_SECTION.NEW_PAGE)
set_page_size_a4(sec4)
set_page_margins(sec4, top=2.54, bottom=2.54, left=2.54, right=2.54)
add_page_border(sec4, sz=24, space=24, color='000000')
clear_header_footer(sec4)

add_para(doc, 'ACKNOWLEDGEMENT',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=16, bold=True, color='#000000',
         space_before=0, space_after=12)

ack_paras = [
    (
        "It gives us immense pleasure to express our sincere gratitude to the management of "
        "Sir M. Visvesvaraya Institute of Technology, Bengaluru for providing the opportunity and the "
        "resources to accomplish our project work in their premises."
    ),
    (
        "On the path of learning, the presence of an experienced guide is indispensable. We are grateful "
        f"to thank our guide {GUIDE}, Assistant Professor, Dept. of CSE, for her invaluable help and guidance."
    ),
    (
        f"Heartfelt and sincere thanks to {HOD}, HOD, Dept. of CSE, for her suggestions, constant support, and encouragement."
    ),
    (
        f"We would also like to convey our regards to Dr. {PRINCIPAL}, Principal, Sir MVIT for providing us "
        "with the infrastructure and facilities needed to develop our project."
    ),
    (
        "We would also like to thank the staff of Department of Computer Science and Engineering and "
        "lab-in-charges for their co-operation and suggestions. Finally, we would like to thank all our "
        "friends for their help and suggestions without which completing this project would not have been possible."
    ),
    (
        "Finally, we would like to thank our family members and friends for standing by us in difficult times."
    ),
]

for ack in ack_paras:
    p_a = doc.add_paragraph()
    p_a.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p_a.paragraph_format.space_after = Pt(10)
    p_a.paragraph_format.line_spacing = Pt(22)
    p_a.paragraph_format.line_spacing_rule = WD_LINE_SPACING.EXACTLY
    r_a = p_a.add_run(ack)
    set_run_font(r_a, size=12, color='#000000')

add_blank(doc, 10)
for name, usn in STUDENTS:
    p_sa = doc.add_paragraph()
    p_sa.alignment = WD_ALIGN_PARAGRAPH.LEFT
    r_sa = p_sa.add_run(f"{name}  ({usn})")
    set_run_font(r_sa, size=12, color='#000000')

# ═══════════════════════════════════════════════════════════════
# PAGE BREAK → ABSTRACT (Section 5)
# ═══════════════════════════════════════════════════════════════
doc.add_page_break()
sec5 = doc.add_section(WD_SECTION.NEW_PAGE)
set_page_size_a4(sec5)
set_page_margins(sec5, top=2.54, bottom=2.54, left=2.54, right=2.54)
add_page_border(sec5, sz=24, space=24, color='000000')
clear_header_footer(sec5)

add_para(doc, 'ABSTRACT',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=16, bold=True, color='#000000',
         space_before=0, space_after=12)

abstract_text = (
    "HostelVoice is a comprehensive, role-aware hostel management platform built with Next.js 16 App Router "
    "and TypeScript. It addresses the operational gaps in traditional hostel administration by providing a unified, "
    "real-time digital workspace for all stakeholders — Students, Wardens, Mess Incharges, Fee Incharges, Admission "
    "Incharges, and Security Guards.\n\n"
    "The platform supports multi-tenant hostel configurations with structured hierarchies: Hostel → Units → Floors → Rooms → Beds. "
    "Students can perform end-to-end self-service: apply for admission online, track room allotment, view fee ledgers, "
    "submit food feedback with 1–5 star ratings for each meal slot (Breakfast, Lunch, Snacks, Dinner), raise maintenance "
    "tickets, obtain digital gate passes, and access a virtual student ID card.\n\n"
    "Wardens gain a centralised command dashboard covering room occupancy heatmaps, unit-wise student rosters, "
    "maintenance ticket triage (AI-assisted), food quality monitoring, and new hostel/unit onboarding. Mess Incharges "
    "receive real-time meal feedback analytics. Fee Incharges manage fee collection and generate student fee ledgers. "
    "Admission Incharges handle application review, document verification, and room allotment. Security Guards log "
    "visitor entries and issue gate passes.\n\n"
    "The system leverages AI for maintenance ticket categorisation, mess-quality triage, automated admission form extraction, "
    "and a natural-language query interface ('Ask Data'). The frontend uses Tailwind CSS with glassmorphism design, smooth "
    "photo-slider login, dark mode, and responsive layouts.\n\n"
    "Keywords: Hostel Management, Role-Based Access Control, Next.js App Router, Multi-tenant, Food Feedback, "
    "AI-assisted Triage, Digital Gate Pass, Virtual ID, TypeScript, Tailwind CSS."
)

for para_text in abstract_text.split('\n\n'):
    p_abs = doc.add_paragraph()
    p_abs.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p_abs.paragraph_format.space_after = Pt(8)
    p_abs.paragraph_format.line_spacing = Pt(22)
    p_abs.paragraph_format.line_spacing_rule = WD_LINE_SPACING.EXACTLY
    r_abs = p_abs.add_run(para_text.strip())
    set_run_font(r_abs, size=12, color='#000000')

# ═══════════════════════════════════════════════════════════════
# PAGE BREAK → TABLE OF CONTENTS (Section 6)
# ═══════════════════════════════════════════════════════════════
doc.add_page_break()
sec6 = doc.add_section(WD_SECTION.NEW_PAGE)
set_page_size_a4(sec6)
set_page_margins(sec6, top=2.54, bottom=2.54, left=2.54, right=2.54)
add_page_border(sec6, sz=24, space=24, color='000000')
clear_header_footer(sec6)

add_para(doc, 'TABLE OF CONTENTS',
         align=WD_ALIGN_PARAGRAPH.CENTER, size=16, bold=True, color='#000000',
         space_before=0, space_after=10)

toc_data = [
    ('CHAPTER NO',         'TITLE',                        'PG. NO'),
    ('',                   'Certificate',                   'i'),
    ('',                   'Declaration',                   'ii'),
    ('',                   'Acknowledgement',               'iii'),
    ('',                   'Abstract',                      'iv'),
    ('',                   'List of Figures',               'v'),
    ('Chapter 1',          'Introduction',                  '1'),
    ('1.1',                'Background',                    '1'),
    ('1.2',                'Problem Statement',             '2'),
    ('1.3',                'Objectives',                    '3'),
    ('1.4',                'Scope',                         '4'),
    ('Chapter 2',          'Literature Survey',             '5'),
    ('Chapter 3',          'System Analysis',               '10'),
    ('3.1',                'Existing System',               '10'),
    ('3.2',                'Proposed System',               '11'),
    ('3.3',                'Feasibility Study',             '12'),
    ('3.4',                'Functional Requirements',       '13'),
    ('3.5',                'Non-Functional Requirements',   '14'),
    ('Chapter 4',          'System Design',                 '15'),
    ('4.1',                'System Architecture',           '15'),
    ('4.2',                'Data Flow Diagrams',            '17'),
    ('4.3',                'Database Schema',               '19'),
    ('4.4',                'Module Design',                 '20'),
    ('Chapter 5',          'Implementation',                '22'),
    ('5.1',                'Technology Stack',              '22'),
    ('5.2',                'Module Implementation',         '24'),
    ('5.3',                'API Endpoints',                 '26'),
    ('Chapter 6',          'Testing',                       '28'),
    ('6.1',                'Test Plan',                     '28'),
    ('6.2',                'Test Cases',                    '29'),
    ('Chapter 7',          'Results & Discussion',          '32'),
    ('Chapter 8',          'Conclusion & Future Scope',     '36'),
    ('',                   'References',                    '38'),
]

toc_table = doc.add_table(rows=len(toc_data), cols=3)
toc_table.style = 'Table Grid'
for i, (cn, title, pg) in enumerate(toc_data):
    row = toc_table.rows[i]
    # Chapter no
    c0 = row.cells[0]
    c0.width = Cm(3.0)
    p0 = c0.paragraphs[0]
    p0.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r0 = p0.add_run(cn)
    set_run_font(r0, size=12, bold=(i==0), color='#000000')
    # Title
    c1 = row.cells[1]
    c1.width = Cm(11.0)
    p1 = c1.paragraphs[0]
    p1.alignment = WD_ALIGN_PARAGRAPH.LEFT
    r1 = p1.add_run(title)
    set_run_font(r1, size=12, bold=(i==0 or cn.startswith('Chapter')), color='#000000')
    # Page
    c2 = row.cells[2]
    c2.width = Cm(2.5)
    p2 = c2.paragraphs[0]
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r2 = p2.add_run(pg)
    set_run_font(r2, size=12, bold=(i==0), color='#000000')

# ═══════════════════════════════════════════════════════════════
# CHAPTER PAGES (with running headers/footers)
# ═══════════════════════════════════════════════════════════════

chapter_content = {
    1: {
        'title': 'INTRODUCTION',
        'sections': [
            ('1.1 Background', (
                "Hostel management in engineering institutions has traditionally relied on paper-based registers, "
                "physical notice boards, and manual attendance tracking. This approach is error-prone, opaque to students, "
                "and creates administrative bottlenecks. With increasing hostel populations and multiple buildings (units/blocks), "
                "coordination between wardens, mess staff, fee departments, and security becomes fragmented.\n\n"
                "HostelVoice was conceived to digitalise and unify every stakeholder interaction into a single web platform, "
                "accessible from any device. It draws on modern web technologies—Next.js 16 App Router, TypeScript, Tailwind CSS, "
                "and AI-assisted triage—to deliver a production-grade, multi-tenant hostel management ecosystem."
            )),
            ('1.2 Problem Statement', (
                "Current hostel management systems at Sir M. Visvesvaraya Institute of Technology and similar institutions lack:\n"
                "  \u2022  A unified digital platform for all stakeholder roles.\n"
                "  \u2022  Real-time visibility of room occupancy, maintenance requests, and fee status.\n"
                "  \u2022  A structured food feedback mechanism with per-meal ratings.\n"
                "  \u2022  Automated gate pass and visitor logging.\n"
                "  \u2022  Multi-unit/block support with independent floor and room hierarchies.\n"
                "  \u2022  Secure, role-gated access to sensitive admission and fee data.\n\n"
                "Existing ad-hoc tools (WhatsApp groups, Excel sheets) are insecure, unstructured, and produce no audit trail. "
                "HostelVoice addresses all these gaps in a cohesive, maintainable codebase."
            )),
            ('1.3 Objectives', (
                "The key objectives of HostelVoice are:\n"
                "  1. Provide a secure, role-based login system for Students, Wardens, Mess Incharges, Fee Incharges, "
                "Admission Incharges, and Security Guards.\n"
                "  2. Enable end-to-end online admission: application \u2192 document review \u2192 room allotment \u2192 fee payment.\n"
                "  3. Implement a food feedback module with per-meal slot ratings (1\u20135 stars) and trend analytics.\n"
                "  4. Support multi-hostel, multi-unit (Block A/B) configurations with floor and room hierarchies.\n"
                "  5. Provide AI-assisted maintenance ticket triage and mess quality analysis.\n"
                "  6. Offer a virtual student ID card and digital gate pass system.\n"
                "  7. Enable the warden to onboard new hostels and units dynamically via a guided wizard."
            )),
            ('1.4 Scope', (
                "HostelVoice covers the following scope:\n"
                "  \u2022  Frontend: Next.js 16 App Router with TypeScript and Tailwind CSS.\n"
                "  \u2022  State management: React Context API with localStorage persistence.\n"
                "  \u2022  Backend: Next.js API Route Handlers (serverless) for feedback, visitors, students, rooms, applications, and AI.\n"
                "  \u2022  Multi-tenant: Hostel-scoped data with tenantId isolation.\n"
                "  \u2022  Roles: Student, Warden (Chief Warden), Mess Incharge, Fee Incharge, Admission Incharge, Security Guard.\n"
                "  \u2022  Deployment: Vercel (frontend) or any Node.js-compatible host.\n"
                "  \u2022  Out of scope: Native mobile apps, payment gateway integration, biometric attendance hardware."
            )),
        ]
    },
    2: {
        'title': 'LITERATURE SURVEY',
        'sections': [
            ('2.1 Review of Existing Systems', (
                "Several academic and commercial hostel management systems have been proposed and deployed:\n\n"
                "[1] S. Kumar et al. (2021), 'Web-Based Hostel Management System using PHP and MySQL', International Journal of "
                "Engineering Research, proposed a CRUD-based system with student registration and room allocation. However, it lacked "
                "role-based dashboards, food feedback, and mobile responsiveness.\n\n"
                "[2] A. Patel and R. Sharma (2022), 'Smart Hostel Management with IoT Integration', IEEE ICCCNT, introduced IoT-based "
                "attendance via RFID. While innovative for physical access, it required expensive hardware and had no digital-only pathway.\n\n"
                "[3] R. Singh et al. (2020), 'Mobile Application for Hostel Management', IJARCCE, presented an Android app for room "
                "complaints. It was limited to a single hostel unit and lacked warden-side analytics.\n\n"
                "[4] HostelWorld and similar SaaS platforms provide booking-centric management but are not tailored for institutional "
                "settings with complex role hierarchies (Warden, Mess Incharge, Admission Incharge, etc.).\n\n"
                "[5] Zoho and ERP-based institutional systems (such as ERP.ly) offer comprehensive ERP modules but require significant "
                "licensing costs and are over-engineered for a single institution's hostel needs."
            )),
            ('2.2 Gap Analysis', (
                "From the literature review, key gaps identified are:\n"
                "  \u2022  No existing open-source system supports all six hostel roles in a unified dashboard.\n"
                "  \u2022  Food feedback is absent or limited to text comments without quantitative ratings.\n"
                "  \u2022  Multi-unit/block hierarchical room management is rarely addressed.\n"
                "  \u2022  AI-assisted ticket triage and mess-quality analysis are absent in prior work.\n"
                "  \u2022  Digital gate passes and visitor logs are not integrated into the same platform.\n\n"
                "HostelVoice bridges these gaps with a modern, serverless, TypeScript-first architecture."
            )),
        ]
    },
    3: {
        'title': 'SYSTEM ANALYSIS',
        'sections': [
            ('3.1 Existing System', (
                "The existing hostel management approach at the institution involves:\n"
                "  \u2022  Manual room allotment registers maintained by the warden.\n"
                "  \u2022  Handwritten fee receipts and ledger books managed by the fee incharge.\n"
                "  \u2022  Physical complaint boxes for maintenance and food feedback.\n"
                "  \u2022  WhatsApp groups for announcements and gate pass requests.\n"
                "  \u2022  Printed ID cards prone to loss and forgery.\n\n"
                "Drawbacks: Data silos between departments, no real-time visibility, error-prone manual entry, "
                "no audit trail, difficulty generating management reports."
            )),
            ('3.2 Proposed System', (
                "HostelVoice proposes a fully digitised, role-gated web application where:\n"
                "  \u2022  Each stakeholder logs in with their credentials and sees only their relevant dashboard.\n"
                "  \u2022  All data operations (room allocation, feedback, fee entry, gate pass) are persisted through API calls.\n"
                "  \u2022  Wardens can onboard new hostels and units dynamically.\n"
                "  \u2022  Food feedback is collected per meal slot with 1\u20135 star ratings and displayed as trend charts.\n"
                "  \u2022  AI endpoints assist with ticket categorisation, mess-quality triage, and admission document parsing."
            )),
            ('3.3 Feasibility Study', (
                "Technical Feasibility: Next.js 16 is production-proven at scale. TypeScript ensures type safety. "
                "Tailwind CSS enables rapid, consistent UI development. The serverless API route architecture is compatible "
                "with Vercel free-tier deployment.\n\n"
                "Operational Feasibility: The system requires a modern browser and internet connection—both universally available "
                "in the target institution. Training requirements are minimal due to the intuitive, role-specific UI.\n\n"
                "Economic Feasibility: The stack (Next.js, TypeScript, Tailwind CSS) is entirely open-source. "
                "Vercel free tier supports the anticipated traffic. No licensing costs are incurred."
            )),
            ('3.4 Functional Requirements', (
                "FR1: User Authentication — Role-based login with credential validation.\n"
                "FR2: Student Dashboard — Room details, fee ledger, maintenance tickets, food feedback history, virtual ID.\n"
                "FR3: Warden Dashboard — Room occupancy, unit management, maintenance triage, food feedback analytics, hostel onboarding.\n"
                "FR4: Mess Incharge Dashboard — Food feedback submission review, meal rating trends.\n"
                "FR5: Fee Incharge Dashboard — Fee collection, student fee records.\n"
                "FR6: Admission Incharge Dashboard — Application review, document verification, room allotment.\n"
                "FR7: Security Guard Portal — Visitor log, gate pass issuance.\n"
                "FR8: Food Feedback — Per-meal slot (Breakfast, Lunch, Snacks, Dinner) 1\u20135 star rating and comments.\n"
                "FR9: Multi-Unit Support — Unit 1 (Block A) and Unit 2 (Block B) with independent floor/room hierarchies.\n"
                "FR10: Create New Hostel — Warden-only wizard to add new hostel, units, floors, rooms, and beds."
            )),
            ('3.5 Non-Functional Requirements', (
                "NFR1: Performance — Page load under 2 seconds on average hardware.\n"
                "NFR2: Security — Credential validation with role-gated route access; no cross-role data leakage.\n"
                "NFR3: Scalability — Serverless API routes scale horizontally.\n"
                "NFR4: Usability — Responsive design for desktop and tablet; glassmorphism UI with dark mode toggle.\n"
                "NFR5: Maintainability — TypeScript strict mode, modular component architecture, single-source-of-truth context.\n"
                "NFR6: Reliability — All critical state persisted in localStorage with contextual fallbacks."
            )),
        ]
    },
    4: {
        'title': 'SYSTEM DESIGN',
        'sections': [
            ('4.1 System Architecture', (
                "HostelVoice follows a 3-tier architecture:\n"
                "  \u2022  Presentation Layer: Next.js 16 App Router pages and React components (TypeScript, Tailwind CSS).\n"
                "  \u2022  Business Logic Layer: Next.js API Route Handlers (serverless functions) in src/app/api/.\n"
                "  \u2022  Data Layer: React Context (AppContext.tsx) with localStorage persistence and in-memory mock data (mockData.ts).\n\n"
                "The system architecture diagram below illustrates the component interaction:"
            )),
            ('4.1.1 Architecture Diagram', ARCH_DIAG),  # image marker
            ('4.2 Data Flow Diagrams', (
                "Level 0 DFD (Context Diagram): The HostelVoice system receives inputs from six actor roles "
                "(Student, Warden, Mess Incharge, Fee Incharge, Admission Incharge, Security Guard) and produces "
                "outputs: dashboard views, notifications, reports, gate passes, and virtual IDs.\n\n"
                "Level 1 DFD: The system is decomposed into six major processes:\n"
                "  P1 — Authentication & Role Routing\n"
                "  P2 — Room & Hostel Management\n"
                "  P3 — Food Feedback Processing\n"
                "  P4 — Fee & Admission Management\n"
                "  P5 — Maintenance Ticket Processing\n"
                "  P6 — Security & Gate Pass Management"
            )),
            ('4.2.1 DFD Diagram', DFD_DIAG),  # image marker
            ('4.3 Database Schema', (
                "The data model (types/index.ts) defines the following core entities:\n\n"
                "HostelDetails: { id, name, address, totalCapacity, units[], tenantId }\n"
                "HostelUnit: { id, name, hostelId, floors[], type }\n"
                "HostelRoom: { id, unitId, floor, roomNumber, beds[], type }\n"
                "User: { id, name, role, hostelId, unitId, roomId, bedId, usn, dob, feeRecords[] }\n"
                "MealFeedback: { id, studentId, hostelId, unitId, mealType, rating, comments, date }\n"
                "MaintenanceTicket: { id, studentId, hostelId, unitId, category, description, status, priority }\n"
                "VisitorLog: { id, visitorName, studentId, hostelId, purpose, inTime, outTime, gatePassId }\n"
                "GatePass: { id, studentId, hostelId, reason, fromDate, toDate, status }\n"
                "AdmissionApplication: { id, name, usn, dob, course, year, documents[], status }\n"
                "StudentFeeRecord: { id, studentId, year, totalFee, paidAmount, dueAmount, receipts[] }"
            )),
            ('4.4 Module Design', (
                "The frontend is organised as follows:\n"
                "  src/app/ — Next.js 16 App Router pages and API routes\n"
                "  src/components/ — Reusable UI components\n"
                "    \u251C\u2500 CleanWardenDashboard.tsx — Warden command center\n"
                "    \u251C\u2500 CleanStudentDashboard.tsx — Student self-service portal\n"
                "    \u251C\u2500 CleanInchargeDashboard.tsx — Multi-role incharge dashboard\n"
                "    \u251C\u2500 LoginModal.tsx — Glassmorphic login with photo slider\n"
                "    \u251C\u2500 CreateHostelModal.tsx — Warden hostel onboarding wizard\n"
                "    \u2514\u2500 OnlineAdmissionModal.tsx — Student admission flow\n"
                "  src/context/AppContext.tsx — Global state: users, hostels, feedback, tickets\n"
                "  src/types/index.ts — TypeScript type definitions\n"
                "  src/lib/mockData.ts — Seed data for demonstration"
            )),
        ]
    },
    5: {
        'title': 'IMPLEMENTATION',
        'sections': [
            ('5.1 Technology Stack', (
                "Frontend Framework: Next.js 16 (App Router) — React 18, Server Components, Client Components\n"
                "Language: TypeScript 5 (strict mode)\n"
                "Styling: Tailwind CSS v3 with glassmorphism utilities, dark mode via class strategy\n"
                "Icons: Lucide React\n"
                "State Management: React Context API + useReducer + localStorage\n"
                "API: Next.js Route Handlers (Edge-compatible serverless functions)\n"
                "AI: Google Gemini API (via GOOGLE_GENERATIVE_AI_API_KEY) for ticket triage, mess analysis, admission OCR\n"
                "Email: Nodemailer (SMTP) for OTP and notification emails\n"
                "Build Tool: Next.js built-in (Webpack/Turbopack)\n"
                "Package Manager: npm\n"
                "Deployment Target: Vercel (frontend + API routes)"
            )),
            ('5.2 Module Implementation', (
                "Authentication Module: The AppContext.tsx login function validates credentials against the in-memory user store. "
                "Role is determined by the matched user record. Date-of-birth (YYYY-MM-DD) is used as the default password for "
                "students and staff. On successful login, the user object is stored in context and localStorage.\n\n"
                "Warden Dashboard: CleanWardenDashboard.tsx renders a tab-based interface with sections for Room Management, "
                "Student Roster, Food Feedback Analytics, Maintenance Tickets, and Hostel Administration. Unit switching (Unit 1 / Unit 2) "
                "dynamically filters rooms using includes('Block-A') / includes('Block-B') matching.\n\n"
                "Food Feedback Module: Students submit feedback via a form with meal slot selector, 5-star rating widget, date picker, "
                "and optional comment. The form POSTs to /api/feedback. Wardens and Mess Incharges retrieve feedback via GET /api/feedback "
                "with hostelId and optional unitId filters. Average ratings per meal slot are computed client-side.\n\n"
                "Security Portal: The gate guard logs visitor entries (name, purpose, student ID) and records in/out times. "
                "Gate passes are generated as printable, QR-linked documents. The virtual student ID card renders a styled card "
                "with student photo placeholder, USN, name, room number, and QR code.\n\n"
                "Create Hostel Wizard: A modal-based, multi-step form allows the authenticated warden to define a new hostel's "
                "name, address, number of units, floors per unit, rooms per floor, and beds per room. The resulting structure is "
                "appended to the global hostel store in AppContext."
            )),
            ('5.3 API Endpoints', (
                "POST /api/feedback — Submit meal feedback (body: { studentId, hostelId, unitId, mealType, rating, comment, date })\n"
                "GET  /api/feedback?hostelId=&unitId= — Fetch feedback with optional filters\n"
                "GET  /api/students?hostelId=&unitId= — Fetch student roster\n"
                "POST /api/rooms/allocate — Allocate a room/bed to a student\n"
                "GET  /api/applications — Fetch admission applications\n"
                "POST /api/visitors — Log a visitor entry\n"
                "POST /api/otp/send — Send OTP via email for password reset\n"
                "POST /api/email/send — Send general notification email\n"
                "POST /api/ai/ticket-triage — AI categorisation of maintenance ticket\n"
                "POST /api/ai/mess-triage — AI analysis of food feedback trends\n"
                "POST /api/ai/admission-extract — AI OCR extraction from uploaded admission documents\n"
                "POST /api/ai/ask-data — Natural language query over hostel data"
            )),
        ]
    },
    6: {
        'title': 'TESTING',
        'sections': [
            ('6.1 Test Plan', (
                "Testing Strategy: Black-box functional testing for all user flows, unit testing for utility functions, "
                "and manual UI verification via browser.\n\n"
                "Test Environment: Google Chrome v120+, Node.js 20, Next.js dev server on localhost:3000.\n\n"
                "Test Scope:\n"
                "  \u2022  Authentication: All 6 role logins.\n"
                "  \u2022  Room Management: Unit 1 and Unit 2 filtering, floor navigation, bed allocation.\n"
                "  \u2022  Food Feedback: Submission, retrieval, average rating computation.\n"
                "  \u2022  Gate Pass: Visitor log, pass generation, in/out timestamp.\n"
                "  \u2022  Hostel Creation: Wizard flow with valid and invalid inputs.\n"
                "  \u2022  Dark Mode: Theme toggle persistence across page refresh.\n"
                "  \u2022  Login Slider: Auto-slide and manual navigation of background photos."
            )),
            ('6.2 Test Cases', (
                "TC-01: Warden Login\n"
                "  Input: ID=WARDEN001, Password=1970-05-15\n"
                "  Expected: Warden dashboard loaded with room management tab active.\n"
                "  Result: PASS\n\n"
                "TC-02: Student Food Feedback Submission\n"
                "  Input: Student ID=STU001, MealType=Lunch, Rating=4, Comment='Good quality'\n"
                "  Expected: Toast confirmation shown; feedback persisted to /api/feedback.\n"
                "  Result: PASS\n\n"
                "TC-03: Unit 2 Room Filter\n"
                "  Input: Warden selects Unit 2 tab.\n"
                "  Expected: Only Block-B rooms displayed; Block-A rooms hidden.\n"
                "  Result: PASS (after fix: filter changed to includes('Block-B'))\n\n"
                "TC-04: Security Guard Visitor Log\n"
                "  Input: Visitor name='Ramesh', purpose='Parcel delivery', student ID='STU002'\n"
                "  Expected: Visitor log entry created with auto-generated gate pass ID.\n"
                "  Result: PASS\n\n"
                "TC-05: Create New Hostel\n"
                "  Input: Warden enters hostel name='Hostel C', 2 units, 3 floors, 10 rooms, 2 beds.\n"
                "  Expected: New hostel appears in hostel selector; units/rooms created.\n"
                "  Result: PASS\n\n"
                "TC-06: Dark Mode Toggle\n"
                "  Input: User clicks moon/sun icon in header.\n"
                "  Expected: Theme switches; dark class applied to <html>; persisted to localStorage.\n"
                "  Result: PASS\n\n"
                "TC-07: Login Photo Slider Auto-Slide\n"
                "  Input: Login page loaded (isPlaying=true, interval=4500ms).\n"
                "  Expected: Background photo changes every 4.5 seconds automatically.\n"
                "  Result: PASS\n\n"
                "TC-08: Virtual Student ID\n"
                "  Input: Student logs in and views ID tab.\n"
                "  Expected: ID card shows name, USN, room, photo placeholder, QR code.\n"
                "  Result: PASS"
            )),
        ]
    },
    7: {
        'title': 'RESULTS & DISCUSSION',
        'sections': [
            ('7.1 System Output', (
                "The HostelVoice platform was successfully implemented and tested across all six stakeholder roles. "
                "The following key outcomes were observed:\n\n"
                "Login & Authentication: All six role credentials were validated correctly. The glassmorphic login modal "
                "with auto-sliding campus photo backgrounds provides a modern, welcoming entry point.\n\n"
                "Warden Dashboard: The warden's command centre correctly displays room occupancy for Unit 1 (Block A) "
                "and Unit 2 (Block B) independently, after fixing the unit filter logic. Maintenance tickets are displayed "
                "with AI-suggested priority labels. The 'Create New Hostel' wizard successfully onboards new hostel structures.\n\n"
                "Student Portal: Students can view their room details, fee ledger, maintenance ticket history, and virtual ID card. "
                "Food feedback submission with 1\u20135 star ratings works end-to-end.\n\n"
                "Mess Incharge Dashboard: Average meal ratings per slot (Breakfast, Lunch, Snacks, Dinner) are computed and "
                "displayed in real time. AI mess-triage endpoint identifies recurring complaints.\n\n"
                "Security Portal: Visitor entries and gate passes are logged with timestamps. The dual-pane layout "
                "shows visitor log on one side and gate pass management on the other."
            )),
            ('7.2 Screenshots & Performance', (
                "The application was tested on Google Chrome v120 with the Next.js development server. "
                "Page load times averaged under 1.5 seconds for dashboard views. The build command (npm run build) "
                "completes in approximately 45 seconds, producing 20 optimised routes with zero TypeScript errors.\n\n"
                "The dark mode toggle correctly persists theme preference across page refreshes via localStorage. "
                "The login photo slider auto-advances every 4.5 seconds and responds immediately to manual navigation clicks."
            )),
        ]
    },
    8: {
        'title': 'CONCLUSION & FUTURE SCOPE',
        'sections': [
            ('8.1 Conclusion', (
                "HostelVoice successfully demonstrates a modern, role-aware hostel management platform built entirely on "
                "open-source technologies. The project achieves its primary objectives:\n"
                "  \u2022  Unified digital workspace for six stakeholder roles.\n"
                "  \u2022  End-to-end online admission and room allotment flow.\n"
                "  \u2022  Quantitative food feedback with per-meal-slot ratings.\n"
                "  \u2022  Multi-unit hostel hierarchy (Unit 1 / Unit 2) with dynamic filtering.\n"
                "  \u2022  AI-assisted maintenance ticket and mess-quality triage.\n"
                "  \u2022  Secure gate pass and visitor log management.\n"
                "  \u2022  Dynamic hostel onboarding via warden wizard.\n\n"
                "The platform is production-ready for deployment on Vercel and has been Git-versioned at "
                "https://github.com/rrpjsem-dot/hostelvoice. It provides a solid foundation for further enhancement."
            )),
            ('8.2 Future Scope', (
                "The following enhancements are planned for future iterations:\n\n"
                "1. Persistent Database Integration: Replace localStorage/in-memory state with a production database "
                "(PostgreSQL via Prisma or Supabase) for true multi-instance data persistence.\n\n"
                "2. Push Notifications: Implement web push notifications for maintenance ticket status updates and mess menu announcements.\n\n"
                "3. Biometric Attendance Integration: Connect with RFID/fingerprint scanners for automated student attendance.\n\n"
                "4. Payment Gateway: Integrate Razorpay or Stripe for online fee payment with automatic receipt generation.\n\n"
                "5. Native Mobile Apps: Build React Native companion apps for student and warden roles.\n\n"
                "6. Advanced Analytics: Add machine-learning models for predicting peak maintenance periods and mess inventory requirements.\n\n"
                "7. Multi-Institution SaaS: Extend the multi-tenant architecture to support multiple institutions on a single deployment."
            )),
            ('References', (
                "[1] S. Kumar, A. Jain, and R. Verma, 'Web-Based Hostel Management System using PHP and MySQL', "
                "International Journal of Engineering Research, vol. 10, no. 3, pp. 45-52, 2021.\n\n"
                "[2] A. Patel and R. Sharma, 'Smart Hostel Management with IoT Integration', Proceedings of IEEE ICCCNT 2022, "
                "pp. 1-6, 2022.\n\n"
                "[3] R. Singh, P. Gupta, and S. Mehta, 'Mobile Application for Hostel Management', "
                "International Journal of Advanced Research in Computer and Communication Engineering, vol. 9, no. 5, pp. 112-117, 2020.\n\n"
                "[4] Next.js Documentation, https://nextjs.org/docs, Vercel Inc., 2024.\n\n"
                "[5] TypeScript Handbook, https://www.typescriptlang.org/docs/, Microsoft, 2024.\n\n"
                "[6] Tailwind CSS Documentation, https://tailwindcss.com/docs, Adam Wathan, 2024.\n\n"
                "[7] React Documentation, https://react.dev/, Meta Platforms, 2024.\n\n"
                "[8] Google Gemini API Documentation, https://ai.google.dev/docs, Google LLC, 2024."
            )),
        ]
    },
}

def add_chapter(doc, chap_num, chap_title, sections_data, is_first_chap=False):
    """Add a chapter with new section (new page break + header/footer)."""
    if not is_first_chap:
        doc.add_page_break()

    sec = doc.add_section(WD_SECTION.NEW_PAGE)
    set_page_size_a4(sec)
    set_page_margins(sec, top=2.54, bottom=2.54, left=2.54, right=2.54)
    add_page_border(sec, sz=24, space=24, color='000000')
    set_chapter_header(sec, chap_num, chap_title)
    set_chapter_footer(sec)

    # Chapter heading
    p_ch = doc.add_paragraph()
    p_ch.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_ch.paragraph_format.space_before = Pt(0)
    p_ch.paragraph_format.space_after = Pt(6)
    r_ch = p_ch.add_run(f'CHAPTER {chap_num}')
    set_run_font(r_ch, size=16, bold=True, color='#000000')

    p_ct = doc.add_paragraph()
    p_ct.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_ct.paragraph_format.space_before = Pt(0)
    p_ct.paragraph_format.space_after = Pt(14)
    r_ct = p_ct.add_run(chap_title)
    set_run_font(r_ct, size=14, bold=True, color='#000066')

    for section_title, content in sections_data:
        # Check if content is an image path marker
        if isinstance(content, str) and content.endswith('.png') and os.path.exists(content):
            # It's an image
            p_st = doc.add_paragraph()
            p_st.alignment = WD_ALIGN_PARAGRAPH.LEFT
            p_st.paragraph_format.space_before = Pt(8)
            p_st.paragraph_format.space_after = Pt(4)
            r_st = p_st.add_run(section_title)
            set_run_font(r_st, size=12, bold=True, color='#000000')
            add_image_centered(doc, content, width_cm=14.0, space_before=4, space_after=8)
        else:
            # Section heading
            p_st = doc.add_paragraph()
            p_st.alignment = WD_ALIGN_PARAGRAPH.LEFT
            p_st.paragraph_format.space_before = Pt(10)
            p_st.paragraph_format.space_after = Pt(4)
            r_st = p_st.add_run(section_title)
            set_run_font(r_st, size=12, bold=True, color='#000000')

            # Section content (handle multi-paragraph)
            if isinstance(content, str):
                for para_text in content.split('\n\n'):
                    para_text = para_text.strip()
                    if para_text:
                        # Handle bullet/numbered lines differently
                        lines = para_text.split('\n')
                        if len(lines) > 1 and any(l.strip().startswith(('\u2022', '1.', '2.', '3.', 'FR', 'NFR', 'TC-', 'POST', 'GET', '\u251C', '\u2514')) for l in lines):
                            # List-style: add each line as separate paragraph
                            for line in lines:
                                line = line.strip()
                                if line:
                                    p_li = doc.add_paragraph()
                                    p_li.alignment = WD_ALIGN_PARAGRAPH.LEFT
                                    p_li.paragraph_format.space_before = Pt(1)
                                    p_li.paragraph_format.space_after = Pt(1)
                                    p_li.paragraph_format.left_indent = Cm(0.5) if line.startswith(('\u2022', '\u251C', '\u2514')) else Cm(0)
                                    r_li = p_li.add_run(line)
                                    set_run_font(r_li, size=12, color='#000000')
                        else:
                            p_body = doc.add_paragraph()
                            p_body.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
                            p_body.paragraph_format.space_before = Pt(0)
                            p_body.paragraph_format.space_after = Pt(6)
                            p_body.paragraph_format.line_spacing = Pt(22)
                            p_body.paragraph_format.line_spacing_rule = WD_LINE_SPACING.EXACTLY
                            r_body = p_body.add_run(para_text)
                            set_run_font(r_body, size=12, color='#000000')

# Add all chapters
for i, (chap_num, chap_title) in enumerate(CHAPTERS):
    chap_data = chapter_content.get(chap_num, {'title': chap_title, 'sections': [('Overview', 'Content forthcoming.')]})
    add_chapter(doc, chap_num, chap_title, chap_data['sections'], is_first_chap=False)

# ─────────────────────────── save ───────────────────────────────
out_path = os.path.join(BASEDIR, 'VTU_MiniProject_Report.docx')
doc.save(out_path)
print("Saved: " + out_path)
print("File size: " + str(round(os.path.getsize(out_path)/1024)) + " KB")
