# สร้างตัวอักษรแผนที่ป่าเศษส่วน (144x96) แล้วเขียนลง js/forest-data.js ระหว่าง /*FOREST*/ กับ /*END*/
# รัน:  python tools/make_forest.py   (สุ่มแบบกำหนด seed → ได้แผนที่เดิมทุกครั้ง)
# ตำแหน่งวัตถุอยู่ใน js/forest-data.js และ js/forest-extra.js · แก้แผนที่แล้วรัน node --test "tests/*.test.mjs"
import math,os,random,re
W,H=144,96
R=random.Random(12)
g=[['T']*W for _ in range(H)]
def noise(x,y,s): return .5*math.sin(x*.9+s)+.5*math.sin(y*1.1+s*2.3)+.4*math.sin((x+y)*.6+s*1.7)
def blob(x0,y0,x1,y1,s=0,rough=1.0,ch='.'):   # ลานโล่งขอบหยัก (สี่เหลี่ยมมุมมน)
    for y in range(y0,y1+1):
        for x in range(x0,x1+1):
            cx=min(x-x0,x1-x);cy=min(y-y0,y1-y);d=min(cx,cy)
            corner=4.5-math.hypot(max(0,4.5-cx),max(0,4.5-cy)) if cx<4.5 and cy<4.5 else 9
            if min(d+.6,corner)+noise(x,y,s)*rough>0.2: g[y][x]=ch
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
def pond(cx,cy,rx,ry):
    for y in range(int(cy-ry),int(cy+ry)+1):
        for x in range(int(cx-rx),int(cx+rx)+1):
            if ((x-cx)/rx)**2+((y-cy)/ry)**2<=1 and g[y][x]=='.': g[y][x]='~'
# ---- โซน F เศษส่วน (6-52, 5-33) ----
blob(6,5,31,15,1);blob(18,14,48,33,2);blob(5,20,17,33,3)          # ลานเห็ด · ทุ่งกลาง · รังมินิบอส
fill(15,26,20,28);fill(22,13,26,17)
# ---- โซน G ทศนิยม (6-52, 62-90) ----
blob(20,62,52,78,4);blob(6,80,31,91,5);blob(33,80,52,91,6);blob(5,62,17,76,7)
fill(15,68,22,70);fill(24,76,27,82);fill(42,76,45,82)
# ---- โซน H ร้อยละ (91-138, 5-33) ----
blob(91,17,115,33,8);blob(96,5,121,16,9);blob(126,5,139,17,10);blob(118,20,139,33,11)
fill(104,14,107,19);fill(119,9,128,11);fill(113,26,120,28)
# ---- โซน I อัตราส่วน (91-140, 62-90) ----
blob(91,62,111,78,13);blob(91,80,109,91,14);blob(112,62,126,74,15);blob(128,62,140,75,16);blob(112,78,139,91,17)
fill(98,76,101,82);fill(109,67,114,69);fill(124,67,130,69);fill(108,84,114,86)
# ---- ลานกลาง · ลานบอส ----
blob(58,37,86,58,20);blob(108,40,138,55,31,.5)
line([(71,0),(70,10),(73,20),(71,33)],3,'~');line([(72,63),(74,74),(70,84),(72,95)],3,'~')   # ลำธารฝังในป่า
# ---- ทางเดิน: พื้นหญ้าสองข้าง แล้วทางดินกว้าง 2 ช่อง ----
ROADS=[[(0,47.5),(60,47.5)],[(84,47.5),(110,47.5)],
  [(65,41),(56,34),(46,29),(34,22),(24,16)],[(65,54),(56,62),(46,67),(34,71),(25,78)],
  [(79,41),(88,34),(96,28),(104,22),(105,13)],[(79,54),(88,61),(96,67),(100,74),(99,83)]]
for r in ROADS: line(r,5,'.',only='T')
for r in ROADS: line(r,2,':',only='.')
for x in range(6):
    for y in (47,48): g[y][x]=':'
# ลานหินกลางป่า + บ่อ
for y in range(40,56):
    for x in range(62,83):
        if ((x-72)/8.6)**2+((y-47.5)/6.9)**2<=1: g[y][x]='p'
for y in range(45,51):
    for x in range(69,76):
        if ((x-72)/2.9)**2+((y-47.5)/2.3)**2<=1: g[y][x]='~'
# ประตูบอส: ช่องแคบ 2 ช่อง
for y in range(40,56):
    for x in range(97,104): g[y][x]=':' if y in (47,48) else 'T'
for y in (47,48): g[y][100]='G'
for y in range(41,55):
    for x in range(112,136):
        if ((x-124)/9.2)**2+((y-47.5)/5.4)**2<=1 and g[y][x]!='T': g[y][x]='_'
# ---- เขาวงกต (34-52, 5-15): q = พุ่มไม้ · ช่องประตู (วัตถุ) อยู่ที่ x=39,44,49 y=7,10,13 ----
MAZE=["qqqqqqqqqqqqqqqqqqq","q....q....q....q..q","q.qq...qq...qq....q","q....q....q....q..q","q.qq.q.qq.q.qq.q..q","q.q.....q...q.....q",
      "q.qq.q.qq.q.qq.q..q","q....q....q....q..q","q.qq...qq...qq....q","q....q....q....q..q","q.qqqqqqqqqqqqqqqqq"]
for j,r in enumerate(MAZE):
    for i,c in enumerate(r): g[5+j][34+i]=c
fill(34,16,37,19)
# ---- บ่อน้ำ/พุ่มกลางโซน ให้มีซอกมุม ----
pond(40,21,3.4,1.8);pond(34,65,3.6,1.7);pond(98,31,3,1.3);pond(106,72,3.2,2.2);pond(47,31,2,1)
fill(119,81,133,90)                       # ลานขุดสมบัติ: โล่งสนิท
# ---- ทางลับ: t = ต้นไม้ที่เดินลอดได้ ----
def secret(path,pocket):
    for x,y in path:
        assert g[y][x] in 'Tt',(x,y,g[y][x]);g[y][x]='t'
    for x,y in pocket: g[y][x]=','
def tunnel(x,y,dx,dy,n,pocket):
    while g[y][x]!='T': x+=dx;y+=dy
    secret([(x+dx*i,y+dy*i) for i in range(n)],[]);ex,ey=x+dx*n,y+dy*n
    secret([],[(ex+px,ey+py) for px,py in pocket]);return ex,ey
P3=[(-1,0),(0,0),(1,0),(-1,-1),(0,-1),(1,-1)]
spots={}
spots['s1']=tunnel(20,8,0,-1,2,[(0,0),(1,0)])
spots['s4']=tunnel(14,86,0,1,1,[(0,0),(1,0),(-1,0)])
spots['s6']=tunnel(136,26,1,0,2,[(0,0),(0,1)])
spots['hollow']=tunnel(66,42,0,-1,5,P3+[(-1,-2),(0,-2),(1,-2)])
spots['fib']=tunnel(106,65,0,-1,2,P3)
# หีบ: ซอกเล็ก ๆ ริมโซน
CHESTS=[(51,6),(7,22),(46,17),(50,64),(30,89),(7,64),(137,7),(137,31),(92,20),(138,64),(93,90),(138,89)]
NOOK=lambda x,y:[(x+i,y+j) for i in(-1,0,1) for j in(-1,0,1) if 1<=x+i<W-1 and 1<=y+j<H-1 and g[y+j][x+i]=='T']
for x,y in CHESTS[1:]:
    for a,b in NOOK(x,y): g[b][a]='.'
# ช่องโล่งที่เดินไปไม่ถึง (เศษจากขอบหยัก) → ถมเป็นต้นไม้
seen={(1,47)};st=[(1,47)]
while st:
    x,y=st.pop()
    for a,b in((1,0),(-1,0),(0,1),(0,-1)):
        X,Y=x+a,y+b
        if 0<=X<W and 0<=Y<H and (X,Y) not in seen and g[Y][X] not in 'Tq~l': seen.add((X,Y));st.append((X,Y))
for y in range(H):
    for x in range(W):
        if g[y][x]=='.' and (x,y) not in seen: g[y][x]='T'
# ---- ของตกแต่ง ----
ZONES={'F':(5,5,52,33),'G':(5,62,52,91),'H':(91,5,139,33),'I':(91,62,140,91)}
near=lambda x,y,s,r=1:any(g[y+j][x+i] in s for j in range(-r,r+1) for i in range(-r,r+1) if 0<=x+i<W and 0<=y+j<H)
KEEP=[(6,5,31,15),(5,20,17,33),(34,16,38,19),(6,80,31,91),(33,80,52,91),(5,62,17,76),(96,5,121,16),(126,5,139,17),(118,20,139,33),(93,20,113,25),
      (91,80,109,91),(112,62,126,74),(128,62,140,75),(112,78,139,91),(36,23,44,29)]
keep=lambda x,y:any(a<=x<=c and b<=y<=d for a,b,c,d in KEEP)
for y in range(1,H-1):
    for x in range(1,W-1):
        if g[y][x]!='.': continue
        r=R.random();z=next((k for k,(a,b,c,d) in ZONES.items() if a<=x<=c and b<=y<=d),None)
        fl={'F':.10,'G':.26,'H':.05,'I':.05}.get(z,.10);tall={'F':.12,'G':.08,'H':.06,'I':.14}.get(z,.08)
        if 119<=x<=133 and 81<=y<=90: fl,tall=.03,.03
        if r<fl: g[y][x]=','
        elif r<fl+tall: g[y][x]='v'
        elif r<fl+tall+.03 and not keep(x,y) and not near(x,y,':tpGc',2) and not near(x,y,'oqT~',1): g[y][x]=R.choice('oq')
for x,y in CHESTS: g[y][x]='c'
for x,y in ((67,42),(77,42),(67,53),(77,53)): g[y][x]='l'
SIGNS=[(6,46),(60,40),(60,55),(84,40),(84,55),(95,46)]
for x,y in SIGNS: g[y][x]='s'
for x,y in SIGNS+CHESTS:
    if g[y+1][x] in 'Toq' and (x,y)!=(51,6): g[y+1][x]='.'
rows=[''.join(r) for r in g]
if __name__=='__main__':
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','js','forest-data.js')
    s=open(p,encoding='utf-8').read()
    s=re.sub(r'/\*FOREST\*/.*?/\*END\*/',lambda m:'/*FOREST*/\n'+',\n'.join('"%s"'%r for r in rows)+'/*END*/',s,flags=re.S)
    open(p,'w',encoding='utf-8',newline='\n').write(s)
    print(spots);print('    '+''.join(str(i//10%10) if i%10==0 else ' ' for i in range(W)));print('\n'.join('%2d %s'%(i,r) for i,r in enumerate(rows)))
