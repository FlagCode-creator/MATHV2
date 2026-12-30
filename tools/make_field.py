# สร้างตัวอักษรแผนที่ทุ่งหญ้าจำนวน (212x44) แล้วเขียนลง js/explore-data.js ระหว่าง /*FIELD*/ กับ /*END*/
# รัน:  python tools/make_field.py   (สุ่มแบบกำหนด seed → ได้แผนที่เดิมทุกครั้ง)
# ตำแหน่งวัตถุ (หีบ แผ่นหิน ป้าย มอน รัง) อยู่ใน js/explore-data.js · แก้แผนที่แล้วรัน node --test "tests/*.test.mjs" (field.test.mjs ตรวจให้ตรงกัน)
# ผัง: โซนละราว 39x40 · ทางหลัก y=21,22 ตรงประตูทุกบาน · ทางแยกไปถึงปริศนา หีบ และรังทุกจุด (ทางดิน = ปลอดภัยจากมอน)
import math,os,random,re
W,H=212,44
R=random.Random(7)
g=[['T']*W for _ in range(H)]
def noise(x,y,s): return .5*math.sin(x*.9+s)+.5*math.sin(y*1.1+s*2.3)+.4*math.sin((x+y)*.6+s*1.7)
def blob(x0,y0,x1,y1,s=0,rough=1.0,ch='.',only=None):   # ลานโล่งขอบหยัก (สี่เหลี่ยมมุมมน)
    for y in range(y0,y1+1):
        for x in range(x0,x1+1):
            cx=min(x-x0,x1-x);cy=min(y-y0,y1-y);d=min(cx,cy)
            corner=4.5-math.hypot(max(0,4.5-cx),max(0,4.5-cy)) if cx<4.5 and cy<4.5 else 9
            if min(d+.6,corner)+noise(x,y,s)*rough>0.2 and (only is None or g[y][x] in only): g[y][x]=ch
def fill(x0,y0,x1,y1,ch='.'):
    for y in range(y0,y1+1):
        for x in range(x0,x1+1): g[y][x]=ch
def line(pts,w,ch,only=None):
    for (ax,ay),(bx,by) in zip(pts,pts[1:]):
        n=int(max(abs(bx-ax),abs(by-ay))*3)+1
        for i in range(n+1):
            x,y=ax+(bx-ax)*i/n,ay+(by-ay)*i/n
            for j in range(-3,4):
                for k in range(-3,4):
                    X,Y=round(x)+k,round(y)+j
                    if 0<=X<W and 0<=Y<H and max(abs(X-x),abs(Y-y))<=w/2 and (only is None or g[Y][X] in only): g[Y][X]=ch
def oval(cx,cy,rx,ry,ch,s=0,rough=.12):   # บ่อน้ำ/ดงไม้/ทุ่งดอกไม้
    for y in range(int(cy-ry)-1,int(cy+ry)+2):
        for x in range(int(cx-rx)-1,int(cx+rx)+2):
            if ((x-cx)/rx)**2+((y-cy)/ry)**2<=1+noise(x,y,s)*rough and g[y][x]=='.': g[y][x]=ch
def put(x,y,*rows):
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c!=' ': g[y+j][x+i]=c
ZONES={'A':(2,40),'B':(42,80),'C':(83,120),'D':(122,160),'E':(162,200)}
DENS={'A':(25,32,38,38),'B':(60,4,74,10),'C':(104,32,117,38),'D':(144,32,157,38),'E':(184,32,197,38)}
for i,(a,b) in enumerate(ZONES.values()): blob(a,2,b,41,i*3+1)
for a,b,c,d in DENS.values(): fill(a,b,c,d)
# ---- แม่น้ำกั้นทุ่งลบกับทุ่งคูณ (กว้าง 2 ช่องตรงสะพาน) ----
fill(80,0,83,43,'T')
for y in range(H):
    o=0 if 15<=y<=27 else round(1.3*math.sin(y*.45))
    for x in range(77+o,87+o):
        if g[y][x]=='T' and 3<=y<=40: g[y][x]='.'
    for x in range(81+o,83+o): g[y][x]='~'
for x in(79,80,83,84):
    for y in range(18,26): g[y][x]='.'
# ---- ทางเดิน: หลัก + แยก ----
MAIN=[[(0,21.5),(14,21.5),(22,18),(31,23),(40,21.5)],[(42,21.5),(52,25),(62,19),(72,21.5),(80,21.5)],[(83,21.5),(93,18),(104,24),(114,21.5),(120,21.5)],
  [(122,21.5),(131,24),(141,18),(151,22),(160,21.5)],[(162,21.5),(172,19),(182,24),(192,21.5),(200,21.5)]]
SIDE=[[(7.5,21),(7.5,9)],[(9.5,22),(9.5,31)],[(30.5,22),(32.5,14),(32.5,8)],[(19,20),(20.5,28),(20.5,37)],[(20.5,34.5),(24,34.5)],              # A บ้าน/แผ่นหิน 1 · คอก/แผ่นหิน 3 · แผ่นหิน 2 · หีบ · รัง
  [(62,19),(66.5,11)],[(52,25),(49.5,33)],[(70,21),(72.5,28),(72.5,35)],                                                                      # B รัง · หีบรหัส · หีบใหม่
  [(98,19),(100.5,15.5)],[(97,15.5),(107.5,15.5),(107.5,10)],[(105,24),(110.5,31)],[(103,24),(100.5,30),(100.5,36)],                          # C แปลงแครอท · หีบลุง · รัง · หีบใหม่
  [(141,18),(142.5,11),(147.5,8.5)],[(149,22),(150.5,31)],[(131,24),(136.5,31),(136.5,37)],                                                  # D หีบรหัส · รัง · หีบใหม่
  [(172,19),(171,14)],[(185,23),(190.5,31)],[(174,20),(170.5,29),(169.5,36)]]                                                                # E ห้องหิน · รัง · หีบใหม่
for r in MAIN+SIDE: line(r,4,'.',only='T')
for r in MAIN+SIDE: line(r,2,':',only='.')
for a,b in((0,4),(38,41),(42,44),(76,80),(83,86),(118,121),(122,124),(158,161),(162,164),(198,201)): fill(a,21,b,22,':')
for a,b,c,d in DENS.values():
    for y in range(b,d+1):
        for x in range(a,c+1): g[y][x]='.'
# แนวป่ากั้นระหว่างทุ่ง + ประตู
for x in(41,121,161,201): fill(x,0,x,43,'T');fill(x,21,x,22,'G')
fill(81,21,82,22,'b')
# ---- ทุ่งบวก: บ้านไร่ ดงทานตะวัน คอกหญ้า บ่อเล็ก ----
put(5,5,"RRRRR","RRRRR","HWDWH")
for y in(6,8,10): put(13,y,"uuuuuuuu")
for y in(26,28): put(26,y,"uuuuuuuuu")
put(4,28,"ffff:: ffff".replace(' ',''))
for y in range(29,36): g[y][4]=g[y][14]='f'
put(4,28,"fffff::ffff");put(4,36,"fffffffffff")
fill(5,30,13,35);line([(9.5,28),(9.5,32)],2,':',only='.f')
oval(16.5,31,1.6,2.6,'~',2)
# ---- ทุ่งลบ: ดงไม้มืด บ่อ เนินหิน ----
oval(49,11,4.2,2.6,'T',4,.3);oval(60,31,4.6,2.8,'~',5);oval(75,15,2.4,1.8,'T',6,.3);oval(46,38,2.6,1.6,'T',3,.3)
# ---- ทุ่งคูณ: แปลงแครอท 7x6 = 42 ต้น คอกวัว ----
fill(95,5,105,14);put(96,6,"fffffffff",*["fnnnnnnnf"]*6,"fffffffff");line([(97,15.5),(107.5,15.5)],2,':',only='.')
put(86,29,"ffff...fffff")
for y in range(30,37): g[y][86]=g[y][97]='f'
put(86,37,"ffffffffffff");fill(87,30,96,36)
oval(114,10,3.2,2.2,'T',8,.3)
# ---- ทุ่งหาร: บ่อปลา 3 บ่อ ----
oval(132.5,10,6.4,4,'~',9);oval(128,34,3.8,2.6,'~',10);oval(154,13,3.2,2.4,'~',11)
put(150,7,"xx")
# ---- ทุ่งผสม: ห้องหินโบราณ 5x8 = 40 แผ่น เนินหิน ----
fill(167,3,175,14);put(168,4,"#######",*["#_____#"]*8,"###:###");line([(171,18),(171,14)],2,':',only='.')
oval(192,10,3.4,2.4,'T',12,.3);oval(179,34,3,2,'~',13)
# ---- ลานบอส (ขนาดเท่าเดิม) · ทางออกไปป่า (ประตูใส่ใน js/forest-data.js) ----
fill(202,0,211,43,'T');fill(202,12,209,31,'_')
for y in(12,31): g[y][202]=g[y][209]='.'
fill(201,21,201,22,'G')
# ช่องโล่งที่เดินไปไม่ถึง → ถมเป็นต้นไม้
seen={(1,21)};st=[(1,21)]
while st:
    x,y=st.pop()
    for a,b in((1,0),(-1,0),(0,1),(0,-1)):
        X,Y=x+a,y+b
        if 0<=X<W and 0<=Y<H and (X,Y) not in seen and g[Y][X] not in 'Tq~l#fnuRHWDx': seen.add((X,Y));st.append((X,Y))
for y in range(H):
    for x in range(W):
        if g[y][x]=='.' and (x,y) not in seen: g[y][x]='T'
# ---- ของที่ตั้งตามจุด (ต้องตรงกับ js/explore-data.js) ----
CHESTS=[(107,8),(49,35),(149,8),(20,39),(73,37),(101,38),(137,39),(169,38)]
TABLETS=[(9,13),(33,6),(9,33)]
SIGNS=[(3,20),(103,17),(141,11),(173,15),(11,20),(46,21),(88,22),(126,21),(166,22)]
STAND=[(79,23),(103,14),(16,35),(45,5),(125,12),(186,2)]   # คน ของซ่อน → เว้นว่าง
near=lambda x,y,s,r=1:any(g[y+j][x+i] in s for j in range(-r,r+1) for i in range(-r,r+1) if 0<=x+i<W and 0<=y+j<H)
keep=lambda x,y:any(a-1<=x<=c+1 and b-1<=y<=d+1 for a,b,c,d in DENS.values()) or any(abs(x-a)<=1 and abs(y-b)<=1 for a,b in STAND+CHESTS+TABLETS+SIGNS)
# ทุ่งดอกไม้ · หญ้าสูง · เนินหิน
PATCH=[(27,10,4,3,','),(36,28,3,3,','),(12,16,3,2,','),(67,33,4,3,'v'),(55,14,4,3,'v'),(45,30,3,3,','),(90,10,4,4,','),(113,16,4,2,','),(92,25,4,2,'v'),
       (127,17,4,2,','),(155,27,4,3,','),(143,27,4,2,'v'),(180,13,4,3,','),(195,16,4,2,'v'),(177,28,4,2,','),(165,30,3,4,',')]
for cx,cy,rx,ry,ch in PATCH:
    for y in range(cy-ry,cy+ry+1):
        for x in range(cx-rx,cx+rx+1):
            if ((x-cx)/rx)**2+((y-cy)/ry)**2<=1 and g[y][x]=='.' and R.random()<.62: g[y][x]=ch
HILLS=[(56,38,3),(77,30,2),(185,9,3),(166,24,1),(140,33,2),(24,6,2)]
for cx,cy,r in HILLS:
    for _ in range(r*4):
        x,y=cx+R.randint(-r,r),cy+R.randint(-r,r)
        if g[y][x] in '.,v' and not near(x,y,':G#',1) and not near(x,y,'oqT',0) and not keep(x,y): g[y][x]='o'
for y in range(1,H-1):
    for x in range(1,W-1):
        if g[y][x]!='.': continue
        r=R.random()
        if r<.09: g[y][x]=','
        elif r<.17: g[y][x]='v'
        elif r<.19 and not keep(x,y) and not near(x,y,':Gfb',2) and not near(x,y,'oqT~#',1): g[y][x]=R.choice('oqq')
for x,y in CHESTS: g[y][x]='c'
for x,y in TABLETS: g[y][x]='k'
for x,y in SIGNS: g[y][x]='s'
for x,y in STAND:
    if g[y][x]!=':': g[y][x]='.'
for x in(41,121,161,201,210): g[23][x]='o'   # หินข้างประตู (ต้นไม้ตรงนี้จะบังบานประตู)
rows=[''.join(r) for r in g]
if __name__=='__main__':
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','js','explore-data.js')
    s=open(p,encoding='utf-8').read()
    s,n=re.subn(r'/\*FIELD\*/.*?/\*END\*/',lambda m:'/*FIELD*/\n'+',\n'.join('"%s"'%r for r in rows)+'/*END*/',s,flags=re.S);assert n==1
    open(p,'w',encoding='utf-8',newline='\n').write(s)
    print('%dx%d'%(W,H))
