"""Original coordinated MEP demonstration drawings for Willow Creek.

All geometry is owned, synthetic vector artwork. The plans use exactly
18 PDF points per foot. Detail diagrams are explicitly not to scale.
"""
from math import hypot
from common import (Document, Sheet, pt, W, H, OX, OY, S, INK, GRAY, PALE, ACCENT, ROOMS,
                    WCS, LAVS, WC_SIZE, LAV_SIZE, EQUIPMENT)
from reportlab.lib.colors import HexColor

WHITE = HexColor('#ffffff')
SD_NOTE = 'SD = SUPPLY DIFFUSER ON M SHEETS; SMOKE DETECTOR ON FP SHEETS'


def plan_title(sh, title, subtitle):
    sh.text(180, 1541, title, 20, bold=True)
    sh.text(180, 1516, subtitle, 12, color=GRAY)


def route(sh, points, width=1.2, dash=None, color=INK):
    """Draw a feet-coordinate route and return its developed length in feet."""
    sh.polyline([pt(x, y) for x, y in points], width, color, dash=dash)
    return sum(hypot(b[0]-a[0], b[1]-a[1]) for a, b in zip(points, points[1:]))


def room_tags(sh, omit=(), corridor_x=1.3):
    for number, name, x, y, w, h in ROOMS:
        if number in omit:
            continue
        if number == '111':
            sh.text(*pt(corridor_x, 34.4), '111 / CORRIDOR', 10, bold=True, color=GRAY)
        else:
            # South room tags sit low, clear of door swings and overhead services.
            sh.text(*pt(x+1.3, y+1.2 if y == 0 else y+h-1.8), f'{number} / {name}', 9, bold=True, color=GRAY)


def bubble(sh, x, y, number, sheet):
    xx, yy = pt(x, y)
    sh.circle(xx, yy, 24, 1.1, fill=WHITE)
    sh.line(xx-23, yy, xx+23, yy, .7)
    sh.text(xx, yy+6, number, 12, bold=True, align='center')
    sh.text(xx, yy-15, sheet, 10, align='center')
    sh.c.linkRect(f'Detail {number} on {sheet}', 'page2',
                  (xx-25, yy-25, xx+25, yy+25), relative=0, thickness=0)


def pipe_label(sh, x, y, value, size=11, align='left'):
    xx, yy = pt(x, y)
    w = len(value)*size*.62+12
    offset = 0 if align == 'left' else -w/2
    sh.rect(xx+offset-4, yy-4, w, size+8, 0, fill=WHITE)
    sh.text(xx, yy, value, size, bold=True, align=align)


def detail_panel(sh, x, y, w, h, number, title, scale='DIAGRAM / NOT TO SCALE'):
    sh.rect(x, y, w, h, .65, color=GRAY)
    sh.circle(x+28, y+h-32, 17, 1)
    sh.text(x+28, y+h-37, number, 13, bold=True, align='center')
    sh.text(x+58, y+h-28, title, 16, bold=True)
    sh.text(x+58, y+h-48, scale, 10, color=GRAY)
    sh.line(x+14, y+h-65, x+w-14, y+h-65, .65, GRAY)


def arrow(sh, x, y, angle=0, size=10, color=INK):
    c=sh.c;c.saveState();c.translate(x,y);c.rotate(angle)
    Sheet(c).polyline([(-size, size*.5),(0,0),(-size,-size*.5)],1,color)
    c.restoreState()


def callout(sh, x, y, tx, ty, value, size=10):
    """Leader from a dot at x,y to the near end of a text line at tx,ty."""
    sh.circle(x,y,2,0,fill=INK)
    sh.line(x,y,tx-5 if tx>x else tx+sh.c.stringWidth(value,'CAD',size)+5,ty+size*.35,.7)
    sh.text(tx,ty,value,size)


def return_grille(sh, x, y):
    xx, yy=pt(x,y)
    sh.rect(xx-23, yy-12, 46, 24, 1.1, fill=WHITE)
    for t in range(-16, 20, 6): sh.line(xx+t, yy-10, xx+t, yy+10,.65)


def valve(sh, x, y, size=9, vertical=False):
    c=sh.c;c.saveState();c.translate(x,y)
    if vertical:c.rotate(90)
    Sheet(c).polyline([(-size,-size),(size,size),(size,-size),(-size,size)],.9,close=True,fill=WHITE)
    c.restoreState()


def equipment(sh, x, y, w, h, tag, subtitle=None):
    xx,yy=pt(x,y)
    sh.rect(xx,yy,w*S,h*S,1.5,fill=WHITE)
    sh.hatch(xx+3,yy+3,w*S-6,h*S-6,18,PALE)
    sh.text(xx+w*S/2,yy+h*S/2+3,tag,12,bold=True,align='center')
    if subtitle:sh.text(xx+w*S/2,yy+h*S/2-15,subtitle,9,align='center')


def h_edge(sh, y, x1, x2, gaps=()):
    """Horizontal duct edge in feet, left open where a branch or riser connects."""
    for a,b in sorted(gaps):
        if a>x1:sh.line(*pt(x1,y),*pt(a,y),1.1)
        x1=b
    if x2>x1:sh.line(*pt(x1,y),*pt(x2,y),1.1)


def v_duct(sh, x, y1, y2, half):
    for dx in (-half,half):sh.line(*pt(x+dx,y1),*pt(x+dx,y2),1.1)


def tee_branch(sh, x, y1, y2, half, run):
    """Branch from the trunk face to a tee serving diffusers 4 ft each side."""
    near,far=(y2-run,y2+run) if y2>y1 else (y2+run,y2-run)
    v_duct(sh,x,y1,near,half)
    h_edge(sh,near,x-4,x+4,[(x-half,x+half)]);h_edge(sh,far,x-4,x+4)


def mechanical(out):
    doc=Document(out,'05-Mechanical-HVAC.pdf','Mechanical HVAC plans and details')
    sh=doc.sheet('M101','HVAC DISTRIBUTION PLAN','1/4 IN = 1 FT',discipline='MECHANICAL / HVAC')
    sh.plan_base(labels=False,faint=True);room_tags(sh)
    # Main supply trunk and room branches. Centerline lengths are exact; widths are to scale.
    trunk=[(78,17),(78,30),(12,30)]
    trunk_length=sum(hypot(b[0]-a[0],b[1]-a[1]) for a,b in zip(trunk,trunk[1:]))
    north=[(c,.5) for c in (12,36,60,84)]
    south=[(12,5/12),(36,5/12),(54,.25),(66,.25),(76.4,.25),(78,1),(90,.25)]
    for y,taps in ((31,north),(29,south)):
        h_edge(sh,y,11.5,90.25,[(x-w,x+w) for x,w in taps])
    for x in (11.5,90.25):sh.line(*pt(x,29),*pt(x,31),1.1)
    v_duct(sh,78,18,29,1)
    size,(tx,ty)='24 x 14 SA / 2,400 CFM',pt(76.8,32.5)
    sh.text(tx,ty,size,11,bold=True,align='right')
    sh.line(tx+5,ty+4,*pt(78,29),.7);sh.circle(*pt(78,29),2,0,fill=INK)
    diffusers=[]
    for center in (12,36,60,84):
        tee_branch(sh,center,31,49,.5,1/3)
        for x in (center-4,center+4):diffusers.append((x,49,200))
        sh.text(*pt(center+.9,39),'12 x 8',9,bold=True)
        valve(sh,*pt(center,33.5),7,True)
    for center,cfm in ((12,150),(36,125)):
        tee_branch(sh,center,29,12,5/12,1/3 if cfm==150 else .25)
        for x in (center-4,center+4):diffusers.append((x,12,cfm))
        sh.text(*pt(center+.8,19),'10 x 8',9,bold=True)
        valve(sh,*pt(center,25),6,True)
    for x,cfm in ((54,50),(66,50),(78,100),(90,50)):
        # The room 109 branch drops west of AHU-1, then turns to its diffuser.
        if x==78:
            for d in (-.25,.25):sh.polyline([pt(76.4+d,29),pt(76.4+d,9+d),pt(78,9+d)],1.1)
            sh.text(*pt(75.9,12.4),'6 IN DIA',9,bold=True,align='right')
        else:
            v_duct(sh,x,29,9,.25);sh.text(*pt(x+.6,12.4),'6 IN DIA',9,bold=True)
        valve(sh,*pt(76.4 if x==78 else x,25),4.5,True)
        diffusers.append((x,9,cfm))
    for i,(x,y,cfm) in enumerate(diffusers,1):
        xx,yy=pt(x,y);sh.rect(xx-15,yy-15,30,30,0,fill=WHITE);sh.symbol('diffuser',xx,yy,size=30,mask=False)
        sh.text(*pt(x,y-2.2),f'SD-{i:02d} / {cfm}',10,align='center')
    # Separate return-air pathway, with six independently countable grilles.
    route(sh,[(20,27),(92,27)],1.1,[10,5]);route(sh,[(81.5,27),(81.5,18)],1.1,[10,5])
    returns=[(20,40,350),(44,40,350),(68,40,350),(92,40,350),(20,20,280),(44,20,240)]
    for i,(x,y,cfm) in enumerate(returns,1):
        route(sh,[(x,27),(x,y)],.9,[10,5]);return_grille(sh,x,y)
        # North tags sit beside the vertical return runs.
        at,align=(pt(x-.4,y-1.6),'right') if y>27 else (pt(x,y-1.8),'center')
        sh.text(*at,f'RG-{i:02d} / {cfm}',10,align=align)
    pipe_label(sh,26,25.2,'RETURN AIR ABOVE CEILING',9)
    # Outside air enters the return drop upstream of AHU-1.
    route(sh,[(83,22.5),(81.5,22.5)],1.4);valve(sh,*pt(82,22.5),5)
    hx,hy=pt(83,22.5);sh.rect(hx-10,hy-10,20,20,1.1,fill=WHITE)
    for d in (-10,10):sh.line(hx-10,hy-d,hx+10,hy+d,.7)
    callout(sh,hx+6,hy-6,*pt(84.6,20.1),'OA 480 CFM / ROOF',9)
    sh.text(*pt(84.6,19.3),'INTAKE + DAMPER',9)
    # Two toilet exhaust terminals with an independent exhaust manifold.
    route(sh,[(57,16),(57,22),(69,22),(69,16)],1.1,[3,3])
    route(sh,[(60,22),(60,26)],1.1,[3,3])
    for i,x in enumerate((57,69),1):
        xx,yy=pt(x,16);sh.circle(xx,yy,15,1,fill=WHITE)
        sh.text(xx,yy-4,'EG',9,bold=True,align='center')
        sh.text(xx,yy-32,f'EG-{i:02d} / 150',9,align='center')
    sh.circle(*pt(60,26),14,1,fill=WHITE);sh.text(*pt(60,25.8),'EF',8,bold=True,align='center')
    sh.text(*pt(61.1,25.2),'EF-1 / 300',9)
    ahu=EQUIPMENT['AHU-1'];equipment(sh,*ahu,'AHU-1','2,400 CFM')
    sh.rect(*pt(ahu[0],11),ahu[2]*S,3*S,.7,dash=[5,3])
    sh.text(*pt(80,12.2),'SERVICE CLEARANCE',9,align='center')
    bubble(sh,87,17,'1','M501')
    plan_title(sh,'1  /  HVAC FLOOR PLAN','SUPPLY AIR, RETURN AIR, OUTSIDE AIR AND TOILET EXHAUST / CEILING SERVICES')
    sh.notes(1990,1340,'MECHANICAL KEYNOTES',[
        '01  Coordinate overhead services with ceiling grid and structure. Offset the trunk around grid B columns; its centerline is diagrammatic there.',
        '02  Provide balancing damper at each supply branch; valve-like symbol denotes damper.',
        '03  Return grilles use ceiling plenum and a ducted return connection at AHU-1.',
        '04  Toilet exhaust manifold connects to roof-mounted EF-1, in continuous operation. Provide accessible backdraft damper.',
        '05  Dashed 3 FT zone south of AHU-1 is nominal service clearance. See linked detail 1/M501.',
        '06  Roof intake with motorized damper ducts outside air to the return drop. SA 2,400 = RA 1,920 + OA 480; EXHAUST 300; NET +180 CFM.',
        '07  All values are invented demonstration data. They are not a verified equipment selection.'
    ],270,11)
    sh.notes(1990,800,'PLAN SYMBOLS',[SD_NOTE],270,10)
    symbols=[('diffuser','SUPPLY DIFFUSER'),('return','RETURN GRILLE'),('exhaust','EXHAUST TERMINAL')]
    for y,(kind,label) in zip((702,648,594),symbols):
        if kind=='diffuser':sh.symbol('diffuser',2010,y,size=25)
        elif kind=='return':
            sh.rect(1987,y-10,46,20,.9)
            for xx in range(1993,2028,6):sh.line(xx,y-8,xx,y+8,.5)
        else:sh.circle(2010,y,13,.9);sh.text(2010,y-4,'EG',8,align='center')
        sh.text(2049,y-4,label,10)
    sh.line(1990,548,2030,548,1.1);sh.text(2049,544,'SUPPLY DUCT',10)
    sh.line(1990,506,2030,506,1.1,INK,[10,5]);sh.text(2049,502,'RETURN PATH',10)
    sh.line(1990,464,2030,464,1.1,INK,[3,3]);sh.text(2049,460,'EXHAUST DUCT',10)
    sh.notes(1990,402,'COUNTING EXERCISE',[
        'Plan: 16 supply diffusers, 6 return grilles, 2 exhaust terminals.',
        'Legend adds one example of each terminal symbol. Restrict count selection to the plan.',
        'Calibrate using the 20 FT graphic scale: exactly 360 PDF points.'
    ],270,10)
    sh.text(760,214,'TRUNK CENTERLINE: 79.00 FT / AHU CONNECTION TO WEST BRANCH',11,bold=True)
    # Sheet M501: drafted details, schedule and routing logic.
    sh=doc.sheet('M501','HVAC DETAILS AND SCHEDULES','AS NOTED',discipline='MECHANICAL / HVAC')
    detail_panel(sh,180,930,800,550,'1','AIR HANDLER CONNECTION DETAIL')
    # Air handler section with coil, fan, filter, flexible connections and service arrows.
    sh.rect(330,1133,410,160,1.8)
    for x in (420,514,610):sh.line(x,1133,x,1293,1)
    sh.hatch(346,1148,45,130,12,GRAY);sh.text(375,1310,'FILTER',11,align='center')
    for x in range(455,495,10):sh.line(x,1150,x,1275,.7)
    sh.text(473,1310,'COIL',11,align='center')
    sh.circle(560,1212,43,1.2)
    for ang in ((560,1212,589,1241),(560,1212,580,1178),(560,1212,526,1203)):
        sh.line(*ang,1.2)
    sh.text(560,1310,'FAN',11,align='center')
    sh.text(671,1207,'SA',19,bold=True,align='center')
    for x in (740,767):sh.line(x,1190,x,1250,1.1)
    sh.polyline([(744,1190),(752,1200),(744,1210),(752,1220),(744,1230),(752,1240),(744,1250)],.9)
    sh.line(767,1190,917,1190,1.2);sh.line(767,1250,917,1250,1.2)
    arrow(sh,883,1220);sh.text(835,1272,'SUPPLY DUCT',11,align='center')
    sh.line(205,1190,330,1190,1.2,INK,[10,5]);sh.line(205,1250,330,1250,1.2,INK,[10,5])
    arrow(sh,310,1220);sh.text(255,1166,'RETURN',11,align='center');sh.text(255,1149,'RA 1,920 CFM',10,align='center')
    # Outside air joins the return duct upstream of the filter.
    sh.line(236,1250,274,1250,3,WHITE)
    for x in (235,275):sh.line(x,1250,x,1385,1.2)
    arrow(sh,255,1290,270);valve(sh,255,1340,19)
    sh.text(290,1372,'OA 480 CFM FROM ROOF INTAKE',10);callout(sh,255,1340,290,1346,'MOTORIZED DAMPER')
    # Trapped condensate drain with cleanout, run clear of the access zone.
    sh.polyline([(475,1120),(475,1084),(493,1084),(493,1101),(815,1101),(815,1046)],1.1)
    sh.line(493,1101,493,1110,1.1);sh.line(488,1110,498,1110,1.4)
    arrow(sh,815,1046,270);sh.polyline([(803,1040),(807,1030),(823,1030),(827,1040)],1)
    sh.text(505,1083,'TRAPPED CONDENSATE DRAIN',10);sh.text(834,1030,'INDIRECT RECEPTOR',10)
    sh.rect(330,1120,410,13,1,fill=PALE)
    sh.line(300,1070,770,1070,.8,GRAY);arrow(sh,300,1070,180);arrow(sh,770,1070)
    sh.text(535,1048,'MAINTENANCE ACCESS ZONE / VERIFY WITH SELECTED UNIT',10,align='center')
    sh.text(200,988,'Flexible duct connector at discharge. Vibration pads below unit.',11)
    sh.text(200,965,'Condensate trap and cleanout at coil drain; route to indirect receptor.',11)
    detail_panel(sh,1070,930,800,550,'2','SUPPLY DIFFUSER / BRANCH CONNECTION')
    sh.line(1130,1240,1810,1240,1.5);sh.line(1130,1280,1810,1280,1.5)
    sh.text(1150,1314,'RECTANGULAR SUPPLY MAIN',11,bold=True)
    sh.line(1450,1240,1450,1170,1.2);sh.line(1480,1240,1480,1170,1.2)
    valve(sh,1465,1200,11,True)
    sh.polyline([(1450,1170),(1410,1130),(1450,1090),(1410,1050)],1)
    sh.polyline([(1480,1170),(1440,1130),(1480,1090),(1440,1050)],1)
    sh.rect(1380,1018,100,30,1.1,fill=WHITE)
    sh.line(1130,1033,1380,1033,.7,GRAY);sh.line(1480,1033,1810,1033,.7,GRAY)
    sh.text(1180,1010,'SUSPENDED CEILING',10)
    sh.text(1530,1074,'SD TYPE A',12,bold=True)
    sh.leader(1465,1200,1530,1200,'BALANCING DAMPER',11)
    sh.leader(1430,1115,1530,1144,'INSULATED FLEXIBLE RUN',11)
    sh.text(1090,964,'Keep flex bends smooth. Final neck size by demonstration schedule below.',11)
    detail_panel(sh,180,310,800,530,'3','TERMINAL / EQUIPMENT SCHEDULE','SCHEDULE / NOT TO SCALE')
    sh.table(200,744,[104,130,90,90,112,218],
        ['TYPE','DESCRIPTION','QTY','CFM/EA','NECK','NOTES'],[
            ['SD-A','SUPPLY','8','200','8 IN','ROOMS 101-104'],
            ['SD-B','SUPPLY','2','150','8 IN','ADMIN 105'],
            ['SD-C','SUPPLY','2','125','6 IN','LOBBY 106'],
            ['SD-D','SUPPLY','3','50','6 IN','107, 108, 110'],
            ['SD-E','SUPPLY','1','100','6 IN','MECHANICAL 109'],
            ['RG-A','RETURN','6','240-350','22 x 10','CEILING GRILLE'],
            ['EG-A','EXHAUST','2','150','8 IN','RESTROOMS'],
            ['AHU-1','AIR HANDLER','1','2,400','N/A','SEE DETAIL 1'],
            ['EF-1','EXHAUST FAN','1','300','N/A','ROOF / CONTINUOUS'],
        ],row_h=34,size=10)
    sh.text(200,380,'SUPPLY TOTAL: 2,400 CFM / 16 DIFFUSERS / 9 DEMO SCHEDULE ROWS',11,bold=True)
    sh.text(200,358,'AIR BALANCE: SA 2,400 = RA 1,920 + OA 480; EXHAUST 300; NET +180 CFM',11,bold=True)
    sh.text(200,336,'CFM = cubic feet per minute. Table quantities refer to plan symbols only.',10)
    detail_panel(sh,1070,310,800,530,'4','DUCT ROUTING / SYSTEM SCHEMATIC')
    sh.rect(1408,551,112,75,1.1,fill=PALE);sh.text(1464,590,'AHU-1',14,bold=True,align='center')
    sh.text(1464,569,'2,400 CFM',10,align='center')
    sh.polyline([(1520,589),(1740,589),(1740,742)],1.5);arrow(sh,1740,712,90)
    sh.text(1630,601,'SUPPLY',12,bold=True,align='center')
    sh.line(1130,742,1740,742,1.4)
    sh.text(1130,752,'BRANCHES TO 105-110 SIMILAR / 800 CFM',10)
    for x,tag in [(1190,'101'),(1320,'102'),(1450,'103'),(1580,'104')]:
        sh.line(x,742,x,687,1);sh.rect(x-30,668,60,20,1);sh.text(x,652,tag,10,align='center')
    sh.polyline([(1160,513),(1160,587),(1408,587)],1.1,INK,dash=[10,5]);arrow(sh,1390,587)
    sh.text(1170,539,'RETURN PLENUM',10);sh.text(1170,522,'RA 1,920 CFM',10)
    sh.line(1300,513,1300,587,1.1);arrow(sh,1300,572,90);valve(sh,1300,548,7,True)
    sh.text(1312,522,'OA 480 CFM',10)
    sh.line(1130,462,1760,462,1.1,INK,[3,3])
    sh.rect(1510,439,75,46,1,fill=WHITE);sh.text(1547,456,'EF-1',12,bold=True,align='center');sh.text(1547,421,'300 CFM',10,align='center')
    for x,tag in [(1250,'107'),(1410,'108')]:
        sh.line(x,462,x,410,.9,INK,[3,3]);sh.circle(x,399,12,1);sh.text(x,373,tag+' / 150 CFM',10,align='center')
    arrow(sh,1740,462);sh.text(1660,484,'TO OUTSIDE',10)
    sh.notes(1990,1480,'DETAIL NOTES',[
        'Details are diagrams, not scaled equipment fabrication drawings.',
        'All equipment tags, terminal quantities and flows are coordinated with M101.',
        'The 79 FT trunk example follows AHU-1 at (78,17) to (78,30) then (12,30).',
        'Branch dimensions denote nominal duct sections in inches.',
        'Use PDF selection, markups, hyperlinks and schedule extraction to demonstrate workflows.'
    ],270,11)
    sh.notes(1990,950,'CALIBRATION REMINDER',[
        'M101 floor plan is 1/4 IN = 1 FT on a 36 x 24 IN page.',
        'M501 details and schematics are NTS; do not use plan calibration to measure them.'
    ],270,11)
    result=doc.finish()
    result['facts']={
        'plan_sheet':'M101','detail_sheet':'M501','plan_scale_points_per_foot':18,
        'calibration_length_ft':20,'calibration_length_pdf_points':360,
        'plan_diffusers':16,'legend_diffusers':1,'plan_return_grilles':6,
        'legend_return_grilles':1,'plan_exhaust_terminals':2,'legend_exhaust_terminals':1,
        'supply_total_cfm':sum(t[2] for t in diffusers),'ahu_count':1,'exhaust_fan_count':1,
        'supply_trunk_centerline_ft':trunk_length,'supply_trunk_vertices_ft':trunk,
        'diffuser_positions_ft':[(x,y) for x,y,_ in diffusers],
        'schedule_rows':9,'hyperlinked_detail_callouts':1,
    }
    return result


def breaker(sh,x,y):
    """One-line circuit breaker: open contacts bridged by an arc."""
    sh.line(x,y-10,x,y+10,4,WHITE)
    for dy in (-10,10):sh.circle(x,y+dy,2.2,.8,fill=INK)
    c=sh.c;c.saveState();c.setStrokeColor(INK);c.setLineWidth(1.2)
    c.arc(x-7,y-12,x+13,y+12,-125,250);c.restoreState()


def switch(sh,x,y,tag=None,side=1):
    xx,yy=pt(x,y);sh.circle(xx,yy,10,1,fill=WHITE);sh.text(xx,yy-4,'S',10,bold=True,align='center')
    if tag:sh.text(xx+16*side,yy-4,tag,9,align='left' if side>0 else 'right')


def electrical(out):
    doc=Document(out,'06-Electrical-Lighting-and-Power.pdf','Electrical lighting and power')
    sh=doc.sheet('E101','LIGHTING AND RECEPTACLE PLAN','1/4 IN = 1 FT',discipline='ELECTRICAL / POWER')
    sh.plan_base(labels=False,faint=True);room_tags(sh)
    lights=[]
    for room,x in enumerate((0,24,48,72),101):
        for yy in (43,54):
            for xx in (x+6,x+18):lights.append((xx,yy,room))
    lights += [(7,9,105),(17,9,105),(31,9,106),(41,9,106),
               (54,12,107),(66,12,108),(78,5,109),(90,12,110)]
    # Lighting circuit centerlines are schematic control wiring in the ceiling.
    # Every route starts on the west (y=26) or east (y=29) home run.
    lighting_routes=[]
    for center,bus in ((12,26),(36,26),(60,29),(84,29)):
        p=[(center,bus),(center,40),(center-6,40),(center-6,54),(center+6,54),(center+6,43)]
        lighting_routes.append(p);route(sh,p,.9,[5,4])
        switch(sh,center+1.2,36.7,'a')
    for x1,x2 in ((7,17),(31,41)):
        p=[((x1+x2)/2,26),((x1+x2)/2,15),(x1,15),(x1,9),(x2,9)]
        lighting_routes.append(p);route(sh,p,.9,[5,4]);switch(sh,x1-2,23.3,'b',-1)
    for x,y,_ in lights[20:]:
        p=[(x,29),(x,y)] if x<84 else [(84,29),(84,27.5),(x,27.5),(x,y)]
        lighting_routes.append(p);route(sh,p,.9,[5,4]);switch(sh,x-5.4,20.6,'c')
    emergency={1,13,17,24}
    for i,(x,y,room) in enumerate(lights,1):
        sh.symbol('light',*pt(x,y),size=32)
        sh.text(*pt(x+.4,y-1.6),f'L-{i:02d}'+(' / E' if i in emergency else ''),10)
        if i in emergency:
            xx,yy=pt(x,y);sh.circle(xx+32,yy+14,6,.7,fill=INK)
    receptacles=[]
    for x in (0,24,48,72):
        receptacles.extend([(x+1,46,'A'),(x+23,46,'A'),(x+12,59,'A')])
    receptacles.extend([(1,8,'B'),(23,8,'B'),(25,8,'B'),(47,8,'B'),(49,18,'G'),(61,18,'G')])
    # Each room's circuit links its own receptacles, then feeds from its home run.
    for x,feed,bus in ((0,23,26),(24,25,26),(48,49,29),(72,73,29)):
        route(sh,[(x+1,46),(x+1,56),(x+23,56),(x+23,46)],.75,[2,5])
        route(sh,[(x+12,56),(x+12,59)],.75,[2,5]);route(sh,[(feed,46),(feed,bus)],.75,[2,5])
    for a,b in ((1,23),(47,25)):route(sh,[(a,8),(a,4),(b,4),(b,26)],.75,[2,5])
    for x in (49,61):route(sh,[(x,18),(x+1.5,18),(x+1.5,29)],.75,[2,5])
    for i,(x,y,typ) in enumerate(receptacles,1):
        xx,yy=pt(x,y);sh.circle(xx,yy,9,0,fill=WHITE)
        sh.symbol('receptacle',xx,yy,size=23,mask=False)
        # Tags sit on the room side of each wall device.
        dx,align=(-.9,'right') if x in (23,47,71,95) else (.9,'left')
        sh.text(*pt(x+dx,y-1.3 if typ=='G' else y-.2),f'R-{i:02d}'+(' G' if typ=='G' else ''),9,align=align)
    # LP-1 at the east wall of the lobby and one traceable corridor home run.
    equipment(sh,45,17,2,4,'LP-1')
    p=[(46,21),(46,29),(84,29)]
    home_run_length=route(sh,p,1.2,[7,4])
    arrow(sh,*pt(82.8,29),180)
    pipe_label(sh,67.6,27.4,'LP-1 / CKTS 1, 3, 5, 7',10)
    route(sh,[(46,21),(46,26),(12,26)],1.2,[7,4]);arrow(sh,*pt(13.2,26))
    pipe_label(sh,27.2,27.1,'LP-1 / CKTS 2, 4, 6',10)
    bubble(sh,40,19.5,'1','E601')
    for y,value in ((34.7,'CORRIDOR 111 GENERAL AND EMERGENCY'),(33.8,'LIGHTING AND CONTROLS NOT SHOWN;'),
                    (32.9,'EXCLUDED FROM THE 24-LUMINAIRE COUNT')):sh.text(*pt(36.5,y),value,9)
    plan_title(sh,'1  /  ELECTRICAL FLOOR PLAN','LIGHTING, SWITCHING AND GENERAL RECEPTACLE DISTRIBUTION')
    sh.notes(1990,1340,'ELECTRICAL KEYNOTES',[
        '01  L-01 through L-24 are ceiling luminaires. E denotes an illustrative emergency battery unit.',
        '02  Match switching zones to room entrances. Dashed wiring is a circuit diagram, not conduit length.',
        '03  General receptacles are tagged R-01 through R-18. G identifies sample GFCI devices.',
        '04  LP-1 is a sample 120/208 V, 3-phase panel. See linked one-line and schedule E601. LP-1 enlarged for clarity; mount on east wall of room 106.',
        '05  Dedicated mechanical loads use separate hardwired connections; not included in receptacle count.',
        '06  Conductor sizes and protective devices are fictional demonstration selections.',
        '07  Corridor 111 general and emergency lighting and controls are not shown and are excluded from the 24-luminaire count.'
    ],270,11)
    sh.notes(1990,750,'PLAN SYMBOLS',[],270,11)
    for y,kind,label in ((690,'light','CEILING LUMINAIRE'),(632,'receptacle','RECEPTACLE')):
        sh.symbol(kind,2010,y,size=27);sh.text(2050,y-4,label,10)
    sh.circle(2010,574,10,1);sh.text(2010,570,'S',10,bold=True,align='center');sh.text(2050,570,'ROOM SWITCH',10)
    sh.circle(2010,516,6,.7,fill=INK);sh.text(2050,512,'EMERGENCY BATTERY',10)
    sh.line(1990,462,2030,462,.9,INK,[5,4]);sh.text(2050,458,'LIGHTING CIRCUIT',10)
    sh.line(1990,414,2030,414,.9,INK,[2,5]);sh.text(2050,410,'POWER CIRCUIT',10)
    sh.notes(1990,356,'COUNTING EXERCISE',[
        'Plan: 24 luminaires including 4 E units; 18 receptacles including 2 G devices.',
        'Legend adds one luminaire and one receptacle. Count inside the plan boundary.',
        '20 FT calibration segment = 360 PDF points.'
    ],270,10)
    sh.text(760,214,'DEMO HOME RUN: 46.00 FT CENTERLINE / FROM LP-1 TO EAST CORRIDOR',11,bold=True)
    sh=doc.sheet('E601','ELECTRICAL DETAILS AND SCHEDULES','AS NOTED',discipline='ELECTRICAL / POWER')
    detail_panel(sh,180,930,800,550,'1','POWER DISTRIBUTION ONE-LINE')
    sh.text(245,1370,'ILLUSTRATIVE SERVICE / 120/208 V, 3-PHASE, 4-WIRE',12,bold=True)
    sh.line(300,1290,670,1290,1.8)
    sh.rect(450,1247,90,86,1.2,fill=WHITE);sh.text(495,1290,'M',23,bold=True,align='center');sh.text(495,1224,'METER',11,align='center')
    sh.line(670,1290,670,1200,1.5);breaker(sh,670,1240)
    sh.rect(607,1102,126,95,1.3,fill=PALE);sh.text(670,1152,'MDP-1',17,bold=True,align='center');sh.text(670,1130,'200 A',12,align='center')
    sh.line(670,1102,670,1053,1.5);sh.line(375,1053,840,1053,1.5)
    for x,tag,rating in ((375,'LP-1','100 A'),(590,'AHU-1','30 A'),(840,'EF-1','20 A')):
        sh.line(x,1053,x,1007,1.2);breaker(sh,x,1030);sh.rect(x-55,967,110,40,1,fill=WHITE)
        sh.text(x,982,tag,12,bold=True,align='center');sh.text(x+20,1026,rating,10)
    sh.line(724,1240,688,1240,.8);arrow(sh,686,1240,180)
    sh.text(730,1244,'SERVICE DISCONNECT',11);sh.text(730,1227,'200 A MAIN',11)
    detail_panel(sh,1070,930,800,550,'2','LIGHTING / RECEPTACLE DEVICE DETAILS')
    sh.rect(1160,1155,230,116,1.2);sh.line(1160,1155,1390,1271,.8)
    sh.circle(1372,1287,7,1,fill=INK)
    sh.text(1275,1303,'LT-A / LT-E',12,bold=True,align='center')
    sh.line(1120,1155,1430,1155,.8,GRAY);sh.text(1275,1124,'RECESSED CEILING LUMINAIRE',11,align='center')
    sh.text(1120,1096,'LT-E includes integral emergency battery.',11)
    sh.rect(1550,1124,115,170,1)
    for y in (1170,1247):
        sh.circle(1607,y,26,.9)
        sh.line(1597,y-9,1597,y+11,1);sh.line(1617,y-9,1617,y+11,1)
        sh.circle(1607,y-14,3,.7)
    sh.text(1607,1320,'DUPLEX DEVICE',12,bold=True,align='center')
    sh.line(1607,1116,1607,1068,.7);sh.text(1607,1048,'TYPICAL WALL BOX',10,align='center')
    sh.text(1100,994,'Symbols on E101 are diagrammatic. Detail sizes are intentionally NTS.',11)
    sh.text(1100,970,'G mark identifies the two GFCI demonstration receptacles in restrooms.',11)
    detail_panel(sh,180,310,800,530,'3','LP-1 DEMONSTRATION CIRCUIT SCHEDULE','SCHEDULE / NOT TO SCALE')
    sh.table(200,744,[60,235,75,95,115,164],
             ['CKT','LOAD DESCRIPTION','POLE','BREAKER','VA','ZONE'],[
        ['1','LIGHTING LT-A/E','1','20 A','720','103 / 104'],
        ['2','LIGHTING LT-A/E','1','20 A','1,080','101 / 102 / 105 / 106'],
        ['3','LIGHTING LT-A/E','1','20 A','360','107-110'],
        ['4','GEN RECEPTACLES','1','20 A','1,440','101 / 102'],
        ['5','GEN RECEPTACLES','1','20 A','1,440','103 / 104'],
        ['6','GEN RECEPTACLES','1','20 A','960','105 / 106'],
        ['7','GFCI RECEPTACLES','1','20 A','480','107 / 108'],
        ['8','SPARE','1','20 A','0','AVAILABLE'],
        ['9','SPARE','1','20 A','0','AVAILABLE'],
    ],row_h=34,size=10)
    sh.text(200,374,'DEMONSTRATION CONNECTED LOAD: 6,480 VA / NO DEMAND APPLIED',11,bold=True)
    sh.text(200,349,'Invented values support table extraction and review; not a load calculation.',10)
    detail_panel(sh,1070,310,800,530,'4','FIXTURE AND DEVICE SCHEDULE','SCHEDULE / NOT TO SCALE')
    sh.table(1090,744,[90,250,90,140,190],
             ['TYPE','DESCRIPTION','QTY','RATING','MOUNTING'],[
        ['LT-A','STANDARD LED TROFFER','20','90 VA','CEILING'],
        ['LT-E','LED WITH EM BATTERY','4','90 VA','CEILING'],
        ['REC-A','DUPLEX RECEPTACLE','16','240 VA','WALL'],
        ['REC-G','GFCI DUPLEX','2','240 VA','WALL'],
        ['SW-A','ROOM SWITCH','10','N/A','WALL'],
        ['LP-1','BRANCH CIRCUIT PANEL','1','100 A','SURFACE'],
    ],row_h=44,size=10)
    sh.notes(1100,410,'TAG CONVENTIONS',[
        'L-01 to L-24: individual luminaires; E suffix flags a battery unit.',
        'R-01 to R-18: individual receptacles; G suffix flags GFCI.',
        'Circuit labels are examples for annotation and search demonstrations.'
    ],740,11)
    sh.notes(1990,1480,'ELECTRICAL NOTES',[
        'Diagrams and schedules are explicitly not to scale.',
        '24 luminaires: 20 standard and 4 with integral emergency battery.',
        '18 receptacles: 16 general and 2 GFCI. Ten room switches are shown.',
        'The selected 46 FT route connects (46,21) to (46,29) to (84,29).',
        'The table total is arithmetic demonstration data; design loads have not been verified.'
    ],270,11)
    sh.notes(1990,970,'DEMO WORKFLOWS',[
        'Count tagged symbols in the plan.',
        'Compare device counts with E601 schedules.',
        'Trace a circuit, mark conflicts, hyperlink a detail, and extract a schedule.'
    ],270,11)
    result=doc.finish()
    result['facts']={
        'plan_sheet':'E101','detail_sheet':'E601','plan_scale_points_per_foot':18,
        'calibration_length_ft':20,'calibration_length_pdf_points':360,
        'plan_luminaires':24,'legend_luminaires':1,'emergency_luminaires':4,
        'plan_receptacles':18,'legend_receptacles':1,'gfci_receptacles':2,
        'plan_switches':10,'legend_switches':1,'panel_count':1,
        'home_run_centerline_ft':home_run_length,'home_run_vertices_ft':p,
        'luminaire_positions_ft':[(x,y) for x,y,_ in lights],
        'receptacle_positions_ft':[(x,y) for x,y,_ in receptacles],
        'connected_load_va':6480,'panel_schedule_rows':9,'device_schedule_rows':6,
        'hyperlinked_detail_callouts':1,
    }
    return result


def plumbing(out):
    doc=Document(out,'07-Plumbing-Water-and-Drainage.pdf','Plumbing water and drainage')
    sh=doc.sheet('P101','WATER AND DRAINAGE PLAN','1/4 IN = 1 FT',discipline='PLUMBING / SANITARY')
    sh.plan_base(labels=False,faint=True);room_tags(sh, omit=('107','108','109'))
    # Wet-room identifiers sit below the plan, clear of overhead valves and vents.
    for x, value in ((54,'107 / RESTROOM A'),(66,'108 / RESTROOM B'),(78,'109 / MECHANICAL')):
        xx,yy=pt(x,-1.7)
        sh.line(*pt(x,-.25),*pt(x,-1),.55,GRAY)
        sh.text(xx,yy,value,9,bold=True,color=GRAY,align='center')
    # Fixture and stall layout is shared with A101.
    wcs,lavs=WCS,LAVS
    drains=[(55,13),(67,13),(75,8),(81,8)]
    sanitary=[(49,3),(81,3)]
    main_length=route(sh,sanitary,2.1)
    for x,y in wcs:route(sh,[(x,y),(x,3)],1.2)
    for start in (48,60):
        route(sh,[(start+11.35,19.5),(start+11.35,3)],1)
        # Floor drain branch offsets to run between the stall partition and the WC.
        route(sh,[(start+7,13),(start+7,8),(start+6.7,7.7),(start+6.7,3)],1.2)
    for x,y in drains[2:]:route(sh,[(x,y),(x,3)],1.2)
    route(sh,[(81,3),(81,0)],2.1)
    arrow(sh,*pt(73.5,3),0,12)
    # The cold water main uses an exact 40 FT path; hot water is an adjacent distinct trace.
    cw=[(73,12),(73,28),(49,28)]
    cw_length=route(sh,cw,1.3,[9,4])
    route(sh,[(74,12),(74,26.8),(58.95,26.8)],1.1,[2,3])
    pipe_label(sh,53,29.4,'1 IN CW / 40.00 FT MAIN',10)
    pipe_label(sh,63.5,25.2,'3/4 IN HW',10)
    for vtr,start in enumerate((48,60),1):
        # WC header runs behind the stalls; each drop lands beside its tank.
        route(sh,[(start+1,28),(start+1,4.7),(start+7.35,4.7)],1,[9,4]);valve(sh,*pt(start+1,25.5),5.5,True)
        for x,drop,tank in ((start+2,1.4,.94),(start+5.5,-1.15,-.94),(start+8.5,-1.15,-.94)):route(sh,[(x+drop,4.7),(x+drop,1.4),(x+tank,1.4)],.9,[9,4])
        # Lavatory risers: vent, cold and hot, with isolation valves above the upper lavatory.
        vent,cold,hot=start+10.08,start+10.55,start+10.95
        route(sh,[(cold,28),(cold,15.5)],.9,[9,4]);valve(sh,*pt(cold,22.7),5.5,True)
        route(sh,[(hot,26.8),(hot,15.5)],.9,[2,3]);valve(sh,*pt(hot,21.6),5.5,True)
        route(sh,[(vent,15.5),(vent,21.2)],.85,[12,3,2,3])
        xx,yy=pt(vent,21.2);sh.polyline([(xx-6.5,yy),(xx,yy+11),(xx+6.5,yy)],.8,close=True,fill=WHITE)
        sh.text(xx-11,yy+1,f'VTR-{vtr} / 2 IN',9,align='right')
    # Incoming service joins the cold main above WH-1. It is outside the 40 FT trace.
    route(sh,[(77,0),(77,13.2),(73,13.2)],1.3,[9,4])
    valve(sh,*pt(77,4.7),6,True);valve(sh,*pt(73,12.6),5,True)
    xx,yy=pt(77,6.5);sh.circle(xx,yy,9,.9,fill=WHITE);sh.text(xx,yy-3,'M',8,bold=True,align='center')
    xx,yy=pt(77,9.95);sh.rect(xx-13,yy-7,26,14,.9,fill=WHITE);sh.text(xx,yy-3,'BFP',8,bold=True,align='center')
    sh.text(*pt(77.6,12.1),'1-1/2 IN',9,bold=True);sh.text(*pt(77.6,11.3),'CW SERVICE',9,bold=True)
    for i,(x,y) in enumerate(wcs,1):sh.symbol('wc',*pt(x,y),size=WC_SIZE);sh.text(*pt(x+(.33 if i==1 else 0),3.3),f'WC-{i:02d}',9,align='center')
    for i,(x,y) in enumerate(lavs,1):sh.symbol('lav',*pt(x,y),size=LAV_SIZE,rotation=90);sh.text(*pt(x-1.6,y-.2),f'LAV-{i:02d}',9,align='right')
    sh.restroom_stalls(GRAY)
    for x in (49,81):
        xx,yy=pt(x,3);sh.circle(xx,yy,11,.9,fill=WHITE);sh.text(xx,yy-3,'CO',7,bold=True,align='center')
    for i,(x,y) in enumerate(drains,1):sh.symbol('drain',*pt(x,y),size=25);sh.text(*pt(x+(.4 if i==3 else 0),y+1.2),f'FD-{i:02d}',9,align='center')
    x,y,w,h=EQUIPMENT['WH-1'];xx,yy=pt(x,y)
    sh.rect(xx,yy,w*S,h*S,.9);sh.circle(xx+S,yy+S,S-1,1.2,fill=WHITE)
    sh.text(xx+S,yy+S-4,'WH-1',9,bold=True,align='center');sh.text(xx+S-3,yy-14,'40 GAL',9,align='center')
    bubble(sh,80,17,'1','P501')
    callout(sh,*pt(80,3),*pt(85.3,6.4),'4 IN SAN / 32.00 FT MAIN',10)
    sh.text(*pt(85.3,5.5),'SLOPE 1/8 IN PER FT MIN',10)
    callout(sh,*pt(81,.9),*pt(85.3,3.3),'TO SITE SANITARY',10)
    plan_title(sh,'1  /  PLUMBING FLOOR PLAN','DOMESTIC COLD / HOT WATER, SANITARY DRAINAGE AND VENT ROUTING')
    # Furnish a subtle coordination reference in the otherwise dry upper rooms.
    for x in (12,36,60,84):
        sh.text(*pt(x,47),'NO PLUMBING FIXTURES',11,color=GRAY,align='center')
    for x in (12,36,90):sh.text(*pt(x,12),'NO WET FIXTURES',10,color=GRAY,align='center')
    sh.notes(1990,1340,'PLUMBING KEYNOTES',[
        '01  Six WC and four LAV fixtures are shown in restrooms 107 and 108.',
        '02  Floor drains FD-01 and FD-02 serve restrooms. FD-03 and FD-04 serve mechanical room 109.',
        '03  Solid heavy line denotes sanitary main below slab. Water routes are above ceiling.',
        '04  Provide accessible isolation valve at WC and lavatory branches and water heater.',
        '05  Cleanouts CO at ends of the selected main. Two 2 IN VTR locations are shown. WC and FD vents are not drawn on plan. WC vents connect to the room VTR and FD vents to VTR-2 per 2/P501.',
        '06  Routing and nominal pipe sizes are synthetic. No hydraulic or drainage design is implied.',
        '07  1-1/2 IN CW service has main shutoff, meter M and backflow preventer BFP. It is excluded from the 40 FT trace.'
    ],270,11)
    sh.notes(1990,780,'PLAN SYMBOLS',[],270,11)
    for y,kind,label in ((715,'wc','WATER CLOSET'),(658,'lav','LAVATORY'),(601,'drain','FLOOR DRAIN')):
        sh.symbol(kind,2010,y,size=25);sh.text(2050,y-4,label,10)
    for y,dash,label in ((540,None,'SANITARY'),(495,[9,4],'COLD WATER'),(450,[2,3],'HOT WATER'),(405,[12,3,2,3],'VENT')):
        sh.line(1990,y,2034,y,1.5 if dash is None else 1,INK,dash);sh.text(2050,y-4,label,10)
    sh.notes(1990,348,'COUNTING EXERCISE',[
        'Plan: 6 WC, 4 LAV and 4 FD. Legend adds one example of each.',
        'Measure the 32 FT sanitary main or the 40 FT cold-water trace.',
        '20 FT calibration segment = 360 PDF points.'
    ],270,10)
    sh.text(760,214,'SANITARY MAIN: 32.00 FT / COLD WATER MAIN: 40.00 FT CENTERLINE',11,bold=True)
    sh=doc.sheet('P501','PLUMBING DETAILS AND SCHEDULES','AS NOTED',discipline='PLUMBING / SANITARY')
    detail_panel(sh,180,930,800,550,'1','DOMESTIC WATER RISER')
    sh.line(195,1080,760,1080,1.4,INK,[9,4]);sh.text(480,1057,'1 IN COLD WATER MAIN',11,bold=True)
    valve(sh,211,1080,9);sh.circle(238,1080,11,1,fill=WHITE);sh.text(238,1077,'M',9,bold=True,align='center')
    sh.rect(257,1072,32,16,1,fill=WHITE);sh.text(273,1077,'BFP',9,bold=True,align='center')
    sh.text(195,1050,'1-1/2 IN CW SERVICE',11,bold=True);sh.text(195,1032,'SHUTOFF / METER / BACKFLOW PREVENTER',10)
    sh.line(420,1320,620,1320,1.2,INK,[2,3]);sh.text(420,1340,'3/4 IN HOT WATER MAIN',11,bold=True)
    sh.rect(330,1153,135,127,1.2,fill=WHITE);sh.text(397,1223,'WH-1',17,bold=True,align='center');sh.text(397,1202,'40 GAL',12,align='center')
    sh.polyline([(397,1080),(397,1153)],1.4,INK,dash=[9,4]);valve(sh,397,1115,11,True)
    sh.polyline([(420,1280),(420,1320)],1.2,INK,dash=[2,3])
    for x,tag in ((590,'LAV GROUP'),(760,'WC GROUP')):
        sh.line(x,1080,x,1178,1.1,INK,[9,4]);valve(sh,x,1125,9,True)
        sh.rect(x-58,1180,116,48,1,fill=WHITE);sh.text(x,1200,tag,10,bold=True,align='center')
    # Tempered lavatory supply: hot branch through a mixing valve with a cold feed.
    sh.line(620,1320,620,1228,1,INK,[2,3]);valve(sh,620,1303,7,True)
    sh.polyline([(590,1160),(515,1160),(515,1268),(607,1268)],1,INK,dash=[9,4])
    sh.circle(620,1268,14,1,fill=WHITE);sh.text(620,1265,'TMV',8,bold=True,align='center')
    sh.text(642,1264,'THERMOSTATIC MIXING VALVE',10)
    # Relief falls by gravity to an air gap over a floor drain.
    sh.polyline([(330,1262),(302,1262),(302,1125)],1);valve(sh,317,1262,7);arrow(sh,302,1125,270)
    sh.polyline([(291,1115),(295,1105),(309,1105),(313,1115)],1)
    for y,value in ((1216,'T&P RELIEF'),(1200,'FULL SIZE TO'),(1184,'FD-03'),(1112,'AIR GAP')):sh.text(286,y,value,10,bold=y==1216,align='right')
    sh.text(235,980,'Isolation valves, temperature control and relief route shown schematically.',11)
    sh.text(235,957,'Heater capacity and pipe sizes are invented for the demonstration set.',11)
    detail_panel(sh,1070,930,800,550,'2','SANITARY / VENT RISER')
    sh.line(1130,1030,1790,1030,2);arrow(sh,1760,1030)
    sh.text(1590,1007,'4 IN SANITARY MAIN',11,bold=True)
    for x,tag in ((1210,'WC / LAV GROUP A'),(1420,'WC / LAV GROUP B'),(1670,'FLOOR DRAINS')):
        sh.line(x,1030,x,1160,1.1)
        sh.polyline([(x,1160),(x+35,1160),(x+35,1197),(x+64,1197)],1)
        sh.rect(x+64,1187,35,20,.9,fill=WHITE)
        sh.text(x+45,1232,tag,10,bold=True)
        sh.line(x+35,1197,x+35,1375 if x==1210 else 1300,.9,INK,[12,3,2,3])
    # Each restroom has its own vent through the roof; floor drain vents join VTR-2.
    sh.line(1455,1300,1705,1300,.9,INK,[12,3,2,3]);sh.line(1580,1300,1580,1375,.9,INK,[12,3,2,3])
    for i,x in enumerate((1245,1580),1):
        sh.polyline([(x-12,1375),(x,1395),(x+12,1375)],.8,close=True,fill=WHITE)
        sh.text(x+20,1364,f'VTR-{i} / 2 IN VENT THROUGH ROOF',10)
    # The main turns out of the building at the downstream cleanout, as on P101.
    sh.line(1790,1030,1790,985,2);arrow(sh,1790,985,270);sh.text(1778,988,'TO SITE SANITARY',10,align='right')
    for x in (1130,1790):sh.circle(x,1030,13,1,fill=WHITE);sh.text(x,1026,'CO',8,bold=True,align='center')
    sh.text(1090,978,'Branches represent grouped fixtures; plan P101 contains individual symbols.',11)
    sh.text(1090,955,'Vent loops and fittings are schematic. No drainage loading is claimed.',11)
    detail_panel(sh,180,310,800,530,'3','FIXTURE SCHEDULE','SCHEDULE / NOT TO SCALE')
    sh.table(200,744,[110,230,70,100,100,134],
             ['TAG','DESCRIPTION','QTY','CW','HW','SAN / VENT'],[
        ['WC-01/06','FLOOR WATER CLOSET','6','1/2 IN','--','3 IN / 2 IN'],
        ['LAV-01/04','WALL LAVATORY','4','1/2 IN','1/2 IN','1-1/2 / 2 IN'],
        ['FD-01/04','FLOOR DRAIN','4','--','--','2 IN / 2 IN'],
        ['WH-1','STORAGE WATER HEATER','1','1 IN','3/4 IN','INDIRECT'],
        ['CO','CLEANOUT','2','--','--','4 IN'],
        ['VTR','VENT THROUGH ROOF','2','--','--','2 IN'],
    ],row_h=44,size=10)
    sh.notes(210,406,'SCHEDULE KEY',[
        'CW = cold water; HW = hot water; SAN = sanitary; VTR = vent through roof.',
        'Fixture quantities match P101. The legend is excluded from the schedule.',
        'Nominal sizes are demonstration data and are not installation instructions.'
    ],740,11)
    detail_panel(sh,1070,310,800,530,'4','FLOOR DRAIN / CLEANOUT DETAILS')
    sh.line(1110,627,1810,627,1.2)
    sh.rect(1200,617,100,22,1.1,fill=PALE)
    for x in range(1208,1300,10):sh.line(x,620,x,636,.6)
    # P-trap: 28 pt pipe on a 35 pt radius bend, with the water seal at the outlet invert.
    c=sh.c;c.saveState();c.setStrokeColor(INK);c.setLineWidth(1.2);c.setFillColor(PALE)
    p=c.beginPath();p.moveTo(1236,546);p.lineTo(1236,540);p.arcTo(1236,491,1334,589,180,180);p.lineTo(1334,546)
    p.lineTo(1306,546);p.lineTo(1306,540);p.arcTo(1264,519,1306,561,0,-180);p.lineTo(1264,546);p.close()
    c.drawPath(p,stroke=1,fill=1);c.restoreState()
    for x in (1236,1264):sh.line(x,617,x,546,1.2)
    sh.polyline([(1306,546),(1306,574),(1410,570)],1.2);sh.line(1334,546,1410,542,1.2)
    arrow(sh,1395,557,-2)
    sh.text(1250,675,'FLOOR DRAIN',12,bold=True,align='center')
    callout(sh,1250,535,1120,560,'TRAP SEAL');callout(sh,1262,512,1120,480,'TRAP')
    sh.rect(1590,617,76,22,1.1,fill=WHITE);sh.text(1628,624,'CO',8,bold=True,align='center')
    # Cleanout riser keeps one 38 pt width through its long-turn bend.
    for x,r in ((1610,31),(1648,69)):
        sh.line(x,617,x,540,1.2);sh.line(1579,540-r,1510,540-r,1.2)
        c.saveState();c.setStrokeColor(INK);c.setLineWidth(1.2);c.arc(1579-r,540-r,1579+r,540+r,270,90);c.restoreState()
    sh.text(1628,675,'FLOOR CLEANOUT',12,bold=True,align='center')
    callout(sh,1654,628,1690,590,'REMOVABLE ACCESS COVER')
    sh.text(1090,373,'Schematic floor section. Floor line does not establish actual elevations.',11)
    sh.text(1090,349,'Detail references support hyperlink navigation and PDF markup exercises.',11)
    sh.notes(1990,1480,'PLUMBING NOTES',[
        'Details are diagrams and intentionally not to scale.',
        'P101 contains fourteen wet fixtures: six WC, four LAV and four FD.',
        'One WH-1, two cleanouts and two vent-through-roof points are separately tagged.',
        'Selected sanitary main: (49,3) to (81,3), exactly 32 FT.',
        'Selected cold main: (73,12) to (73,28) to (49,28), exactly 40 FT.'
    ],270,11)
    sh.notes(1990,930,'DEMO WORKFLOWS',[
        'Calibrate P101, trace two service routes and compare quantities with the schedule.',
        'Find WC, LAV, FD and VTR using text search.',
        'Mark a coordination issue and jump between P101 and P501.'
    ],270,11)
    result=doc.finish()
    result['facts']={
        'plan_sheet':'P101','detail_sheet':'P501','plan_scale_points_per_foot':18,
        'calibration_length_ft':20,'calibration_length_pdf_points':360,
        'plan_water_closets':6,'legend_water_closets':1,'plan_lavatories':4,'legend_lavatories':1,
        'plan_floor_drains':4,'legend_floor_drains':1,'plan_water_heaters':1,
        'plan_cleanouts':2,'plan_vent_through_roof':2,
        'sanitary_main_centerline_ft':main_length,'sanitary_main_vertices_ft':sanitary,
        'cold_water_main_centerline_ft':cw_length,'cold_water_main_vertices_ft':cw,
        'wc_positions_ft':wcs,'lavatory_positions_ft':lavs,'floor_drain_positions_ft':drains,
        'schedule_rows':6,'hyperlinked_detail_callouts':1,
    }
    return result


def fire(out):
    doc=Document(out,'08-Fire-Protection-and-Life-Safety.pdf','Fire protection and life safety')
    sh=doc.sheet('FP101','FIRE PROTECTION AND LIFE SAFETY PLAN','1/4 IN = 1 FT',discipline='FIRE PROTECTION / LIFE SAFETY')
    sh.plan_base(labels=False,faint=True);room_tags(sh,corridor_x=18.7)
    sprinklers=[]
    for start in (0,24,48,72):
        for y in (41.5,52.5):
            for x in (start+6,start+18):sprinklers.append((x,y))
    sprinklers += [(7,14),(17,14),(31,14),(41,14),(54,14),(66,14),(78,13),(90,14)]
    # Main from the mechanical riser, distributed along corridor centerline.
    main=[(75,17),(75,30),(6,30)]
    main_length=route(sh,main,1.8)
    route(sh,[(75,30),(90,30)],1.8)
    pipe_label(sh,43.5,28.3,'2-1/2 IN WET MAIN / 82.00 FT',9)
    upper_branches=[]
    for start in (0,24,48,72):
        for x in (start+6,start+18):
            p=[(x,30),(x,52.5)];upper_branches.append(p);route(sh,p,1.1)
        pipe_label(sh,start+13,39.5,'1 IN BRANCH',9)
    for x,y in sprinklers[16:]:route(sh,[(x,30),(x,y)],1)
    for i,(x,y) in enumerate(sprinklers,1):
        sh.symbol('sprinkler',*pt(x,y),size=29)
        # Tags sit beside the branch; SP-19 goes left to clear egress path B.
        sh.text(*pt(x-1 if i==19 else x+1,y-.2),f'SP-{i:02d}',9,align='right' if i==19 else 'left')
    smokes=[(12,47),(36,47),(60,47),(84,47),(12,19),(48,33)]
    for i,(x,y) in enumerate(smokes,1):
        sh.symbol('smoke',*pt(x,y),size=30);sh.text(*pt(x,y-1.8),f'SD-{i:02d}',9,align='center')
    exits=[(9.3,26.7),(93.4,26.5),(12,22),(42.8,2)]
    for i,(x,y) in enumerate(exits,1):
        sh.symbol('exit',*pt(x,y),size=30);sh.text(*pt(x,y+.85),f'EX-{i:02d}',9,align='center')
    # Room signs point to the door they serve.
    for (x,y),d in zip(exits[2:],(-1,1)):
        sh.line(*pt(x+d*1.35,y),*pt(x+d*2.2,y),1);arrow(sh,*pt(x+d*2.2,y),0 if d>0 else 180,8)
    # Demo egress paths run through real door openings, without claiming approved travel distances.
    egress_a=[(19.5,38),(10.5,38),(10.5,33),(5,33),(5,26.5),(0,26.5)]
    egress_b=[(41.5,38),(34.5,38),(34.5,32),(32,32),(32,10),(46.5,10),(46.5,0)]
    ea=route(sh,egress_a,.9,[9,3,2,3],GRAY)
    eb=route(sh,egress_b,.9,[9,3,2,3],GRAY)
    arrow(sh,*pt(0.8,26.5),180,10,GRAY);arrow(sh,*pt(46.5,1),270,10,GRAY)
    pipe_label(sh,19,33,'DEMO EGRESS A = 31.00 FT',9)
    pipe_label(sh,32.5,17.5,'DEMO EGRESS B = 62.00 FT',9)
    x,y,w,h=EQUIPMENT['FR-1'];sh.rect(*pt(x,y),w*S,h*S,1.5)
    sh.circle(*pt(75,17),6,1.2,fill=INK)
    sh.text(*pt(75,14.1),'FR-1',10,bold=True,align='center');sh.text(*pt(75,13.3),'WET RISER',9,align='center')
    bubble(sh,82,18,'1','FP501')
    xx,yy=pt(54.5,31.7);sh.rect(xx,yy,11.1*S,70,.7,fill=WHITE)
    for k,value in enumerate(('PARTIAL HEAD LAYOUT FOR COUNTING','EXERCISE - CORRIDOR 111 HEADS AND','ADDITIONAL HEADS IN ROOMS 105-110','NOT SHOWN')):
        sh.text(xx+8,yy+54-k*15,value,9)
    plan_title(sh,'1  /  FIRE / LIFE SAFETY FLOOR PLAN','SPRINKLER DISTRIBUTION, DETECTION, EXIT SIGNS AND DEMO TRAVEL PATHS')
    sh.notes(1990,1340,'FIRE / LIFE SAFETY NOTES',[
        '01  SP-01 through SP-24 denote overhead sprinkler heads. Partial head layout for counting exercise: corridor 111 heads and additional heads in rooms 105-110 are not shown.',
        '02  SD-01 through SD-06 denote sample smoke detector positions.',
        '03  EX-01 through EX-04 denote sample exit / directional signs; arrows point to the door served. Three exterior door locations are shown.',
        '04  FR-1 is a wet-system riser in mechanical room 109. See linked detail 1/FP501. Offset the main around grid B columns.',
        '05  Gray dash-dot paths A and B are measurement exercises; distances do not establish code compliance.',
        '06  No hazard classification, hydraulic calculation or life-safety approval is represented.'
    ],270,11)
    sh.notes(1990,790,'PLAN SYMBOLS',[SD_NOTE],270,10)
    for y,kind,label in ((690,'sprinkler','SPRINKLER HEAD'),(632,'smoke','SMOKE DETECTOR'),(574,'exit','EXIT / DIRECTIONAL SIGN')):
        sh.symbol(kind,2010,y,size=27);sh.text(2050,y-4,label,10)
    sh.line(1990,516,2032,516,1.8);sh.text(2050,512,'SPRINKLER MAIN',10)
    sh.line(1990,464,2032,464,.9,GRAY,[9,3,2,3]);sh.text(2050,460,'DEMO EGRESS PATH',10)
    sh.notes(1990,402,'COUNTING EXERCISE',[
        'Plan: 24 sprinkler heads, 6 smoke detectors and 4 exit symbols.',
        'Legend adds one example of each. Use a bounded plan selection.',
        '20 FT calibration segment = 360 PDF points.'
    ],270,10)
    sh.text(760,214,'SELECTED WET MAIN: 82.00 FT / EGRESS A: 31.00 FT / EGRESS B: 62.00 FT',11,bold=True)
    sh=doc.sheet('FP501','FIRE PROTECTION DETAILS AND SCHEDULES','AS NOTED',discipline='FIRE PROTECTION / LIFE SAFETY')
    detail_panel(sh,180,930,800,550,'1','WET SPRINKLER RISER ASSEMBLY')
    sh.polyline([(450,1030),(450,1405),(860,1405)],2)
    sh.polyline([(490,1030),(490,1365),(860,1365)],2)
    sh.text(700,1380,'TO OVERHEAD WET MAIN',11,bold=True,align='center')
    valve(sh,470,1090,19,True);sh.text(565,1085,'CONTROL VALVE / TAMPER',11)
    for y,tag in ((1130,'SUPPLY GAUGE'),(1240,'SYSTEM GAUGE')):
        sh.line(490,y,665,y,1.1);sh.circle(677,y,14,1);sh.text(677,y-4,'P',10,bold=True,align='center');sh.text(704,y-4,tag,10)
    sh.circle(470,1175,29,1.1,fill=WHITE);sh.text(470,1171,'CV',12,bold=True,align='center');sh.text(565,1171,'CHECK VALVE',11)
    # Fire department connection enters on the system side of the check valve.
    sh.line(450,1225,275,1225,1.6);sh.circle(385,1225,17,1.1,fill=WHITE);sh.text(385,1221,'CV',10,bold=True,align='center')
    sh.rect(229,1211,46,28,1.1,fill=WHITE);sh.text(252,1221,'FDC',11,bold=True,align='center')
    sh.text(229,1252,'FIRE DEPARTMENT CONNECTION',10)
    # Main drain leaves above the check valve, so it can empty the system.
    sh.polyline([(490,1280),(860,1280),(860,1050)],1.1);valve(sh,691,1280,11);arrow(sh,860,1050,270)
    sh.text(720,1291,'MAIN DRAIN / TEST',10);sh.text(870,1072,'TO APPROVED',10);sh.text(870,1057,'DISCHARGE',10)
    sh.circle(470,1325,23,1.1,fill=WHITE);sh.text(470,1321,'FS',11,bold=True,align='center');sh.text(565,1320,'FLOW SWITCH',11)
    sh.line(260,1030,890,1030,1,GRAY);sh.text(270,1004,'FINISHED FLOOR / DIAGRAMMATIC',10)
    sh.text(245,961,'Valve arrangement is a fictional sample. No hydraulic sizing is implied.',11)
    detail_panel(sh,1070,930,800,550,'2','HEAD / DETECTION / SIGN DETAILS')
    sh.line(1120,1280,1820,1280,.9,GRAY);sh.text(1120,1300,'SUSPENDED CEILING PLANE',11,bold=True)
    sh.line(1190,1370,1360,1370,1.3);sh.line(1320,1370,1320,1280,1.1)
    sh.rect(1300,1266,40,12,1,fill=WHITE);sh.line(1320,1266,1320,1244,1)
    sh.polyline([(1300,1242),(1320,1249),(1340,1242)],1.1)
    sh.text(1300,1188,'PENDENT HEAD',11,bold=True,align='center')
    sh.c.ellipse(1470,1250,1560,1280,stroke=1)
    sh.text(1515,1260,'SD',11,bold=True,align='center');sh.text(1515,1188,'SMOKE DETECTOR',11,bold=True,align='center')
    sh.rect(1660,1200,145,62,1.1,fill=WHITE);sh.text(1720,1220,'EXIT',27,bold=True,align='center')
    sh.line(1766,1230,1794,1230,1.6);arrow(sh,1795,1230,0,12)
    sh.line(1732,1262,1732,1280,.9);sh.text(1732,1168,'DIRECTIONAL SIGN',10,bold=True,align='center')
    sh.text(1100,1085,'Symbol proportions and attachment methods are schematic.',11)
    sh.text(1100,1058,'Final positions would require coordinated engineering and approval.',11)
    sh.text(1100,978,'The three objects here are detail illustrations, excluded from FP101 plan counts.',11)
    detail_panel(sh,180,310,800,530,'3','FIRE / LIFE SAFETY DEVICE SCHEDULE','SCHEDULE / NOT TO SCALE')
    sh.table(200,744,[90,264,70,150,170],
             ['TYPE','DESCRIPTION','QTY','TAG RANGE','LOCATION'],[
        ['SP-A','PENDENT SPRINKLER','24','SP-01 / SP-24','PLAN FP101'],
        ['SD-A','SMOKE DETECTOR','6','SD-01 / SD-06','PLAN FP101'],
        ['EX-A','EXIT / DIRECTIONAL SIGN','4','EX-01 / EX-04','PLAN FP101'],
        ['FR-1','WET SYSTEM RISER','1','FR-1','ROOM 109'],
        ['FS-1','FLOW SWITCH','1','RISER DETAIL','DETAIL 1'],
        ['TS-1','TAMPER SWITCH','1','RISER DETAIL','DETAIL 1'],
    ],row_h=38,size=10)
    sh.notes(210,452,'QUANTITY BASIS',[
        'Partial head layout: corridor 111 heads and additional heads in rooms 105-110 are not shown.',
        'SP-A, SD-A and EX-A quantities refer only to symbols within the FP101 plan.',
        'Legend and FP501 detail illustrations are excluded from plan takeoff.',
        'All equipment values are intentionally synthetic for demonstration use.'
    ],740,11)
    detail_panel(sh,1070,310,800,530,'4','TRACEABLE TRAVEL PATH EXERCISE','PATH DIAGRAM / NOT TO SCALE')
    sh.text(1100,742,'A: ROOM 101 TO WEST CORRIDOR EXTERIOR DOOR',12,bold=True)
    sh.polyline([(1490,697),(1330,697),(1330,625),(1230,625),(1230,530),(1135,530)],1.2,GRAY,dash=[9,3,2,3])
    arrow(sh,1135,530,180,12,GRAY)
    for x,y,txt in [(1410,707,'9 FT'),(1355,655,'5 FT'),(1282,635,'5.5 FT'),(1260,572,'6.5 FT'),(1182,540,'5 FT')]:
        sh.text(x,y,txt,10,align='center')
    sh.text(1570,629,'TOTAL A = 31 FT',13,bold=True)
    sh.text(1100,457,'B: ROOM 102 TO SOUTH LOBBY EXTERIOR DOOR',12,bold=True)
    sh.text(1100,427,'7 + 6 + 2.5 + 22 + 14.5 + 10 = 62 FT',12)
    sh.text(1100,386,'Use the actual scaled polylines on FP101 to verify both distances.',11)
    sh.text(1100,354,'These paths are demonstration geometry and do not establish acceptable egress.',10)
    sh.notes(1990,1480,'FIRE / LIFE SAFETY NOTES',[
        'Details and the path sketch are intentionally not to scale.',
        'Plan quantities: 24 sprinklers, 6 smoke detectors and 4 exit / directional signs.',
        'Wet main trace: (75,17) to (75,30) to (6,30), exactly 82 FT.',
        'Travel path A totals 31 FT. Path B totals 62 FT.',
        'Code criteria, occupancy and allowable travel distance are outside this fictional demonstration.'
    ],270,11)
    sh.notes(1990,960,'DEMO WORKFLOWS',[
        'Calibrate FP101 and trace each travel path.',
        'Count sprinkler heads in selected rooms or throughout the plan.',
        'Review riser components, add issue markups and create a punch list.'
    ],270,11)
    result=doc.finish()
    result['facts']={
        'plan_sheet':'FP101','detail_sheet':'FP501','plan_scale_points_per_foot':18,
        'calibration_length_ft':20,'calibration_length_pdf_points':360,
        'plan_sprinklers':24,'legend_sprinklers':1,'plan_smoke_detectors':6,'legend_smoke_detectors':1,
        'plan_exit_signs':4,'legend_exit_signs':1,'plan_risers':1,
        'wet_main_centerline_ft':main_length,'wet_main_vertices_ft':main,
        'egress_a_centerline_ft':ea,'egress_a_vertices_ft':egress_a,
        'egress_b_centerline_ft':eb,'egress_b_vertices_ft':egress_b,
        'sprinkler_positions_ft':sprinklers,'smoke_detector_positions_ft':smokes,'exit_sign_positions_ft':exits,
        'device_schedule_rows':6,'hyperlinked_detail_callouts':1,
    }
    return result


def build(out):
    return [mechanical(out), electrical(out), plumbing(out), fire(out)]
