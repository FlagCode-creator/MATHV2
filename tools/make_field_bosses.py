# สร้างมินิบอสทุ่งหญ้า 5 ตัว (field_bosses.png ช่อง 88x66 แถว A-E เท้า y=62 กลางตัว x=44) และราชาสไลม์ (king_slime.png ช่อง 96x84 เท้า y=80 กลางตัว x=48) — วาดเองทั้งหมด
# รัน: python tools/make_field_bosses.py · ท่าเรียงเหมือน field_mons.png (idle 4, walk 6, attack 4, hurt 2, death 4)
import math
from make_sprites import MON_ANIMS
from make_forest_sprites import Pen,EYE,crown,sheet
def fade(d,anim,f):
    if anim=='death' and f>1:
        for y in range(d.h):
            for x in range(d.w):
                if (x+y*2)%(4 if f==2 else 2)==0: d.im.putpixel((x,y),(0,0,0,0))
    return d.im
G=('1f7a34','46c24a','a8f07a')
def slime(d,x,ft,rx,ry,cols,top=1.0):     # ก้อนเจล: ฐานแบน ไฮไลต์ซ้ายบน ขอบล่างเข้ม
    cy=ft-ry
    for y in range(int(ft-2*ry),ft):
        v=(y-cy)/ry;w=rx*(math.sqrt(max(0,1-v*v)) if v<0.15 else 1-max(0,v-.7)**2*1.6)
        for i in range(int(-w),int(w)+1):
            u=i/max(1,rx);l=u*.5+v*.8;d.p(x+i,y,cols[0] if l>.62 or y>=ft-2 else cols[2] if l<-.72 and abs(u)<.6 else cols[1])
    d.e(x-rx*.45,ft-ry*1.5,max(1.5,rx*.16),max(1.2,ry*.16),('ffffff',)*3);d.p(x+rx*.55,ft-ry*.5,cols[2]);d.p(x+rx*.6,ft-ry*.5-1,cols[2])
def mini(k,anim,f):
    d=Pen(88,66);x,ft=44,62;atk=anim=='attack';hot=atk and f==2
    bob={'idle':[0,1,1,0],'walk':[0,1,2,2,1,0],'attack':[3,5,-3,2],'hurt':[2,1],'death':[3,8,14,19]}[anim][f]
    x+={'attack':[-2,-3,4,2],'hurt':[-3,-2]}.get(anim,[0]*6)[f]
    if k=='A':                                        # สไลม์ซ้อนสาม: เขียว เหลือง ฟ้า ซ้อนกันเป็นหอ เครื่องหมายบวกที่ท้อง
        sq={'idle':[0,.6,1,.5],'walk':[1,0,-1,-1.4,-.4,.8],'attack':[2,3.4,-3,3],'hurt':[2,1],'death':[3,6,9,11]}[anim][f]
        sway=math.sin(f*1.3)*(1.6 if anim!='death' else 5)
        slime(d,x,ft,21+sq,11-sq*.6,G);h=22-sq*1.2
        slime(d,round(x+sway*.5),round(ft-h+2),15+sq*.7,8.5-sq*.45,('b8722a','fec93a','fff4a0'));h2=h+17-sq*.9-2
        slime(d,round(x+sway),round(ft-h2+2),10+sq*.5,6.5-sq*.35,('1f6aa8','4fb7f0','c0f0ff'))
        cy=ft-10+round(sq*.4);d.r(x-1,cy-5,4,11,'c47b22');d.r(x-4,cy-2,10,4,'c47b22');d.r(x-1,cy-5,3,10,'fee761');d.r(x-4,cy-2,9,3,'fee761')
        ex=round(x+sway*.5);ey=round(ft-h-7+sq*.4);EYE(d,ex-6,ey,1);EYE(d,ex+4,ey,1);d.r(ex-2,ey+4,4,2 if hot else 1,'7a3a10')
        tx=round(x+sway);ty=round(ft-h2-5+sq*.3)
        for s in(-4,3):d.r(tx+s,ty,2,2,'181425')
        d.r(tx-1,ty+2,2,1,'124e89');d.l(tx,ty-7,tx+2,ty-10,1,'265c42');d.e(tx+4,ty-11,2.6,1.6,('265c42','63c74d','a4e07e'))
        for s in(-1,1):d.e(x+s*14,ft-12+sq*.5,2,2.4,('181425',)*3);d.p(x+s*14-1,ft-13+sq*.5,'ffffff')
    if k=='B':                                        # แม่ทัพค้างคาว: ปีกกว้าง หมวกเขา ผ้าคลุมคอ เครื่องหมายลบ
        y=ft-(6 if anim=='death' else 27)+min(bob,3 if anim!='death' else 0);fl={'idle':[0,.3,.6,.3],'walk':[.1,.5,.9,.7,.4,.2],'attack':[-.5,-.8,.9,.4],'hurt':[.7,.5],'death':[.9,1.1,1.2,1.2]}[anim][f]
        for s in(-1,1):
            for i in range(25):
                t=i/24;ty=y-7-math.sin(t*2.2)*13*(1-fl)+t*fl*15;L=22*(1-t)**.7+4+3*abs(math.sin(i*.52))
                for q in range(int(L)):d.p(x+s*(8+i),ty+q,'3a1d6e' if q>L-3 else '9a6bd1' if q<2 else '4d2a8a' if i%8==0 else '6a3fae')
            d.l(x+s*32,y-7-math.sin(2.2)*13*(1-fl)+fl*15,x+s*34,y-12-math.sin(2.2)*13*(1-fl)+fl*15,2,'f6f0ff')
        d.e(x,y+7,10,12,('3a1d6e','6a3fae','a884e0'));d.r(x-6,y+8,13,4,'181425');d.r(x-5,y+9,11,2,'ffffff')
        for s in(-1,1):d.l(x+s*4,y+18,x+s*5,y+22,2,'3a1d6e')
        d.e(x,y-6,11,9,('3a1d6e','6a3fae','a884e0'))
        for s in(-1,1):
            for t in range(9):d.r(x+s*8-(t//2)-(s<0),y-20+t,max(1,t//2+1)+1,1,'6a3fae' if t>1 else '3a1d6e')
            d.p(x+s*8,y-14,'e8709a')
        d.e(x,y-11,11,5,('5a6988','8b9bb4','e0e8f0'),lambda X,Y:Y<=y-9);d.r(x-11,y-9,23,2,'3a4466');d.r(x-1,y-15,3,7,'fee761');d.r(x-10,y+1,21,3,'c8283a');d.l(x-9,y+3,x-14,y+10+f%2,3,'9e2835')
        for s in(-1,1):d.r(x+s*5-1,y-6,4,3,'fee761');d.r(x+s*5+(0 if s>0 else 1),y-6,2,3,'e43b44')
        d.r(x-3,y-1,7,2,'2a1450');d.r(x-3,y-1,2,3,'ffffff');d.r(x+2,y-1,2,3,'ffffff')
    if k=='C':                                        # แชมป์กระต่ายคูณ: ตัวขาว นวมแดง เข็มขัดแชมป์ เครื่องหมายคูณ
        b=min(bob,20);W3=('c0a8c0','ffffff','ffffff');up=-4 if hot else 0;y=ft-19+b+up
        st=[0,3,4,0,-3,-4][f] if anim=='walk' else 0
        for s in(-1,1):d.e(x+s*8+st*s*.5,ft-3+(up if hot else 0),6,3.4,W3);d.r(x+s*8-2+int(st*s*.5),ft-3+(up if hot else 0),4,2,'f6a5b8')
        d.e(x,y+4,14,13,W3);d.r(x-13,y+9,27,5,'b86f1a');d.r(x-13,y+9,27,3,'fec93a');d.e(x,y+11,5,4,('c47b22','fee761','fff8d0'));d.r(x-1,y+9,2,4,'e43b44')
        for q in range(-4,5):
            for w in(0,1):d.p(x+q+w,y+1+q,'c0309a');d.p(x-q+w,y+1+q,'c0309a')
        hy=y-13;ear={'idle':[0,.05,.1,.05],'walk':[0,.15,.3,.3,.15,0],'attack':[.5,.7,-.1,.3],'hurt':[.6,.4],'death':[.8,1.1,1.3,1.4]}[anim][f]
        for s in(-1,1):
            for t in range(17):
                a=s*(.18+ear*.8*(t/17));X,Y=x+s*5+math.sin(a)*t,hy-6-math.cos(a)*t
                w=3 if 2<t<14 else 2;d.r(round(X)-w//2-1,round(Y),w+2,1,'ffffff');3<t<14 and d.r(round(X)-1,round(Y),2,1,'f6a5b8')
        d.e(x,hy,12,10,W3);d.r(x-12,hy-6,25,3,'c8283a');d.l(x-11,hy-5,x-17,hy-1+f%2,2,'c8283a')
        EYE(d,x-6,hy-1,1);EYE(d,x+4,hy-1,1);d.r(x-9,hy+4,3,2,'f6a5b8');d.r(x+7,hy+4,3,2,'f6a5b8');d.r(x-1,hy+3,3,2,'e8709a');d.r(x-2,hy+6,5,1 if not hot else 2,'6a1a3a')
        for s in(-1,1):
            gx=x+s*(17 if not hot else (13 if s<0 else 25));gy=y+(3 if not hot else -3)+(f%2 if anim=='walk' else 0)
            if anim=='death':gy=min(ft-6,gy+4)
            d.l(x+s*11,y+2,gx-s*3,gy,4,'ffffff');d.e(gx,gy,6.4,6,('8a1430','e43b44','ff9a9a'));d.r(gx-s*5-1,gy+3,3,4,'fff4dc')
    if k=='D':                                        # ปูป้อมปราการ: หลังแบกหอคอยหิน ธง ก้ามยักษ์ เครื่องหมายหาร
        b=min(bob,8 if anim=='death' else 4);y=ft-14+b;R=('8a1a26','e43b44','ff8a6a')
        for s in(-1,1):
            for i in range(3):
                st=[0,2,3,0,-2,-3][(f+i*2)%6] if anim=='walk' else 0;lx=x+s*(12+i*4);d.l(lx,y+4,lx+s*(5+i)+st,ft-1,2,'c8283a' if i%2 else 'a01e30')
        S=('5a6988','8b9bb4','d8e0ec');y-=6
        d.r(x-13,y-22,27,22,S[1]);d.r(x+8,y-22,6,22,S[0]);d.r(x-13,y-22,3,22,S[2])
        for i in range(4):d.r(x-14+i*8,y-27,5,6,S[1] if i<3 else S[0]);d.r(x-14+i*8,y-27,5,1,S[2])
        for r,o in((0,0),(1,4),(2,0)):
            for i in range(4):d.r(x-12+i*7+o,y-19+r*5,1,4,S[0])
            d.r(x-13,y-15+r*5,27,1,S[0])
        d.r(x-6,y-20,13,11,'3a4466');d.r(x-4,y-15,9,2,'ffffff');d.r(x-1,y-19,3,2,'ffffff');d.r(x-1,y-12,3,2,'ffffff')
        d.r(x,y-36,1,10,'6a4a2a');w=f%2
        for i in range(8):d.r(x+1+i,y-36+(i//3+w)%2,1,5-i//3,'fec93a' if i%4 else 'e0902a')
        y+=6;d.e(x,y,19,9.5,R);d.r(x-13,y+5,27,2,'8a1a26')
        for s in(-1,1):
            d.l(x+s*6,y-7,x+s*6,y-11,2,'c8283a');d.e(x+s*6,y-12,3.4,3.4,('c8c0e0','ffffff','ffffff'));d.r(x+s*6-1,y-13,2,3,'181425');d.l(x+s*3,y-16,x+s*9,y-17,1,'181425') if atk else None
            cu={'idle':[0,1,1,0],'walk':[0,1,2,2,1,0],'attack':[-3,-6,7,3],'hurt':[3,2],'death':[4,8,11,12]}[anim][f]
            cx,cy=x+s*26,y-9+cu;d.l(x+s*16,y,cx-s*2,cy+4,4,'c8283a');d.e(cx,cy,7.5,7,R)
            op=0 if hot else 3
            for t in range(7):
                for q in range(max(1,op-t//2) if op else 1):d.im.putpixel((max(0,min(87,int(cx+q-op//2))),max(0,int(cy-7+t))),(0,0,0,0))
            d.p(cx-3,cy-3,'ffd8c8');d.p(cx-2,cy-4,'ffd8c8')
        d.r(x-4,y+1,9,2 if hot else 1,'5a0f1a')
        for s in(-1,1):d.r(x+s*10-1,y,3,2,'ffb09a')
    if k=='E':                                        # หมูป่าเขี้ยวทอง: หลังโก่งขนตั้ง เกราะไหล่ เขี้ยวทองโค้ง
        b=min(bob,12);y=ft-19+b;F=('4a2c22','7a4a30','b07a50');low=4 if atk and f<2 else 0
        for i,lx in enumerate((-19,-11,5,12)):
            st=[0,3,4,0,-3,-4][(f+i*3)%6] if anim=='walk' else 0;h=max(3,9-b//2);d.r(x+lx+st,ft-h,6,h,F[0] if i%2 else F[1]);d.r(x+lx+st,ft-2,6,2,'181425')
        d.e(x-5,y+2,21,13,F);d.e(x-3,y-3,16,11,F)
        for i in range(15):
            sx=x-22+i*2.4;sy=y+1-math.sin((i+2)/17*3.0)*17;L=6+(i%3)*2+(2 if hot else 0);d.l(sx,sy+3,sx-3-(2 if hot else 0),sy-L+3,2,'2a1812' if i%2 else '4a2c22')
        d.l(x-25,y,x-30,y-4-f%2,2,F[0]);d.r(x-32,y-6-f%2,3,3,'2a1812')
        d.e(x-4,y-1,8,8,('5a6988','8b9bb4','d8e0ec'));d.r(x-5,y-8,3,14,'5a6988')
        for q in((-8,-3),(1,-3),(-8,3),(1,3)):d.r(x+q[0],y+q[1],2,2,'fee761')
        hx_,hy=x+15,y+2+low;d.e(hx_,hy,12,11,F);d.e(hx_+8,hy+4,7,6,('b0705a','e8a088','ffd0b8'));d.r(hx_+9,hy+2,2,3,'6a2f2a');d.r(hx_+13,hy+2,2,3,'6a2f2a')
        for t in range(7):d.r(hx_-8+t//2,hy-15+t,max(1,t//2+2),1,F[1]);d.r(hx_+1+t//3,hy-15+t,max(1,t//2+2),1,F[1])
        EYE(d,hx_-3,hy-4,1);EYE(d,hx_+5,hy-4,1);d.p(hx_-2,hy-3,'e43b44');d.p(hx_+6,hy-3,'e43b44')
        for ox,s in((-1,-1),(13,1)):
            for t in range(10):X=hx_+ox+s*math.sin(t/9*1.7)*5;d.r(round(X)-1,hy+9-t,3 if t<6 else 2,1,'fec93a' if t%4 else 'fff4a0')
        d.r(hx_-2,hy+9,12,1,'3a1812')
        if hot:
            for i in range(4):d.r(x-30+i*3,ft-3-i%2*3,2,2,'e4d0a8')
    d.outline();return fade(d,anim,f)
def king(anim,f):                                     # ราชาสไลม์: ก้อนเจลสี่เหลี่ยมมน มงกุฎทับทิม ยิ้มร่าเริง (ตามภาพใหญ่ boss_w1)
    d=Pen(96,84);x,ft=48,80
    sx,sy,lift={'idle':[(0,0,0),(1,-1,0),(1.6,-2,0),(.8,-1,0)],'walk':[(2,-3,0),(0,0,0),(-2,3,0),(-2.4,4,0),(0,0,0),(2,-3,0)],'attack':[(3,-5,0),(6,-10,0),(-5,8,0),(8,-13,0)],'hurt':[(3,-4,0),(1.4,-2,0)],'death':[(5,-8,0),(9,-18,0),(12,-28,0),(14,-36,0)]}[anim][f]
    if anim=='hurt':x-=3-f
    w=30+sx;h=50+sy;t=ft-h;D,M,L,LL='14642a','2fae3a','6fe04a','d8ff9a'
    for y in range(int(t),ft):
        v=(y-t)/h;r=1-(max(0,.34-v)/.34)**2.3*.42-(max(0,v-.88)/.12)**2*.1;ww=int(w*r)
        for i in range(-ww,ww+1):
            u=i/w;e=ww-abs(i);c=M
            if y>=ft-3 or e<2 and v>.3:c=D
            elif e<4 and v>.25 or v>.86:c='1f8a34'
            elif v<.12 or (u<-.15 and v<.45 and abs(u)<.8 and (u+.45)**2*5+(v-.25)**2*9<.38):c=L
            elif v>.55 and ((u*1.2)**2+((v-.8)*2)**2)<.36:c='4fd040'
            d.p(x+i,y,c)
    d.e(x-w*.55,t+h*.24,4.4,3.2,(LL,'ffffff','ffffff'));d.r(int(x-w*.36),int(t+h*.17),3,2,LL);d.e(x+w*.62,t+h*.3,2.6,4,(L,LL,LL))
    for ax,ay,r in((-.6,.72,2.2),(.55,.66,2.8),(.15,.86,1.8),(-.25,.62,1.5),(.72,.84,1.4)):
        q=(ay*10+f*.7)%3*.02;d.e(x+w*ax,t+h*(ay-q),r,r,(L,L,LL))
    ey=int(t+h*.36)
    for s in(-1,1):
        X=x+s*9-2
        if anim in('hurt','death'):d.l(X-1,ey+1,X+4,ey+5,1,'181425');d.l(X+4,ey+1,X-1,ey+5,1,'181425')
        else:
            d.r(X,ey,5,8,'181425');d.r(X+1,ey-1,3,10,'181425');d.r(X+1,ey,2,3,'ffffff');d.p(X+3,ey+6,'6fe04a')
            if anim=='attack':d.l(X-2 if s<0 else X+6,ey-5,X+5 if s<0 else X-1,ey-2,2,'14642a')
        d.r(x+s*17-2,ey+7,4,2,'ff9a9a')
    if anim=='attack' and f in(2,3):d.e(x,ey+12,7,5,('6a1a2a','9e2835','9e2835'));d.r(x-3,ey+14,7,2,'ff8a9a')
    else:d.r(x-5,ey+9,11,2,'6a1a2a');d.r(x-4,ey+11,9,2,'9e2835');d.r(x-2,ey+12,5,1,'ff8a9a')
    # มงกุฎ
    cy=int(t)+4;cx=x;tilt={'death':[0,3,6,8]}.get(anim,[0]*6)[f]
    d.e(cx+tilt,cy+1,19,4,('a8601a','a8601a','c47b22'))
    for i in range(5):
        X=cx+tilt+(i-2)*9;hh=(13,11,15,11,13)[i]
        for q in range(hh):ww=max(1,int((1-q/hh)*5));d.r(X-ww,cy-q-1,ww*2,1,'feae34' if q%5 else 'e8952a');d.p(X-ww,cy-q-1,'fff4a0')
        d.e(X,cy-hh-2,2.2,2.2,('c47b22','fee761','ffffff'))
    d.r(cx+tilt-19,cy-3,39,5,'feae34');d.r(cx+tilt-19,cy+1,39,2,'c47b22');d.r(cx+tilt-19,cy-3,39,1,'fff4a0')
    d.e(cx+tilt,cy-3,4,5,('8a1430','e43b44','ff9a9a'))
    for s in(-1,1):d.r(cx+tilt+s*11-1,cy-2,3,3,'4fb7f0');d.p(cx+tilt+s*11-1,cy-2,'ffffff')
    d.outline();return fade(d,anim,f)
if __name__=='__main__':
    sheet('ABCDE',20,88,66,lambda k:[mini(k,a,f) for a,c in MON_ANIMS for f in range(c)],'field_bosses.png')
    sheet([0],20,96,84,lambda k:[king(a,f) for a,c in MON_ANIMS for f in range(c)],'king_slime.png')
