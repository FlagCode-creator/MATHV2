# สร้างไอคอนไอเทม (assets/packs/items.png: ช่อง 16x16 × 26 = วัตถุดิบ 14 + อัญมณี 4 สี × 3 ขั้น) และไอคอนปุ่ม bag / tonic / gem — วาดเองทั้งหมด
# รัน: python tools/make_items.py · ลำดับช่องตรงกับ i ใน js/items-core.js
import os
from PIL import Image
from make_sprites import OUT
from make_forest_sprites import Pen
ICONS=os.path.join(OUT,'..','icons')
def cell(f):
    d=Pen(16,16);f(d);d.outline();return d.im
def jelly(d):
    d.e(8,9,5.6,4.6,('2f8a3a','63c74d','b8f08a'));d.r(3,12,11,2,'2f8a3a');d.r(5,7,2,2,'ffffff');d.p(11,10,'b8f08a')
def wing(d):
    for i in range(11):
        h=[8,9,9,7,8,8,6,7,6,4,2][i];d.r(3+i,3+i//3,1,h,'68386c' if i%4 else '3f2a75')
    d.r(2,3,2,9,'8a5ab8');d.l(3,3,13,6,1,'b08ae0');d.p(3,2,'f6f0ff')
def fluff(d):
    for x,y,r in((5,9,3),(11,9,3),(8,6,3.4),(8,11,3)):d.e(x,y,r,r,('d8c8d8','ffffff','ffffff'))
    d.r(7,8,2,2,'ffd1e8');d.p(5,11,'d8c8d8');d.p(11,11,'d8c8d8')
def claw(d):
    d.e(7,9,5,4.6,('9e2835','e43b44','ff8a7a'));d.l(4,7,6,2,3,'e43b44');d.l(6,2,9,1,2,'e43b44');d.l(11,9,13,4,2,'c8283a')
    for x,y in((7,5),(8,5),(8,4),(9,5),(9,6),(10,6),(9,4),(10,5),(10,4)):d.im.putpixel((x,y),(0,0,0,0))
    d.r(3,12,5,2,'9e2835');d.p(4,7,'ffd0c8');d.p(5,6,'ffd0c8');d.p(5,3,'ff8a7a');d.p(8,7,'ffffff');d.p(10,8,'ffffff')
def tusk(d):
    for i in range(12):
        x=3+i*.85;y=12-(i*i)*.075;w=max(1,4-i//3);d.r(round(x),round(y)-w//2,2,w,'fff4dc');d.p(round(x),round(y)+w//2,'c8a878')
    d.r(2,10,3,4,'8a5a32')
def spore(d):
    for x,y,r in((5,10,2.6),(11,10,2.4),(8,5,2.8)):d.e(x,y,r,r,('5a7a3a','a4e07e','e8ffc8'))
    for x,y in((3,4),(13,5),(8,13)):d.p(x,y,'b8f08a')
def honey(d):
    d.r(4,5,8,9,'feae34');d.r(3,7,10,5,'feae34');d.r(4,12,8,2,'c47b22');d.r(5,7,2,4,'fff0a0');d.r(4,2,8,3,'b86f50');d.r(4,2,8,1,'e4a672');d.r(8,9,3,2,'fee761')
def tail(d):
    for i in range(11):
        w=[2,3,4,5,5,5,5,4,3,2,1][i];c='fff4dc' if i>6 else 'f0803a' if i%3 else 'd9602a';d.r(3+i-(w//2)+1,13-i-w//2+0,w,w,c)
def feather(d):
    for i in range(11):
        w=[1,2,4,5,5,5,4,4,3,2,1][i];d.r(3+i-w//2,12-i,w,2,'454da0' if i%3 else '7a84d8')
    d.l(2,14,12,3,1,'e0daf0')
def cap(d):
    d.e(8,8,6,5,('3f2a75','8a5ab8','c8a0f0'),lambda X,Y:Y<=9);d.r(3,9,11,1,'3f2a75');d.r(6,10,4,4,'e8dcc0');d.r(5,6,2,2,'b8f08a');d.r(10,7,2,1,'b8f08a');d.p(8,4,'b8f08a')
def shell(d):
    d.e(8,8,5.6,6,('0f4a4a','1f8a7a','7ae0c0'));d.r(8,2,1,12,'0a3030');d.r(4,7,3,1,'0f4a4a');d.r(10,7,3,1,'0f4a4a');d.p(5,5,'d8fff0')
def tag(d):
    for i in range(9):d.r(3+i//2,4+i,9-(0),1,'fee761')
    d.r(3,3,9,1,'fff4a0');d.r(5,5,2,2,'9e2835');d.l(6,11,12,7,1,'9e2835');d.r(7,8,1,1,'9e2835');d.r(11,10,1,1,'9e2835')
def wick(d):
    d.r(6,7,4,7,'e8dcc0');d.r(6,12,4,2,'b8a080');d.r(7,5,2,2,'3a2618');d.e(8,3.6,2,2.6,('f0803a','feae34','fff3b0'))
def night(d):
    for i in range(6):d.r(8-i,2+i,1+i*2-(i>0),1,'8a7af0' if i<3 else '5a5fc8')
    for i in range(7):d.r(3+i-(i>5),8+i,11-i*2 if i<5 else 1,1,'3a3f98')
    d.l(8,2,8,13,1,'c8c0ff');d.p(6,6,'ffffff');d.p(5,7,'e0daff')
GEM=[('8a1430','e43b44','ff9a9a'),('1a6a3a','38c060','b0ffb8'),('1a4a9a','38a0f0','c0f0ff'),('a86a10','fec020','fff8b0')]
def gem(cols,t):
    a,b,c=cols
    def f(d):
        if t==0:                                   # เม็ดกลมเล็ก
            d.e(8,8.5,4,4,(a,b,c));d.r(6,6,2,2,'ffffff')
        elif t==1:                                 # เหลี่ยมแปดด้าน
            for y,w in enumerate((6,8,10,10,10,8,6,4)):d.r(8-w//2,4+y,w,1,b if y<4 else a)
            d.r(5,5,3,3,c);d.r(8,4,3,1,c);d.p(5,5,'ffffff');d.p(6,5,'ffffff');d.r(9,8,2,2,b)
        else:                                      # เพชรใหญ่มีมงกุฎแสง
            for y,w in enumerate((8,10,12,12,10,8,6,4,2)):d.r(8-w//2,4+y,w,1,b if y<4 else a)
            d.l(4,7,8,12,1,c);d.r(5,4,3,3,c);d.r(9,5,2,2,c);d.p(5,4,'ffffff');d.p(6,4,'ffffff');d.p(5,5,'ffffff');d.r(9,8,2,2,b)
            for x,y in((2,2),(13,2),(8,1)):d.p(x,y,'fff8b0')
    return f
def bag(d):
    d.e(8,9.5,5.6,5,('6a3a20','a8693f','d49a60'));d.r(3,10,10,4,'8a5230');d.r(4,7,8,3,'c98a52');d.r(7,8,2,4,'fee761');d.r(6,2,4,1,'6a3a20');d.r(5,3,1,2,'6a3a20');d.r(10,3,1,2,'6a3a20')
def tonic(d):
    d.r(6,2,4,2,'8a5a32');d.r(6,4,4,2,'e0e8f0');d.e(8,10,5,4.5,('9e2835','f0603a','ffb35a'));d.r(5,8,2,2,'ffffff');d.l(7,9,9,12,1,'fff3b0');d.r(8,9,3,1,'fff3b0')
if __name__=='__main__':
    L=[jelly,wing,fluff,claw,tusk,spore,honey,tail,feather,cap,shell,tag,wick,night]+[gem(c,t) for c in GEM for t in range(3)]
    im=Image.new('RGBA',(16*len(L),16))
    for i,f in enumerate(L):im.paste(cell(f),(i*16,0))
    im.save(os.path.join(OUT,'items.png'),optimize=True);print('items.png',im.size)
    S=Image.open(os.path.join(ICONS,'potion.png')).size[0]
    for n,f in(('bag',bag),('tonic',tonic),('gem',gem(GEM[2],2))):cell(f).resize((S,S),0).save(os.path.join(ICONS,n+'.png'),optimize=True)
