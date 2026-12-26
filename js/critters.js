/* Math Quest V2 — สัตว์เลี้ยงและชาวบ้านเดินได้ 4 ทิศ (ภาพจากชุดฟรี ดู assets/packs/CREDITS.md)
   - ชาวบ้าน: Mana Seed Farmer (Seliel the Shaper) — ประกอบชั้นเสื้อผ้า + เปลี่ยนสีแล้ว เดินได้ 4 ทิศจริง
   - ไก่ ลูกเจี๊ยบ วัว: Farm RPG Tiny Asset Pack — เดินเล่นรอบ ๆ ไม่ขวางทาง */

const PACK_IMG={},PACK_VER={field_mons:3};   // แก้ภาพไหน เพิ่มเลขของภาพนั้น
function packImg_(name){if(!PACK_IMG[name]){const i=new Image();i.src="assets/packs/"+name+".png?v="+(PACK_VER[name]||1);PACK_IMG[name]=i}return PACK_IMG[name]}

/* ---- ชาวบ้าน Mana Seed: 15 ช่อง 64×64 — ยืน(ลง ขึ้น ขวา) · เดินลง×3 · เดินขึ้น×3 · เดินขวา×6 ---- */
const MS_SHEETS={ms_villager_f:1,ms_villager_m:1};
const MS_FOOT=43;       // แถวล่างสุดของเท้าในช่อง 64×64
function drawMsChar_(c,key,dir,fx,fy,camX,camY,ent,now){
  const img=(typeof outfitImg_==="function"&&outfitImg_(key))||packImg_(key);if(!(img.naturalWidth||(img.getContext&&img.width)))return false;
  const moving=ent&&ent.t<1,k=Math.floor(now/135)%6;
  let cell,flip=false;
  if(!moving)cell=dir==="up"?1:dir==="down"?0:2;
  else if(dir==="down"){cell=3+(k%3);flip=k>=3}
  else if(dir==="up"){cell=6+(k%3);flip=k>=3}
  else cell=9+k;
  if(dir==="left")flip=!flip;
  const x=Math.round(fx*TS+8-camX),y=Math.round(fy*TS+TS-camY);
  c.fillStyle="rgba(0,0,0,.26)";c.beginPath();c.ellipse(x,y-1,6,2.2,0,0,Math.PI*2);c.fill();
  const sc=MS_SCALE[key]||1;
  c.save();c.translate(x,y);c.scale(flip?-sc:sc,sc);c.imageSmoothingEnabled=false;
  c.drawImage(img,cell*64,0,64,64,-32,-MS_FOOT-1,64,64);c.restore();
  return true;
}

/* ---- สัตว์ ---- */
const CRITTER_KIND={
  chicken:{img:"chicken_red",fw:16,fh:16,speed:13,rows:{left:0,right:1}},
  hen:{img:"chicken_blonde",fw:16,fh:16,speed:12,rows:{left:0,right:1}},
  chick:{img:"chick",fw:16,fh:16,speed:10,rows:{left:0,right:1}},
  cow:{img:"cow",fw:32,fh:32,speed:6,rows:{left:0,right:0,down:1,up:2},flipRight:true}
};
// ฝูงสัตว์ของแต่ละแผนที่: [ชนิด, x0, y0, x1, y1 (ช่อง), จำนวน]
const CRITTER_SPAWN={
  village:[["chicken",28,16,37,21,2],["hen",28,16,37,21,1],["chick",28,16,37,21,3],["hen",3,7,10,10,1]],
  field:[["cow",55,13,62,20,2],["chicken",43,2,46,10,1],["hen",43,2,46,10,1],["chick",43,2,46,10,2]]
};
function crittersInit_(){
  X.critters=[];X.critterMap=X.mapId;
  (CRITTER_SPAWN[X.mapId]||[]).forEach(([kind,x0,y0,x1,y1,n])=>{for(let i=0;i<n;i++){
    for(let tries=0;tries<20;tries++){const tx=x0+Math.floor(Math.random()*(x1-x0+1)),ty=y0+Math.floor(Math.random()*(y1-y0+1));
      if(!blocked_(tx,ty)){X.critters.push({kind,x:tx*TS+8,y:ty*TS+14,rx:[x0,x1],ry:[y0,y1],tx:null,ty:null,dir:"left",next:performance.now()+Math.random()*2000,hop:0});break}}}});
}
function critterEnts_(ents,c,camX,camY,now,dt){
  if(X.critterMap!==X.mapId)crittersInit_();
  const sec=Math.min(0.06,dt/1000);
  X.critters.forEach(a=>{
    const K=CRITTER_KIND[a.kind];
    // เดิน: เลือกจุดหมายใหม่เป็นระยะ ๆ · ถ้าช่องข้างหน้าเดินไม่ได้ให้หยุด
    if(a.tx===null&&now>a.next&&!X.busy){
      const tx=a.rx[0]+Math.random()*(a.rx[1]-a.rx[0]+1),ty=a.ry[0]+Math.random()*(a.ry[1]-a.ry[0]+1);
      if(!blocked_(Math.floor(tx),Math.floor(ty))){a.tx=tx*TS;a.ty=ty*TS+6}
      a.next=now+rng(1500,4500);
      if(a.kind!=="cow"&&Math.random()<0.4)a.hop=now;   // ไก่ดีดตัว/จิกพื้น
    }
    if(a.tx!==null){
      const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);
      if(d<1.5){a.tx=null}
      else{const sp=critterSpeed_(a,K),nx=a.x+dx/d*sp*sec,ny=a.y+dy/d*sp*sec;
        if(blocked_(Math.floor(nx/TS),Math.floor((ny-2)/TS))){a.tx=null}else{a.x=nx;a.y=ny}
        a.dir=Math.abs(dx)>=Math.abs(dy)*0.8?(dx<0?"left":"right"):(dy<0?"up":"down");
        if(!K.rows[a.dir])a.dir=dx<0?"left":"right";}
    }
    a.fx=(a.x-8)/TS;a.fy=(a.y-TS)/TS;
    // ผู้เล่นเดินมาใกล้ → ขึ้นฟอง ♥
    if(Math.abs(a.x-(X.p.fx*TS+8))+Math.abs(a.y-(X.p.fy*TS+14))<22&&!(a.seen&&now-a.seen<5000)){a.seen=now;emote_(a,a.kind==="cow"?"♪":"♥",K.fh+2)}
    ents.push({y:a.y/TS-1,draw:()=>{
      const img=packImg_(K.img);if(!img.complete||!img.naturalWidth)return;
      const moving=a.tx!==null,row=K.rows[a.dir]||0,frame=moving?Math.floor(now/(a.kind==="cow"?220:120))%4:(a.kind==="cow"?Math.floor(now/900)%2:0);
      const hopY=a.hop&&now-a.hop<300?Math.sin((now-a.hop)/300*Math.PI)*2:0;
      const x=Math.round(a.x-camX),y=Math.round(a.y-camY);
      c.fillStyle="rgba(0,0,0,.22)";c.beginPath();c.ellipse(x,y,K.fw*0.32,1.6,0,0,Math.PI*2);c.fill();
      c.save();c.translate(x,Math.round(y-hopY));if(K.flipRight&&a.dir==="right")c.scale(-1,1);c.imageSmoothingEnabled=false;
      c.drawImage(img,frame*K.fw,row*K.fh,K.fw,K.fh,-K.fw/2,-K.fh+1,K.fw,K.fh);c.restore();
      grassOver_(c,a.fx,a.fy,camX,camY,now)}});
  });
}
// รูปหน้าชาวบ้านสำหรับกล่องบทสนทนา (ตัดจากช่องยืนหันหน้า)
const MS_FACE={};
function msFaceURL_(key){
  if(MS_FACE[key])return MS_FACE[key];const img=packImg_(key);if(!img.complete||!img.naturalWidth)return "";
  const cv=document.createElement("canvas");cv.width=cv.height=28;const c=cv.getContext("2d");c.imageSmoothingEnabled=false;
  c.drawImage(img,18,6,28,28,0,0,28,28);return MS_FACE[key]=cv.toDataURL();
}

/* ---- ปีศาจกลางคืน (Tiny RPG Character Asset Pack 02 — Demon_A, Blood Monster_A) ----
   ออกมาเดินในทุ่งเฉพาะตอนกลางคืน · แข็งแรงกว่ามอนสเตอร์ปกติ แต่ให้เหรียญ/EXP มากกว่า · รุ่งเช้าจะหายไป */
const NIGHT_MON={
  demon:{name:"ปีศาจรัตติกาล",frames:{idle:6,walk:8,attack01:7,hurt:4,death:4}},
  blood:{name:"อสูรโลหิต",frames:{idle:6,walk:8,attack01:8,hurt:4,death:4}}
};
const TINY_FOOT=58,TINY_CX=52;
const NIGHT_STATE={day:-1,gone:{}};   // ปีศาจที่ถูกปราบแล้วในคืนนี้
// มอนสเตอร์ประจำทุ่ง 5 ชนิด + ป่า 4 ชนิด (field_mons.png สร้างจาก tools/make_sprites.py) · body = [ครึ่งกว้าง, สูง] ของตัว (px) ใช้คิดระยะโดนตี
const FIELD_FRAMES={idle:4,walk:6,attack01:4,hurt:2,death:4},FIELD_COL={idle:0,walk:4,attack01:10,hurt:14,death:16};
const FIELD_MON={fmA:{row:0,body:[10,15]},fmB:{row:1,body:[15,24]},fmC:{row:2,body:[7,19]},fmD:{row:3,body:[15,18]},fmE:{row:4,body:[11,17]},
  fmF:{row:5,body:[9,17]},fmG:{row:6,body:[10,22]},fmH:{row:7,body:[9,18]},fmI:{row:8,body:[14,23]},
  // ชนิดที่ 2 ของป่า · mb* = มินิบอส (mini_bosses.png ช่อง 72×60)
  fmF2:{row:9,body:[8,17]},fmG2:{row:10,body:[10,15]},fmH2:{row:11,body:[8,19]},fmI2:{row:12,body:[7,23]},
  mbF:{row:0,body:[25,43],mini:true},mbG:{row:1,body:[14,48],mini:true},mbH:{row:2,body:[18,38],mini:true},mbI:{row:3,body:[20,42],mini:true}};
packImg_("field_mons");packImg_("mini_bosses");packImg_("folk");
const monFrames_=kind=>FIELD_MON[kind]?FIELD_FRAMES:NIGHT_MON[kind].frames;
const monKind_=m=>m.night||m.tiny;
const monScale_=m=>m.tier===3&&!FIELD_MON[monKind_(m)]?1.3:1;
function monBody_(m){const F=FIELD_MON[monKind_(m)],s=monScale_(m);return F?F.body:[7*s,18*s]}
const monSheet_=kind=>packImg_(FIELD_MON[kind].mini?"mini_bosses":"field_mons");
function tinyImg_(kind,anim){return FIELD_MON[kind]?monSheet_(kind):packImg_(kind+"_"+anim)}
// จัดเฟรม 48×40 ของแผ่นรวมลงช่อง 100×100 แบบเดียวกับชุด Tiny RPG → ใช้โค้ดวาด/ฉากต่อสู้/สมุดมอนสเตอร์ร่วมกันได้
const FIELD_SHEET={};
function fieldMonSheet_(kind,anim){
  const key=kind+anim;if(FIELD_SHEET[key])return FIELD_SHEET[key];
  const src=monSheet_(kind),[w,h,dx,dy]=FIELD_MON[kind].mini?[72,60,16,2]:[48,40,28,22];if(!src.complete||!src.naturalWidth)return {width:0};
  const n=FIELD_FRAMES[anim],cv=document.createElement("canvas");cv.width=n*100;cv.height=100;const c=cv.getContext("2d");
  for(let i=0;i<n;i++)c.drawImage(src,(FIELD_COL[anim]+i)*w,FIELD_MON[kind].row*h,w,h,i*100+dx,dy,w,h);
  return FIELD_SHEET[key]=cv;
}
// วาดบนแผนที่ (ขนาดจริง 1:1)
function drawTinyMon_(c,m,camX,camY,now){
  const kind=monKind_(m),F=monFrames_(kind),frozen=m.frozenUntil>now;
  const anim=m.anim&&F[m.anim]?m.anim:(m.t<1?"walk":"idle"),img=tinyTinted_(kind,anim,m.hue||0);if(!img.width&&!img.naturalWidth)return;
  const n=F[anim],body=monBody_(m),oneShot=anim==="hurt"||anim==="death"||anim==="attack01";
  const A=m.act,wind=A&&FOE[m.tiny]&&FOE[m.tiny].wind;   // กำลังออกท่า: ง้างค้างไว้ แล้วปล่อยตรงจังหวะที่โดนจริง
  const f=frozen?0:A?(A.ms<wind*0.4?0:A.ms<wind?1:A.ms<wind+260?2:3):oneShot?Math.min(n-1,Math.floor((now-(m.animAt||now))/100)):Math.floor(now/(anim==="walk"?90:140)+(m.x||0))%n;
  const x=Math.round(m.fx*TS+8-camX),y=Math.round(m.fy*TS+TS-camY),s=monScale_(m);
  c.fillStyle="rgba(0,0,0,.3)";c.beginPath();c.ellipse(x,y-1,Math.min(12,body[0]),2.2*s,0,0,Math.PI*2);c.fill();
  // ปีศาจกลางคืน: แสงแดงเรือง ๆ ให้เห็นในความมืด
  if(m.night){c.globalCompositeOperation="lighter";const g=c.createRadialGradient(x,y-10,0,x,y-10,16);g.addColorStop(0,"rgba(255,60,60,.28)");g.addColorStop(1,"rgba(255,60,60,0)");c.fillStyle=g;c.fillRect(x-16,y-26,32,32);c.globalCompositeOperation="source-over"}
  c.save();c.translate(x,y);c.scale(m.flip?-s:s,s);c.imageSmoothingEnabled=false;if(A&&A.id==="blink"&&!A.fired)c.globalAlpha=Math.max(0.15,1-A.ms/wind);
  c.drawImage(img,f*100,0,100,100,-TINY_CX,-TINY_FOOT-1,100,100);
  if(m.flashUntil>now){c.globalCompositeOperation="lighter";c.globalAlpha=0.7;c.drawImage(img,f*100,0,100,100,-TINY_CX,-TINY_FOOT-1,100,100)}   // โดนตี → กะพริบขาว
  c.restore();
  if(frozen)drawIce_(c,x,y,body);else if(m.burnUntil>now)drawBurn_(c,x,y,body,now);
}
// ก้อนน้ำแข็งครอบตัว / เปลวไฟเกาะตัว (สถานะจากสกิล)
function drawIce_(c,x,y,[bw,bh]){
  c.fillStyle="rgba(125,211,252,.45)";c.fillRect(x-bw-2,y-bh-3,bw*2+4,bh+3);
  c.fillStyle="#e0f7ff";c.fillRect(x-bw-2,y-bh-3,bw*2+4,1);c.fillRect(x-bw-2,y-bh-3,1,bh+3);c.fillRect(x-bw+1,y-bh,1,6);c.fillRect(x-bw+3,y-bh,1,3);
  c.fillStyle="#38bdf8";c.fillRect(x-bw-2,y-1,bw*2+4,1);c.fillRect(x+bw+1,y-bh-3,1,bh+3);
}
function drawBurn_(c,x,y,[bw,bh],now){
  for(let i=0;i<5;i++){const k=((now/320)+i*0.37)%1,fx=x-bw+(i*2+1)*bw/5,h=Math.round((1-k)*4)+1;
    c.fillStyle=k<0.35?"#fee761":k<0.7?"#feae34":"#e43b44";c.fillRect(Math.round(fx),Math.round(y-3-k*bh),2,h)}
}
// เกิด/หายตามช่วงเวลา (เรียกทุกเฟรมจาก updateCombat_ ใน js/combat.js)
function updateNightMons_(now){
  if(!X||X.mapId!=="field"||!X.m.zones)return;
  const {dark}=dayLight_(dayPhase_(now)),night=dark>=0.3,has=X.mons.some(m=>m.night),day=dayIndex_(now);
  if(NIGHT_STATE.day!==day){NIGHT_STATE.day=day;NIGHT_STATE.gone={}}   // คืนใหม่ → ปีศาจกลับมาได้อีก
  if(night&&!has&&!X.nightSpawned){
    X.nightSpawned=true;
    const e=save.explore,zs=X.m.zones.filter((z,i)=>i===0||Object.values(e.open||{}).filter(Boolean).length>=i);   // ทุ่งที่ไปถึงแล้ว
    ["demon","blood"].filter(k=>!NIGHT_STATE.gone[k]).forEach(kind=>{const z=zs[Math.min(zs.length-1,Math.floor(Math.random()*zs.length))];
      for(let tries=0;tries<30;tries++){const x=z.x0+Math.floor(Math.random()*(z.x1-z.x0+1)),y=z.y0+Math.floor(Math.random()*(z.y1-z.y0+1));
        if(!blocked_(x,y)&&!monAt_(x,y)&&Math.abs(x-X.p.x)+Math.abs(y-X.p.y)>5){X.mons.push({id:"night_"+kind,night:kind,stage:z.stage,x,y,fx:x,fy:y,t:1,zone:z,next:now+rng(400,1200)});dust_(x*TS+8,y*TS+TS,4);break}}});
  }
  if(!night){if(has){X.mons.filter(m=>m.night).forEach(m=>dust_(m.x*TS+8,m.y*TS+TS,5));X.mons=X.mons.filter(m=>!m.night)}X.nightSpawned=false}
}

/* ---- ปีศาจในฉากต่อสู้: แอนิเมชันจริง (ยืน · โจมตี · โดนตี · ตาย) ---- */
const TINY_CROP={x:22,y:22,w:62,h:40},TINY_SCALE=4.4;
function tinyBattleStart_(el,kind,hue){
  el.innerHTML="";const cv=document.createElement("canvas");cv.width=TINY_CROP.w;cv.height=TINY_CROP.h;cv.className="tiny-mon";
  cv.style.width=Math.round(TINY_CROP.w*TINY_SCALE)+"px";cv.style.height=Math.round(TINY_CROP.h*TINY_SCALE)+"px";el.appendChild(cv);
  const st={kind,hue:hue||0,anim:"idle",t0:performance.now(),cv};el._tiny=st;
  const tick=()=>{if(el._tiny!==st)return;const now=performance.now(),F=monFrames_(kind);let f=Math.floor((now-st.t0)/110);
    if(st.anim!=="idle"&&f>=F[st.anim]){if(st.anim==="death")f=F.death-1;else{st.anim="idle";st.t0=now;f=0}}
    const img=tinyTinted_(kind,st.anim,st.hue),c=cv.getContext("2d");c.clearRect(0,0,cv.width,cv.height);
    if(img.width||img.naturalWidth){c.save();c.translate(cv.width,0);c.scale(-1,1);c.imageSmoothingEnabled=false;   // หันหน้าเข้าหาผู้เล่น
      c.drawImage(img,(f%F[st.anim])*100+(100-TINY_CROP.x-TINY_CROP.w),TINY_CROP.y,TINY_CROP.w,TINY_CROP.h,0,0,TINY_CROP.w,TINY_CROP.h);c.restore()}
    requestAnimationFrame(tick)};
  tick();
}
function tinyBattleAct_(el,anim){const st=el&&el._tiny;if(!st)return false;st.anim=anim;st.t0=performance.now();return true}

/* ---- ตัวเดินของฮีโร่และ NPC (Mana Seed เปลี่ยนสีให้ตรงกับแต่ละตัวละคร) ---- */
const MS_CHARS=new Set(["student_m","student_f","warrior","warrior_r","mage","mage_b","ninja","ninja_r","archer","archer_b","princess","prince",
  "npc_flag","npc_shop","npc_inn","npc_kid","npc_carpenter","npc_farmer"]);
MS_CHARS.forEach(k=>{MS_SHEETS["ms_"+k]=1});
const MS_SCALE={ms_npc_kid:0.85};
function msKeyFor_(k){if(!k)return null;if(MS_SHEETS[k])return k;const s=k.indexOf("hero:")===0?k.slice(5):k;return MS_CHARS.has(s)?"ms_"+s:null}

/* ---- ตัวผู้เล่น 12 ตัว (heroes.png สร้างจาก tools/make_sprites.py — วาดให้ตรงกับภาพใหญ่ของแต่ละตัว) ----
   ช่อง 64×48 แถวละตัว · หันขวา (หันซ้าย = กลับภาพ · เดินขึ้น/ลง = หันทางเดิมไว้) · ขนาด 1:1 เท่าชาวบ้าน
   ซื้อเสื้อที่ราวเสื้อ → เปลี่ยนสามโทนสีหลักของตัวนั้น (tones: เข้ม กลาง สว่าง) เป็นสีเสื้อ */
const HERO_ATLAS={w:64,h:48,cx:26,foot:44,anims:{idle:[0,4],walk:[4,6],attack:[10,6]},
  rows:["student_m","student_f","warrior","warrior_r","mage","mage_b","ninja","ninja_r","archer","archer_b","princess","prince"]};
const HERO_TONES={student_m:["","c0cbdc","ffffff"],warrior:["124e89","0f7fc4","4fb7f0"],warrior_r:["9e2835","e43b44","f6757a"],mage:["3f2a75","68429e","9a6bd1"],
  ninja:["1c2247","343c78","545fa8"],archer:["265c42","3e8948","63c74d"],archer_b:["4a2c22","7a4a30","a8693f"],princess:["b55088","e8729f","fba9c4"],prince:["1d3b8a","2f5fd0","6c9bf5"]};
HERO_TONES.student_f=HERO_TONES.student_m;HERO_TONES.mage_b=HERO_TONES.warrior;HERO_TONES.ninja_r=HERO_TONES.warrior_r;
packImg_("heroes");   // โหลดไว้ก่อนเข้าแผนที่
const HERO_ROW={};
// แถวภาพของตัวละคร (สีเดิมหรือสีเสื้อที่ใส่) · ภาพยังไม่โหลด → null
function heroRow_(avatar,outfit){
  const k=heroKey(avatar),to=outfit&&OUTFIT_PAL[outfit],ck=k+"|"+(to?outfit:"");if(HERO_ROW[ck])return HERO_ROW[ck];
  const src=packImg_("heroes");if(!src.complete||!src.naturalWidth)return null;
  const A=HERO_ATLAS,cv=document.createElement("canvas");cv.width=src.naturalWidth;cv.height=A.h;const c=cv.getContext("2d");
  c.drawImage(src,0,-A.rows.indexOf(k)*A.h);
  if(to){const id=c.getImageData(0,0,cv.width,cv.height),d=id.data,map={};
    HERO_TONES[k].forEach((h,i)=>{if(h)map[parseInt(h,16)]=[1,3,5].map(q=>parseInt(to[i].slice(q,q+2),16))});
    for(let i=0;i<d.length;i+=4){const n=d[i+3]&&map[(d[i]<<16)|(d[i+1]<<8)|d[i+2]];if(n){d[i]=n[0];d[i+1]=n[1];d[i+2]=n[2]}}
    c.putImageData(id,0,0)}
  return HERO_ROW[ck]=cv;
}
function drawHeroSprite_(c,dir,fx,fy,camX,camY,ent,now){
  const img=heroRow_(save&&save.avatar,save&&save.outfit);if(!img)return false;
  const A=HERO_ATLAS,moving=ent&&(ent.moving||ent.t<1),swinging=ent&&ent.swingUntil>now&&now>=(ent.swingAt||0);
  if(dir==="left"||dir==="right")ent._face=dir;
  const [col,n]=A.anims[swinging?"attack":moving?"walk":"idle"];
  const f=swinging?Math.min(n-1,Math.floor((now-ent.swingAt)/(ent.swingUntil-ent.swingAt)*n)):Math.floor(now/(moving?95:190))%n;
  const x=Math.round(fx*TS+8-camX),y=Math.round(fy*TS+TS-camY);
  c.fillStyle="rgba(0,0,0,.26)";c.beginPath();c.ellipse(x,y-1,7,2.2,0,0,Math.PI*2);c.fill();
  c.save();c.translate(x,y);if((ent._face||"right")==="left")c.scale(-1,1);c.imageSmoothingEnabled=false;
  c.drawImage(img,(col+f)*A.w,0,A.w,A.h,-A.cx,-A.foot-1,A.w,A.h);c.restore();
  return true;
}
// รูปตัวละครสำหรับช่องเลือก/หน้าข้อมูลตัวละคร: ท่ายืน 28×28 (ยังไม่โหลด → null)
const HERO_ICON={};
function heroSpriteIcon_(avatar,size,outfit){
  const key=heroKey(avatar)+"|"+(outfit||"");
  let url=HERO_ICON[key];
  if(!url){const img=heroRow_(avatar,outfit);if(!img)return null;
    const cv=document.createElement("canvas");cv.width=cv.height=28;cv.getContext("2d").drawImage(img,14,19,28,28,0,0,28,28);url=HERO_ICON[key]=cv.toDataURL()}
  return `<img class="sprite pixelated" src="${url}" height="${size}" width="${size}" alt="">`;
}

/* ---- มอนสเตอร์ในทุ่ง ---- */
const zoneMonName_=stage=>(MONSTERS[stage]||{name:"มอนสเตอร์"}).name;
const TINT={};
// เลื่อนสี (hue) เฉพาะส่วนที่มีสี · ส่วนสีเทา/ดำ/ขาวคงเดิม
function tinyTinted_(kind,anim,hue){
  if(FIELD_MON[kind])return fieldMonSheet_(kind,anim);
  const base=tinyImg_(kind,anim);if(!hue)return base;if(!base.complete||!base.naturalWidth)return base;
  const key=kind+anim+hue;if(TINT[key])return TINT[key];
  const cv=document.createElement("canvas");cv.width=base.naturalWidth;cv.height=base.naturalHeight;const c=cv.getContext("2d");c.drawImage(base,0,0);
  const id=c.getImageData(0,0,cv.width,cv.height),d=id.data;
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,dl=mx-mn;
    if(dl<0.12)continue;const s=l>0.5?dl/(2-mx-mn):dl/(mx+mn);let h=mx===r?((g-b)/dl)%6:mx===g?(b-r)/dl+2:(r-g)/dl+4;h=((h*60+hue)%360+360)%360;
    const C=(1-Math.abs(2*l-1))*s,X2=C*(1-Math.abs((h/60)%2-1)),m=l-C/2;let rr,gg,bb;
    if(h<60)[rr,gg,bb]=[C,X2,0];else if(h<120)[rr,gg,bb]=[X2,C,0];else if(h<180)[rr,gg,bb]=[0,C,X2];else if(h<240)[rr,gg,bb]=[0,X2,C];else if(h<300)[rr,gg,bb]=[X2,0,C];else [rr,gg,bb]=[C,0,X2];
    d[i]=(rr+m)*255;d[i+1]=(gg+m)*255;d[i+2]=(bb+m)*255}
  c.putImageData(id,0,0);return TINT[key]=cv;
}
