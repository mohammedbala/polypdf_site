"""Architectural comparison, interiors and native-layer coordination samples."""
from common import *

WHITE=HexColor('#ffffff')

def window(sh,x,y,width=8,side='south'):
    """Glazing in the full 8 inch exterior wall; x,y is the opening start on the outer face."""
    xx,yy=pt(x,y);a=width*S;n=1 if side=='south' else -1  # inward direction
    if side=='east':
        sh.rect(xx-WALL-2,yy,WALL+4,a,0,fill=WHITE)
        for d in (0,WALL/2,WALL):sh.line(xx-d,yy,xx-d,yy+a,.9)
        for d in (0,a):sh.line(xx+1.5,yy+d,xx-WALL,yy+d,.9)
    else:
        sh.rect(xx,yy-2 if n>0 else yy-WALL-2,a,WALL+4,0,fill=WHITE)
        for d in (0,WALL/2,WALL):sh.line(xx,yy+n*d,xx+a,yy+n*d,.9)
        for d in (0,a):sh.line(xx+d,yy-n*1.5,xx+d,yy+n*WALL,.9)

def furniture(sh):
    # Two assembly tables in each of the four large north rooms, clear of door swings in both revisions.
    for x in (6,30,54,82):
        for y in (41.5,53):
            xx,yy=pt(x,y);sh.rect(xx,yy,9*S,3*S,.7,fill=HexColor('#f5f6f7'))
            for cx in (1.5,4.5,7.5):
                for cy in (-1.8,3.8):sh.rect(xx+cx*S-12,yy+cy*S-10,24,20,.55)
    for x in (4,17):  # office desks either side of the section cut
        xx,yy=pt(x,4);sh.rect(xx,yy,6*S,2.5*S,.7);sh.circle(xx+3*S,yy+4*S,14,.6)
    # Lobby reception: 16 ft + 8 ft L-shaped run, developed in elevation 1/I501.
    xx,yy=pt(27,4);w,h,d=16*S,10.5*S,2.5*S
    sh.polyline([(xx,yy),(xx+w,yy),(xx+w,yy+d),(xx+d,yy+d),(xx+d,yy+h),(xx,yy+h)],.8,close=True)
    for x,y in WCS:sh.symbol('wc',*pt(x,y),size=WC_SIZE)
    for x,y in LAVS:sh.symbol('lav',*pt(x,y),size=LAV_SIZE,rotation=90)
    sh.restroom_stalls()
    for tag,(x,y,w,h) in EQUIPMENT.items():
        xx,yy=pt(x,y)
        sh.rect(xx,yy,w*S,h*S,.9)
        if tag=='WH-1':
            sh.circle(xx+S,yy+S,S-1,.7);sh.text(xx+S,yy-13,tag,9,align='center')
        else:sh.text(xx+w*S/2,yy+h*S/2-3,tag,9,align='center')
    for y in (3,17):sh.rect(*pt(86,y),7*S,2*S,.65)

def arch_plan(sh,rev):
    sh.plan_base(rev=rev)
    for x in (8,32,56,82):window(sh,x,60,side='north')
    for x in (5,28):window(sh,x,0)
    if rev=='B':window(sh,17,0,6)
    for y in (6,44):window(sh,96,y,side='east')
    furniture(sh)
    for x in (24,48,72):
        xx,yy=pt(x,30);sh.rect(xx-4.5,yy-4.5,9,9,.8,fill=INK);sh.text(xx+9,yy+7,'C1',10)
    # Both ends of the transverse cut link to view 3 on the second sheet; the arrows look east.
    cut=OX+16.5*S
    sh.line(cut,OY-11,cut,OY+60*S+4,.7,GRAY,[12,5,2,5])
    for yy in (OY-35,OY+60*S+28):
        sh.polyline([(cut+12,yy+21),(cut+37,yy),(cut+12,yy-21)],.6,close=True,fill=INK)
        sh.circle(cut,yy,24,1.1,fill=WHITE)
        sh.line(cut-24,yy,cut+24,yy,.8)
        sh.text(cut,yy+6,'3',13,bold=True,align='center');sh.text(cut,yy-16,'A201',10,align='center')
        sh.c.linkRect('Open building section A201','page2',(cut-25,yy-25,cut+25,yy+25),relative=0,thickness=0)
    sh.view_title(180,150,'1','GROUND FLOOR PLAN','1/4" = 1\'-0" | 1:48')
    sh.notes(1990,1250,'GENERAL NOTES',[
      '1. All dimensions reference exterior face or partition centerline.',
      '2. Overall building footprint: 96\'-0" x 60\'-0".',
      '3. Door symbols show 3\'-0" leaves. Furniture is diagrammatic.',
      '4. Refer to A201 for elevations, building section and wall detail.',
      '5. Exterior glazing shown schematically. No performance specification implied.',
      '6. Perimeter C1 columns are concealed in exterior walls. See S101.'
    ],270,11)
    sh.table(1990,700,[70,200],['TAG','ASSEMBLY'],[
      ['W1','Exterior wall'],['P1','Interior partition'],['C1','6" HSS column'],['D1','3\'-0" single leaf'],['F1','Resilient floor'],['F2','Porcelain tile']],32,10)
    sh.notes(1990,440,'ISSUE INFORMATION',[
      'Revision A: baseline issue.' if rev=='A' else 'Revision B: room 103 expanded; door 104 relocated; south glazing added.',
      'Plan geometry is identical between issues except the documented changes.'
    ],270,11)

def elevation(sh,x,y,name,rev='A',south=False):
    p=9;length=96*p;base=y+105
    sh.line(x,base,x+length,base,1.3)
    sh.rect(x,base,length,12*p,1.5)
    # Eave side of an east-west ridge: sloped roof seen between eave and ridge, 1 ft overhang.
    sh.rect(x-p,base+12*p,length+2*p,6*p,1.5)
    for yy in range(1,6):sh.line(x-p,base+(12+yy)*p,x+length+p,base+(12+yy)*p,.35,GRAY)
    sh.rect(x-p,base+12*p-7.5,length+2*p,7.5,.8)
    sh.hatch(x,base,length,2*p,11,GRAY)
    windows=[(5,8),(28,8)] if south else [(xx,8) for xx in (6,32,56,80)]  # north view runs east to west
    if south and rev=='B':windows.append((17,6))
    for xx,w in windows:
        sh.rect(x+xx*p,base+3*p,w*p,6*p,.9)
        sh.line(x+(xx+w/2)*p,base+3*p,x+(xx+w/2)*p,base+9*p,.6)
        sh.line(x+xx*p,base+6*p,x+(xx+w)*p,base+6*p,.6)
    if south:
        sh.rect(x+45*p,base,3*p,7*p,1,fill=WHITE);sh.circle(x+45.5*p,base+3*p,2,.7)
    for yy,label in [(0,'T.O. SLAB 100\'-0"'),(12,'T.O. WALL 112\'-0"'),(18,'RIDGE 118\'-0"')]:
        sh.line(x+length+25,base+yy*p,x+length+83,base+yy*p,.7)
        sh.text(x+length+27,base+yy*p+9,label,9)
    sh.dimension(x,x+length,base-38,base,'96\'-0"')

def arch_sections(sh,rev):
    sh.panel(100,990,1000,510,'NORTH ELEVATION','1','1/8" = 1\'-0"')
    sh.panel(1230,990,1000,510,'SOUTH ELEVATION','2','1/8" = 1\'-0"')
    elevation(sh,115,1070,'NORTH ELEVATION',rev)
    elevation(sh,1245,1070,'SOUTH ELEVATION',rev,True)
    sh.text(100,888,'ARCHITECTURAL DATUM 100\'-0" = CIVIL / STRUCTURAL ELEVATION 504.00',12,bold=True)
    # Lower left transverse section, exact 60 ft width at 1/4 inch.
    sh.panel(100,265,1180,580,'TRANSVERSE BUILDING SECTION','3','1/4" = 1\'-0"')
    x=135;y=390;p=18;w=60*p
    sh.rect(x,y-9,w,9,1,fill=PALE);sh.hatch(x,y-9,w,9,8)  # y is top of slab
    sh.line(x,y-15,x+w,y-15,.7)  # underside of the 4 inch granular base
    for xx,tt in ((x,WALL),(x+w-WALL,WALL),(x+24*p-4.5,9),(x+36*p-4.5,9)):sh.rect(xx,y,tt,12*p,1,fill=PALE)
    sh.polyline([(x-18,y+12*p),(x+w/2,y+18*p),(x+w+18,y+12*p)],2)
    sh.polyline([(x-18,y+12*p-15),(x+w/2,y+18*p-15),(x+w+18,y+12*p-15)],.8)
    sh.line(x,y+10*p,x+w,y+10*p,.7,dash=[6,4])
    sh.dimension(x,x+w,y-57,y,'60\'-0"')
    sh.dimension_y(y,y+12*p,x+1120,x+w,'12\'-0"')
    sh.text(x+250,y+30,'COMMUNITY ROOM',12,align='center');sh.text(x+486,y+30,'CORRIDOR',12,align='center')
    sh.text(x+865,y+30,'ADMIN OFFICE',12,align='center')
    # Ridge beam on the grid B column, with the ceiling line and roof framing named.
    rx=x+w/2;top=y+18*p-15.5
    for yy in (top,top-18):sh.line(rx-6,yy,rx+6,yy,2)
    sh.line(rx,top,rx,top-18,1.4)
    for dx in (-4.5,4.5):sh.line(rx+dx,y,rx+dx,top-19,.7,dash=[6,4])
    sh.text(rx+12,y+110,'C1 BEYOND',10)
    sh.text(x+560,y+223,'J1 ROOF JOISTS / B1 RIDGE BEAM - SEE S501',12)
    sh.text(x+30,y+186,'CEILING 10\'-0" AFF',11)
    # Enlarged wall-to-slab detail at 1-1/2 inch = 1 foot.
    sh.panel(1350,265,880,580,'WALL / SLAB JUNCTION','4','1-1/2" = 1\'-0"')
    # y is the underside of the slab; the wall is centered on the footing.
    x=1420;y=429;p=108
    sh.rect(x,y-108,252,72,1.5,fill=PALE);sh.hatch(x,y-108,252,72,10)
    sh.rect(x+90,y-36,72,366,1.5,fill=PALE);sh.hatch(x+90,y-36,72,366,10)
    sh.rect(x+162,y-36,360,36,.8)
    for i in range(35):
        for j in range(3):sh.circle(x+169+i*10+(j%2)*5,y-30+j*10,1.1,0,fill=GRAY)
    sh.rect(x+162,y,360,54,1,fill=PALE);sh.hatch(x+162,y,360,54,10)
    sh.line(x+162,y-3,x+522,y-3,1.4,dash=[8,4])
    sh.dimension(x,x+252,y-150,y-108,'2\'-4" FOOTING')
    sh.leader(x+105,y+255,x+270,y+255,'8" SCHEMATIC WALL',11)
    sh.leader(x+290,y+30,x+540,y+70,'6" CONCRETE SLAB',11)
    sh.leader(x+490,y-3,x+540,y+8,'VAPOR BARRIER',11)
    sh.leader(x+460,y-20,x+540,y-32,'4" GRANULAR BASE',11)
    sh.text(1400,790,'ENLARGED DETAIL CALIBRATION: 2\'-4" = 252 PT',11,bold=True)

def architecture(out):
    result=[]
    for rev,file in [('A','02-Architectural-Revision-A.pdf'),('B','03-Architectural-Revision-B.pdf')]:
        d=Document(out,file,'Architecture / Revision '+rev)
        sh=d.sheet('A101','GROUND FLOOR PLAN','1/4" = 1\'-0"',rev,'ARCHITECTURE', '2026-09-15' if rev=='A' else '2026-09-29')
        arch_plan(sh,rev)
        sh=d.sheet('A201','ELEVATIONS, SECTION & WALL DETAIL','AS NOTED',rev,'ARCHITECTURE','2026-09-15' if rev=='A' else '2026-09-29')
        arch_sections(sh,rev)
        record=d.finish();record['facts']={'footprint_ft':[96,60],'gross_area_sf':5760,'gross_perimeter_ft':312,'calibration_20ft_points':360,'doors_plan':13,'meeting_room_103_sf':576 if rev=='A' else 720,'maker_room_104_sf':576 if rev=='A' else 432,'internal_detail_links':2}
        if rev=='B':record['facts']['changes']=['A101: north partition between rooms 103/104 shifts east from x = 72 ft to x = 78 ft (+6 ft).','A101: room 104 door hinge moves east from x = 81 ft to x = 84 ft (+3 ft).','A101/A201 south elevation: add 6 ft glazing from x = 17 ft to x = 23 ft.','Revision/date fields and issue note update.']
        result.append(record)
    return result

def interiors(out):
    d=Document(out,'10-Interiors-Finishes-and-Millwork.pdf','Interiors / Finishes and Millwork')
    sh=d.sheet('I101','FLOOR FINISH PLAN','1/4" = 1\'-0"',discipline='INTERIORS')
    for id,name,x,y,w,h in ROOMS:
        xx,yy=pt(x,y)
        col=HexColor('#eceff1') if id in ('107','108') else HexColor('#f6f4ed')
        # Fill stops at the inside face of exterior walls and 6 inches off partitions.
        x1,x2=xx+(WALL if x==0 else 9),xx+w*S-(WALL if x+w==96 else 9)
        y1,y2=yy+(WALL if y==0 else 9),yy+h*S-(WALL if y+h==60 else 9)
        sh.rect(x1,y1,x2-x1,y2-y1,0,fill=col)
        if id in ('107','108'):
            for a in range(2,int(w),2):sh.line(xx+a*S,y1,xx+a*S,y2,.35,GRAY)
            for a in range(2,int(h),2):sh.line(x1,yy+a*S,x2,yy+a*S,.35,GRAY)
        elif id!='111':
            for a in range(4,int(h),4):sh.line(x1,yy+a*S,x2,yy+a*S,.3,PALE)
        sh.rect(xx+w*S/2-95,yy+h*S/2-35,190,65,0,fill=col)
        sh.text(xx+w*S/2,yy+h*S/2+15,name,12,bold=True,align='center')
        sh.text(xx+w*S/2,yy+h*S/2-7,f'{id} / '+('F2 TILE' if id in ('107','108') else 'F1 RESILIENT'),11,align='center')
        sh.text(xx+w*S/2,yy+h*S/2-28,f'{w*h:,} SF',11,align='center')
    sh.plan_base(labels=False)
    sh.notes(1990,1220,'FINISH KEY',['F1: resilient flooring - all dry rooms and corridor.','F2: porcelain tile - restrooms 107 and 108.','P1: painted partitions.','Floor pattern is illustrative. Ceiling grid omitted from measured floor areas.'],270,11)
    sh.table(1990,830,[75,125,70],['TYPE','AREA','UNIT'],[['F1','5,184','SF'],['F2','576','SF'],['TOTAL','5,760','SF']],33,11)
    sh.notes(1990,575,'TAKEOFF BASIS',['Areas use room dimension boundaries; no wall thickness deductions.','Demo waste allowance: F1 +5%, F2 +10%. These are exercise assumptions.','Tile module 2\'-0" x 2\'-0"; nominal 72 tiles per restroom, 144 combined.'],270,11)
    sh.view_title(180,150,'1','FINISH PLAN','1/4" = 1\'-0" | 1:48')
    sh=d.sheet('I501','CASEWORK ELEVATION & INTERIOR DETAILS','AS NOTED',discipline='INTERIORS')
    sh.panel(100,880,1320,620,'RECEPTION CASEWORK - DEVELOPED ELEVATION','1','1/2" = 1\'-0"')
    x=170;y=1030;p=36;w=24*p
    top=3*p-4.5  # 1-1/2 inch top finishes at 3'-0"
    sh.rect(x,y,w,top,1.5)
    sh.rect(x-5,y+top,w+10,4.5,1.2,fill=PALE)
    sh.line(x,y+12,x+w,y+12,.8)
    for a in range(0,24,4):
        sh.rect(x+a*p+3,y+14,4*p-6,top-19,.8)
        sh.line(x+(a+2)*p,y+14,x+(a+2)*p,y+top-5,.6)
        for dx in (1.7,2.3):sh.circle(x+(a+dx)*p,y+2*p,2,.8)
    corner=x+16*p
    sh.line(corner,y,corner,y+165,1.6)
    sh.text(corner+10,y+150,'CORNER: 16\'-0" + 8\'-0" L-SHAPED RUN',12)
    sh.dimension(x,corner,y-42,y,'16\'-0"');sh.dimension(corner,x+w,y-42,y,'8\'-0"')
    sh.dimension(x,x+w,y-90,y-50,'24\'-0"');sh.dimension_y(y,y+3*p,x+w+60,x+w,'3\'-0"')
    sh.text(x,y+185,'6 CABINET BAYS @ 4\'-0"',13,bold=True)
    sh.leader(x+400,y+106,x+450,y+250,'SOLID SURFACE TOP',12)
    sh.table(1560,1420,[130,270,240],['TAG','DESCRIPTION','QUANTITY'],[['CW1','Base cabinet, 4 ft','6 EA'],['CT1','Countertop, 24 x 2.5 ft','60 SF'],['PL1','Toe kick','24 LF']],36,12)
    sh.notes(1560,1150,'INTERIOR NOTES',['1. Casework dimensions are exact for the demo.','2. Finish selections are fictional.','3. Quantity exercises ignore openings/hardware deductions.','4. Detail scales differ from plan scale. Use Scale Regions before measuring.'],640,13)
    sh.panel(100,250,1040,530,'CASEWORK SECTION','2','1-1/2" = 1\'-0"')
    x=210;y=370;p=108
    top=3*p-13.5  # 1-1/2 inch top finishes at 3'-0"; the toe recess is 3 in deep x 4 in high
    sh.line(x-24,y,x+2.5*p+24,y,1)
    sh.polyline([(x,y),(x+243,y),(x+243,y+36),(x+270,y+36),(x+270,y+top),(x,y+top)],1.3,close=True)
    sh.rect(x-8,y+top,2.5*p+16,13.5,1.2,fill=PALE)
    sh.rect(x+10,y+3*p-29.5,2.5*p-20,12,.8)
    sh.line(x+260,y+36,x+260,y+top,.9)
    sh.line(x,y+2*p,x+260,y+2*p,.8)
    sh.line(x,y+36,x+243,y+36,.8)
    sh.dimension(x,x+2.5*p,y-48,y,'2\'-6"');sh.dimension_y(y,y+3*p,x-60,x,'3\'-0"')
    sh.leader(x+40,y+3*p-7,660,700,'COUNTERTOP / EDGE',12)
    sh.leader(x+120,y+2*p,660,570,'ADJUSTABLE SHELF',12)
    sh.leader(x+243,y+18,660,420,'RECESSED TOE KICK',12)
    sh.panel(1280,250,950,530,'TILE FINISH TRANSITION','3','3" = 1\'-0"')
    x=1390;y=490;p=216
    sh.rect(x,y,3*p,6*p/12,1.4,fill=PALE);sh.hatch(x,y,3*p,6*p/12,13)
    sh.rect(x,y+6*p/12,1.5*p,12,.7)
    sh.rect(x+1.5*p,y+6*p/12,1.5*p,7,.7)
    top=y+6*p/12  # strip drops 1/4 inch over a 1 inch bevel
    sh.polyline([(x+1.5*p,top),(x+1.5*p,top+12),(x+1.5*p+18,top+7),(x+1.5*p+18,top)],1.1,close=True,fill=INK)
    sh.dimension(x,x+3*p,y-53,y,'3\'-0" REFERENCE')
    sh.leader(x+100,y+114,1510,735,'F2 TILE / SETTING BED',11)
    sh.leader(x+1.5*p+9,y+117,1760,700,'BEVELED TRANSITION STRIP',11)
    sh.leader(x+540,y+111,1960,660,'F1 RESILIENT FLOOR',11)
    sh.text(1340,300,'DETAIL 3: 3 FT = 648 PT. USE A SEPARATE SCALE REGION.',12,bold=True)
    r=d.finish();r['facts']={'resilient_floor_sf':5184,'tile_floor_sf':576,'total_finish_sf':5760,'base_cabinets':6,'countertop_sf':60,'toe_kick_lf':24,'detail_scales':['1:24','1:8','1:4']};return r

def coordination(out):
    d=Document(out,'11-Coordination-and-Review.pdf','Coordination / Layers and Review Issues')
    sh=d.sheet('X101','MULTIDISCIPLINE COORDINATION','1/4" = 1\'-0"',discipline='COORDINATION')
    with sh.layer('LARCH'):sh.plan_base(labels=False,dimensions=True,faint=True)
    with sh.layer('LMECH'):
        for yy in (42,54):
            sh.line(*pt(5,yy),*pt(91,yy),4,HexColor('#36748a'))
            for xx in (12,36,60,84):sh.symbol('diffuser',*pt(xx,yy),size=27)
        sh.line(*pt(78,18),*pt(78,54),4,HexColor('#36748a'))
        x,y,w,h=EQUIPMENT['AHU-1']
        sh.rect(*pt(x,y),w*S,h*S,1.5,color=HexColor('#36748a'));sh.text(*pt(80,15.7),'AHU-1',12,align='center')
    with sh.layer('LELEC'):
        sh.polyline([pt(42,9),pt(42,30),pt(90,30),pt(90,54)],2,HexColor('#a98035'),dash=[12,5])
        for xx in (10,34,58,82):
            for yy in (42,54):sh.symbol('light',*pt(xx,yy),size=27)
        sh.text(*pt(80,31.5),'TRAY AT 9\'-0" AFF',11)
    with sh.layer('LISSUES'):
        for n,x,y in [('01',78,36),('02',60,54),('03',42,24)]:
            xx,yy=pt(x,y);sh.circle(xx,yy,48,2,HexColor('#aa4438'))
            sh.text(xx+57,yy+30,n,15,bold=True,color=HexColor('#aa4438'))
    sh.notes(1990,1240,'LAYER KEY',['Architecture - gray base.','Mechanical - blue routed ducts.','Electrical - ochre cable tray.','Review issues - red circles.','The 4 PDF layers can be toggled in readers that support optional content.'],270,11)
    sh.notes(1990,830,'COORDINATION ISSUES',['01: duct crosses both corridor partitions; openings not documented.','02: duct diffuser aligns with light fixture zone; check clearance.','03: cable tray crosses rated-partition demo line; coordinate penetration.','Three selected issues are registered; other crossings are not logged.'],270,11)
    sh.notes(1990,500,'REVIEW EXERCISE',['Services are simplified for this exercise. M101 and E101 show the full layouts. Offset overhead runs around the grid B columns.','See X102 for issue log and review responses.','3 native sticky-note annotations are attached to plan issue locations.','The conflicts are intentionally authored examples.'],270,11)
    sh.view_title(180,150,'1','COMPOSITE COORDINATION PLAN','1/4" = 1\'-0" | 1:48')
    sh=d.sheet('X102','ISSUE REGISTER & REVIEW DETAILS','AS NOTED',discipline='COORDINATION')
    sh.text(100,1500,'COORDINATION ISSUE REGISTER',23,bold=True)
    sh.table(100,1450,[80,520,180,210,570,540],['ID','LOCATION / ISSUE','TRADE','STATUS','REQUESTED RESPONSE','DRAWING REFERENCE'],[
      ['01','Duct through both corridor partitions','MEP / ARCH','OPEN','Show openings and sleeves.','X101 / Corridor 111, east'],
      ['02','Diffuser / lighting clearance','MEP / ELEC','OPEN','Coordinate ceiling layout.','X101 / Meeting 103'],
      ['03','Tray penetration','ELEC / ARCH','OPEN','Add penetration detail.','X101 / Lobby 106']],48,12)
    sh.notes(100,1150,'DEMONSTRATION WORKFLOW',['Review the 3 issues; add clouds or callouts; assign subjects, status and responsibility; export the Markup Table. Existing sticky notes remain editable PDF annotations.','Use the layer panel to isolate architecture, mechanical, electrical and issue indicators. Save a working copy before a demonstration.'],2110,15)
    for x,title,number in [(100,'DUCT / PARTITION INTERFACE','01'),(840,'CEILING SERVICE ZONE','02'),(1580,'TRAY / WALL PENETRATION','03')]:
        sh.panel(x,320,650,650,title,number,'DIAGRAM - NOT TO SCALE')
        if number=='02':
            sh.text(x+45,870,'REFLECTED CEILING PLAN',12)
            # West is left, as on X101: the light sits west of the diffuser.
            sh.symbol('light',x+230,770,size=70,mask=False);sh.symbol('diffuser',x+300,770,size=70,mask=False)
            sh.text(x+210,818,'LIGHT',12,align='center');sh.text(x+315,818,'DIFFUSER',12,align='center')
        else:
            sh.rect(x+70,430,55,430,1.3,fill=PALE);sh.hatch(x+70,430,55,430,10)
            sh.text(x+140,830,'PARTITION',12)
        if number=='01':
            sh.rect(x+20,655,390,60,2,color=HexColor('#36748a'))
            sh.line(x+20,685,x+410,685,.7,dash=[8,4]);sh.text(x+300,725,'DUCT',12)
        if number=='03':
            sh.rect(x+30,677,360,16,.8,fill=WHITE);sh.text(x+270,703,'CABLE TRAY',12)
        dot=(x+274,770) if number=='02' else (x+100,685)
        sh.leader(*dot,x+235,545,'REVIEW REQUIRED',12)
        sh.text(x+45,910,'ISSUE '+number,17,bold=True)
        sh.text(x+45,378,'INTENTIONAL COORDINATION EXAMPLE',11,color=GRAY)
    r=d.finish();r['facts']={'native_review_notes':3,'layers':['Architecture','Mechanical','Electrical','Review issues'],'intentional_issues':3};return r

def build(out): return architecture(out)+[interiors(out),coordination(out)]
