# สร้างภาพตัวเดินบนแผนที่: ตัวละคร 12 ตัว (heroes.png) และมอนสเตอร์บนแผนที่ 9 ชนิด (field_mons.png · A-E ทุ่งหญ้า F-I ป่าเศษส่วน)
# วาดเองทั้งหมดให้ตรงกับภาพใหญ่ใน assets/custom — แก้ชิ้นส่วนตัวอักษรด้านล่างแล้วรัน:  python tools/make_sprites.py
# heroes.png: ช่อง 64x48 · 12 แถวแรกหันข้าง ถัดไป 12 แถวหันหน้า 12 แถวหันหลัง (ไม่มีท่าโจมตี) · แถวละตัว (ลำดับ = HERO_ATLAS.rows ใน js/critters.js) · idle 6, walk 8, attack 10, blink 1 · เท้า y=44 กลางตัว x=26
# การเด้ง เอน ยืด/ยุบ และแสงฟันดาบ ทำตอนเล่นใน js/motion.js (ลื่นกว่าพิกเซล) → เฟรมในภาพไม่ต้องขยับขึ้นลงเอง
# field_mons.png: ช่อง 48x40 · แถว A-I + J-M (มอนชนิดที่ 2 ของป่า) · idle 4, walk 6, attack 4, hurt 2, death 4 · เท้า y=36 กลางตัว x=24
import math,os
from PIL import Image,ImageDraw
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','packs')
CW,CH,CX,FOOT=64,48,26,44
INK=(24,20,37,255)
hx=lambda h:tuple(int(h[i:i+2],16) for i in (0,2,4))+(255,)
SK=dict(s='f6ca9f',S='dd9a6e',k='181425')
def pal(**k):
    p={**SK,'w':'ffffff','W':'c0cbdc','v':'8b9bb4','y':'feae34','Y':'fee761','o':'b86f50','O':'733e39'}
    p.update(k);return {a:hx(b) for a,b in p.items()}
RED=dict(a='9e2835',b='e43b44',c='f6757a');BLU=dict(a='124e89',b='0f7fc4',c='4fb7f0');PUR=dict(a='3f2a75',b='68429e',c='9a6bd1')
NAV=dict(a='1c2247',b='343c78',c='545fa8');GRN=dict(a='265c42',b='3e8948',c='63c74d');BRN=dict(a='4a2c22',b='7a4a30',c='a8693f')
PNK=dict(a='b55088',b='e8729f',c='fba9c4');RBL=dict(a='1d3b8a',b='2f5fd0',c='6c9bf5')
HB={'1':'262b44','2':'3a4466','3':'5a6988'};HBR={'1':'5a3324','2':'8a5232','3':'b97a4a'};HY={'1':'c47b22','2':'f0b541','3':'fee08b'}
BOY=["....22222.....","..2223332222..",".222332223322.",".122222222222.",".122222222222.",".1222222s22s2.",".122ssssssss..","..1sssksskss..","..Ssssksskss..","...Sssssssss..","....SSSSSS...."]
GIRL=["....22222.....","..2223332222..",".222332223322.",".122222222222.",".122222222222.",".12222s22s222.",".122ssssssss2.",".12sssksskss2.",".12sssksskss2.",".122ssssssss2.",".122.SSSSSS..."]
KNIGHT=["....bbbbbb....","..bbcccbbbbb..",".bbccbbbbbbbb.",".bbcbbbbbbbbb.",".bbbbwwwwwwwW.",".abbwwkwkwkwW.",".abbWwkwkwkwv.",".abbbssssssv..",".aabbsksskbb..","..aabssssbba..","...aabbbbaa..."]
WIZ=["......bb......",".....bbcb.....","....bbbcb.....","....abbbcb....","...abbbbbcb...","...yyyyYyyy...","bbbbbbbbbbbbcb",".aaaaaaaaaaaa.","..WWsksskss...","..WwsksskswW..","..Wwwwwwwwww..","...WwwwwwwwW..","....WwwwwwW...",".....WwwwW....","......WwW....."]
NINJA=["....bbbbb.....","..bbbcccbbbb..",".bbbccbbbbbbb.",".abbbbbbbbbbb.",".abbbbbbbbbbb.",".abbbbbbbbbbb.",".abbssssssssb.",".abbssksskssb.",".aabbbbbbbbbb.","..aabbbbbbbb..","...aaabbbbb..."]
HOOD=["...bbbbbb.....","..bbcccbbbb...",".bbccbbbbbbb..",".bbcbbbbbbbbb.","abbbbb2222bbb.","abbbb22222s2b.","abbbssssssssb.","abbSssksskssb.","aabbssksskss..",".aabSsssssss..","..aaaSSSSS...."]
PRINCESS=["...y..y..y....","...yyYyyYy....","..2223332222..",".222332223322.",".122222222222.",".12222s22s222.",".122ssssssss2.",".12sssksskss2.",".12sssksskss2.",".122sSssssss2.",".122.SSSSSS..."]
PRINCE=["...y..y..y....","...yyYyyYy....","..2223332222..",".222332223322.",".122222222222.",".1222222s22s2.",".122ssssssss..","..1sssksskss..","..Ssssksskss..","...Sssssssss..","....SSSSSS...."]
# ลำตัว 12 กว้าง: เสื้อทั่วไป / เกราะ / เสื้อคลุม / กระโปรงบาน
SHIRT=["...cbbbbb...","..cbbbbbbb..","..bbbbbbbba.","..abbbbbbaa.","..adddddda..","...eeeeee..."]
UNI=["...wwbbww...","..wwwwbwww..","..wwwwbwwwW.","..WwwwwwwWW.","..aaaaaaaa..","...bbbbbb..."]
SKIRT=["...wwbbww...","..wwwbbwww..","..wwwwwwwwW.","..WwwwwwwWW.","..abbbbbba..","..abbabbab..",".aabbabbaba."]
ARMOR=["..cbbbbbbb..",".ccbbyybbba.",".wbbbyybbbW.","..abbbbbba..","..yyyyyyyy..","..bbabbabb.."]
GI=["...bbddbb...","..bbbbddbb..","..bbbddbbba.","..abddbbbaa.","..dddddddd..","...bbbbbb..."]
TUNIC=["..cbbbbbbb..","..bbyoybbb..","..bbbybbbba.","..aoooooooa.","..abbbbbba..","..aabbabba.."]
ROBE=["..cbbbybbb..","..bbbbybbbb.","..bbbbybbba.","..abbbybbba.","..abbbybbba.",".abbbbybbbba",".abbbbybbbba",".abbbbybbbba","abbbbbybbbbba"[:12],"yyyyyyyyyyyy"]
GOWN=["...bbyybb...","..ccbyybcc..","...bbbbbb...","..bbccbbbb..",".bbccbbbbba.",".bccbbbbbba.",".bcbbbbbbba.","bbcbbbbbbbba","bccbbbbbbbba","wwwwwwwwwwww"]
ROYAL=["..rwbyybwr..",".rrbbyybbrr.",".rrbbbbbbrr.",".rrwbbbbwrr.",".rryyyyyyrr.",".rr.wwwwrr.."]
C={}
def ch(k,**v):C[k]=v
ch('student_m',head=BOY,body=UNI,leg='b',shoe='k',arm='w',wpn='ruler',back='pack',p=pal(**HB,**NAV))
ch('student_f',head=GIRL,body=SKIRT,leg='w',shoe='k',arm='w',wpn='ruler',back='long',p=pal(**HB,**NAV))
ch('warrior',head=KNIGHT,body=ARMOR,leg='b',shoe='v',arm='b',wpn='sword',plume=('9e2835','e43b44','f6757a'),shield=1,p=pal(**BLU))
ch('warrior_r',head=KNIGHT,body=ARMOR,leg='b',shoe='v',arm='b',wpn='fire',plume=('c47b22','feae34','fee761'),shield=1,p=pal(**RED))
ch('mage',head=WIZ,body=ROBE,robe=1,arm='b',wpn='staff',orb=('b55088','c86be8','f3c4ff'),p=pal(**PUR))
ch('mage_b',head=WIZ,body=ROBE,robe=1,arm='b',wpn='staff',orb=('0f7fc4','2ce8f5','d8ffff'),p=pal(**BLU))
ch('ninja',head=NINJA,body=GI,leg='b',shoe='a',arm='b',wpn='dagger',back='scarf',p=pal(**NAV,d='e43b44',e='9e2835'))
ch('ninja_r',head=NINJA,body=GI,leg='b',shoe='a',arm='b',wpn='dagger',back='scarf',p=pal(**RED,d='3a4466',e='262b44'))
ch('archer',head=HOOD,body=TUNIC,leg='o',shoe='O',arm='b',wpn='bow',back='cape',p=pal(**GRN,**HBR))
ch('archer_b',head=BOY,body=TUNIC,leg='g',shoe='O',arm='b',wpn='xbow',back='quiver',p=pal(**BRN,**HBR,g='265c42'))
ch('princess',head=PRINCESS,body=GOWN,robe=1,arm='s',wpn='wand',back='long',p=pal(**PNK,**HY))
ch('prince',head=PRINCE,body=ROYAL,leg='w',shoe='b',arm='b',wpn='rapier',back='royal',p=pal(**RBL,**HY,r='e43b44'))
def stamp(im,rows,x,y,p):
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c!='.' and c!=' ':
                X,Y=x+i,y+j
                if 0<=X<CW and 0<=Y<CH: im.putpixel((X,Y),p[c])
def px(im,x,y,c):
    x,y=int(round(x)),int(round(y))
    if 0<=x<CW and 0<=y<CH: im.putpixel((x,y),c if len(c)==4 else hx(c))
def rod(im,x,y,ang,l0,l1,cols):   # เส้นหนา len(cols)
    n=int((l1-l0)*2);ca,sa=math.cos(ang),-math.sin(ang)
    for w,c in enumerate(cols):
        off=w-(len(cols)-1)/2
        for i in range(n+1):
            d=l0+i/2;px(im,x+ca*d-sa*off,y+sa*d+ca*off,hx(c))
def outline(im):
    src=im.copy();q=src.load()
    for y in range(CH):
        for x in range(CW):
            if q[x,y][3]==0 and any(0<=x+a<CW and 0<=y+b<CH and q[x+a,y+b][3] for a,b in((1,0),(-1,0),(0,1),(0,-1))): im.putpixel((x,y),INK)
    return im
# ก้าวขา 8 จังหวะ: ขาที่กำลังก้าวไปข้างหน้าจะยกขึ้น
def _leg(t):return round(3.3*math.cos(t)),round(2.2*max(0,-math.sin(t)))
WALK=[_leg(f*math.pi/4)+_leg(f*math.pi/4+math.pi) for f in range(8)]
SW=[0,1,1,1,0,-1,-1,-1]   # แขนแกว่งสวนกับขา
D=math.radians
def weapon(im,c,anim,f,hx_,hy,front):
    w=c['wpn'];atk=anim=='attack'
    if w in('sword','fire','ruler','dagger','rapier'):
        ang=[82,112,134,144,62,4,-18,-24,-20,22][f] if atk else 62+SW[f]*7 if anim=='walk' else 62+[0,0,2,4,4,2][f]
        L={'sword':14,'fire':15,'ruler':12,'dagger':9,'rapier':15}[w]
        cols={'sword':['ffffff','c0cbdc','8b9bb4'],'fire':['fee761','feae34','e43b44'],'ruler':['fee08b','feae34'],'dagger':['ffffff','8b9bb4'],'rapier':['ffffff','c0cbdc']}[w]
        if not atk and w!='dagger':L-=3
        rod(im,hx_,hy,D(ang),2,L,cols)
        rod(im,hx_,hy,D(ang),-1,1,['733e39']);
        if w not in('ruler',):
            rod(im,hx_+math.cos(D(ang))*2,hy-math.sin(D(ang))*2,D(ang+90),-2,2,['feae34'])
    elif w=='staff':
        ang=[90,98,108,113,82,60,54,60,74,86][f] if atk else 90+SW[f]*4 if anim=='walk' else 90
        rod(im,hx_,hy,D(ang),-5 if anim!='attack' else -6,10,['b86f50','733e39'])
        ox,oy=hx_+math.cos(D(ang))*12,hy-math.sin(D(ang))*12
        a,b,l=c['orb']
        for i in range(-2,3):
            for j in range(-2,3):
                if abs(i)+abs(j)<=3: px(im,ox+i,oy+j,hx(l if i<0 and j<0 else a if i+j>1 else b))
    elif w=='wand':
        ang=[72,100,122,132,72,28,12,18,34,50][f] if atk else 60+SW[f]*7 if anim=='walk' else 60+[0,0,2,4,4,2][f]
        rod(im,hx_,hy,D(ang),-1,7,['feae34'])
        ox,oy=hx_+math.cos(D(ang))*9,hy-math.sin(D(ang))*9
        for i,j in((0,0),(1,0),(-1,0),(0,1),(0,-1),(2,0),(-2,0),(0,-2),(1,1),(-1,1)): px(im,ox+i,oy+j,hx('fff3b0' if (i,j)==(0,0) else 'ff77a8'))
    elif w=='bow':
        pull=[0,1,3,4,4,0,0,0,0,0][f] if atk else 0
        bx=hx_+1
        for t in range(-7,8):
            q=3.2*math.cos(t/7*math.pi/2); px(im,bx+q,hy+t,hx('b86f50'));px(im,bx+q+1,hy+t,hx('733e39'))
            px(im,bx-pull*(1-abs(t)/7),hy+t,hx('ffffff'))
        if atk and f<5: rod(im,bx-pull,hy,0,0,10,['fee08b']);px(im,bx-pull+11,hy,hx('ffffff'))
    elif w=='xbow':
        rod(im,hx_,hy,0 if atk else D(-20),-3,8,['8b9bb4','733e39'])
        for t in range(-5,6): px(im,hx_+7-abs(t)*.5,hy+t+(0 if atk else 2),hx('b86f50'))
        if atk and f<5: rod(im,hx_,hy-1,0,2,11,['ffffff'])
def frame(c,anim,f):
    p=c['p'];im=Image.new('RGBA',(CW,CH));bob=0;lean=0;nod=0;head=c['head'];blink=anim=='blink'
    if blink:anim='idle'
    if anim=='idle':nod=[0,0,0,1,1,0][f]
    if anim=='walk':nod=[1,0,0,0,1,0,0,0][f]
    if anim=='attack':
        lean=([0,-1,-1,-1,-1,0,-1,-1,0,0] if c['wpn'] in('bow','xbow') else [0,-1,-2,-2,1,3,3,3,2,1])[f];bob=[0,0,0,0,0,1,1,1,1,0][f]
    if blink and head is not KNIGHT:   # หลับตา: ลบแถวบนของลูกตา
        e=next(i for i,q in enumerate(head) if q.count('k')>1);head=head[:e]+[head[e].replace('k','s')]+head[e+1:]
    robe=c.get('robe');bh=len(c['body']);legh=4 if not robe else 1
    by=FOOT-legh-bh+bob;x0=CX-6+lean//2
    hy0=by-len(head)+nod+(5 if c['head'] is WIZ else 1);hx0=CX-7+lean
    # หลัง
    b=c.get('back')
    if b=='long':
        for j in range(9):
            for i in range(1,4 if j<7 else 3): px(im,hx0+i,by-1+j,p['1' if i==1 else '2'])
    if b=='pack':
        for j in range(6):
            for i in range(-2,2): px(im,x0+i+1,by+j,hx('124e89' if i<0 else '0f7fc4'))
    if b=='quiver':
        rod(im,x0+1,by+4,D(115),0,9,['733e39','b86f50','733e39']);[px(im,x0-4+i,by-6-(i%2),hx('ffffff')) for i in range(4)]
    sway=[1,2,3,2,1,2,3,2][f] if anim=='walk' else [0,0,1,1,1,0][f] if anim=='idle' else 2
    if b=='scarf':
        for j in range(7): px(im,x0-j+2,by+(j*sway)//5,p['d']);px(im,x0-j+2,by+1+(j*sway)//5,p['e'])
    if b in('cape','royal'):
        col=('a','b') if b=='cape' else ('9e2835','e43b44')
        for j in range(bh+2):
            w=2+j//3+(1 if j>4 and sway else 0)
            for i in range(w+2): px(im,x0+3-i,by+j,(p[col[0]] if i>w-1 else p[col[1]]) if b=='cape' else hx(col[0] if i>w-1 else col[1]))
    # ขา
    if not robe:
        a1,u1,a2,u2=WALK[f] if anim=='walk' else ((-3,0,3,0) if anim=='attack' and 4<=f<9 else (-2,0,2,0))
        for (dx,up,back) in((a1,u1,1),(a2,u2,0)):
            for j in range(legh):
                for i in range(3):
                    cc=p[c['shoe']] if j>=legh-2 else p[c['leg']]
                    t=(j+1)/legh; px(im,CX-1+round(dx*t)+i,by+bh+j-up*(t>.4),cc)
    # มือ/อาวุธ
    if anim=='attack':
        hnd=[(2,0),(-2,-2),(-3,-4),(-3,-4),(5,-3),(8,0),(7,3),(6,3),(6,3),(5,2)][f] if c['wpn'] not in('bow','xbow','staff') else (4,-1)
        if c['wpn']=='staff':hnd=[(5,1),(5,-1),(4,-3),(4,-4),(6,-4),(8,-3),(8,-2),(8,-2),(7,0),(6,1)][f]
    else: hnd=(5+(SW[f] if anim=='walk' else 0),2+(nod if anim=='idle' else 0))
    HX,HY=CX+hnd[0]+lean//2,by+3+hnd[1]
    if c['wpn'] in('sword','fire','ruler','dagger','rapier') and anim=='attack' and f<4: weapon(im,c,anim,f,HX,HY,0)
    body=c['body']
    stamp(im,body,x0,by,p)
    if robe and anim=='walk':   # ชายเสื้อพลิ้ว + ปลายเท้า
        s=SW[f]
        px(im,CX+2+s*2,FOOT-1,hx('733e39'));px(im,CX+3+s*2,FOOT-1,hx('733e39'));px(im,CX-3-s,FOOT-1,hx('733e39'))
    elif robe:
        for q in(-3,-2,2,3):px(im,CX+q,FOOT-1,hx('733e39'))
    stamp(im,head,hx0,hy0,p)
    if c['head'] is GIRL:
        for i,j,q in((1,1,'4fb7f0'),(2,2,'0f7fc4'),(3,1,'4fb7f0'),(1,3,'0f7fc4'),(3,3,'0f7fc4')):px(im,hx0+i,hy0+j,hx(q))
    if c.get('plume'):
        d_,m,l=[hx(q) for q in c['plume']]
        for i,j,q in((7,-1,m),(6,-1,m),(6,-2,l),(5,-2,m),(7,-2,l),(5,-3,l),(4,-3,m),(6,-3,l),(3,-3,d_),(3,-2,m),(4,-2,m),(2,-2,d_),(2,-1,m),(3,-1,d_),(1,-1,d_),(1,0,d_)):px(im,hx0+i,hy0+j,q)
    if c['wpn'] and not (c['wpn'] in('sword','fire','ruler','dagger','rapier') and anim=='attack' and f<4): weapon(im,c,anim,f,HX,HY,1)
    # แขน + มือ
    sx,sy=CX+2+lean//2,by+2;n=6
    for i in range(n+1):
        t=i/n;X,Y=sx+(HX-sx)*t,sy+(HY-sy)*t
        cc=p['s'] if t>.75 else p[c['arm']]
        px(im,X,Y,cc);px(im,X,Y+1,p['S'] if t>.75 else p[c['arm'] if c['arm'] in 'sw' else 'a'])
    if c.get('shield'):
        sxx=x0-1-(1 if anim=='attack' and f>3 else 0);
        for j,r in enumerate([".bbb.","bbwbb","bwwwb","bbwbb","abwba",".aba."]):
            for i,q in enumerate(r):
                if q!='.':px(im,sxx+i,by+1+j,p[q] if q!='w' else hx('ffffff' if c['wpn']=='sword' else 'feae34'))
    outline(im)
    return im

# ---------------- หันหน้า / หันหลัง (เดินลง / เดินขึ้น) ----------------
# แถวละท่า [หันหน้า, หันหลัง] ของหัวและลำตัว · สมมาตรซ้ายขวา กว้าง 12 (หมวกพ่อมด 14) · มืออาวุธ: หันหน้า = ซ้ายจอ, หันหลัง = ขวาจอ
HAT=["......bb......",".....bcbb.....","....bbcbbb....","....bcbbbb....","...bbcbbbbb...","...yyyYYyyy...",".bbccbbbbbbbb.",".aaaaaaaaaaaa."]
CROWN=["...y.yy.y...","...yYyyYy..."];HAIR=["..22333222..",".2233222222.",".2222222222."]
SHORT_B=[".2222222222.",".2222222222.",".1222222221.",".1222222221.","..11211211..","...SSSSSS..."]
LONG_B=[".2222222222.",".2222222222.",".2212222122.",".1212222121.",".1212112121.",".1212112121."]
FACE=[".2ssssssss2.",".1ssksskss1.",".1ssksskss1.","..ssssssss..","...SSSSSS..."];FACE_L=[".22ssssss22.",".12sksskS21.".replace('S','s'),".12sksskS21.".replace('S','s'),".22ssssss22.",".22.SSSS.22."]
VIEW={}
def view(rows,f,b):VIEW[id(rows)]=(f,b)
view(BOY,["...222222..."]+HAIR+[".2222222222.",".2s22s22s22."]+FACE,["...222222..."]+HAIR+[".2222222222."]+SHORT_B)
view(GIRL,["...222222..."]+HAIR+[".2222222222.",".22s2ss2s22."]+FACE_L,["...222222..."]+HAIR+[".2222222222."]+LONG_B)
view(KNIGHT,["...bbbbbb...","..bbccbbbb..",".bbccbbbbbb.",".bbcbbbbbbb.",".bbwwwwwwbb.",".bkwkwwkwkb.",".bkwkwwkwkb.",".bbssssssbb.",".absksskSba.".replace('S','s'),"..abssssba..","...aabbaa..."],
 ["...bbbbbb...","..bbccbbbb..",".bbccbbbbbb.",".bbcbbbbbbb.",".bbbbbbbbbb.",".bbbbbbbbbb.",".bbbbbbbbba.",".abbbbbbbba.",".aabbbbbbaa.","..aaaaaaaa..","...abbbba..."])
view(WIZ,HAT+["..WssksskssW..","..WssksskssW..","..WwwsssswwW..","..WwwwwwwwwW..","...WwwwwwwW...","....WwwwwW....",".....WwwW....."],
 HAT+["..WwwwwwwwwW..","..WwWwwwwWwW..","..WwWwwwwWwW..","..WwwWwwWwwW..","..WWwWwwWwWW..","...WWwwwwWW...","....W.WW.W...."])
view(NINJA,["...bbbbbb...","..bbccbbbb..",".bbccbbbbbb.",".bbbbbbbbbb.",".bbbbbbbbbb.",".abbbbbbbba.",".abssssssba.",".absksskSba.".replace('S','s'),".aabbbbbbaa.","..abbbbbba..","...aabbaa..."],
 ["...bbbbbb...","..bbccbbbb..",".bbccbbbbbb.",".bbbbbbbbbb.",".bbbbbbbbbb.",".abbbbbbbba.",".abbbbbbbba.",".abbbaabbba.",".aabbaabbaa.","..aabbbbaa..","...aaaaaa..."])
view(HOOD,["....bbbb....","...bbccbb...","..bbccbbbb..",".bbcbbbbbbb.",".bbb2222bbb.",".bb222222bb.",".bb2ssss2bb.",".bbsksskSbb.".replace('S','s'),".bbsksskSbb.".replace('S','s'),".abbssssbba.","..aaSSSSaa.."],
 ["....bbbb....","...bbccbb...","..bbccbbbb..",".bbcbbbbbbb.",".bbbbbbbbbb.",".bbbbbbbbbb.",".bbbbbbbbbb.",".abbbbbbbba.",".abbbaabbba.","..abbaabba..","...aaaaaa..."])
view(PRINCESS,CROWN+HAIR+[".22s2ss2s22."]+FACE_L,CROWN+HAIR+LONG_B)
view(PRINCE,CROWN+HAIR+[".2s22s22s22."]+FACE,CROWN+HAIR+SHORT_B)
view(UNI,["...wwbbww...","..wwwbbwww..","..wwwbbwwW..","..WwwwwwwW..","..aaaaaaaa..","...bbbbbb..."],["...wwwwww...","..wwwwwwww..","..wwwwwwwW..","..WwwwwwwW..","..aaaaaaaa..","...bbbbbb..."])
view(SKIRT,["...wwbbww...","..wwbbbbww..","..wwwbbwww..","..WwwwwwwW..","..abbbbbba..","..abbaabba..",".aabbaabbaa."],["...bbbbbb...","..wbbbbbbw..","..wwbbbbww..","..WwwwwwwW..","..abbbbbba..","..abbaabba..",".aabbaabbaa."])
view(ARMOR,["..cbbbbbbb..",".cbbbyybbba.",".wbbyyyybbW.","..bbbyybba..","..yyyyyyyy..","..bbabbabb.."],["..cbbbbbbb..",".cbbbbbbbba.",".wbbbaabbbW.","..bbbaabba..","..yyyyyyyy..","..bbbaabbb.."])
view(GI,["...bbddbb...","..bbbddbbb..","..bbbbddbb..","..abbbddba..","..dddddddd..","...bbbbbb..."],["...bbbbbb...","..bbbbbbbb..","..bbbaabbb..","..abbaabba..","..dddddddd..","...bbbbbb..."])
view(TUNIC,["..cbbbbbbb..","..bbboybbb..","..abbbbbba..","..aooyyooa..","..abbbbbba..","..aabbbbaa.."],["..cbbbbbbb..","..bbbbbbbb..","..abbaabba..","..aooooooa..","..abbbbbba..","..aabaabaa.."])
view(ROBE,["..cbbyybbb..","..bbbyybbb..","..bbbyybba..","..bbbyybba..","..bbbyybba..",".bbbbyybbba.",".bbbbyybbba.",".bbbbyybbba.","bbbbbyybbbba","yyyyyyyyyyyy"],
 ["..cbbbbbbb..","..bbbbbbbb..","..bbbabbba..","..bbbabbba..","..bbbabbba..",".bbbbabbbba.",".bbbabbabba.",".bbbabbabba.","bbbbabbabbba","yyyyyyyyyyyy"])
view(GOWN,["...bbyybb...","..cbbyybbb..","...bbyybb...","..bbbbbbbb..",".bbbccccbbb.",".bbccccccba.",".bbccccccba.","bbbccccccbba","bbbccccccbba","wwwwwwwwwwww"],
 ["...bbbbbb...","..cbbaabbb..","...bbaabb...","..byyyyyyb..",".bbbbyybbbb.",".bbbabbabba.",".bbbabbabba.","bbbabbbbabba","bbbabbbbabba","wwwwwwwwwwww"])
view(ROYAL,[".rwbbyybbwr.",".rrbbyybbrr.",".rrbbyybbrr.",".rrwbyybwrr.",".rryyyyyyrr.",".rr.wwww.rr."],["..wwwwwwww..","..bbbbbbbb..","..bbbbbbbb..","..bbbbbbbb..","..yyyyyyyy..","...wwwwww..."])
for _f,_b in VIEW.values():
    for _r in _f+_b: assert len(_r) in(12,14),_r
def turned(c,v,anim,f):   # v: 0 = หันหน้า, 1 = หันหลัง
    p=c['p'];im=Image.new('RGBA',(CW,CH));blink=anim=='blink'
    if blink:anim='idle'
    walk=anim=='walk';nod=([1,0,0,0,1,0,0,0] if walk else [0,0,0,1,1,0])[f]
    head=VIEW[id(c['head'])][v];body=VIEW[id(c['body'])][v];robe=c.get('robe');bh=len(body);legh=1 if robe else 4;by=FOOT-legh-bh;x0=CX-6
    if blink and not v and c['head'] is not KNIGHT:
        e=next(i for i,q in enumerate(head) if q.count('k')>1);head=head[:e]+[head[e].replace('k','s')]+head[e+1:]
    hy0=by-len(c['head'])+nod+(5 if c['head'] is WIZ else 1);hx0=CX-len(head[0])//2
    sw=SW[f] if walk else 0;s=1 if v else -1;b=c.get('back')
    X_=lambda q:CX+q if s>0 else CX-1-q                    # นับจากกลางตัวไปทางมืออาวุธ
    hy1=by+5+sw+(0 if walk else nod);hy2=by+5-sw+(0 if walk else nod);sway=SW[(f+7)%8] if walk else [0,0,1,1,1,0][f]
    def arm_weapon():
        L=Image.new('RGBA',(CW,CH));weapon(L,c,'idle',0 if walk else f,CX+7+(.4 if c['wpn']=='staff' else 0),hy1,1)
        if s<0:
            M=Image.new('RGBA',(CW,CH));q=L.load()
            for y in range(CH):
                for x in range(CW):
                    if q[x,y][3] and 0<=2*CX-1-x<CW:M.putpixel((2*CX-1-x,y),q[x,y])
            L=M
        im.alpha_composite(L)
    def shield():
        rows=[".aaaa.","aoooOa","aoOOOa","aoooOa","aaoOaa",".aaaa."] if v else [".bbbb.","bbwwbb","bwwwwb","bbwwbb","abwwba",".abba."]
        for j,r in enumerate(rows):
            for i,q in enumerate(r):
                if q!='.':px(im,X_(-10 if v else -5)+i,hy2-4+j,p[q] if q!='w' else hx('ffffff' if c['wpn']=='sword' else 'feae34'))
    def cape(cols,n):   # ผ้าคลุมด้านหลัง: บานลงล่าง ชายพลิ้วตามก้าว
        for j in range(n):
            w=5 if j<2 else 6;o=round(sway*j/n)
            for i in range(-w,w):px(im,CX+i+o,by+j,cols[1] if i in(-3,2) and j>1 or i==w-1 or j==n-1 else cols[2] if i==-w+1 and j<n-2 else cols[0])
    # --- ชั้นหลังตัว ---
    if v:
        arm_weapon()
        if c.get('shield'):shield()
    elif b=='long':
        for j in range(8 if robe else 6):
            for i in(-6,-5,4,5):px(im,CX+i+(round(sway*.5) if j>4 else 0),by-1+j,p['1' if i in(-6,5) else '2'])
    elif b=='quiver':
        rod(im,CX+4,by+1,D(65),0,6,['733e39','b86f50','733e39']);[px(im,CX+5+i,by-6-(i%2),hx('ffffff')) for i in range(3)]
    elif b=='scarf':
        for j in range(6):px(im,CX+5+j//2,by+1+j+(sway if j>2 else 0),p['d']);px(im,CX+6+j//2,by+1+j+(sway if j>2 else 0),p['e'])
    elif b=='cape':
        for j in range(bh+2):
            for i in(-6-(j>3),5+(j>3)):px(im,CX+i,by+j,p['a'])
    # --- ขา: ข้างที่ก้าวไปหาคนดูยาวลง ข้างที่ยกสั้นลง ---
    for q,k in((-4,0),(1,2)) if not robe else((-4,0),(2,2)):
        up=WALK[f][k+1] if walk else 0;low=1 if walk and WALK[f][k]*(-1 if v else 1)>1 and not up else 0
        if robe:
            if up<1:[px(im,CX+q+i,FOOT-1+low,hx('733e39')) for i in(0,1)]
            continue
        for j in range(legh-up+low):
            for i in range(3):px(im,CX+q+i,by+bh+j,p[c['shoe']] if j>=legh-up+low-2 else p[c['leg']])
    stamp(im,body,x0,by,p)
    if robe and walk and SW[f]:   # ชายกระโปรง/เสื้อคลุมพลิ้วสลับข้าง
        X=x0-1 if SW[f]>0 else x0+12;px(im,X,by+bh-1,p[body[-1][0]]);px(im,X,by+bh-2,p['b' if SW[f]>0 else 'a'])
    def arm(hy,side):
        for i in range(6):
            t=i/5;X=X_(side*(5+t*2));Y=by+1+(hy-by-1)*t;hand=t>.75
            cc=p['s'] if hand else p[c['arm']];cd=p['S'] if hand else p[c['arm'] if c['arm'] in 'sw' else 'a']
            px(im,X,Y,cc);px(im,X,Y+1,cd);px(im,X-(1 if side*s>0 else -1),Y,cc)
    if not v:arm_weapon()
    arm(hy1,1);arm(hy2,-1)
    if not v and c.get('shield'):shield()
    # --- ของบนตัว ---
    if b=='pack':
        if v:
            for j in range(7):
                for i in range(-4,4):
                    if (j,i) not in((0,-4),(0,3)):px(im,CX+i,by+j,hx('4fb7f0' if j==1 and i<2 else '124e89' if j==3 or i==3 or j==6 else '0f7fc4'))
            px(im,CX-1,by+4,hx('fee761'));px(im,CX,by+4,hx('feae34'))
        else:[px(im,CX+i,by+j,hx('0f7fc4' if j else '4fb7f0')) for i in(-3,2) for j in range(4)]
    if v and b=='cape':cape((p['b'],p['a'],p['c']),bh+2)
    if v and b=='royal':
        cape((hx('e43b44'),hx('9e2835'),hx('f6757a')),bh+2)
        for i in range(-5,5):px(im,CX+i,by,hx('ffffff'));px(im,CX+i,by+1,hx('c0cbdc' if i%3 else '3a4466'))
    if v and b=='quiver':
        rod(im,CX-3,by+5,D(42),0,11,['733e39','b86f50','c98a5a','733e39'])
    if b=='scarf':
        for i in range(-4,4):px(im,CX+i,by,p['d'] if i<3 else p['e'])
        if v:
            for j in range(8):   # ชายผ้าสองแฉกพลิ้วไปทางเดียวกัน
                o=round(sway*1.4*j/7)
                if j<6:px(im,CX-2-j//3+o,by+1+j,p['d']);px(im,CX-1-j//3+o,by+1+j,p['e'])
                px(im,CX+j//4+o,by+1+j,p['d']);px(im,CX+1+j//4+o,by+1+j,p['d'] if j<5 else p['e'])
            for i in(-1,0):px(im,CX+i,by,p['e'])
    if v and b=='long':   # ผมยาวคลุมหลัง
        n=8 if robe else 6
        for j in range(n):
            w=5 if j<n-2 else 4 if j<n-1 else 3
            for i in range(-w,w):px(im,CX+i+(round(sway*.6) if j>3 else 0),by-1+j,p['1'] if i in(-w,w-1,-2,1) else p['3'] if i==-3 and j<3 else p['2'])
    stamp(im,head,hx0,hy0,p)
    if v and b=='quiver':
        for i in range(3):px(im,CX+6+i,by-4+i-(i%2),hx('ffffff'));px(im,CX+6+i,by-3+i-(i%2),hx('c0cbdc'))
    if c['head'] is GIRL:
        R=((4,3),(5,4),(6,4),(7,3),(4,5),(7,5),(3,4),(8,4)) if v else((8,1),(10,1),(9,2),(8,3),(10,3))
        for i,j in R:px(im,hx0+i,hy0+j,hx('4fb7f0' if j==min(q[1] for q in R) or (i,j) in((5,4),(6,4)) else '0f7fc4'))
    if c.get('plume'):
        d_,m,l=[hx(q) for q in c['plume']]
        P=[(5,-1,m),(6,-1,m),(5,-2,l),(6,-2,m),(5,-3,l),(6,-3,m),(4,-2,m),(7,-2,d_),(5,0,d_),(6,0,d_)]
        if v:P+=[(5,y,m if y<6 else d_) for y in range(7)]+[(6,y,d_ if y>3 else m) for y in range(8)]+[(4,y,l) for y in range(4)]+[(7,y,d_) for y in range(1,5)]
        for i,j,q in P:px(im,hx0+i,hy0+j,q)
    return outline(im)
def hero(row,anim,f):   # row = ("ชื่อ", ทิศ) · ท่าโจมตีมีเฉพาะหันข้าง
    k,v=row
    return frame(C[k],anim,f) if v=='side' else Image.new('RGBA',(CW,CH)) if anim=='attack' else turned(C[k],1 if v=='back' else 0,anim,f)

# ---------------- มอนสเตอร์ในทุ่ง ----------------
MW,MH,MX,MF=48,40,24,36
SLIME=["......cccbbb......","....cccbbbbbbb....","...ccwbbbbbbbbb...","..ccwbbbbbbbbbbb..",".ccwbbbkbbbbkbbb..",".cbbbbbkbbbbkbbbb.",".cbbbbbbbyybbbbbb.","ccbbbbbbbyybbbbbba","cbbbbbbyyyyyybbbba","cbbbbbbyyyyyybbbba","bbbbbbbbbyybbbbbaa","abbbbbbbbyybbbbbaa",".aabbbbbbbbbbbaaa.","...aaaaaaaaaaaa..."]
BAT=["..b......b..",".bcb....bcb.",".bccb..bccb.",".bbbbbbbbbb.",".bccbbbbbbb.",".bcbyybyybb.",".bbbykbykbb.",".abbbbbbbba.",".abwbbbbwba.","..abwwwwba..","..aabbbbaa..","...aa..aa..."]
RABBIT=["..ww....ww..",".wpww..wpww.",".wppw..wppw.",".wppw..wppw.",".wwpww.wpww.","..wwwwwwww..",".wwwwwwwwww.",".wwwkwwwkww.",".wwwkwwwkww.",".wpwwwpwwpw.","..wwwwwwww..","..WwwwwwwW..",".WwwqwwqwwW.",".WwwwqqwwwW.",".WwwwqqwwwW.",".WwwqwwqwwW.","..WWwwwwWW.."]
CRAB=["...kk....kk...","...kk....kk...","....b....b....","..bbccbbbbbb..",".bccbbbbbbbbb.","bccbbbbbbbbbbb","bcbbwbbbbwbbba","bbbbbwbbwbbbba","bbbbbbwwbbbbaa",".abbbwbbwbbaa.","..aabbbbbaaa.."]
BOAR=["......bbbb.bb.......",".....bbcbcbbbbb.bb..","....bcbcbbcbbbbbbab.","...bbbcbbbbbbbbbbbb.","..bbcbbbbcbbbbbbkbb.",".abbbbcbbbbbbbbbbbpp","aabbbbbbbbbbbbbbbbpP",".aabbbbbbbbbbbbbwppP","..abbbbbbbbbbbbbwwp.","..aaabbbbbbbabbbb...","...aaaaaaaaaaa......"]
MUSH=["......bbbbb......","....bbcwwbbbb....","..bbccwwbbbwbbb..",".bbccbbbbbwwwbbb.",".bcwwbbbbbbwbbbb.","bbwwwwbbbbbbbwwba","bbbwwbbwwbbbbwwba","abbbbbbwwbbbbbbaa",".aaaaaaaaaaaaaaa.","...ssssssssssS...","...sskssssksSS...","...sskssssksSS...","..ssrsskksrssSS..","..sssssssssssSS..","...SsssssssSSS...","...SSS....SSS...."]
BEE=[".........bbbb...","......kkbbccbb..","....bbkkbccccbb.","..kkbbkbbccbbbbb",".kkbbkkbbbbkbbkb",".kbbkkbbbbbkbbkb","kkbbkkbbbbbbbbba",".kbbkkbbbbbbkkba",".kkbbkkbbbbbbaa.","..kkbbkkaaaaa...","....kkkk........"]
FOX=[".....b.....b....",".....bb...bb....",".....bcb.bcb....",".....bbbbbbb....","....bbbbbbbbb...","....bbkbbbkbb...","....wbkbbbkbw...","....wwwwkwwww...",".....wwwwwww....","bb....bbbbb.....","bbb..bbbbbbrrrr.","wbb.bbbwwbbrwrr.","wwbbbbbwwwbrrwr.",".wwbbbbwwwbrwrr.","..bbbbbwwbbrrrr.",".....aabbaa....."]
OWL=["a..........a","aa........aa","abbaaaaaabba","abbbbbbbbbba","abwwwbbwwwba","abwkwbbwkwba","abwwwyywwwba","abbbbyybbbba","aabccccccbaa","aabcocccobaa",".abccoccoba.","..abccccba..","...aaccaa..."]
PUFF=["......bbb......",".....bcbbb.....","....bccbbbb....","....bcbbybb....","...bbbbbyybb...","...bcbbbbbbba..","..bbbyybbbbba..","..bbbyybbbybba.",".bbbbbbbbbbbba.",".abbbbybbbbbaa.","..aaaaaaaaaaa..","....ssssssS....","....sksskssS...","....sksskssS...","....ssskksssS..","....sssssssS...",".....SS..SS...."]
BEETLE=["................kk..","...............kk...","......bbbbbb...k....","....bbccbbbbb.kk..k.","...bccbbkbbbbbaaakk.","..bbcbbbkbbbbbawaa..","..bbbbbbkbbbbbakaa..",".abbbbbbkbbbbbaaaa..",".aabbbbbkbbbbaaaaa..","..aaaaaaaaaaaaaaa...","...aaaaaaaaaaaa....."]
RACCOON=["...b.......b....","...bb.....bb....","...bcbbbbbcb....","...bbbbbbbbb....","..bbbwwbwwbbb...","..bkkkkbkkkkb...","..bkkwkbkwkkb...","..wwkkwwwkkww...","...wwwwkwwww....","oo..wwwwwww.....","ooo..bbbbb.yyy..","OOooobbbbbbyYy..",".OOobbcccbbyyy..","kb..bbcccbb.....","bkb.bbcccbb.....",".kbkbbbbbbb.....","..kb.aa.aa......"]
GHOST=[".....OOOO.....","....O....O....","...OOOOOOOO...","...OyyyyyyO...","..OyYYYYYYyO..","..OyYkYYkYyO..","..OyYkYYkYyO..","..OyYYYYYYyO..","..OyYYkkYYyO..","...OyyyyyyO...","...OOOOOOOO...","...bbcccbbb...","..bbccccbbbb..","..bbcccbbbbb..","...bbccbbbb...","....bbcbb.....",".....bbb......","......b......."]
MP={'J':pal(a='3f2a75',b='68429e',c='b08ae0',y='b8f08a',s='fbe8c8',S='d9a878'),'K':pal(a='1f3a4a',b='2a7a6a',c='7ad8b0'),
    'L':pal(a='3a3440',b='7a7488',c='c0b8cc',o='c98a52',O='8a5a32'),'M':pal(b='3a8fb0',c='a8e8f5',O='4a4458'),
    'F':pal(a='9e2835',b='e43b44',c='f6757a',w='fff4dc',s='fbe8c8',S='d9a878',r='f6a5a0'),'G':pal(a='c47b22',b='feae34',c='fee761'),
    'H':pal(a='9c3a1e',b='e0702a',c='4a2230',r='c8283a'),'I':pal(a='4a2c22',b='7a4a30',c='e4b98a',o='b8794c'),
    'A':pal(a='265c42',b='3e9e3a',c='8ee04e'),'B':pal(a='3f2a75',b='6a3fae',c='9a6bd1'),'C':pal(p='f6a5b8',q='c24fd0'),
    'D':pal(a='9e2835',b='e43b2a',c='ff8a5c'),'E':pal(a='4a2c22',b='7a4a30',c='a8693f',p='f0a08a',P='c4705e')}
def mstamp(im,rows,x,y,p):
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c!='.' and 0<=x+i<MW and 0<=y+j<MH: im.putpixel((x+i,y+j),p[c])
def mpx(im,x,y,c):
    x,y=int(round(x)),int(round(y))
    if 0<=x<MW and 0<=y<MH: im.putpixel((x,y),c)
def squash(rows,sx,sy):   # ยืด/บีบตัวแบบพิกเซล ยึดฐานไว้
    h,w=len(rows),len(rows[0]);W,H=max(1,round(w*sx)),max(1,round(h*sy))
    return [''.join(rows[min(h-1,int((j+.5)*h/H))][min(w-1,int((i+.5)*w/W))] for i in range(W)) for j in range(H)]
def put(im,rows,dx,up,p): mstamp(im,rows,MX-len(rows[0])//2+dx,MF-len(rows)-up,p)
def moutline(im):
    q=im.copy().load()
    for y in range(MH):
        for x in range(MW):
            if q[x,y][3]==0 and any(0<=x+a<MW and 0<=y+b<MH and q[x+a,y+b][3] for a,b in((1,0),(-1,0),(0,1),(0,-1))): im.putpixel((x,y),INK)
    return im
def mon(k,anim,f):
    p=MP[k];im=Image.new('RGBA',(MW,MH));lunge=0;sx=sy=1;up=0
    if anim=='attack':lunge=[-2,-3,5,2][f]
    if anim=='hurt':lunge=[-3,-2][f];sx,sy=[(1.12,.86),(1.05,.94)][f]
    if anim=='death':sx,sy=[(1.1,.8),(1.2,.55),(1.25,.35),(1.2,.2)][f]
    if k=='A':
        if anim=='idle':sx,sy=[(1,1),(1.04,.95),(1.08,.9),(1.04,.95)][f]
        if anim=='walk':sx,sy,up=[(1.14,.78,0),(.9,1.12,2),(.92,1.08,6),(.96,1.02,7),(.92,1.08,3),(1.14,.78,0)][f]
        if anim=='attack':sx,sy,up=[(1.15,.78,0),(1.2,.7,0),(.92,1.1,5),(1.1,.85,0)][f]
        put(im,squash(SLIME,sx,sy),lunge,up,p)
    elif k=='B':
        fl={'idle':[0,1,2,1],'walk':[0,1,2,2,1,0],'attack':[2,2,0,1],'hurt':[1,2],'death':[2,2,2,2]}[anim][f]
        up=0 if anim=='death' else 9 - (5 if anim=='attack' and f==2 else 0)
        rows=squash(BAT,sx,sy);cy=MF-up-len(rows)+max(1,len(rows)//2)
        for s in(-1,1):   # ปีก 3 จังหวะ: ยกขึ้น / กาง / หุบลง
            for i in range(11):
                top={0:-7+abs(i-7)*.9,1:-3+abs(i-6)*.5,2:0+i*.35}[fl];bot={0:3-i*.55,1:4-i*.25+(i%4==3)*-1.5,2:5+i*.4-(i%4==3)*1.5}[fl]
                if anim=='death':top,bot=0,2
                for y in range(int(top),int(bot)+1): mpx(im,MX+lunge+s*(5+i)-(s<0),cy+y,p['a'] if i%4==3 or i==10 else p['b'] if y<top+2 else p['a'])
        put(im,rows,lunge,up,p)
    elif k=='C':
        if anim=='idle':sy=[1,1,.95,.95][f]
        if anim=='walk':sx,sy,up=[(1.08,.88,0),(.95,1.05,3),(.95,1.05,7),(.95,1.05,8),(1,1,4),(1.08,.88,0)][f]
        if anim=='attack':sx,sy,up=[(1.08,.88,0),(1.12,.8,0),(.95,1.05,5),(1.05,.92,0)][f]
        put(im,squash(RABBIT,sx,sy),lunge,up,p)
        if anim!='death':
            for q in(-4,-3,2,3):mpx(im,MX+lunge+q,MF-1-up,p['W'])
    elif k=='D':
        rows=squash(CRAB,sx,sy);leg=0 if anim=='death' else 3;bob={'idle':[0,0,1,1],'walk':[0,1,0,0,1,0]}.get(anim,[0]*4)[f]
        put(im,rows,lunge,leg-bob if leg else 0,p)
        if leg:
            for s in(-1,1):
                for n in range(3):
                    st=((f+n)%2)*(1 if anim=='walk' else 0)
                    for q in range(4):mpx(im,MX+lunge+s*(4+n*2+q*.7)-(s<0),MF-4+q-(st if q==3 else 0),p['a'])
        cl={'idle':[0,0,1,1],'walk':[0,1,2,2,1,0],'attack':[3,4,-1,0],'hurt':[2,3],'death':[-6,-7,-8,-9]}[anim][f]
        for s in(-1,1):   # ก้ามใหญ่สองข้าง
            X,Y=MX+lunge+s*12-(s<0),MF-11-cl+(4 if s>0 and anim=='attack' and f==2 else 0);opn=1 if anim=='attack' and f in(0,1) or anim=='idle' and f==2 else 0
            for q in range(4):mpx(im,MX+lunge+s*(7+q)-(s<0),MF-7-(cl+4)*q/4,p['a'])
            for i in range(-3,4):
                for j in range(-4,4):
                    if i*i*1.3+j*j<=16 and not(j<-1 and abs(i)<=opn): mpx(im,X+i,Y+j,p['c'] if i*s<-1 and j<0 else p['a'] if j>2 else p['b'])
    elif k=='E':
        rows=squash(BOAR,sx,sy);leg=0 if anim=='death' else 4;bob={'idle':[0,0,1,1],'walk':[0,1,1,0,1,1]}.get(anim,[0]*4)[f]
        if leg:
            for n,x in enumerate((-7,-4,2,5)):
                st=[0,2,3,0,-2,-3][(f+n*2)%6] if anim=='walk' else (3 if n>1 else -2) if anim=='attack' and f==2 else 0
                for q in range(5):
                    for w in(0,1):mpx(im,MX+lunge+x+w+st*q/4,MF-5+q,p['k'] if q==4 else p['a'])
        put(im,rows,lunge,(leg-bob if anim=='idle' else leg-1+bob) if leg else 0,p)
    elif k=='F':
        if anim=='idle':sx,sy=[(1,1),(1,1),(1.05,.94),(1.05,.94)][f]
        if anim=='walk':sx,sy,up=[(1.08,.88,0),(.95,1.05,3),(.96,1.04,5),(.96,1.04,5),(1,1,2),(1.08,.88,0)][f]
        if anim=='attack':sx,sy,up=[(1.12,.82,0),(1.16,.76,0),(.94,1.08,5),(1.06,.9,0)][f]
        put(im,squash(MUSH,sx,sy),lunge,up,p)
    elif k=='G':
        fl={'idle':[0,1,0,1],'walk':[0,1,0,1,0,1],'attack':[1,0,1,0],'hurt':[1,1],'death':[1,1,1,1]}[anim][f]
        up=0 if anim=='death' else 9-(4 if anim=='attack' and f==2 else 0)
        rows=squash(BEE,sx,sy);top=MF-up-len(rows)
        if anim!='death':
            for wx,big in((-3,1),(1,0)):              # ปีกใสสองข้าง กระพือขึ้น/กาง
                for i in range(6):
                    for j in range(7 if fl==0 else 4):
                        X,Y=(MX+lunge+wx-i//2-(j//3 if fl==0 else i//2),top+2-j) if fl==0 else (MX+lunge+wx-i-1,top+2-j+i//3)
                        mpx(im,X,Y,hx('d8ecff') if (i+j)%4 else hx('8fc0f0'))
        put(im,rows,lunge,up,p)
        if anim!='death':
            for a,b in((4,-1),(5,-2),(5,-3),(1,-1),(0,-2)):mpx(im,MX+lunge+a,top+b,p['k'])
            mpx(im,MX+lunge+6,top-4,p['b']);mpx(im,MX+lunge-1,top-3,p['b'])
    elif k=='H':
        leg=0 if anim=='death' else 3;bob={'idle':[0,0,1,1],'walk':[0,1,1,0,1,1]}.get(anim,[0]*4)[f]
        if leg:
            for n,x in enumerate((-2,2)):
                st=[0,2,3,0,-2,-3][(f+n*3)%6] if anim=='walk' else 0
                for q in range(4):
                    for w in(0,1):mpx(im,MX+lunge+x+w+st*q/3,MF-4+q,p['c'] if q>1 else p['b'])
        put(im,squash(FOX,sx,sy),lunge,(leg-bob if anim=='idle' else leg-1+bob) if leg else 0,p)
    elif k=='I':
        fl={'idle':[0,1,2,1],'walk':[0,1,2,2,1,0],'attack':[2,2,0,1],'hurt':[1,2],'death':[2,2,2,2]}[anim][f]
        up=0 if anim=='death' else 8-(4 if anim=='attack' and f==2 else 0)
        rows=squash(OWL,sx,sy);cy=MF-up-len(rows)+max(1,len(rows)//2)
        for s in(-1,1):   # ปีกกว้างปลายขนเป็นแฉก
            for i in range(10):
                top={0:-6+abs(i-7)*.8,1:-3+abs(i-5)*.3,2:-1+i*.5}[fl];bot={0:3-i*.4+(i%3==2),1:4-i*.1+(i%3==2),2:6+i*.4+(i%3==2)}[fl]
                if anim=='death':top,bot=0,2
                for y in range(int(top),int(bot)+1): mpx(im,MX+lunge+s*(5+i)-(s<0),cy+y,p['a'] if y>bot-1.5 else p['o'] if y<top+1.5 else p['b'])
        put(im,rows,lunge,up,p)
        if anim!='death':
            for a in(-3,-2,1,2):mpx(im,MX+lunge+a,MF-up,p['y'])
    elif k=='J':
        if anim=='idle':sx,sy=[(1,1),(1.03,.97),(1.06,.94),(1.03,.97)][f]
        if anim=='walk':sx,sy,up=[(1.06,.9,0),(.96,1.04,2),(.96,1.04,4),(.96,1.04,4),(1,1,2),(1.06,.9,0)][f]
        if anim=='attack':sx,sy,up,lunge=[(1.16,.82,0,0),(1.3,.72,0,0),(.86,1.14,3,0),(1,1,0,0)][f]
        put(im,squash(PUFF,sx,sy),lunge,up,p)
        if anim=='attack' and f==2:
            for q in range(9): mpx(im,MX+math.cos(q*.7)*15,MF-14+math.sin(q*.7)*9,p['y'])
    elif k=='K':
        rows=squash(BEETLE,sx,sy);leg=0 if anim=='death' else 4;bob={'idle':[0,0,1,1],'walk':[0,1,0,0,1,0]}.get(anim,[0]*4)[f]
        if leg:
            for n,x in enumerate((-6,-1,4)):
                st=((f+n)%2)*2-1 if anim=='walk' else 0
                for q in range(5):mpx(im,MX+lunge+x+st*q/4,MF-5+q,p['k']);mpx(im,MX+lunge+x+1+st*q/4,MF-5+q,p['a'])
        put(im,rows,lunge,(leg-bob) if leg else 0,p)
    elif k=='L':
        leg=0 if anim=='death' else 2;bob={'idle':[0,0,1,1],'walk':[0,1,1,0,1,1]}.get(anim,[0]*4)[f]
        if leg:
            for n,x in enumerate((-2,2)):
                st=[0,2,3,0,-2,-3][(f+n*3)%6] if anim=='walk' else 0
                for q in range(3):
                    for w in(0,1):mpx(im,MX+lunge+x+w+st*q/2,MF-3+q,p['k'] if q==2 else p['a'])
        put(im,squash(RACCOON,sx,sy),lunge,(leg-bob if anim=='idle' else leg-1+bob) if leg else 0,p)
    elif k=='M':
        up=0 if anim=='death' else 5
        put(im,squash(GHOST,sx,sy),lunge,up,p)
        if anim=='attack' and f==2:
            for q in range(5): mpx(im,MX+lunge+9+q%2,MF-20+q*2,p['Y'])
    moutline(im)
    if anim=='death' and f>1:
        for y in range(MH):
            for x in range(MW):
                if (x+y*2)%(4 if f==2 else 2)==0: im.putpixel((x,y),(0,0,0,0))
    return im

HERO_ANIMS=[('idle',6),('walk',8),('attack',10),('blink',1)]
MON_ANIMS=[('idle',4),('walk',6),('attack',4),('hurt',2),('death',4)]
def atlas(rows,anims,draw,w,h,name):
    n=sum(c for _,c in anims);im=Image.new('RGBA',(w*n,h*len(rows)))
    for y,r in enumerate(rows):
        x=0
        for a,c in anims:
            for f in range(c): im.paste(draw(r,a,f),(x*w,y*h));x+=1
    im.save(os.path.join(OUT,name),optimize=True);print(name,im.size)
if __name__=='__main__':
    atlas([(k,v) for v in('side','front','back') for k in C],HERO_ANIMS,hero,CW,CH,'heroes.png')
    atlas('ABCDEFGHIJKLM',MON_ANIMS,mon,MW,MH,'field_mons.png')
