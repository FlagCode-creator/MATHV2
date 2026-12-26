# สร้างตัวอักษรแผนที่ป่าเศษส่วน (96x64) แล้วเขียนลง js/forest-data.js ระหว่าง /*FOREST*/ กับ /*END*/
# รัน:  python tools/make_forest.py   (สุ่มแบบกำหนด seed → ได้แผนที่เดิมทุกครั้ง)
# ตำแหน่งปริศนา มอนสเตอร์ และของซ่อนอยู่ใน js/forest-data.js · แก้แผนที่แล้วรัน node --test "tests/*.test.mjs" ตรวจว่าเดินถึงทุกจุด
import math,os,random,re
W,H=96,64
R=random.Random(12)
g=[['T']*W for _ in range(H)]
def noise(x,y,s):
    return .5*math.sin(x*.9+s)+.5*math.sin(y*1.1+s*2.3)+.4*math.sin((x+y)*.6+s*1.7)
def blob(x0,y0,x1,y1,ch='.',rough=1.0,s=0):   # ลานโล่งขอบหยัก (สี่เหลี่ยมมุมมน)
    for y in range(y0,y1+1):
        for x in range(x0,x1+1):
            d=min(x-x0,x1-x,y-y0,y1-y)
            cx=min(x-x0,x1-x);cy=min(y-y0,y1-y)
            corner=4.5-math.hypot(max(0,4.5-cx),max(0,4.5-cy)) if cx<4.5 and cy<4.5 else 9
            if min(d+.6,corner)+noise(x,y,s)*rough>0.2: g[y][x]=ch
def line(pts,w,ch,only=None):
    for (ax,ay),(bx,by) in zip(pts,pts[1:]):
        n=int(max(abs(bx-ax),abs(by-ay))*3)+1
        for i in range(n+1):
            x,y=ax+(bx-ax)*i/n,ay+(by-ay)*i/n
            for j in range(-3,4):
                for k in range(-3,4):
                    X,Y=round(x)+k,round(y)+j
                    if 0<=X<W and 0<=Y<H and max(abs(X-x),abs(Y-y))<=w/2 and (only is None or g[Y][X] in only): g[Y][X]=ch
# ---- 4 โซน ลานกลาง ลานบอส ----
ZONES={'F':(5,5,33,23),'G':(5,41,33,59),'H':(62,4,91,21),'I':(62,43,91,60)}
for i,(k,z) in enumerate(ZONES.items()): blob(*z,s=i*3+1)
blob(37,23,57,40,s=20)
blob(69,26,91,37,'.',.5,s=31)
# ลำธารจากเหนือและใต้ ไหลเข้าหาลานกลาง (ฝังอยู่ในป่า ไม่ขวางทาง)
line([(47,0),(46,7),(49,14),(48,20)],3,'~');line([(47,43),(49,50),(46,57),(48,63)],3,'~')
# ---- ทางเดิน: พื้นหญ้าสองข้าง แล้วทางดินกว้าง 2 ช่อง ----
ROADS=[[(0,31.5),(38,31.5)],[(56,31.5),(70,31.5)],[(41,26),(36,22),(30,18),(20,15)],[(41,37),(36,42),(30,46),(20,49)],[(53,26),(58,21),(65,16),(76,13)],[(53,37),(58,42),(65,47),(76,51)]]
for r in ROADS: line(r,5,'.',only='T')
for r in ROADS: line(r,2,':',only='.')
for x in range(W):                       # ทางเข้าชิดขอบตะวันตก
    if x<6:
        for y in (31,32): g[y][x]=':'
# ลานหินกลางป่า + บ่อกลางลาน
for y in range(26,38):
    for x in range(41,54):
        if ((x-47)/6.6)**2+((y-31.5)/5.9)**2<=1: g[y][x]='p'
for y in range(30,34):
    for x in range(45,50):
        if ((x-47)/2.6)**2+((y-31.5)/2.1)**2<=1: g[y][x]='~'
# ประตูบอส: ช่องแคบ 2 ช่อง
for y in range(26,38):
    for x in range(61,67): g[y][x]=':' if y in (31,32) else 'T'
for y in (31,32): g[y][64]='G'
# ลานบอส: พื้นหินรอบบอส
for y in range(27,37):
    for x in range(73,89):
        if ((x-81)/7.2)**2+((y-31.5)/4.6)**2<=1 and g[y][x]!='T': g[y][x]='_'
for x in range(82,92):                    # กันห้องลำดับทะลุถึงลานบอส
    for y in (37,): g[y][x]='T'
for x,y in ((47,27),(47,36)): g[y][x]='l'
# ---- ทางลับ: t = ต้นไม้ที่เดินลอดได้ · ปลายทางเป็นที่ว่างเล็ก ๆ ----
def secret(path,pocket):
    for x,y in path:
        assert g[y][x] in 'Tt',(x,y,g[y][x]);g[y][x]='t'
    for x,y in pocket: g[y][x]=','
def run(x0,y0,x1,y1): return [(x,y) for y in range(min(y0,y1),max(y0,y1)+1) for x in range(min(x0,x1),max(x0,x1)+1)]
def first_tree(x,y,dx,dy):               # ไล่จากในลานออกไปหาต้นไม้ต้นแรก
    while g[y][x]!='T': x+=dx;y+=dy
    return x,y
def tunnel(x,y,dx,dy,n,pocket):
    a,b=first_tree(x,y,dx,dy);path=[(a+dx*i,b+dy*i) for i in range(n)]
    secret(path,[]);ex,ey=a+dx*n,b+dy*n
    out=[(ex+px,ey+py) for px,py in pocket];secret([],out);return path,(ex,ey)
POCK_U=[(0,0),(1,0),(0,-1),(1,-1)];POCK_L=[(0,0),(-1,0),(0,1),(-1,1)]
spots={}
spots['s1']=tunnel(20,8,0,-1,2,[(0,0),(1,0)])[1]         # โซนเศษส่วน: ขอบเหนือ
spots['s4']=tunnel(14,55,0,1,1,[(0,0),(1,0),(-1,0)])[1]  # โซนทศนิยม: ขอบใต้
spots['s6']=tunnel(88,12,1,0,2,[(0,0),(0,1)])[1]         # โซนร้อยละ: ขอบตะวันออก
spots['hollow']=tunnel(42,27,0,-1,6,[(-1,0),(0,0),(1,0),(-1,-1),(0,-1),(1,-1),(-1,-2),(0,-2),(1,-2)])[1]   # เหนือลานกลาง
spots['fib']=tunnel(86,46,0,-1,3,[(-1,0),(0,0),(1,0),(-1,-1),(0,-1),(1,-1)])[1]                          # เหนือโซนอัตราส่วน
# ---- ของตกแต่ง ----
free=lambda x,y:g[y][x]=='.'
near=lambda x,y,s,r=1:any(g[y+j][x+i] in s for j in range(-r,r+1) for i in range(-r,r+1) if 0<=x+i<W and 0<=y+j<H)
KEEP=[(8,8,30,14),(8,52,30,57),(66,5,87,10),(66,53,86,58)]  # ลานปริศนา: ไม่วางของแข็ง
keep=lambda x,y:any(a<=x<=c and b<=y<=d for a,b,c,d in KEEP)
for y in range(1,H-1):
    for x in range(1,W-1):
        if not free(x,y): continue
        r=R.random();z=next((k for k,(a,b,c,d) in ZONES.items() if a<=x<=c and b<=y<=d),None)
        fl={'F':.10,'G':.26,'H':.05,'I':.05}.get(z,.10);tall={'F':.12,'G':.08,'H':.06,'I':.14}.get(z,.08)
        if r<fl: g[y][x]=','
        elif r<fl+tall: g[y][x]='v'
        elif r<fl+tall+.022 and not keep(x,y) and not near(x,y,':tpG',2) and not near(x,y,'oqT',1): g[y][x]=R.choice('oq')
# ป้าย: หน้าป่า (เดินทาง) และป้ายบอกโซนที่ลานกลาง
SIGNS={'travel':(6,30),'F':(38,25),'G':(38,38),'H':(56,25),'I':(56,38),'boss':(60,30)}
for x,y in SIGNS.values(): g[y][x]='s'
# เปิดพื้นที่หน้าป้ายให้ยืนอ่านได้
for x,y in SIGNS.values():
    if g[y+1][x] in 'Toq': g[y+1][x]='.'
rows=[''.join(r) for r in g]
if __name__=='__main__':
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','js','forest-data.js')
    s=open(p,encoding='utf-8').read()
    s=re.sub(r'/\*FOREST\*/.*?/\*END\*/',lambda m:'/*FOREST*/\n'+',\n'.join('"%s"'%r for r in rows)+'/*END*/',s,flags=re.S)
    open(p,'w',encoding='utf-8',newline='\n').write(s)
    print(spots);print('\n'.join('%2d %s'%(i,r) for i,r in enumerate(rows)))
