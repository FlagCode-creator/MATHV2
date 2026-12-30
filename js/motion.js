/* Math Quest V2 — ความลื่นของภาพบนแผนที่: กล้อง จังหวะ ยืด/ยุบ แรงกระแทก อนุภาค และแสงของท่า
   ทุกอย่างในไฟล์นี้เป็นเรื่อง "ภาพ" เท่านั้น ไม่เปลี่ยนตำแหน่งจริง ระยะโดน หรือความเสียหาย
   ภาพพิกเซลถูกขยายแบบคมไว้ก่อน (up_) แล้วค่อยหมุน/ยืดแบบนุ่ม → ขยับละเอียดกว่า 1 พิกเซลได้โดยภาพไม่เบลอ */

const REDUCED_=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches);
const snap_=v=>{const P=X&&X.px||2;return Math.round(v*P)/P};   // ปัดตามจุดจริงบนจอ (ละเอียดกว่าพิกเซลเกม)
const ease_={out:k=>1-(1-k)**3,in:k=>k*k*k,io:k=>k*k*(3-2*k),back:k=>1+2.7*(k-1)**3+1.7*(k-1)**2};
const k01_=(v,a,b)=>b<=a?(v>=b?1:0):clamp((v-a)/(b-a),0,1);
const toward_=(dt,rate)=>1-Math.exp(-dt*rate);   // ก้าวเข้าใกล้เป้าหมาย เท่ากันทุกอัตราเฟรม

/* ---------------- กล้อง: ตามแบบนุ่ม + สั่นตอนกระแทก ---------------- */
function camFollow_(eye,now){
  const C=X.cam,dt=clamp((now-(X.camAt||now))/1000,0,0.05);X.camAt=now;
  if(!C||X.look||REDUCED_||Math.hypot(C.fx-eye.fx,C.fy-eye.fy)>7)return X.cam={fx:eye.fx,fy:eye.fy};
  const k=toward_(dt,11);C.fx+=(eye.fx-C.fx)*k;C.fy+=(eye.fy-C.fy)*k;return C;
}
function shake_(px,ms){if(!X||REDUCED_)return;const now=performance.now();if(X.shake&&now<X.shake.t0+X.shake.ms&&X.shake.px>px)return;X.shake={t0:now,px,ms:ms||220}}
function shakeOff_(now){const s=X.shake;if(!s)return [0,0];const k=(now-s.t0)/s.ms;if(k>=1||k<0){if(k>=1)X.shake=null;return [0,0]}
  const a=s.px*(1-k)**2;return [Math.sin(now*0.071)*a,Math.cos(now*0.093)*a*0.7]}
// หยุดภาพเสี้ยววินาทีตอนโดน → รู้สึกมีแรง (ลูปหลักใน explore.js อ่านค่านี้)
function hitStop_(ms){if(!X||REDUCED_||!X.running)return;const now=performance.now();if(X.stopUntil>now){X.stopUntil=Math.max(X.stopUntil,now+ms);return}X.stopAt=now;X.stopUntil=now+ms}
function stopped_(now){
  if(!X.stopUntil)return false;if(now<X.stopUntil)return true;
  const d=X.stopUntil-X.stopAt,p=X.p;if(p.swingUntil>X.stopAt){p.swingAt+=d;p.swingUntil+=d}if(p.pendingHit){p.pendingHit.at+=d;p.pendingHit.until+=d}X.stopUntil=0;return false;
}

/* ---------------- ภาพขยายล่วงหน้า ---------------- */
const UP_=new WeakMap();
function up_(img,k=4){
  let u=UP_.get(img);if(u)return u;const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
  u=document.createElement("canvas");u.width=w*k;u.height=h*k;const c=u.getContext("2d");c.imageSmoothingEnabled=false;c.drawImage(img,0,0,w*k,h*k);u.k=k;UP_.set(img,u);return u;
}
// เงาสีขาวของทั้งแผ่น (ทำครั้งเดียวต่อแผ่น)
function white_(u){
  if(u.white)return u.white;const t=u.white=document.createElement("canvas");t.width=u.width;t.height=u.height;const q=t.getContext("2d");
  q.drawImage(u,0,0);q.globalCompositeOperation="source-in";q.fillStyle="#fff";q.fillRect(0,0,t.width,t.height);return t;
}
// วาดช่องหนึ่งของแผ่นภาพ โดยจุด (0,0) คือกลางเท้า · white = ทับด้วยเงาสีขาว (0–1)
function cel_(c,u,sx,sy,w,h,cx,foot,white){
  const k=u.k,put=im=>c.drawImage(im,sx*k,sy*k,w*k,h*k,-cx,-foot-1,w,h);c.imageSmoothingEnabled=true;c.imageSmoothingQuality="low";put(u);
  if(white>0){const a=c.globalAlpha;c.globalAlpha=a*white;put(white_(u));c.globalAlpha=a}
}

/* ---------------- ท่าทางต่อเนื่องของแต่ละตัว ----------------
   sq = สปริงยืด(+)/ยุบ(−) · fs = หันหน้า (−1…1) · amt = เดินอยู่แค่ไหน · ph = รอบก้าว · tilt = เอียงจากแรงกระแทก */
function pose_(ent,now,face){
  const s=ent._m||(ent._m={sq:0,sv:0,fs:face,amt:0,ph:0,tilt:0,h:0,lt:now}),dt=clamp((now-s.lt)/1000,0,0.05);s.lt=now;s.dt=dt;
  for(let i=0;i<2;i++){s.sv+=(-460*s.sq-20*s.sv)*dt/2;s.sq+=s.sv*dt/2}
  s.fs+=(face-s.fs)*toward_(dt,24);s.tilt+=(0-s.tilt)*toward_(dt,11);return s;
}
function kick_(ent,v){if(ent&&ent._m&&!REDUCED_)ent._m.sv+=v}
const flipX_=s=>Math.abs(s.fs)<0.18?(s.fs<0?-0.18:0.18):s.fs;
// ตำแหน่งที่วาดไถลตามหลังตำแหน่งจริง (กระเด็น/พุ่ง) → ไม่วาร์ป
function slide_(ent,dxPx,dyPx,ms){ent._sl={x:dxPx,y:dyPx,t0:performance.now(),ms:ms||130}}
function slideOff_(ent,now){const q=ent._sl;if(!q)return [0,0];const k=(now-q.t0)/q.ms;if(k>=1){ent._sl=null;return [0,0]}const r=1-ease_.out(Math.max(0,k));return [q.x*r,q.y*r]}

/* ---------------- ตัวผู้เล่น ---------------- */
// เวลาในท่า → เฟรม: ง้าง 0–3 แล้วค้าง · ฟาด 4 · โดน 5 · ตามแรง 6–8 · คืนท่า 9
function attackFrame_(t,hitAt,every){
  if(t<hitAt){const u=t/hitAt;return u<0.7?Math.min(3,Math.floor(4*ease_.out(u/0.7))):4}
  const r=(t-hitAt)/Math.max(1,every-hitAt);return r<0.14?5:r<0.32?6:r<0.58?7:r<0.82?8:9;
}
const SLASH_COL={student_m:["#fff7d0","#fee08b"],student_f:["#fff7d0","#fee08b"],warrior_r:["#fff3b0","#ff9a3c"],ninja_r:["#ffffff","#ff9aa8"],prince:["#ffffff","#a8c4ff"]};
function drawHeroSprite_(c,dir,fx,fy,camX,camY,ent,now){
  const A=HERO_ATLAS,moving=!!(ent&&(ent.moving||ent.t<1)),swinging=ent&&ent.swingUntil>now&&now>=(ent.swingAt||0);
  const view=swinging?0:dir==="down"?1:dir==="up"?2:0,key=heroKey(save&&save.avatar),img=heroRow_(save&&save.avatar,save&&save.outfit,view);if(!img)return false;   // ฟันดาบใช้ภาพหันข้างเสมอ
  if(swinging&&ent.swingFace)ent._face=ent.swingFace;   // ระหว่างฟันไม่หันตาม → ภาพกับจุดที่โดนอยู่ข้างเดียวกัน
  else if(dir==="left"||dir==="right")ent._face=dir;
  const face=(ent._face||"right")==="left"?-1:1,s=pose_(ent,now,face),v=moving?Math.min(1,ent.vx==null?1:Math.hypot(ent.vx,ent.vy)/PLAYER_SPEED):0;
  if(s.was&&!moving)s.sv-=1.6;else if(!s.was&&moving)s.sv+=1.4;s.was=moving;
  s.amt+=(v-s.amt)*toward_(s.dt,16);s.ph=moving?(s.ph+v*PLAYER_SPEED*TS*s.dt/46)%1:s.amt<0.06?0:s.ph;
  let col,rot=0,dx=0,sy=1+s.sq,lift=0;
  if(swinging){
    const every=ent.swingUntil-ent.swingAt,hit=ent.swingHit==null?every/2:ent.swingHit,t=now-ent.swingAt,shot=heroKit_(key).attack.type==="shot";
    col=A.anims.attack[0]+attackFrame_(t,hit,every);
    const w=ease_.out(k01_(t,0,hit*0.7))*(1-k01_(t,hit*0.7,hit)),f=ease_.out(k01_(t,hit*0.72,hit*1.05))*(1-ease_.io(k01_(t,hit*1.25,every)));   // w = ง้าง · f = พุ่งตามแรง
    dx=shot?-1.2*w-2*f:-1.6*w+3.4*f;rot=(shot?-0.05*f-0.03*w:-0.09*w+0.1*f);sy+=0.05*w-0.05*f;
  }else if(s.amt>0.12)col=A.anims.walk[0]+Math.floor(s.ph*A.anims.walk[1])%A.anims.walk[1];
  else col=now%3400<130?A.anims.blink[0]:A.anims.idle[0]+Math.floor(now/210)%A.anims.idle[1];
  lift=Math.abs(Math.sin(s.ph*Math.PI*2))*1.7*s.amt;sy+=0.03*Math.cos(s.ph*Math.PI*4+Math.PI)*s.amt+0.022*Math.sin(now/430)*(1-s.amt);
  rot+=0.075*s.amt*(ent.vx?clamp(ent.vx/PLAYER_SPEED,-1,1)*face:0)+s.tilt*face;
  const [ox,oy]=slideOff_(ent,now),x=snap_(fx*TS+8+ox-camX),y=snap_(fy*TS+TS+oy-camY),sh=1-lift*0.07;
  c.fillStyle="rgba(0,0,0,.26)";c.beginPath();c.ellipse(x,y-1,7*sh,2.3*sh,0,0,Math.PI*2);c.fill();
  c.save();c.translate(x+dx*face,y-lift);c.scale(view?1:flipX_(s),1);c.rotate(view?s.tilt*face:rot);c.scale(2-sy,sy);
  cel_(c,up_(img),col*A.w,0,A.w,A.h,A.cx,A.foot,X&&X.hurtAt?0.75*(1-k01_(now-X.hurtAt,0,140)):0);c.restore();
  if(swinging&&heroKit_(key).attack.type==="melee"&&ent.swingHit)drawSlash_(c,x,y,face,now-ent.swingAt,ent.swingHit,heroKit_(key).attack.box.x1,SLASH_COL[key]||["#ffffff","#a9d4ff"]);
  return true;
}
// แสงดาบรูปจันทร์เสี้ยว: หัวแสงกวาดนำ หางไล่ตาม · ปลายแสง = ระยะที่ฟันโดนจริง
function drawSlash_(c,x,y,face,t,hitAt,reach,[core,edge]){
  const t0=hitAt*0.72,sw=Math.max(80,hitAt*0.42),k=(t-t0)/sw;if(k<=0||t>t0+sw+120)return;
  const head=ease_.out(Math.min(1,k)),tail=ease_.io(k01_(t,t0+sw*0.45,t0+sw+120)),A0=2.05,A1=-0.72,R=reach-2,N=20;if(head-tail<0.02)return;
  const band=(w0,col,al)=>{c.beginPath();const p=[];for(let i=0;i<=N;i++){const s=i/N,a=A0+(A1-A0)*(tail+(head-tail)*s),w=w0*Math.sin(Math.PI*Math.min(1,s*0.62+0.02))*(s>0.9?0.35+6.5*(1-s):1);p.push([a,w]);c.lineTo(Math.cos(a)*R,-Math.sin(a)*R)}
    for(let i=N;i>=0;i--){const [a,w]=p[i];c.lineTo(Math.cos(a)*(R-w),-Math.sin(a)*(R-w))}c.closePath();c.globalAlpha=al;c.fillStyle=col;c.fill()};
  c.save();c.translate(x+SLASH_CX*face,y+SLASH_CY-2);c.scale(face,1);const f=1-tail*0.6;band(12,edge,0.35*f);band(7.5,edge,0.9*f);band(4,core,f);c.restore();
}

/* ---------------- มอนสเตอร์: กระโดด · บิน · เดิน ---------------- */
const MON_GAIT={fmA:"hop",fmC:"hop",fmF:"hop",fmF2:"hop",mbF:"hop",fmB:"fly",fmG:"fly",fmI:"fly",fmI2:"fly",mbG:"fly",mbI:"fly",mbA:"hop",mbC:"hop",king:"hop",mbB:"fly"};
const gait_=m=>MON_GAIT[m.tiny]||"walk",hopMs_=m=>m.mini?640:m.tiny==="fmC"?380:450;
// ความเร็วตามจังหวะกระโดด: แตะพื้นแทบหยุด ลอยแล้วพุ่ง (เฉลี่ยเท่าเดิม)
const hopPace_=ph=>ph<0.22?0.2:1.2256;
const hopH_=ph=>{const k=k01_(ph,0.22,1);return 4*k*(1-k)};
const STRIP_={};
function monStrip_(kind){
  if(STRIP_[kind])return STRIP_[kind];const F=FIELD_MON[kind],im=monSheet_(kind);if(!im.complete||!im.naturalWidth)return null;
  const [w,h,cx,foot]=monCell_(kind),cv=document.createElement("canvas");cv.width=im.naturalWidth;cv.height=h;cv.getContext("2d").drawImage(im,0,-F.row*h);
  return STRIP_[kind]={u:up_(cv,F.sheet?2:F.mini?3:4),w,h,cx,foot};
}
function drawTinyMon_(c,m,camX,camY,now){
  const kind=monKind_(m),F=monFrames_(kind),field=!!FIELD_MON[kind],frozen=m.frozenUntil>now,g=gait_(m),seed=(m.hx||m.x||0)*1.7;
  const A=m.act,K=FOE[m.tiny],wind=A&&K&&K.wind,s=pose_(m,now,m.flip?-1:1),base=monScale_(m);
  let anim=m.anim&&F[m.anim]?m.anim:"idle";const since=now-(m.animAt||now),dead=m.dead;
  let f,sx=1,sy=1+s.sq,dx=0,rot=s.tilt,white=m.flashUntil>now?0.7*(m.flashUntil-now)/140:0,lift=0,alpha=1;
  const go=anim==="walk"&&!frozen?1:0;s.amt+=(go-s.amt)*toward_(s.dt,12);
  if(dead){   // พองวาบขาว แล้วหดหาย
    const k=since/300;if(k>=1||k<0)return;anim=field?"hurt":"death";f=field?0:Math.min(F.death-1,Math.floor(k*F.death));
    const p=ease_.out(k01_(k,0,0.3)),q=ease_.in(k01_(k,0.3,1));sx=(1+0.35*p)*(1-q);sy=(1-0.3*p)*(1-q)+0.25*q*(1-q);lift=5*q;white=Math.max(0.35,1-k);
  }else if(frozen)f=0;
  else if(A){
    f=A.ms<wind*0.35?0:A.ms<wind?1:A.ms<wind+260?2:3;const k=A.ms/wind;
    if(k<1){sy-=0.17*ease_.out(k);if(k>0.6)dx=Math.sin(now/17)*0.9*(k-0.6)/0.4;if(A.id==="blink")alpha=Math.max(0.12,1-k)}
    else{if(!A.popped){A.popped=true;kick_(m,7)}if(A.id==="dash"&&A.left>0){sx=1.18;sy-=0.12}if(A.air){f=2;sy+=0.1}}
  }else if(anim==="hurt")f=Math.min(1,Math.floor(since/170));
  else if(anim==="attack01")f=Math.min(F.attack01-1,Math.floor(since/100));
  else if(field&&g==="hop"){anim="idle";f=0}
  else f=Math.floor(now/(go?72:g==="fly"?95:150)+seed)%F[anim];
  if(!dead&&!frozen){
    if(g==="hop"){
      const ph=go?m.hop||0:0,H=(m.mini?9:m.tiny==="fmC"?11:7)*(go?hopH_(ph):0);s.h+=(H-s.h)*toward_(s.dt,34);lift=s.h;
      if(go&&s.pp>0.7&&ph<0.3){s.sv-=4.2;if(m.mini)dust_(m.fx*TS+8,m.fy*TS+TS,3)}s.pp=ph;
      if(go&&ph<0.22)sy-=0.12*Math.sin(ph/0.22*Math.PI);else if(go)sy+=0.1*Math.cos(k01_(ph,0.22,1)*Math.PI*2)*0.8;
      if(!go&&!A)sy+=0.035*Math.sin(now/300+seed);
    }else if(g==="fly"){lift=2.2*Math.sin(now/290+seed);rot+=0.09*s.amt;sy+=0.02*Math.sin(now/145+seed)}
    else{s.ph=(s.ph+s.dt*(m.mini?2.4:3.4)*s.amt)%1;lift=Math.abs(Math.sin(s.ph*Math.PI*2))*1.1*s.amt;rot+=0.05*Math.sin(s.ph*Math.PI*2)*s.amt;sy+=0.028*Math.sin(now/360+seed)*(1-s.amt)}
  }
  if(A&&A.lift)lift+=A.lift;
  const body=monBody_(m),x=snap_(m.fx*TS+8-camX),y=snap_(m.fy*TS+TS-camY),sh=clamp(1-lift*(m.mini?0.012:0.035),0.5,1.1)*(dead?Math.max(0,sx):1);
  c.fillStyle="rgba(0,0,0,.28)";c.beginPath();c.ellipse(x,y-1,Math.min(m.king?30:m.mini?20:12,body[0])*sh,2.4*base*sh*(m.mini?1.5:1),0,0,Math.PI*2);c.fill();
  if(m.night){c.globalCompositeOperation="lighter";const q=c.createRadialGradient(x,y-10,0,x,y-10,18);q.addColorStop(0,`rgba(255,60,60,${0.26+0.06*Math.sin(now/260)})`);q.addColorStop(1,"rgba(255,60,60,0)");c.fillStyle=q;c.fillRect(x-18,y-28,36,36);c.globalCompositeOperation="source-over"}
  const S=field?monStrip_(kind):null,img=field?null:tinyTinted_(kind,anim,m.hue||0);if(field?!S:!(img.width||img.naturalWidth))return;
  c.save();c.globalAlpha=alpha;c.translate(x+dx,y-lift);c.scale(flipX_(s)*base,base);c.rotate(m.flip?-rot:rot);c.scale(sx*(2-Math.max(0.5,Math.min(1.5,sy))||1),Math.max(0.05,sy));
  if(field)cel_(c,S.u,(FIELD_COL[anim]+f)*S.w,0,S.w,S.h,S.cx,S.foot,white);else cel_(c,up_(img,3),f*100,0,100,100,TINY_CX,TINY_FOOT,white);
  c.restore();
  if(dead)return;
  if(s.ice&&!frozen)puffs_(m.fx*TS+8,m.fy*TS+TS-body[1]*0.5,{n:16,speed:95,cols:["#ffffff","#c8fbff","#7dd3fc"],life:480,r:2.4,g:240,drag:1.4});   // น้ำแข็งแตก
  s.ice=frozen;
  if(frozen)drawIce_(c,x,y,body,k01_(now,m.statusAt||0,(m.statusAt||0)+160),m.frozenUntil-now);else if(m.burnUntil>now)burnParts_(m,s.dt);
}
// ผลึกน้ำแข็งหุ้มตัว: โตขึ้นจากพื้น มีเหลี่ยมและแสงวาบ · ใกล้ละลายจะสั่น
function drawIce_(c,x,y,[bw,bh],grow,left){
  const g=ease_.back(clamp(grow,0,1)),w=bw+3,h=bh+5,sh=left<500?Math.sin(left/14)*0.8:0,P=(col,a,pts)=>{c.globalAlpha=a;c.fillStyle=col;c.beginPath();pts.forEach(([u,v])=>c.lineTo(u*w,-v*h));c.closePath();c.fill()};
  c.save();c.translate(x+sh,y);c.scale(1,Math.max(0.05,g));
  P("#7dd3fc",0.5,[[-1,0],[-1.05,0.42],[-0.62,0.86],[-0.1,1.02],[0.55,0.88],[1.05,0.5],[0.98,0]]);
  P("#38bdf8",0.4,[[0.98,0],[1.05,0.5],[0.55,0.88],[0.42,0.4],[0.5,0]]);P("#e0fbff",0.5,[[-1.05,0.42],[-0.62,0.86],[-0.1,1.02],[-0.4,0.55]]);
  P("#ffffff",0.85,[[-0.8,0.3],[-0.62,0.62],[-0.52,0.62],[-0.7,0.28]]);
  for(const [a,t,b] of[[-1.2,0.45,-0.7],[0.75,0.5,1.25]]){P("#7dd3fc",0.9,[[a,0],[(a+b)/2,t],[b,0]]);P("#ffffff",0.6,[[a,0],[(a+b)/2,t],[(a+b)/2,0]])}
  c.restore();
}
function burnParts_(m,dt){const b=monBody_(m);if(Math.random()<dt*24)part_({x:m.fx*TS+8+(Math.random()*2-1)*b[0],y:m.fy*TS+TS-Math.random()*b[1]*0.6,vx:0,vy:-24-Math.random()*22,life:340+Math.random()*220,r:2.6,cols:FIRE_COL,glow:true})}

/* ---------------- อนุภาค (พิกัดโลก px) ---------------- */
const FIRE_COL=["#ffe37a","#ff9a2e","#ea4a25","#8a2230"],PARTS_MAX=280;
function part_(o){if(!X||X.avgDt>26&&Math.random()<0.5)return;   // เครื่องช้า → ลดอนุภาคลงครึ่งหนึ่ง
  const P=X.parts=X.parts||[];if(P.length>=PARTS_MAX)P.shift();P.push({t:0,vx:0,vy:0,g:0,drag:2.5,life:400,r:2,...o})}
// ระเบิดอนุภาค: n ชิ้น · ang/spread = ทิศและความกว้าง (rad) · shape: dot | streak | leaf
function puffs_(x,y,{n=8,speed=70,ang=0,spread=Math.PI*2,flat=1,cols=["#fff"],life=380,r=2,g=0,drag=4,shape="dot",glow}={}){
  for(let i=0;i<n;i++){const a=ang+(Math.random()-0.5)*spread,v=speed*(0.45+Math.random()*0.75);part_({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*flat,g,drag,life:life*(0.65+Math.random()*0.6),r:r*(0.7+Math.random()*0.6),cols,shape,glow})}
}
function drawParts_(c,camX,camY,dt){
  if(!X.parts||!X.parts.length)return;const s=dt/1000;
  X.parts=X.parts.filter(p=>(p.t+=dt)<p.life);
  X.parts.forEach(p=>{const d=Math.exp(-p.drag*s);p.vx*=d;p.vy=p.vy*d+p.g*s;p.x+=p.vx*s;p.y+=p.vy*s;
    const k=p.t/p.life,x=p.x-camX,y=p.y-camY,r=p.r*(1-k*k);c.globalAlpha=k<0.6?1:1-(k-0.6)/0.4;c.fillStyle=c.strokeStyle=p.cols[Math.min(p.cols.length-1,Math.floor(k*p.cols.length))];
    if(p.shape==="streak"){const v=Math.hypot(p.vx,p.vy)||1,l=Math.min(9,2+v*0.06)*(1-k*0.5);c.lineWidth=Math.max(0.5,r*0.75);c.lineCap="round";c.beginPath();c.moveTo(x,y);c.lineTo(x-p.vx/v*l,y-p.vy/v*l);c.stroke()}
    else{if(p.glow){const a=c.globalAlpha;c.globalAlpha=a*0.28;c.beginPath();c.arc(x,y,r*2,0,Math.PI*2);c.fill();c.globalAlpha=a}c.beginPath();c.arc(x,y,Math.max(0.3,r),0,Math.PI*2);c.fill()}});
  c.globalAlpha=1;
}
// โดนตี: ประกายพุ่งตามแรง + แฉกวาบ
function impact_(x,y,dx,dy,big){
  puffs_(x,y,{n:big?13:7,speed:big?170:125,ang:Math.atan2(dy,dx),spread:1.7,cols:["#ffffff","#fee761","#feae34"],life:260,r:1.7,drag:6,shape:"streak"});
  (X.stars=X.stars||[]).push({x,y,t0:performance.now(),r:big?15:10,a:Math.random()*0.8});
}
function drawStars_(c,camX,camY,now){
  if(!X.stars||!X.stars.length)return;X.stars=X.stars.filter(q=>now-q.t0<150);
  X.stars.forEach(q=>{const k=clamp((now-q.t0)/150,0,1),r=q.r*(0.5+0.7*ease_.out(k)),w=q.r*0.3*(1-k);c.save();c.translate(q.x-camX,q.y-camY);c.rotate(q.a);c.fillStyle="#fff";c.beginPath();
    for(let i=0;i<8;i++){const a=i*Math.PI/4,d=i%2?w:r*(i%4?0.62:1);c.lineTo(Math.cos(a)*d,Math.sin(a)*d)}c.closePath();c.fill();c.restore()});
}
function glow_(c,x,y,r,col,a){c.save();c.globalCompositeOperation="lighter";c.globalAlpha=a==null?0.5:a;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}

/* ---------------- วงเวท กระสุน ดาวตก เงาพุ่ง ---------------- */
const RING_FX={compass:{cols:["#ffffff","#fee761","#feae34"]},gold:{cols:["#fff7d0","#fee761","#feae34"]},ice:{cols:["#ffffff","#c8fbff","#38bdf8"]},light:{cols:["#ffffff","#ffd1e8","#ff77a8"],g:-40},mark:null};
function ringBurst_(kind,x,y,r){const o=RING_FX[kind];if(!o)return;puffs_(x,y,{n:20,speed:r*3.4,flat:0.72,cols:o.cols,life:520,r:2.1,drag:4.2,g:o.g||0,glow:kind!=="ice"})}
function drawRing_(c,q,camX,camY,now){
  const k=clamp((now-q.t0)/q.ms,0,1),[a,b]=q.col||RING_COL[q.kind],e=ease_.out(k),x=q.x-camX,y=q.y-camY,fade=1-ease_.in(k);
  const oval=(r,w,col,al,dash)=>{c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.beginPath();c.arc(0,0,Math.max(0.1,r),0,Math.PI*2);c.stroke()};
  c.save();c.translate(x,y);c.scale(1,0.72);
  if(q.kind==="mark"){   // จุดที่ดาวจะตก: วงบีบเข้าหาเป้า
    c.globalAlpha=0.16+0.14*k;c.fillStyle=a;c.beginPath();c.arc(0,0,q.r,0,Math.PI*2);c.fill();c.save();c.rotate(now/300);oval(q.r,1.6,a,0.95,[6,4]);c.restore();oval(q.r*(1.7-0.7*e),1.2,b,k);c.restore();return}
  const r=q.r*(0.3+0.7*e);
  c.globalAlpha=0.32*(1-k);c.fillStyle=b;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
  oval(r,1+6*(1-k),a,0.9*fade);oval(r*0.97,0.6+2.4*(1-k),b,fade);oval(r*(0.55+0.2*e),0.5+1.6*(1-k),b,0.55*fade);
  if(q.kind==="compass"){c.rotate(e*Math.PI*1.6);c.globalAlpha=fade;for(let i=0;i<24;i++){c.save();c.rotate(i*Math.PI/12);c.fillStyle="#fff";c.fillRect(r*(i%6?0.88:0.78),-0.5,r*(i%6?0.08:0.18),1);c.restore()}
    for(const [t,col] of[[0,"#ffffff"],[0.55,"#c0cbdc"]]){c.save();c.rotate(t);c.fillStyle=col;c.beginPath();c.moveTo(0,-2);c.lineTo(r*0.96,0);c.lineTo(0,2);c.closePath();c.fill();c.restore()}}
  c.restore();
  if(q.kind==="ice"){const g=k<0.35?ease_.back(k/0.35):k>0.7?1-ease_.in((k-0.7)/0.3):1;c.save();c.globalAlpha=0.95;   // ผลึกงอกจากพื้น
    for(let i=0;i<13;i++){const an=i*2.4,d=q.r*(0.25+0.7*((i*0.37)%1)),px=x+Math.cos(an)*d,py=y+Math.sin(an)*d*0.72,h=(9+i%4*3)*g*k01_(k*3.2,(i%5)*0.12,1),w=2.6;if(h<0.5)continue;
      c.fillStyle="#38bdf8";c.beginPath();c.moveTo(px-w,py);c.lineTo(px-0.4,py-h);c.lineTo(px+w,py);c.closePath();c.fill();c.fillStyle="#e0fbff";c.beginPath();c.moveTo(px-w,py);c.lineTo(px-0.4,py-h);c.lineTo(px-0.2,py);c.closePath();c.fill()}c.restore()}
  if(q.kind==="light"&&!q.col){const g=c.createLinearGradient(0,y-46,0,y+4);g.addColorStop(0,"rgba(255,209,232,0)");g.addColorStop(1,"rgba(255,170,210,.75)");c.save();c.globalCompositeOperation="lighter";c.globalAlpha=0.7*fade;c.fillStyle=g;const w=16*(1-0.5*k);c.fillRect(x-w/2,y-46,w,50);c.restore()}
}
const SHOT_COL={orb:["#68429e","#c86be8","#f7dcff"],water:["#0f6fb8","#2ce8f5","#e8ffff"],star:["#b55088","#ff77a8","#fff7c8"]};
function drawShot_(c,s,camX,camY,now,dt){
  const x=s.x-camX,y=s.y-camY,q=SHOT_COL[s.kind],back=(n,r,cols,glow)=>{if(dt>0&&Math.random()<dt/16*n)part_({x:s.x-s.dx*4+(Math.random()-0.5)*3,y:s.y-s.dy*4+(Math.random()-0.5)*3,vx:-s.dx*22+(Math.random()-0.5)*18,vy:-s.dy*22+(Math.random()-0.5)*18,life:300,r,cols,glow})};
  if(q){
    const p=1+0.12*Math.sin(now/55);back(0.8,2,[q[2],q[1],q[0]],true);glow_(c,x,y,13,q[1],0.55);
    c.save();c.translate(x,y);
    if(s.kind==="star"){c.rotate(now/130);const st=(R,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,d=i%2?R*0.45:R;c.lineTo(Math.cos(a)*d,Math.sin(a)*d)}c.closePath();c.fill()};st(6.2*p,q[0]);st(5*p,q[1]);st(2.6*p,q[2])}
    else{c.rotate(Math.atan2(s.dy,s.dx));const dr=(R,col,l)=>{c.fillStyle=col;c.beginPath();c.arc(0,0,R,-Math.PI/2,Math.PI/2);c.quadraticCurveTo(-R*0.6,R,-R*l,0);c.quadraticCurveTo(-R*0.6,-R,0,-R);c.fill()};dr(4.6*p,q[0],3.2);dr(3.7*p,q[1],2.8);dr(1.9*p,q[2],1.4)}   // หยดมีหาง
    c.restore();return}
  c.save();c.translate(x,y);c.rotate(Math.atan2(s.dy,s.dx));
  if(s.kind==="wave"){
    for(let i=0;i<2;i++){const o=(Math.random()*2-1)*13;if(dt>0&&Math.random()<dt/20)part_({x:s.x-s.dy*o-s.dx*7,y:s.y+s.dx*o-s.dy*7,vx:-s.dx*46,vy:-s.dy*46,life:280,r:1.5,cols:["#ffffff","#8fd8ff","#4fb7f0"],shape:"streak"})}const m=(R,w,col,a)=>{c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.moveTo(-R*0.5,-R);c.quadraticCurveTo(R*0.62,0,-R*0.5,R);c.quadraticCurveTo(R*0.62-w,0,-R*0.5,-R);c.fill()};
    c.translate(-1,0);m(16,17,"#2f8fd8",0.4);m(14.5,12,"#4fb7f0",0.95);m(12.5,6,"#ffffff",1)}
  else{const big=s.kind==="bolt",L=s.pierce?30:18,g=c.createLinearGradient(-L,0,0,0);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(1,s.pierce?"rgba(254,231,97,.9)":"rgba(255,255,255,.7)");c.fillStyle=g;c.beginPath();c.moveTo(-L,0);c.lineTo(0,-1.6);c.lineTo(0,1.6);c.fill();if(s.pierce)back(0.5,1.6,["#fff","#fee761"],true);
    c.fillStyle=big?"#8b9bb4":"#b86f50";c.fillRect(-9,-0.8,12,big?2:1.4);c.fillStyle="#fff";c.beginPath();c.moveTo(2,-2.4);c.lineTo(7,0);c.lineTo(2,2.4);c.fill();c.fillRect(-10,-2.2,3,1.2);c.fillRect(-10,1,3,1.2)}
  c.restore();
}
function drawMoves_(c,camX,camY,now){
  const dt=clamp(now-(X.moveAt||now),0,50);X.moveAt=now;if(dt)X.avgDt=(X.avgDt||16)*0.95+dt*0.05;
  if(X.ghosts&&X.ghosts.length){const row=heroRow_(save.avatar,save.outfit),A=HERO_ATLAS;
    X.ghosts=X.ghosts.filter(g=>{const k=(now-g.t0)/300;if(k>=1)return false;if(k<0||!row)return true;
      c.save();c.globalAlpha=0.55*(1-k)**1.5;c.translate(snap_(g.fx*TS+8-camX),snap_(g.fy*TS+TS-camY));c.scale((X.p._face==="left"?-1:1)*(1+k*0.12),1-k*0.08);cel_(c,up_(row),(A.anims.attack[0]+5)*A.w,0,A.w,A.h,A.cx,A.foot,0.45);c.restore();return true})}
  if(X.meteors&&X.meteors.length){X.meteors=X.meteors.filter(q=>now-q.t0<q.ms);X.meteors.forEach(q=>{
    const k=clamp((now-q.t0)/q.ms,0,1),e=k*k,wx=q.x+(1-e)*78,wy=q.y-8-(1-e)*150,x=wx-camX,y=wy-camY,a=Math.atan2(150,-78);
    for(let i=0;i<3;i++)if(dt>0)part_({x:wx+(Math.random()-0.5)*8,y:wy+(Math.random()-0.5)*8,vx:40+Math.random()*30,vy:-60-Math.random()*40,life:360,r:3.4,cols:FIRE_COL,glow:true});
    glow_(c,x,y,30,"#ff8a3c",0.7);c.save();c.translate(x,y);c.rotate(a);const tail=(R,L,col)=>{c.fillStyle=col;c.beginPath();c.arc(0,0,R,-Math.PI/2,Math.PI/2);c.quadraticCurveTo(-L*0.4,R,-L,0);c.quadraticCurveTo(-L*0.4,-R,0,-R);c.fill()};
    tail(9,50,"#e43b44");tail(7,36,"#feae34");tail(4.4,20,"#fff3b0");c.restore()})}
  (X.shots||[]).forEach(s=>drawShot_(c,s,camX,camY,now,dt));
  drawParts_(c,camX,camY,dt);drawStars_(c,camX,camY,now);
}
// ขอบจอแดงวาบตอนโดนตี
function hurtVignette_(c,vw,vh,now){
  const k=X.hurtAt?k01_(now-X.hurtAt,0,420):1;if(k>=1)return;const g=c.createRadialGradient(vw/2,vh/2,Math.min(vw,vh)*0.35,vw/2,vh/2,Math.max(vw,vh)*0.62);g.addColorStop(0,"rgba(228,40,60,0)");g.addColorStop(1,"rgba(228,40,60,.55)");c.globalAlpha=(1-k)**2;c.fillStyle=g;c.fillRect(0,0,vw,vh);c.globalAlpha=1;
}
