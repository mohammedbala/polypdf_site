"""Regenerate all twelve owned sample PDFs and the accompanying demo guide."""
from pathlib import Path
import sys, json, subprocess, hashlib, html, zipfile, shutil
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from PIL import Image, ImageEnhance, ImageFilter
from pypdf import PdfReader, PdfWriter
from pypdf.annotations import Text
from pypdf.generic import DictionaryObject, NameObject, ArrayObject, TextStringObject
from common import W,H,OX,OY,S
import architecture, civil_structure, mep

ROOT=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]  # optional output directory
TEMP=Path.cwd()/'tmp'/'pdfs'/'construction-demo'

def add_coordination_objects(path):
    writer=PdfWriter();writer.clone_document_from_reader(PdfReader(path))
    layers=[]
    for key,title in [('LARCH','Architecture'),('LMECH','Mechanical'),('LELEC','Electrical'),('LISSUES','Review issues')]:
        obj=DictionaryObject({NameObject('/Type'):NameObject('/OCG'),NameObject('/Name'):TextStringObject(title)})
        ref=writer._add_object(obj);layers.append(ref)
        for page in writer.pages:
            res=page['/Resources'].get_object()
            if '/Properties' not in res:res[NameObject('/Properties')]=DictionaryObject()
            res['/Properties'][NameObject('/'+key)]=ref
    writer.root_object[NameObject('/OCProperties')]=DictionaryObject({
      NameObject('/OCGs'):ArrayObject(layers),NameObject('/D'):DictionaryObject({
        NameObject('/Name'):TextStringObject('Coordination drawing layers'),
        NameObject('/BaseState'):NameObject('/ON'),NameObject('/Order'):ArrayObject(layers),
        NameObject('/ON'):ArrayObject(layers),NameObject('/OFF'):ArrayObject()})})
    issues=[('01',78,36,'Mechanical / Architecture','Duct through both corridor partitions: add openings and sleeve details.'),
            ('02',60,54,'Mechanical / Electrical','Coordinate diffuser and lighting service-zone clearances.'),
            ('03',42,24,'Electrical / Architecture','Coordinate cable tray penetration through partition.')]
    for number,x,y,trade,message in issues:
        xx=OX+x*S;yy=OY+y*S
        note=Text(rect=(xx+25,yy+25,xx+49,yy+49),text=f'ISSUE {number} | OPEN | {trade}\n{message}',open=False)
        note[NameObject('/T')]=TextStringObject('PolyPDF Demo Review')
        note[NameObject('/Subj')]=TextStringObject('Coordination issue '+number)
        writer.add_annotation(page_number=0,annotation=note)
    tmp=path.with_suffix('.working.pdf')
    with tmp.open('wb')as f:writer.write(f)
    tmp.replace(path)

def scanned_sample(out):
    name='12-Scanned-Legacy-Drawings.pdf'
    path=out/name
    c=canvas.Canvas(str(path),pagesize=(W,H),pageCompression=1,invariant=1)
    c.setTitle('Willow Creek Community Center | Image-only scanned drawings')
    c.setAuthor('PolyPDF - Original synthetic demonstration drawings')
    c.setSubject('True image-only OCR fixture. Fictional project. Not for construction.')
    pages=[]
    for index,(src,code,title) in enumerate([
      ('02-Architectural-Revision-A.pdf','A101','SCANNED FLOOR PLAN'),
      ('01-Civil-Site-and-Grading.pdf','C101','SCANNED SITE PLAN')]):
        prefix=TEMP/f'scan-source-{index+1}'
        subprocess.run(['pdftoppm','-f','1','-singlefile','-r','100','-png',str(out/src),str(prefix)],check=True,capture_output=True)
        im=Image.open(prefix.with_suffix('.png')).convert('L')
        im=ImageEnhance.Contrast(im).enhance(.90)
        # A repeatable warm-paper transfer; source geometry is kept at full scale.
        im=im.point(lambda x:28+x*.86).filter(ImageFilter.GaussianBlur(.12))
        jpeg=TEMP/f'scan-{index+1}.jpg';im.save(jpeg,quality=87,optimize=True)
        if index:c.showPage()
        c.drawImage(ImageReader(str(jpeg)),0,0,width=W,height=H)
        key=f'scan{index+1}';c.bookmarkPage(key);c.addOutlineEntry(f'{code} | {title}',key,level=0)
        pages.append(dict(sheet=code,title=title,scale='SAME AS SOURCE IMAGE',revision='A'))
    c.save()
    return dict(file=name,pages=pages,facts={'native_text_characters':0,'scan_resolution_dpi':100,'scan_source_files':['02-Architectural-Revision-A.pdf / A101','01-Civil-Site-and-Grading.pdf / C101'],'ocr_search_targets':['COMMUNITY ROOM','GROUND FLOOR PLAN','SITE PLAN','WILLOW CREEK']})

DESCRIPTIONS={
 '01':('Civil site and grading','Calibrate a site reference, measure boundary and paved areas, trace utilities, and review grading.','Start on C101. Use the dimensioned site boundary for calibration; count parking stalls separately from striping.'),
 '02':('Architectural baseline - Revision A','Snap to vector walls, measure lengths and room areas, and follow linked section references.','Calibrate the 20 ft graphic bar. Trace the 96 x 60 ft footprint: 5,760 SF and 312 LF. Click either 3/A201 section reference.'),
 '03':('Architectural change - Revision B','Compare or overlay two matching sheet sets and mark changed regions.','Compare this file with 02. On A101, the room 103/104 partition moves 6 ft east, door 104 moves 3 ft east and a 6 ft south window is added. A201 also shows the added window.'),
 '04':('Structure, foundations and framing','Measure slab area, apply depth for volume, count columns and measure framing.','For the gross slab, 5,760 SF at 6 in depth gives 106.67 CY before deductions. Treat these as demonstration inputs.'),
 '05':('Mechanical / HVAC','Find and count diffuser symbols, trace duct routes and review schedules.','On M101, search one clean diffuser symbol, restrict to the plan, and review matches. Plan and legend counts are recorded separately below.'),
 '06':('Electrical lighting and power','Count distinct fixture types, rotate symbol templates and trace circuits.','On E101, demonstrate separate searches for light fixtures and receptacles. Exclude the legend from plan counts.'),
 '07':('Plumbing water and drainage','Count fixtures, measure routed pipe lengths and review a riser.','On P101, keep WC, lavatory and drain counts separate. Use P501 for riser and detail review.'),
 '08':('Fire protection and life safety','Count sprinklers, smoke detectors and exit signs; mark review observations.','Use separate templates for each symbol family. Counts illustrate the authored sample and are not a code compliance assessment.'),
 '09':('Landscape and external works','Count plants, trace beds and paths, and calibrate enlarged site details.','Use L101 for plant counts and L501 for construction details. Legend symbols are excluded from the plan count.'),
 '10':('Interiors, finishes and millwork','Take off floor finishes and cabinetry; demonstrate different scale regions.','On I101, F1 = 5,184 SF and F2 = 576 SF. I501 contains 1:24, 1:8 and 1:4 views; calibrate a separate Scale Region for each view.'),
 '11':('Coordination, layers and review','Toggle four PDF layers, edit three native review notes and export review results.','Open X101, toggle Architecture/Mechanical/Electrical/Review issues where supported, then edit the sticky notes. Add clouds, status or responsibility and export the Markup Table.'),
 '12':('Image-only scanned drawings','Run OCR, search recognized room names and compare raster clarity with vector sheets.','Before OCR, native text search should find no drawing text. Run OCR on both pages, then search COMMUNITY ROOM or SITE PLAN. No hidden text layer is preinstalled.')}

def write_guide(records):
    blocks=[]
    for rec in records:
        key=rec['file'][:2];name,purpose,steps=DESCRIPTIONS[key]
        facts=''.join(f'<tr><th>{html.escape(k.replace("_"," "))}</th><td>{html.escape(json.dumps(v,ensure_ascii=True) if isinstance(v,(list,dict))else str(v))}</td></tr>'for k,v in rec['facts'].items())
        sheets=' / '.join(p['sheet']for p in rec['pages'])
        preview=rec['file'].removesuffix('.pdf')+'--page-01.png'
        blocks.append(f'<article><div class="number">{key}</div><div><h2><a href="{rec["file"]}">{name}</a></h2><p class="sheets">{html.escape(sheets)} · 2 sheets · 36 x 24 in</p><a href="{rec["file"]}"><img loading="lazy" src="previews/{preview}" alt="Preview of {html.escape(name)}"></a><p>{html.escape(purpose)}</p><p class="steps">{html.escape(steps)}</p><details><summary>Known quantities and sample facts</summary><table>{facts}</table></details></div></article>')
    guide='''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PolyPDF Construction Demo Library</title><style>
    *{box-sizing:border-box}body{margin:0;background:#f1f0ec;color:#17252c;font:16px/1.6 system-ui,sans-serif}main{max-width:1180px;margin:auto;padding:64px 32px}header{border-bottom:2px solid #17252c;padding-bottom:36px;margin-bottom:34px}.eyebrow{font-size:12px;letter-spacing:.16em;font-weight:750}h1{font-size:clamp(32px,5vw,58px);line-height:1.1;max-width:850px;margin:18px 0}header p{max-width:850px}a{color:#284b60;text-decoration-thickness:1px;text-underline-offset:4px}.intro{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px;margin-bottom:45px}.intro div{background:#fff;padding:24px;border-top:3px solid #284b60}h2{font-size:24px;line-height:1.3;margin:0}.intro h2{font-size:1.17em;line-height:inherit;margin:0 0 10px}article{display:grid;grid-template-columns:70px minmax(0,1fr);gap:20px;padding:35px 0;border-top:1px solid #c4c9cb}.number{font:28px ui-monospace,monospace;color:#647079}.sheets{font:12px ui-monospace,monospace;color:#647079;margin:12px 0 20px}article img{display:block;max-width:100%;width:100%;border:1px solid #d0d5d7;background:white}article p{max-width:850px}article>div{min-width:0;overflow-wrap:anywhere}.steps{border-left:3px solid #284b60;padding-left:17px}details{background:#fff;padding:15px 20px;max-width:100%}summary{cursor:pointer;font-weight:650}table{border-collapse:collapse;width:100%;margin-top:15px;font-size:13px;overflow-wrap:anywhere}th,td{padding:10px;text-align:left;border-top:1px solid #e0e3e4;vertical-align:top}th{width:35%;font-weight:550;color:#647079}footer{margin-top:60px;color:#647079;font-size:13px}@media(max-width:650px){main{padding:32px 18px}.intro{grid-template-columns:1fr}article{grid-template-columns:36px minmax(0,1fr);gap:12px}.number{font-size:20px}}</style><main>
    <nav aria-label="PolyPDF resources"><a href="https://www.polypdf.com/samples/">Back to sample library</a> · <a href="https://www.polypdf.com/">PolyPDF home</a></nav>
<header><div class="eyebrow">POLYPDF / OWNED DEMONSTRATION ASSETS / OCTOBER 2026</div><h1>Twelve drawing sets.<br>Repeatable construction demos.</h1><p>24 original sheets for a fictional 5,760 SF community center. Each PDF has two ARCH D sheets, a consistent title block and page bookmarks. Eleven sets retain native vector linework and searchable text; the twelfth is an image-only scan.</p></header>
    <section class="intro"><div><h2>Start with a fresh copy</h2><p>Keep these originals as your reusable master library. Duplicate the relevant PDF before adding markups, measurements, OCR or review responses.</p><p><a href="contact-sheet.png">View all 24 sheets</a> · <a href="DEMO-MANIFEST.json">Open the sample facts</a></p></div><div><h2>Calibrate before measuring</h2><p>The principal building plans use 1/4 in = 1 ft (1:48): a 20 ft reference is 360 PDF points. Site and detail views use other scales printed beside each view. Define Scale Regions for sheets with multiple scales.</p><p>Symbol Search returns candidates: review them and keep plan counts separate from legend examples.</p></div></section>
    '''+''.join(blocks)+'''<footer>Original synthetic drawings created for PolyPDF demonstrations. Fictional project, address, schedules and coordination issues. Demonstration only - not for construction. No outside project drawings or customer information are included. The supplied source can regenerate this library; SHA256SUMS.txt records the final PDF bytes.</footer></main></html>'''
    (ROOT/'DEMO-GUIDE.html').write_text(guide)

def package():
    """Verify the build, then add its previews, checksums and ZIP in the published layout."""
    preview_dir=TEMP/'preview'
    subprocess.run([sys.executable,str(Path(__file__).with_name('verify_library.py')),str(ROOT)],check=True)
    (ROOT/'QA-REPORT.json').unlink()
    (ROOT/'previews').mkdir(exist_ok=True)
    for p in sorted(preview_dir.glob('*--page-*.png')):shutil.copy(p,ROOT/'previews'/p.name)
    shutil.copy(preview_dir/'CONTACT-SHEET-24-PAGES.png',ROOT/'contact-sheet.png')
    pdfs=sorted(ROOT.glob('*.pdf'))
    (ROOT/'SHA256SUMS.txt').write_text(''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+p.name+'\n'for p in pdfs))
    files=pdfs+[ROOT/n for n in('DEMO-GUIDE.html','DEMO-MANIFEST.json','README.txt','SHA256SUMS.txt','contact-sheet.png')]+sorted((ROOT/'previews').glob('*.png'))
    zip_path=ROOT/'polypdf-construction-demo-library.zip'
    with zipfile.ZipFile(zip_path,'w',zipfile.ZIP_DEFLATED)as z:
        for p in files:
            info=zipfile.ZipInfo('PolyPDF-Construction-Demo-Library/'+p.relative_to(ROOT).as_posix(),(2026,12,25,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED
            z.writestr(info,p.read_bytes())
    return zip_path

def main():
    ROOT.mkdir(parents=True,exist_ok=True);TEMP.mkdir(parents=True,exist_ok=True)
    records=civil_structure.build(ROOT)+architecture.build(ROOT)+mep.build(ROOT)
    add_coordination_objects(ROOT/'11-Coordination-and-Review.pdf')
    records.append(scanned_sample(ROOT));records.sort(key=lambda r:r['file'])
    manifest=dict(project=dict(name='Willow Creek Community Center',fictional=True,project_number='WC-26-014',building_ft=[96,60],date_created='2026-10-02'),documents=records,
      demo_truth={'building_area_sf':5760,'building_perimeter_lf':312,'plan_points_per_ft':18,'plan_scale_ratio':48,'plan_bbox_pdf_bottom_left_points':[180,330,1908,1410], 'plan_bbox_polypdf_top_left_points':[180,318,1908,1398],'graphic_scale_20ft_polypdf_top_left_points':[[1480,1533],[1840,1533]],'room_areas_rev_a_sf':{'101':576,'102':576,'103':576,'104':576,'105':576,'106':576,'107':288,'108':288,'109':288,'110':288,'111':1152},'comparison_files':['02-Architectural-Revision-A.pdf','03-Architectural-Revision-B.pdf']},
      usage='Original synthetic demonstration assets. Fictional project. Not for construction. Symbol matches require review. Quantities are authored exercise values, not engineering or code compliance evidence.')
    (ROOT/'DEMO-MANIFEST.json').write_text(json.dumps(manifest,indent=2)+'\n')
    write_guide(records)
    print(json.dumps({'pdfs':len(records),'pages':sum(len(r['pages'])for r in records),'directory':str(ROOT)},indent=2))

if __name__=='__main__':
    main()
    if '--package' in sys.argv:print(package())
