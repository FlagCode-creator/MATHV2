# สร้างมินิบอสป่า 4 ตัว (mini_bosses.png) และชาวป่า 8 คน (folk.png) — วาดเองทั้งหมด
# รัน: python tools/make_forest_sprites.py
# mini_bosses.png: ช่อง 72x60 แถว F G H I · ท่าเรียงเหมือน field_mons.png (idle 4, walk 6, attack 4, hurt 2, death 4) · เท้า y=56 กลางตัว x=36
# folk.png: ช่อง 24x32 แถวละคน ยืน 2 เฟรม · เท้า y=30
import math,os
from PIL import Image
from make_sprites import MON_ANIMS,OUT,INK,hx
W,H,CX,FT=72,60,36,56
class Pen:
    def __init__(s,w,h): s.im=Image.new('RGBA',(w,h));s.w=w;s.h=h
    def p(s,x,y,c):
        x,y=int(round(x)),int(round(y))
        if 0<=x<s.w and 0<=y<s.h: s.im.putpixel((x,y),hx(c))
    def r(s,x,y,w,h,c):
        for j in range(h):
            for i in range(w): s.p(x+i,y+j,c)
    def e(s,cx,cy,rx,ry,cols,cut=None):   # วงรีไล่เงา 3 สี (เข้ม กลาง สว่าง) แสงจากซ้ายบน
        a,b,c=cols
        for y in range(int(cy-ry)-1,int(cy+ry)+2):
            for x in range(int(cx-rx)-1,int(cx+rx)+2):
                u,v=(x-cx)/rx,(y-cy)/ry
                if u*u+v*v<=1 and (cut is None or cut(x,y)):
                    l=u*.55+v*.85;s.p(x,y,c if l<-.52 and u*u+v*v<.8 else a if l>.5 else b)
    def l(s,x0,y0,x1,y1,w,c):
        n=int(max(abs(x1-x0),abs(y1-y0))*2)+1
        for i in range(n+1):
            x,y=x0+(x1-x0)*i/n,y0+(y1-y0)*i/n
            for a in range(w):
                for b in range(w): s.p(x+a-w//2,y+b-w//2,c)
    def outline(s):
        q=s.im.copy().load()
        for y in range(s.h):
            for x in range(s.w):
                if q[x,y][3]==0 and any(0<=x+a<s.w and 0<=y+b<s.h and q[x+a,y+b][3] for a,b in((1,0),(-1,0),(0,1),(0,-1))): s.im.putpixel((x,y),INK)
def crown(d,x,y,w=11):
    d.r(x-w//2,y,w,3,'feae34');d.r(x-w//2,y+2,w,1,'c47b22')
    for i in range(3): X=x-w//2+i*(w//2);d.r(X-(i==2),y-3,2,3,'fee761');d.p(X-(i==2),y-4,'fff4dc')
    d.r(x-1,y,2,2,'e43b44')
EYE=lambda d,x,y,mad=0:(d.r(x,y,3,4,'181425'),d.p(x,y,'ffffff'),mad and d.r(x-1,y-2,4,1,'181425'))
def boss(k,anim,f):
    d=Pen(W,H);bob={'idle':[0,1,1,0],'walk':[0,1,2,2,1,0],'attack':[2,3,-3,0],'hurt':[2,1],'death':[3,8,14,19]}[anim][f]
    dx={'attack':[-2,-3,5,2],'hurt':[-3,-2]}.get(anim,[0]*6)[f];x,b=CX+dx,min(bob,20);atk=anim=='attack';hot=atk and f==2
    if k=='F':                                        # ราชาเห็ดหมวกใหญ่: หมวกมหึมา มงกุฎ แขนกอดอก
        st=0 if anim!='walk' else [0,1,2,0,-1,-2][f]
        d.r(x-9+st,FT-3,7,3,'b98f68');d.r(x+3-st,FT-3,7,3,'b98f68')
        h=max(6,18-b//2);d.e(x,FT-2-h*.55,13,h*.62,('d9a878','fbe8c8','ffffff'))
        for s in(-1,1):
            ay=FT-14+(-8 if hot else 0)+b//3;d.l(x+s*12,FT-12+b//3,x+s*18,ay,3,'e4c8a0');d.r(x+s*18-2,ay-2,4,4,'fbe8c8')
        EYE(d,x-6,FT-14+b//2,1);EYE(d,x+4,FT-14+b//2,1);d.r(x-3,FT-7+b//3,7,3 if hot else 2,'6a1a2a');
        cy=FT-22+b;d.e(x,cy,27,17,('7a1f2e','c8283a','f0606a'),lambda X,Y:Y<=cy+3)
        d.r(x-24,cy+3,49,2,'5a1622')
        for sx,sy,r in((-16,-5,4),(-3,-11,5),(12,-7,4),(19,0,3),(-23,0,2),(4,-2,3)):d.e(x+sx,cy+sy,r,r*.8,('e4c8a0','fff4dc','ffffff'))
        crown(d,x,cy-18,13)
    if k=='G':                                        # นางพญาผึ้ง: ท้องลายใหญ่ ปีกคู่ คทา
        b=max(b,-1);y=FT-26-(0 if anim=='death' else 3)+b;fl=(f%2)
        for s in(-1,1):
            for i,(a,L) in enumerate(((-.75,21),(-.15,17))):
                a2=a+(fl*.35 if anim!='death' else .9);d.e(x+s*(8+math.cos(a2)*L*.5),y-4+math.sin(a2)*L*.5,L*.5,6-i,('8fc0f0','d8ecff','ffffff'))
        d.e(x-2,y+13,12,13,('c47b22','feae34','fee761'))
        for q in(6,11,16,21):
            wv=int(math.sqrt(max(0,1-((q-13)/13)**2))*12);d.r(x-2-wv+1,y+q,wv*2-1,2,'3a2618')
        d.r(x-3,y+26,3,3,'181425')
        d.e(x,y,8,7,('b8722a','e4a042','fee08b'));d.e(x,y+2,10,3,('ffffff','fff4dc','ffffff'))
        d.e(x+1,y-10,9,8,('c47b22','feae34','fee761'));EYE(d,x-2,y-11,1);EYE(d,x+5,y-11,1);d.r(x+1,y-5,4,1 if not hot else 2,'6a1a2a')
        d.l(x-3,y-17,x-7,y-23,1,'181425');d.l(x+5,y-17,x+10,y-23,1,'181425');d.r(x-8,y-24,2,2,'fee761');d.r(x+10,y-24,2,2,'fee761');crown(d,x+1,y-19,9)
        ay=y-6 if hot else y+4;d.l(x+8,y+2,x+15,ay,2,'c47b22');d.l(x+16,ay+8,x+16,ay-10,2,'8a5a32');d.e(x+16,ay-12,3,3,('b55088','ff77a8','ffd1e8'))
    if k=='H':                                        # จิ้งจอกเก้าหาง: หางพัดเก้าเส้น ตัวขาวส้ม
        y=FT-15+b
        for i in range(9):
            a=-2.95+i*.36;sw=math.sin(f*1.4+i*.8)*.07;L=26 if not hot else 29;ca,sa=math.cos(a+sw),math.sin(a+sw)*(1 if anim!='death' else .4)
            for t in range(5,L):
                q=t/L;r=1.4+3.2*math.sin(q*2.7);c='fff4dc' if q>.72 else 'f0803a' if i%2 else 'd9602a';d.e(x-7+ca*t,y-4+sa*t,r,r,(c,c,c))
        d.e(x-1,y+5,11,8,('b84a1e','f0803a','ffb070'));d.e(x+4,y+6,6,6,('e4c8a0','fff4dc','ffffff'))
        for i,lx in enumerate((-9,-4,5,9)):st=[0,2,3,0,-2,-3][(f+i*2)%6] if anim=='walk' else 0;d.r(x+lx+st//2,FT-5,3,5,'4a2230' if i%2 else '6a2f3a')
        hy=y-10+(-2 if hot else 0);d.e(x+8,hy,10,9,('b84a1e','f0803a','ffb070'))
        for s in(-1,1):
            for t in range(9): d.r(x+8+s*7-(4-t//2)//1+s*0,hy-14+t,max(1,t//2+2),1,'f0803a' if t>2 else '4a2230')
        d.e(x+9,hy+4,8,4,('fff4dc','ffffff','ffffff'));EYE(d,x+3,hy-2,1);EYE(d,x+11,hy-2,1);d.r(x+8,hy+3,3,2,'181425');d.r(x+7,hy-8,5,2,'e43b44');d.p(x+9,hy-9,'fee761')
        for s in(0,1):d.p(x+1+s*15,hy+3,'e43b44');d.p(x+2+s*13,hy+4,'e43b44')
    if k=='I':                                        # นกฮูกจันทรา: ปีกคราม จันทร์เสี้ยวบนหัว
        y=FT-20+b-(0 if anim=='death' else 2);fl={'idle':[0,.15,.3,.15],'walk':[0,.3,.6,.4,.2,.1],'attack':[.7,.9,-.4,.1],'hurt':[.5,.3],'death':[.9,1,1,1]}[anim][f]
        for s in(-1,1):
            for i in range(20):
                top=-14+i*.35+fl*i*1.1;L=17-i*.45+(i%4)*1.3
                for q in range(int(L)): d.p(x+s*(9+i),y-2+top+q+i*.1,'2a2f6a' if q>L-3 else '6a74c8' if q<3 else '454da0')
        d.e(x,y+3,14,17,('2a2f6a','454da0','7a84d8'));d.e(x,y+8,9,10,('b0a8c8','e0daf0','ffffff'))
        for j in range(3):
            for i in range(4-j%2):d.r(x-6+i*4+(j%2)*2,y+4+j*4,2,2,'7a84d8')
        for s in(-1,1):d.e(x+s*6,y-6,6,6,('c8c0e0','ffffff','ffffff'));d.e(x+s*6,y-6,3.4,3.4,('feae34','fee761','fff4dc'));d.r(x+s*6-1,y-7,2,3,'181425');d.l(x+s*10,y-13,x+s*13,y-18,3,'2a2f6a');d.r(x+s*5-3,y+19,5,2,'feae34')
        d.r(x-1,y-4,3,4,'feae34');d.p(x,y,'c47b22');d.l(x-9,y-12,x-2,y-9,2,'2a2f6a');d.l(x+9,y-12,x+2,y-9,2,'2a2f6a')
        d.e(x,y-17,6,6,('fee08b','fee761','fff4dc'),lambda X,Y:(X-x-2.5)**2+(Y-y+19)**2>22)
    d.outline()
    if anim=='death' and f>1:
        for yy in range(H):
            for xx in range(W):
                if (xx+yy*2)%(4 if f==2 else 2)==0: d.im.putpixel((xx,yy),(0,0,0,0))
    return d.im
def folk(n,f):
    d=Pen(24,32);x=12;b=f;ft=30
    fur=[('b98f68','fbe8c8','ffffff'),('3e8948','63c74d','a4e07e'),('b8722a','e4a042','fee08b'),('265c42','63c74d','b8f08a'),('9c3a1e','e0702a','ffb070'),('3a3440','7a7488','c0b8cc'),('b0a8c8','ffffff','ffffff'),('5a7a3a','8ab05a','c0e08a')][n]
    coat=[('9e2835','e43b44','f6757a'),('5a3420','8a5a32','c98a52'),('c0cbdc','ffffff','ffffff'),('124e89','0f7fc4','4fb7f0'),('68386c','b55088','e8a0cc'),('265c42','3e8948','63c74d'),('124e89','4fb7f0','a8e8f5'),('5a3420','b86f50','e4a672')][n]
    d.r(x-5,ft-2,4,2,'3a2618');d.r(x+1,ft-2,4,2,'3a2618')
    d.e(x,ft-7+b*.5,7,6,coat);d.r(x-1,ft-10+b,2,7,coat[0])
    for s in(-1,1):d.r(x+s*7-1,ft-9+b,3,3,fur[1])
    hy=ft-17+b
    if n==6:                                          # หมอกระต่าย
        for s in(-1,1):d.e(x+s*3,hy-9,2.4,6,fur);d.r(x+s*3-(s<0),hy-11,1,5,'f6a5b8')
    if n==4:
        for s in(-1,1):d.e(x+s*5,hy-6,3,4,fur);d.p(x+s*5,hy-6,'4a2230')
    if n==5:
        for s in(-1,1):d.e(x+s*6,hy-5,2.5,2.5,fur)
    d.e(x,hy,8,7,fur if n not in(1,2) else ('dd9a6e','f6ca9f','ffe0c0'))
    if n==0:                                          # หนูหมวกเห็ด
        d.e(x,hy-4,11,7,('7a1f2e','e43b44','f6757a'),lambda X,Y:Y<=hy-2)
        for a,c in((-6,-5),(0,-8),(6,-4)):d.e(x+a,hy+c,1.8,1.6,('fff4dc','fff4dc','ffffff'))
    if n==1:                                          # พรานหมวกใบไม้
        d.e(x,hy-4,9,5,('265c42','3e8948','63c74d'),lambda X,Y:Y<=hy-3);d.r(x-10,hy-3,20,2,'265c42');d.l(x+5,hy-7,x+9,hy-12,2,'e43b44')
        d.l(x+9,ft-1,x+10,ft-18,1,'8a5a32')
    if n==2:                                          # คนเลี้ยงผึ้ง หมวกตาข่าย
        d.r(x-10,hy-5,20,2,'e4c8a0');d.e(x,hy-6,6,4,('b98f68','e4c8a0','fff4dc'),lambda X,Y:Y<=hy-5)
        for j in range(-3,7,2):
            for i in range(-8,9,2):d.p(x+i+(j//2)%2,hy+j,'8b9bb4')
    if n==3:                                          # กบ
        for s in(-1,1):d.e(x+s*4,hy-6,3,3,fur);d.r(x+s*4-1,hy-7,2,2,'181425')
        d.r(x-5,hy+2,10,1,'265c42')
    if n==5:
        d.r(x-7,hy-1,6,3,'181425');d.r(x+1,hy-1,6,3,'181425');d.r(x-4,hy-1,1,2,'ffffff');d.r(x+4,hy-1,1,2,'ffffff');d.e(x,hy-6,7,3,('c47b22','feae34','fee761'),lambda X,Y:Y<=hy-5)
    if n==7:                                          # ผู้เฒ่าเต่า
        d.e(x-6,ft-9+b,6,7,('4a2c22','7a4a30','a8693f'));d.e(x,ft-7+b,5,5,coat);d.e(x+1,hy,7,6,fur);d.r(x-4,hy+3,9,6,'ffffff');d.r(x-2,hy+9,5,2,'ffffff');d.r(x-3,hy-3,4,1,'ffffff');d.r(x+3,hy-3,4,1,'ffffff')
    if n not in(3,5):
        for s in(-1,1):d.r(x+s*3-(s>0),hy,2,3,'181425')
        if n not in(2,7):d.r(x-1,hy+4,2,1,'9e2835')
    if n==4:d.e(x,hy+3,4,2.4,('fff4dc','ffffff','ffffff'));d.r(x-1,hy+2,2,1,'181425');d.r(x-5,hy-2,2,3,'181425');d.r(x+3,hy-2,2,3,'181425');d.r(x-7,hy+6,14,2,'fee761')
    if n==6:d.r(x-8,hy-5,16,2,'ffffff');d.r(x-1,hy-6,2,4,'e43b44');d.r(x-2,hy-5,4,2,'e43b44')
    d.outline();return d.im
def sheet(rows,cols,w,h,draw,name):
    im=Image.new('RGBA',(w*cols,h*len(rows)))
    for y,r in enumerate(rows):
        for x,q in enumerate(draw(r)): im.paste(q,(x*w,y*h))
    im.save(os.path.join(OUT,name),optimize=True);print(name,im.size)
if __name__=='__main__':
    sheet('FGHI',20,W,H,lambda k:[boss(k,a,f) for a,c in MON_ANIMS for f in range(c)],'mini_bosses.png')
    sheet(range(8),2,24,32,lambda n:[folk(n,f) for f in(0,1)],'folk.png')
