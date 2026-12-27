/* Math Quest V2 — มอนสเตอร์ที่มีท่าโจมตีบนแผนที่: ชนิดที่ 2 ของป่า 4 ชนิด + มินิบอส 4 ตัว
   ทุกท่ามี "ง้าง" ให้เห็นก่อน (วงแดง/เส้นแดงบนพื้น) แล้วจึงโดน · เขตที่โดนตรงกับที่วาด
   เวลาในไฟล์นี้นับเป็น ms สะสมเฉพาะตอนเกมเดิน (หยุดเองเมื่อเปิดหน้าต่าง) */

const FOE={
  fmF2:{name:"เห็ดพ่นสปอร์",acts:["burst"],r:2.1,wind:800,cool:2600,near:2.4},
  fmG2:{name:"ด้วงพุ่งชน",acts:["dash"],wind:700,cool:2800,near:4.6,len:4.2},
  fmH2:{name:"แรคคูนขว้างป้าย",acts:["shots"],wind:600,cool:2400,near:5,fan:[0],shot:"tag"},
  fmI2:{name:"ผีตะเกียง",acts:["blink"],r:1.5,wind:900,cool:3000,near:5},
  mbF:{name:"ราชาเห็ดหมวกใหญ่",acts:["burst","shots"],r:3.1,wind:900,cool:1700,near:7,ring:10,shot:"spore"},
  mbG:{name:"นางพญาผึ้ง",acts:["dash","shots"],wind:750,cool:1500,near:8,len:6.5,fan:[-24,0,24],shot:"sting"},
  mbH:{name:"จิ้งจอกเก้าหาง",acts:["shots","blink"],r:2,wind:750,cool:1500,near:8,fan:[-36,-12,12,36],shot:"flame"},
  mbI:{name:"นกฮูกจันทรา",acts:["blink","shots","burst"],r:2.4,wind:850,cool:1500,near:8,ring:12,shot:"moon"},
  // มินิบอสทุ่งหญ้า · leap = กระโดดทับ (hops ครั้งติดกัน) · dashes = พุ่งติดกัน (speed ช่อง/วิ · reaim = เวลาเตือนก่อนพุ่งครั้งถัดไป) · split = กระสุนแตกครึ่ง · wave = คลื่นวงแหวนมีช่องหลบ 2 ช่อง
  mbA:{name:"สไลม์ซ้อนสาม",acts:["shots","leap","leap"],r:1.9,wind:950,cool:1900,near:8,ring:6,shot:"goo",gem:"green1"},
  mbB:{name:"แม่ทัพค้างคาว",acts:["dash","shots"],wind:800,cool:1600,near:9,len:6.5,fan:[-32,-11,11,32],shot:"sonic",gem:"blue1"},
  mbC:{name:"แชมป์กระต่ายคูณ",acts:["leap","dash"],r:1.5,wind:800,cool:1900,rest:1200,near:8,hops:3,len:4.5,gem:"yellow1"},
  mbD:{name:"ปูป้อมปราการ",acts:["shots","burst"],r:2.7,wind:850,cool:1600,near:8,fan:[-26,0,26],shot:"bubble",split:true,gem:"red1"},
  mbE:{name:"หมูป่าเขี้ยวทอง",acts:["dash","burst"],r:2.6,wind:1000,cool:2400,rest:1900,near:8,len:6.5,dashes:3,speed:7.5,reaim:900,gem:"red1"},
  king:{name:"ราชาสไลม์ตัวเลข",acts:["wave","leap","shots","leap"],r:2.3,wind:950,cool:1600,rest:900,near:12,ring:10,shot:"goo",hp:70,phases:3,mul:1.9,col:["#2f8a3a","#b8f08a"]}
};
const FOE_COL={A:["#2f8a3a","#b8f08a"],B:["#5a3a9a","#c8b0ff"],C:["#c0309a","#ffc0ea"],D:["#2a78b8","#c0f0ff"],E:["#8a5a32","#fee08b"],F:["#8a5ab8","#b8f08a"],G:["#c47b22","#fee761"],H:["#c8481e","#ffb35a"],I:["#5a5fc8","#fee9a0"]};
const MINI_HP=30,MINI_SPEED=2.7,REST_MS=420,SHOT_SPEED=5.4,EL_Y=0.72;   // EL_Y = วงบนพื้นแบนลงเท่านี้ (วาดและคิดระยะเท่ากัน)
const foeCol_=m=>(FOE[m.tiny]||{}).col||FOE_COL[m.stage],foeMul_=m=>(FOE[m.tiny]||{}).mul||1.3;
const airborne_=m=>!!(m.act&&m.act.air);   // กำลังลอยอยู่กลางอากาศ: ชนไม่เจ็บ และตีไม่โดน
const AWAY_MS=2500,DEN_EDGE=2,LEAP_MS=560,LEAP_H=46,REAIM_MS=520,DASH_SPEED=11,WAVE_SPEED=4.6,WAVE_GAP=0.62;   // WAVE_GAP = ครึ่งความกว้างช่องหลบ (เรเดียน)
const foeName_=m=>(FOE[m.tiny]||{}).name||(m.night?NIGHT_MON[m.night].name:zoneMonName_(m.stage));
// กล่องที่ชนแล้วเจ็บ ≈ 60% ของความกว้างตัวที่วาด (การเดินชนกำแพงยังใช้ MON_W)
const monBox_=m=>{const w=Math.round(monBody_(m)[0]*1.2);return m.mini?[w,14]:[clamp(w,MON_W,20),MON_H]};
const quietAt_=(x,y)=>(X.m.quiet||[]).some(q=>x>=q[0]&&x<=q[2]&&y>=q[1]&&y<=q[3])||X.mapId==="field"&&X.m.zones.some(z=>z.den&&inZone_(z.den,x,y));   // รังในทุ่ง: มอนธรรมดาไม่เข้าไปยุ่ง
const monArea_=(m,x,y)=>inZone_(m.zone,x,y)&&(m.mini||!quietAt_(x,y));

// มินิบอสประจำรัง: ปราบแล้วกลับมาใหม่เมื่อเข้าแผนที่ครั้งถัดไป (รางวัลน้อยลง)
function spawnMinis_(){
  (X.m.zones||[]).filter(z=>z.den).forEach(z=>{const d=z.den;
    X.mons.push({id:"mini"+z.id,mini:true,stage:z.stage,x:d.x,y:d.y,fx:d.x,fy:d.y,t:1,zone:{id:z.id,stage:z.stage,x0:d.x0,x1:d.x1,y0:d.y0,y1:d.y1},tiny:"mb"+z.id})});
}
// สถานะของบอส: เริ่มสู้เมื่อเข้าลาน · สู้ต่อแม้ผู้เล่นยืนคร่อมขอบลาน (ระยะ DEN_EDGE ช่อง ไกลกว่าระยะดาบ) · ห่างกว่านั้นเกิน AWAY_MS → เลิกสู้ เลือดเต็ม
const denNear_=m=>{const z=m.zone,p=X.p;return p.x>=z.x0-DEN_EDGE&&p.x<=z.x1+DEN_EDGE&&p.y>=z.y0-DEN_EDGE&&p.y<=z.y1+DEN_EDGE};
function miniState_(m,dist,ms){
  const near=denNear_(m),fight=m.king?m.awake:m.state==="chase";
  m.away=near&&fight?0:(m.away||0)+ms;
  if(fight&&m.away<=AWAY_MS)return "chase";
  if(m.away>AWAY_MS&&(m.hp<m.maxHp||m.armor))miniInit_(m);
  if(!fight)return m.king?kingState_(m,dist,near):monStateNext_(m.state,dist,monArea_(m,X.p.x,X.p.y));
  if(m.king)kingSleep_(m);return "return";
}
function miniInit_(m){m.armor=m.armorMax=0;m.hp=m.maxHp=swordDmg_(foeAtk_())*((FOE[m.tiny]||{}).hp||MINI_HP);m.phase=0;m.act=null;m.turn=0}
// เหลือ HP 2/3 และ 1/3 → กางเกราะ 2 ชั้น ต้องใช้สกิลคิดเลข
function miniPhase_(m,now){
  const n=FOE[m.tiny].phases||2;if(airborne_(m)||m.phase>=n||m.hp>m.maxHp*(n-m.phase)/(n+1))return;
  m.phase++;m.armor=m.armorMax=2;m.act=null;m.cool=900;const [mx,my]=footPx_(m.fx,m.fy);
  ring_("gold",mx,my-10,2,now);canvasFx_("shield",mx,my-22,0.8);floatText2_("กางเกราะ! ใช้สกิลคิดเลข",mx,my-monBody_(m)[1]-18,"#7dd3fc",now);SFX.block&&SFX.block();
  if(m.king)kingSplit_(m,now);
}
function foeHit_(m,mul,fromX,fromY,now){
  if(!canBeHit_(now,X.invulnUntil))return;
  const [px,py]=footPx_(X.p.fx,X.p.fy);
  if(X.defShield){X.defShield=false;X.invulnUntil=now+PLAYER_INVULN_MS;canvasFx_("shield",px,py-10,0.6);floatText2_("BLOCK!",px,py-32,"#7dd3fc",now);SFX.block&&SFX.block();return}
  hurtPlayer_(contactDmg_(monsterStats(m.stage).atk*mul,damageTakenMul()),(fromX-8)/TS,(fromY-FOOT_DY)/TS,now);
}
const inEllipse_=(x,y,cx,cy,r)=>((x-cx)/r)**2+((y-cy)/(r*EL_Y))**2<=1;

// คืน true = กำลังออกท่า (ไม่ต้องเดินเอง) · เรียกจาก updateMon_
function updateFoe_(m,now,sec,ppx,ppy,blk){
  const K=FOE[m.tiny];if(!K)return false;
  const [mx,my]=footPx_(m.fx,m.fy),ms=sec*1000;
  if(m.mini){
    if(m.state!=="chase")m.act=null;else miniPhase_(m,now);
  }
  m.cool=(m.cool==null?700:m.cool)-ms;
  let A=m.act;
  if(!A){
    const dist=Math.hypot(ppx-mx,ppy-my)/TS;
    if(m.state!=="chase"||m.cool>0||dist>K.near||now<m.pauseUntil)return false;
    const id=K.acts[(m.turn=(m.turn||0)+1)%K.acts.length],len=Math.hypot(ppx-mx,ppy-my)||1;
    if(id==="burst"&&dist>K.r+0.6&&K.acts.length>1){m.cool=250;return false}
    A=m.act={id,ms:0,dx:(ppx-mx)/len,dy:(ppy-my)/len};m.flip=A.dx<0;
    if(id==="leap")leapAim_(m,A,ppx,ppy,blk);
    if(id==="wave")A.gap=Math.atan2(ppy-my,ppx-mx)+(m.turn%2?1:-1)*(0.5+Math.random()*0.5);   // ช่องหลบอยู่ไม่ไกลจากที่ยืน
    if(id==="blink"){A.tx=m.fx;A.ty=m.fy;   // วาร์ปไปข้างผู้เล่น (จุดที่เดินได้และอยู่ในเขต)
      for(let k=0;k<12;k++){const a=k*2.4+m.turn,x=Math.round(X.p.fx+Math.cos(a)*1.4),y=Math.round(X.p.fy+Math.sin(a)*1.2);if(!blk(x,y)){A.tx=x;A.ty=y;break}}}
  }
  A.ms+=ms;m.kx=m.ky=0;
  if(A.ms<K.wind)return true;
  if(!A.fired){A.fired=true;foeFire_(m,K,A,now,ppx,ppy)}
  if(A.id==="dash"&&A.left>0){
    const d=Math.min((K.speed||DASH_SPEED)*sec,A.left),ox=m.fx,oy=m.fy;A.left-=d;[m.fx,m.fy]=moveBox_(m.fx,m.fy,A.dx*d,A.dy*d,MON_W,MON_H,blk);
    if(Math.abs(m.fx-ox)+Math.abs(m.fy-oy)<d*0.3)A.left=0;
    if(A.left<=0&&(A.n=(A.n||1)+1)<=(K.dashes||1)){const q=Math.hypot(ppx-mx,ppy-my)||1;A.dx=(ppx-mx)/q;A.dy=(ppy-my)/q;m.flip=A.dx<0;A.ms=K.wind-(K.reaim||REAIM_MS);A.fired=false;A.popped=false;return true}   // เล็งใหม่แล้วพุ่งต่อ
   if(Math.random()<0.4)dust_(mx,my,1);A.ms=K.wind;[m.x,m.y]=footTile_(m.fx,m.fy);
  }
  if(A.air){   // ลอยไปหาจุดลง แล้วกระแทก
    A.fly+=ms;const k=Math.min(1,A.fly/LEAP_MS);m.fx=A.sx+(A.tx-A.sx)*k;m.fy=A.sy+(A.ty-A.sy)*k;A.lift=LEAP_H*4*k*(1-k);A.ms=K.wind;[m.x,m.y]=footTile_(m.fx,m.fy);
    if(k>=1){A.air=false;A.lift=0;const [x,y]=footPx_(m.fx,m.fy);foeBlast_(m,K,x,y,now,ppx,ppy);dust_(x,y,8);
      if((A.n=(A.n||1)+1)<=(K.hops||1)){leapAim_(m,A,ppx,ppy,blk);A.ms=K.wind-REAIM_MS;A.fired=false;A.popped=false;return true}
      A.ms=K.wind+1}
  }
  if(A.ms>K.wind+REST_MS){m.act=null;m.cool=K.cool;if(K.rest&&(A.id==="dash"||A.id==="leap")){m.pauseUntil=now+K.rest;m.dizzyUntil=now+K.rest}}   // ออกท่าใหญ่จบ → มึน เป็นจังหวะตีกลับ
  return true;
}
function foeFire_(m,K,A,now,ppx,ppy){
  let [mx,my]=footPx_(m.fx,m.fy);const mul=m.mini?foeMul_(m):1;
  if(A.id==="blink"){dust_(mx,my,5);m.fx=A.tx;m.fy=A.ty;[m.x,m.y]=footTile_(m.fx,m.fy);[mx,my]=footPx_(m.fx,m.fy)}
  if(A.id==="burst"||A.id==="blink")foeBlast_(m,K,mx,my,now,ppx,ppy);
  if(A.id==="leap"){A.air=true;A.fly=0;A.sx=m.fx;A.sy=m.fy;dust_(mx,my,6)}
  if(A.id==="wave"){(X.foeWaves=X.foeWaves||[]).push({m,mul,x:mx,y:my-2,r:14,max:(K.near-3)*TS,gap:A.gap});shake_(4,260);puffs_(mx,my-4,{n:20,speed:150,flat:EL_Y,cols:foeCol_(m),life:420,r:2.6})}
  if(A.id==="dash")A.left=K.len;
  if(A.id==="shots"){const base=Math.atan2(A.dy,A.dx),as=K.ring?Array.from({length:K.ring},(_,i)=>i*2*Math.PI/K.ring):K.fan.map(d=>base+d*Math.PI/180);
    as.forEach(a=>(X.foeShots=X.foeShots||[]).push({m,mul,kind:K.shot,x:mx+Math.cos(a)*8,y:my-2+Math.sin(a)*6,dx:Math.cos(a),dy:Math.sin(a),left:(m.king?7:K.near+2)*TS,split:K.split?3.2*TS:0}))}
  SFX.hit&&SFX.hit();
}
// ระเบิดเป็นวงรอบจุด (ตรงกับวงแดงที่เตือน)
function foeBlast_(m,K,x,y,now,ppx,ppy){
  canvasFx_("ABCDEF".includes(m.stage)?"smoke":"magic",x,y-8,K.r*0.42);const q=foeCol_(m);(X.rings=X.rings||[]).push({kind:"light",x,y:y-2,r:K.r*TS,t0:now,ms:420,col:q});
  puffs_(x,y-6,{n:m.mini?26:14,speed:K.r*TS*3,flat:EL_Y,cols:["#ffffff",q[1],q[0]],life:460,r:2.6});shake_(m.king?5:m.mini?4:1.6,260);if(inEllipse_(ppx,ppy,x,y,K.r*TS))foeHit_(m,foeMul_(m),x,y,now);SFX.hit&&SFX.hit();
}
// จุดลงของท่ากระโดดทับ: ที่ผู้เล่นยืน (ถ้าลงไม่ได้ → ช่องใกล้ที่สุดในเขตที่ลงได้)
function leapAim_(m,A,ppx,ppy,blk){
  const fits=(x,y)=>{const [a,b]=footPx_(x,y);return !boxHits_(a,b,MON_W,MON_H,blk)};let best=[m.fx,m.fy],bd=1e9;
  const x=(ppx-8)/TS,y=(ppy-FOOT_DY)/TS;A.dx=ppx-(m.fx*TS+8);m.flip=A.dx<0;
  if(fits(x,y))best=[x,y];else for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const u=Math.round(x)+i,v=Math.round(y)+j,d=(u-x)**2+(v-y)**2;if(d<bd&&fits(u,v)){bd=d;best=[u,v]}}
  [A.tx,A.ty]=best;
}
const inGap_=(w,x,y)=>{const a=Math.atan2((y-w.y)/EL_Y,x-w.x)-w.gap;return Math.abs(Math.sin(a))<Math.sin(WAVE_GAP)};   // ช่องหลบ 2 ฝั่งตรงข้ามกัน
function updateFoeWaves_(now,sec){
  if(!X.foeWaves||!X.foeWaves.length)return;const [px,py]=footPx_(X.p.fx,X.p.fy);
  X.foeWaves=X.foeWaves.filter(w=>{w.r+=WAVE_SPEED*TS*sec;const d=Math.hypot(px-w.x,(py-2-w.y)/EL_Y);
    if(!w.hit&&Math.abs(d-w.r)<6&&!inGap_(w,px,py-2)){w.hit=true;foeHit_(w.m,w.mul,w.x,w.y,now)}
    return w.r<w.max});
}
function updateFoeShots_(now,sec){
  updateFoeWaves_(now,sec);
  if(!X.foeShots||!X.foeShots.length)return;
  const [px,py]=footPx_(X.p.fx,X.p.fy);
  const more=[];
  X.foeShots=X.foeShots.filter(s=>{const d=SHOT_SPEED*TS*sec;s.x+=s.dx*d;s.y+=s.dy*d;s.left-=d;
    if(s.split&&(s.split-=d)<=0){[-0.42,0.42].forEach(a=>{const [dx,dy]=rotate_([s.dx,s.dy],a*180/Math.PI);more.push({...s,dx,dy,split:0,small:true})});return false}
    if(s.left<=0||shotStops_(tileAt_(Math.floor(s.x/TS),Math.floor(s.y/TS))))return false;
    if(Math.abs(s.x-px)<8&&s.y>py-13&&s.y<py+3){foeHit_(s.m,s.mul,s.x-s.dx*16,s.y-s.dy*16,now);return false}
    return true});
  X.foeShots.push(...more);
}
function miniKilled_(m,now){
  if(!FOREST_ZONES.includes(m.stage))return fieldMiniKilled_(m);
  const f=save.explore.forest,first=!f.mini[m.stage],g=first?120:30;f.mini[m.stage]=true;save.gold+=g;if(first)save.items.shield=(save.items.shield||0)+1;
  X.foeShots=[];SFX.levelUp();if(typeof buildBase_==="function")updateExHud_();
  setTimeout(()=>{if(X&&!X.busy)exSay_([kru_("celebrate",first?`ปราบ${foeName_(m)}ได้แล้ว! ได้ 🪙 ${g} กับ 🛡️ โล่ 1 อัน และหีบในรังนี้ก็เปิดได้แล้ว`:`ชนะ${foeName_(m)}อีกแล้ว! ได้ 🪙 ${g}`)]).then(()=>zoneFull_(m.stage))},900);
}

/* ---------------- วาด: สัญญาณเตือนบนพื้น · กระสุนศัตรู · ชื่อมินิบอส ---------------- */
function drawFoes_(ents,c,camX,camY,now){
  const warn=(x,y,r,k)=>{c.save();c.translate(snap_(x-camX),snap_(y-camY));c.scale(1,EL_Y);
    c.fillStyle="rgba(228,59,68,.2)";c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.fillStyle="rgba(228,59,68,.38)";c.beginPath();c.arc(0,0,r*ease_.io(k),0,Math.PI*2);c.fill();if(k>0.75){c.fillStyle=`rgba(255,255,255,${(k-0.75)*1.6})`;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()}
    c.strokeStyle="#e43b44";c.lineWidth=1.5;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();c.restore()};
  X.mons.forEach(m=>{const A=m.act,K=FOE[m.tiny];if(!A||m.dead||A.fired&&!A.air||m.frozenUntil>now)return;
    const [mx,my]=footPx_(m.fx,m.fy),k=Math.min(1,A.ms/K.wind);
    ents.push({y:-1,draw:()=>{
      if(A.id==="leap"){const [bx,by]=footPx_(A.tx,A.ty);warn(bx,by,K.r*TS,A.air?0.5+A.fly/LEAP_MS*0.5:k*0.5)}
      if(A.id==="wave")waveWarn_(c,mx-camX,my-2-camY,(K.near-3)*TS,A.gap,k);
      if(A.id==="burst")warn(mx,my,K.r*TS,k);
      if(A.id==="blink"){const [bx,by]=footPx_(A.tx,A.ty);warn(bx,by,K.r*TS,k)}
      if(A.id==="dash"||A.id==="shots"&&!K.ring){const as=A.id==="dash"?[0]:K.fan,L=(A.id==="dash"?K.len:3)*TS;as.forEach(d=>{c.save();c.translate(snap_(mx-camX),snap_(my-4-camY));c.rotate(Math.atan2(A.dy,A.dx)+d*Math.PI/180);
        const h=A.id==="dash"?m.mini?20:12:4;c.fillStyle="rgba(228,59,68,.22)";c.fillRect(0,-h/2,L,h);c.fillStyle="rgba(228,59,68,.45)";c.fillRect(0,-h/2,L*ease_.io(k),h);c.restore()})}
      if(A.id==="shots"&&K.ring)warn(mx,my,20,k)}})});
  (X.foeWaves||[]).forEach(w=>ents.push({y:-0.4,draw:()=>{const q=foeCol_(w.m),half=Math.PI/2-WAVE_GAP;c.save();c.translate(snap_(w.x-camX),snap_(w.y-camY));c.scale(1,EL_Y);c.lineCap="round";const al=Math.min(1,(w.max-w.r)/20);
    [w.gap+Math.PI/2,w.gap-Math.PI/2].forEach(a=>{[[12,q[0],0.45],[7,q[1],0.9],[2.5,"#ffffff",0.9]].forEach(([lw,col,o])=>{c.globalAlpha=o*al;c.lineWidth=lw;c.strokeStyle=col;c.beginPath();c.arc(0,0,w.r,a-half,a+half);c.stroke()})});c.restore();
    if(Math.random()<0.7){const a=w.gap+Math.PI/2+(Math.random()*2-1)*half+(Math.random()<0.5?Math.PI:0);part_({x:w.x+Math.cos(a)*w.r,y:w.y+Math.sin(a)*w.r*EL_Y,vy:-26,life:300,r:2,cols:[q[1],q[0]]})}}}));
  (X.foeShots||[]).forEach(s=>ents.push({y:s.y/TS,draw:()=>{const x=snap_(s.x-camX),y=snap_(s.y-7-camY),R=px_(c,x,y),t=Math.floor(now/90)%2,q=foeCol_(s.m);glow_(c,x,y,11,q[1],0.4);if(Math.random()<0.45)part_({x:s.x-s.dx*4,y:s.y-7,vx:-s.dx*14,vy:-s.dy*14-6,life:300,r:1.9,cols:[q[1],q[0]],glow:true});
    c.fillStyle="rgba(0,0,0,.25)";c.fillRect(x-3,y+6,6,2);
    if(s.kind==="goo"){R(-5,-3,10,7,"#14421f");R(-4,-4,8,9,"#14421f");R(-4,-3,8,6,"#46c24a");R(-3,-3,3,2,"#e8ffc8");R(-3+t,3,6-t*2,1,"#2f8a3a")}
    else if(s.kind==="sonic"){c.save();c.translate(x,y);c.rotate(Math.atan2(s.dy,s.dx));c.lineCap="round";[[0,6,"#ffffff"],[-4,5,"#c8b0ff"],[-8,3.5,"#8a5ad0"]].forEach(([o,r,col])=>{c.strokeStyle="#2a1450";c.lineWidth=3.4;c.beginPath();c.arc(o-3,0,r,-1.1,1.1);c.stroke();c.strokeStyle=col;c.lineWidth=1.8;c.beginPath();c.arc(o-3,0,r,-1.1,1.1);c.stroke()});c.restore()}
    else if(s.kind==="bubble"){const r=s.small?3.6:5.6;c.fillStyle="#124e89";c.beginPath();c.arc(x,y,r+1,0,7);c.fill();c.fillStyle="#7dd3fc";c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle="#c8f4ff";c.beginPath();c.arc(x-r*0.15,y-r*0.15,r*0.66,0,7);c.fill();R(-Math.round(r*0.5),-Math.round(r*0.6),2,2,"#ffffff")}
    else if(s.kind==="tag"){R(-5,-4,10,8,"#181425");R(-4,-3,8,6,"#fee761");R(-2,-1,4,1,"#9e2835");R(-2,1,3,1,"#9e2835")}
    else if(s.kind==="spore"){R(-4,-3,8,6,"#3f2a75");R(-3,-4,6,8,"#3f2a75");R(-3,-3,6,6,"#b08ae0");R(-2,-2,2,2,"#b8f08a");if(t)R(4,-5,1,1,"#b8f08a")}
    else if(s.kind==="sting"){c.save();c.translate(x,y);c.rotate(Math.atan2(s.dy,s.dx));c.fillStyle="#181425";c.fillRect(-6,-2,12,4);c.fillStyle="#feae34";c.fillRect(-5,-1,7,2);c.fillStyle="#fff";c.fillRect(2,-1,3,2);c.restore()}
    else if(s.kind==="flame"){R(-4,-4,8,8,"#9e2835");R(-3,-5-t,6,8,"#f0803a");R(-2,-3,4,5,"#fee761")}
    else{R(-4,-4,8,8,"#2a2f6a");R(-3,-4,5,8,"#fee761");R(-1,-3,4,6,"#2a2f6a")}}}));
  X.mons.forEach(m=>{if(!(m.dizzyUntil>now)||m.dead||m.act)return;ents.push({y:m.fy+0.3,draw:()=>{const [mx,my]=footPx_(m.fx,m.fy),x=mx-camX,y=my-monBody_(m)[1]-2-camY,w=monBody_(m)[0]*0.62;   // ดาวหมุน = มึน
    for(let i=0;i<4;i++){const a=now/260+i*Math.PI/2,sx=snap_(x+Math.cos(a)*w),sy=snap_(y+Math.sin(a)*4),R=px_(c,sx,sy);R(-1,-3,2,6,"#181425");R(-3,-1,6,2,"#181425");R(-1,-2,2,4,"#fee761");R(-2,-1,4,2,"#fee761");R(-1,-1,1,1,"#ffffff")}}})});
  X.mons.forEach(m=>{if(!m.mini||m.king||m.dead||m.state!=="chase"||airborne_(m))return;const [mx,my]=footPx_(m.fx,m.fy);tag_(mx-camX,my-monBody_(m)[1]-13-camY,foeName_(m),{size:7,bg:"#fbd0d0"})});
}
