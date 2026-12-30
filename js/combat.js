/* Math Quest V2 — ต่อสู้บนแผนที่แบบเรียลไทม์ (ใช้กฎจาก js/combat-core.js)
   - มอนสเตอร์เดินอิสระในทุ่งของตัวเอง: เดินเล่น → เห็นผู้เล่นแล้ววิ่งไล่ → ไกลเกิน/ออกนอกทุ่ง → เดินกลับบ้าน
   - ชนผู้เล่น = ผู้เล่นเสีย HP + กระเด็น + อมตะ 1 วิ · HP หมด = กลับหมู่บ้าน HP เต็ม
   - ชนบอส = เข้าฉากต่อสู้บอสแบบเดิม
   ทุกอย่างหยุดนิ่งเมื่อ X.busy (มีหน้าต่างโจทย์/บทสนทนาเปิดอยู่) */

const MON_SPEED={wander:1.6,chase:3.2,return:2.4};   // ช่อง/วินาที
const PLAYER_INVULN_MS=1500,MON_PAUSE_MS=600;
const NOTICE_MS=450,CALM_MS=5000,ANGRY_MS=6000;   // เห็นผู้เล่นแล้วตกใจก่อนไล่ · ชนแล้วถอยพัก · โดนตีแล้วโกรธ
// ทางเดินดิน/สะพาน = ปลอดภัย: มอนที่ไม่ได้โดนตีจะไม่ไล่คนบนทาง และไม่เดินขึ้นทางเอง (มินิบอสกับลูกน้องราชาไม่เกี่ยว)
const onRoad_=(x,y)=>{const t=tileAt_(x,y);return t===":"||t==="="};
const freeMon_=m=>!m.mini&&!m.minion;

function initMon_(m,index){
  if(m.fx==null)m.fx=m.x;if(m.fy==null)m.fy=m.y;
  m.t=1;m.index=index;m.hx=m.x;m.hy=m.y;
  m.tier=tierFor_(m.zone?m.zone.id:"A",index,!!m.night);
  m.armor=m.armorMax=armorFor_(m.tier,index);
  m.hp=m.maxHp=monHp_(m.tier,foeAtk_());
  if(m.mini)miniInit_(m);
  if(m.minion){m.armor=m.armorMax=0;m.hp=m.maxHp=swordDmg_(foeAtk_())*3}
  m.state="wander";m.tx=null;m.ty=null;m.pauseUntil=0;m.flashUntil=0;m.vx=m.vy=0;m.hop=0;m.anim="idle";m.animAt=0;m.dead=false;m.kx=0;m.ky=0;
  m.next=performance.now()+rng(300,1500);
  return m;
}
const foeAtk_=()=>playerAtk(save.level);   // HP มอนคิดจากเลเวลอย่างเดียว → ทักษะ/อัญมณีเพิ่มพลังแล้วปราบไวขึ้นจริง
function timerSnap_(){return {inv:X.invulnUntil,pow:X.powerUntil,amb:X.nextAmbushAt,pause:new Map(X.mons.map(m=>[m,m.pauseUntil]))}}
// เลื่อนเฉพาะตัวจับเวลาที่ตั้งไว้ก่อนเปิดหน้าต่างและยังไม่หมด (ค่าที่ถูกตั้งใหม่ตอนปิดหน้าต่าง เช่น คูลดาวน์สกิล ไม่ยุ่ง)
function resumeTimers_(d,since){
  const S=X.busySnap||{},shift=(v,old)=>v===old&&Number.isFinite(v)&&v>since?v+d:v;
  X.invulnUntil=shift(X.invulnUntil,S.inv);X.powerUntil=shift(X.powerUntil,S.pow);X.nextAmbushAt=shift(X.nextAmbushAt,S.amb);
  X.mons.forEach(m=>{if(S.pause&&S.pause.has(m))m.pauseUntil=shift(m.pauseUntil,S.pause.get(m));["dizzyUntil","calmUntil","angryUntil"].forEach(k=>{if(m[k]>since)m[k]+=d})});
  // ของที่เพิ่งสร้างตอนปิดหน้าต่าง (เช่น เหรียญจากมอนที่ตายเพราะสกิล) มีเวลาใหม่อยู่แล้ว ไม่ต้องเลื่อน
  (X.coins||[]).forEach(c=>{if(c.t0<=since)c.t0+=d});(X.respawns||[]).forEach(r=>{if(r.at-RESPAWN_MS<=since)r.at+=d});
  (X.later||[]).forEach(q=>{if(q.made<=since)q.at+=d});
  X.mons.forEach(m=>{["frozenUntil","burnUntil"].forEach(k=>{if(m[k]>since&&m.statusAt<=since)m[k]+=d})});
}
function monBlocker_(m){
  const [mx,my]=footPx_(m.fx,m.fy),off=freeMon_(m)&&m.state!=="chase"&&!boxTiles_(mx-MON_W/2,my-MON_H,mx+MON_W/2,my).some(([x,y])=>onRoad_(x,y));   // ยืนนอกทางอยู่ → ไม่เดินขึ้นทาง
  return (x,y)=>blocked_(x,y)||!!npcAt_(x,y)||!monArea_(m,x,y)||off&&onRoad_(x,y);
}
// มอนทั่วไป: ไล่พร้อมกันไม่เกิน MAX_CHASERS ตัว · เพิ่งเห็นผู้เล่น → ขึ้น ! แล้วหยุดแป๊บหนึ่งให้ตั้งตัว
function monMood_(m,dist,now){
  const angry=m.angryUntil>now,was=m.state;
  const next=monStateNext_(was,dist,monArea_(m,X.p.x,X.p.y),{safe:freeMon_(m)&&onRoad_(X.p.x,X.p.y),angry,calm:m.calmUntil>now,
    full:freeMon_(m)&&was!=="chase"&&X.mons.filter(q=>q!==m&&!q.dead&&!q.mini&&q.state==="chase").length>=MAX_CHASERS});
  if(next==="chase"&&was!=="chase"&&!angry){m.pauseUntil=Math.max(m.pauseUntil,now+NOTICE_MS);emote_(m,"!",monBody_(m)[1]+8)}
  return next;
}

function updateCombat_(now,dt){
  if(!X)return;
  updateNightMons_(now);
  X.mons.forEach((m,i)=>{if(m.tier==null)initMon_(m,i)});
  updateSkillButton_(now);updateActButton_(now);updatePowerChip_(now);kingBar_();
  if(X.defShield===undefined)X.defShield=!!(X.m.zones&&skillLv("def")>=3);   // ทักษะป้องกันขั้น 3: กันการชนครั้งแรกหลังเข้าทุ่ง
  // มีหน้าต่างเปิด (โจทย์/บทสนทนา/เมนู): จำค่าตัวจับเวลาไว้ · ปิดแล้วเลื่อนออกไปเท่าเวลาที่หยุด (เวลาไม่ถูกกินระหว่างเปิดหน้าต่าง)
  if(X.busy){if(!X.busyAt){X.busyAt=now;X.busySnap=timerSnap_()}return}
  if(X.busyAt){resumeTimers_(now-X.busyAt,X.busyAt);X.busyAt=0;X.busySnap=null}
  const sec=Math.min(dt||16,50)/1000,[ppx,ppy]=footPx_(X.p.fx,X.p.fy);
  X.mons.forEach(m=>{if(!m.dead)updateMon_(m,now,sec,ppx,ppy)});
  separateMons_(now,sec);
  if(X.attackHeld)swing_(now);
  resolveSwing_(now);updateShots_(now,sec);updateLater_(now);
  updateFoeShots_(now,sec);if(typeof updateActs_==="function")updateActs_(now,sec);
  updateCoins_(now,sec);updateRespawns_(now);updateAmbush_(now);
  combatContact_(now);
}
function updateMon_(m,now,sec,ppx,ppy){
  if(m.frozenUntil>now){m.anim="idle";m.kx=m.ky=0;return}   // โดนแช่แข็ง
  const blk=monBlocker_(m);
  if(m.kx||m.ky){   // กระเด็นจากการโดนตี/ชน
    [m.fx,m.fy]=moveBox_(m.fx,m.fy,m.kx*sec,m.ky*sec,MON_W,MON_H,blk);
    const decay=Math.pow(0.004,sec);m.kx*=decay;m.ky*=decay;if(Math.abs(m.kx)+Math.abs(m.ky)<0.05)m.kx=m.ky=0;
  }
  const [mx,my]=footPx_(m.fx,m.fy),dist=Math.hypot(ppx-mx,ppy-my)/TS;
  m.state=m.mini?miniState_(m,dist,sec*1000):monMood_(m,dist,now);
  if(updateFoe_(m,now,sec,ppx,ppy,blk)){m.anim="attack01";[m.x,m.y]=footTile_(m.fx,m.fy);return}
  let gx=null,gy=null;
  if(m.state==="chase"){if(!boxesOverlap_(ppx,ppy,FOOT_W,FOOT_H,mx,my,...monBox_(m))){gx=ppx;gy=ppy}}   // ถึงตัวแล้วหยุด ไม่เดินทับผู้เล่น
  else if(m.state==="return"){[gx,gy]=footPx_(m.hx,m.hy);if(Math.hypot(gx-mx,gy-my)<6)m.state="wander"}
  else{
    if(m.tx==null||now>m.next){m.next=now+rng(1500,4000);pickWanderTarget_(m)}
    if(m.tx!=null){[gx,gy]=footPx_(m.tx,m.ty);if(Math.hypot(gx-mx,gy-my)<3){m.tx=null;gx=null}}
  }
  let moving=false;const hop=gait_(m)==="hop";
  if(gx==null||now<m.pauseUntil)m.vx=m.vy=0;
  if(gx!=null&&now>=m.pauseUntil){
    const vx=gx-mx,vy=gy-my,len=Math.hypot(vx,vy);
    if(len>1){
      let v=m.mini&&m.state==="chase"?MINI_SPEED:MON_SPEED[m.state];const ox=m.fx,oy=m.fy,k=toward_(sec,hop?30:9);
      if(hop){m.hop=((m.hop||0)+sec*1000/hopMs_(m))%1;v*=hopPace_(m.hop)}   // กระโดดเป็นจังหวะ · ตัวอื่นค่อย ๆ เร่งและเลี้ยวโค้ง
      m.vx=(m.vx||0)+(vx/len*v-(m.vx||0))*k;m.vy=(m.vy||0)+(vy/len*v-(m.vy||0))*k;
      [m.fx,m.fy]=moveBox_(m.fx,m.fy,m.vx*sec,m.vy*sec,MON_W,MON_H,blk);
      moving=Math.abs(m.fx-ox)+Math.abs(m.fy-oy)>1e-4;
      if(!moving&&m.state==="wander")m.tx=null;      // ติดขอบ → หาจุดใหม่
      if(m.state==="return"){m.stuck=moving?0:(m.stuck||0)+sec;if(m.stuck>1){m.stuck=0;m.hx=m.x;m.hy=m.y;m.state="wander"}}   // ทางกลับโดนขวาง → ตั้งบ้านใหม่ตรงนี้
      if(Math.abs(vx)>2)m.flip=vx<0;
    }
  }
  if(!m.animUntil||now>m.animUntil)m.anim=moving?"walk":"idle";
  [m.x,m.y]=footTile_(m.fx,m.fy);
}
// มอนไม่ซ้อนกัน: ตัวที่เบียดกันค่อย ๆ ดันออกจากกัน
function separateMons_(now,sec){
  const L=X.mons.filter(m=>!m.dead&&!m.mini&&!m.act&&!(m.frozenUntil>now)&&m.pauseUntil<=now);
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){
    const a=L[i],b=L[j],dx=(b.fx-a.fx)*TS,dy=(b.fy-a.fy)*TS;if(Math.abs(dx)>40||Math.abs(dy)>10)continue;
    let u=dx/((monBody_(a)[0]+monBody_(b)[0])*0.8),v=dy/10,q=Math.hypot(u,v);if(q>=1)continue;
    if(q<0.02){u=Math.cos(i*2.4+j);v=Math.sin(i*2.4+j);q=0.02}
    const n=Math.hypot(u,v),d=(1-q)*3.2*sec;
    for(const [m,s] of[[a,-1],[b,1]]){[m.fx,m.fy]=moveBox_(m.fx,m.fy,s*u/n*d,s*v/n*d,MON_W,MON_H,monBlocker_(m));[m.x,m.y]=footTile_(m.fx,m.fy)}
  }
}
function pickWanderTarget_(m){
  if(m.king)return;   // ราชานั่งรออยู่กลางลาน
  const z=m.zone;
  for(let k=0;k<8;k++){
    const tx=clamp(m.hx+rng(-3,3),z.x0,z.x1),ty=clamp(m.hy+rng(-3,3),z.y0,z.y1);
    if(!blocked_(tx,ty)&&!(freeMon_(m)&&onRoad_(tx,ty))&&!npcAt_(tx,ty)&&monArea_(m,tx,ty)){m.tx=tx;m.ty=ty;return}
  }
  m.tx=null;
}

/* ---- ชนผู้เล่น / ชนบอส ---- */
function combatContact_(now){
  if(X.busy)return;
  const [px,py]=footPx_(X.p.fx,X.p.fy);
  const b=X.m.boss;
  // บอส: ชนแล้วเข้าฉากต่อสู้ครั้งเดียว ต้องเดินออกจากตัวบอสก่อนถึงจะชนใหม่ได้ (ถอย/โหลดเซฟที่ยืนทับบอส → ไม่วนเข้าฉากซ้ำ)
  if(b&&!b.king&&!bossDone_()){
    const [bx,by]=footPx_(b.x,b.y),touch=boxesOverlap_(px,py,FOOT_W,FOOT_H,bx,by,26,14);
    if(X.bossArmed===undefined)X.bossArmed=!touch;
    if(!touch)X.bossArmed=true;else if(X.bossArmed){X.bossArmed=false;startBossBattle_();return}
  }
  if(!canBeHit_(now,X.invulnUntil))return;
  const m=X.mons.find(m=>{if(m.dead||m.frozenUntil>now||m.calmUntil>now||airborne_(m)||m.king&&!m.awake)return false;const [mx,my]=footPx_(m.fx,m.fy);return boxesOverlap_(px,py,FOOT_W,FOOT_H,mx,my,...monBox_(m))});
  if(!m)return;
  const atk=monsterStats(m.stage).atk*(m.night?1.2:m.mini?foeMul_(m):1);
  m.pauseUntil=now+MON_PAUSE_MS;if(freeMon_(m)){m.calmUntil=now+CALM_MS;m.angryUntil=0}
  if(X.defShield){X.defShield=false;X.invulnUntil=now+PLAYER_INVULN_MS;const [fx,fy]=footPx_(X.p.fx,X.p.fy);canvasFx_("shield",fx,fy-10,0.6);floatText2_("BLOCK!",fx,fy-32,"#7dd3fc",now);SFX.block&&SFX.block();return}m.animUntil=now+400;m.anim="attack01";m.animAt=now;
  hurtPlayer_(contactDmg_(atk,damageTakenMul()),m.fx,m.fy,now);
}
function hurtPlayer_(amount,fromFx,fromFy,now){
  const e=save.explore,p=X.p;
  e.hp=Math.max(0,e.hp-amount);X.invulnUntil=now+PLAYER_INVULN_MS;X.hurtAt=now;
  const dx=p.fx-fromFx,dy=p.fy-fromFy,len=Math.hypot(dx,dy)||1;
  const bx=p.fx,by=p.fy;[p.fx,p.fy]=moveBox_(p.fx,p.fy,dx/len*0.6,dy/len*0.6,FOOT_W,FOOT_H,playerBlocked_);
  slide_(p,(bx-p.fx)*TS,(by-p.fy)*TS,170);p.vx=p.vy=0;kick_(p,-7);if(p._m)p._m.tilt=(dx<0?-1:1)*0.22*(p._face==="left"?-1:1);shake_(3.4,280);
  // p.x,p.y ไม่แก้ที่นี่: updatePlayer_ เฟรมถัดไปจะเห็นว่าเปลี่ยนช่อง แล้วเรียก playerTileChanged_ (เซฟตำแหน่ง ชื่อโซน แผ่นเหยียบ)
  SFX.hurt();
  const [fx,fy]=footPx_(p.fx,p.fy);if(amount)floatText2_("-"+amount,fx,fy-30,"#ff6b6b",now);
  updateExHud_();persist();
  if(e.hp<=0)playerDownOnMap_();
}
// HP หมดบนแผนที่ → กลับหมู่บ้าน HP เต็ม (เหมือนแพ้ในฉากต่อสู้แบบเดิม)
function playerDownOnMap_(){
  if(!X)return;
  X.busy=true;
  const e=save.explore,h=homeSpawn_(X.mapId),wrap=$("ex-wrap");
  e.hp=effMaxHp();persist();wrap.classList.add("fade");
  setTimeout(async()=>{
    try{loadMap_(h.map,h.x,h.y,"up");resizeExplore_();updateExHud_();X.invulnUntil=performance.now()+1500;checkZone_();playBgm(screenTrack_("explore"))}
    catch(err){reportError_(err,"down")}
    finally{wrap.classList.remove("fade")}
    await exSay_([{mood:"sad",text:`ไม่เป็นไรนะ ครูพาเธอกลับมาพักที่${h.name}แล้ว HP เต็มแล้ว ตัวที่มีเกราะต้องใช้สกิลคิดเลขทำลายก่อนนะ แล้วค่อยไปสู้ใหม่`}]);
  },350);
}

/* ---- ตัวเลขลอยบนแผนที่ (พิกัดโลก) ---- */
function floatText2_(text,wx,wy,color,now){(X.floats=X.floats||[]).push({text,wx,wy,color,t0:now})}
function drawCombatOverlay_(c,camX,camY,now){
  drawCombatMarks_(c,camX,camY,now);drawMoves_(c,camX,camY,now);drawCanvasFx_(c,camX,camY,now);
  if(!X.floats||!X.floats.length)return;
  const P=X.px||2;c.save();c.font="700 8px Kanit,sans-serif";c.textAlign="center";c.textBaseline="middle";
  X.floats=X.floats.filter(f=>{
    const t=Math.max(0,(now-f.t0)/850);if(t>=1)return false;
    const x=f.wx-camX,y=f.wy-camY-ease_.out(t)*17,z=t<0.22?ease_.back(t/0.22):1;   // เด้งขึ้นแล้วลอยช้าลง
    c.globalAlpha=t<0.6?1:1-(t-0.6)/0.4;c.setTransform(P*z,0,0,P*z,x*P,y*P);c.lineWidth=2;c.lineJoin="round";c.strokeStyle="#181425";c.strokeText(f.text,0,0.4);c.fillStyle=f.color;c.fillText(f.text,0,0);
    return true;
  });
  c.restore();
}

// ทดสอบใน console: สร้างมอนชั้นที่กำหนดข้างหน้าผู้เล่น (ในทุ่งที่ยืนอยู่)
function spawnTestMon_(tier){
  const z=(X.m.zones||[]).find(z=>inZone_(z,X.p.x,X.p.y));if(!z)return "ต้องยืนอยู่ในทุ่ง";
  const [vx,vy]=DIRS[X.p.dir]||[1,0],x=clamp(X.p.x+vx*3,z.x0,z.x1),y=clamp(X.p.y+vy*3,z.y0,z.y1);
  const m=initMon_({id:"test"+Date.now(),stage:z.stage,x,y,zone:z,tiny:"fm"+z.stage},0);
  m.tier=tier;m.armor=m.armorMax=armorFor_(tier,0);m.hp=m.maxHp=monHp_(tier,foeAtk_());
  X.mons.push(m);return m;
}

/* ====================================================================== */
/* โจมตีปกติ · เกราะ · ตาย · เหรียญ · เกิดใหม่                                    */
/* ====================================================================== */
const COIN_PULL_TILES=2.5;   // เหรียญดูดเข้าหาผู้เล่นในระยะนี้ (ช่อง)
const RESPAWN_MS=40000;
function swing_(now){
  if(!X||X.busy)return;
  const p=X.p;if(now<(p.nextSwing||0))return;
  const a=heroKit_(heroKey(save.avatar)).attack,face=swingFace_(a);p._face=p.swingFace=face;
  p.swingUntil=now+a.every;p.swingAt=now;p.swingHit=a.hitAt;p.nextSwing=now+a.every;
  // ท่าฟันในภาพเหวี่ยงไปทางที่หัน (ซ้าย/ขวา) เท่านั้น → ดาบโดนตามที่เห็น และโดนตอนดาบลงจริง ไม่ใช่ตอนกดปุ่ม
  p.pendingHit={at:now+a.hitAt,until:now+a.hitAt+SWING_ACTIVE_MS,face,hit:new Set()};
}
const SWING_ACTIVE_MS=80;   // ดาบยังโดนได้อีกช่วงสั้น ๆ ระหว่างที่แสงดาบกวาดผ่าน (ตัวละครั้งเดียว)
// หันไปทางไหนตอนฟัน: ตามที่เดิน · ถ้าไม่ได้กดซ้าย/ขวาอยู่ และข้างหน้าไม่มีใคร แต่ข้างหลังมี → หันไปหา
function swingFace_(a){
  const p=X.p,face=p.dir==="left"||p.dir==="right"?p.dir:p._face||"right";
  if(Math.abs(exInput_().x)>0.3)return face;
  const [ox,oy]=footPx_(p.fx,p.fy),has=f=>shotTargets_().some(m=>{const [mx,my]=footPx_(m.fx,m.fy),[bw,bh]=monBody_(m);
    if(a.type!=="shot")return meleeHits_(a.box,ox,oy,f,mx,my,bw+4,bh);
    const q=monMid_(m);return aimHit_(ox,oy-CHEST_DY,f,a.range*TS,q)});
  const back=face==="left"?"right":"left";return !has(face)&&has(back)?back:face;
}
function resolveSwing_(now){
  const p=X.p,h=p.pendingHit;if(!h||now<h.at)return;
  const first=!h.done;h.done=true;
  const kit=heroKit_(heroKey(save.avatar)),[ox,oy]=footPx_(p.fx,p.fy),dmg=dmgOut_(attackDmg_(kit,effAtk()))*(X.powerUntil>now?2:1);
  if(kit.attack.type==="shot"||now>=h.until)p.pendingHit=null;
  if(first)swingObjs_(kit.attack.box,ox,oy,h.face,now);
  if(kit.attack.type==="shot"){shootAttack_(kit.attack,ox,oy,h.face,dmg);return}
  X.mons.slice().forEach(m=>{if(m.dead||h.hit.has(m)||airborne_(m))return;const [mx,my]=footPx_(m.fx,m.fy);const [bw,bh]=monBody_(m);if(meleeHits_(kit.attack.box,ox,oy,h.face,mx,my,bw,bh)){h.hit.add(m);hitMon_(m,dmg,p.fx,p.fy,now,0)}});
}
// layers = จำนวนชั้นเกราะที่ท่านี้ทำลายได้ (0 = โจมตีปกติ ตีเกราะไม่เข้า) · คืน true ถ้ามอนตาย
function hitMon_(m,dmg,fromFx,fromFy,now,layers){
  if(m.dead)return false;
  const [mx,my]=footPx_(m.fx,m.fy),top=my-monBody_(m)[1]-10;
  if(m.armor>0&&!layers){
    floatText2_("เกราะแข็ง! ใช้สกิล",mx,top,"#cbd5e1",now);canvasFx_("hurt",mx,my-10,0.5,30);kick_(m,-3);impact_(mx,my-12,m.fx-fromFx,-0.4,false);SFX.block&&SFX.block();
    return false;
  }
  if(m.armor>0){m.armor=Math.max(0,m.armor-layers);floatText2_(m.armor?`เกราะแตก! (เหลือ ${m.armor})`:"เกราะแตก!",mx,top-8,"#7dd3fc",now);puffs_(mx,my-12,{n:12,speed:120,cols:["#ffffff","#c0cbdc","#8b9bb4"],life:520,r:2.4,g:260,drag:1.6})}
  m.hp=Math.max(0,m.hp-dmg);m.flashUntil=now+140;m.anim="hurt";m.animAt=now;m.animUntil=now+400;
  const dx=m.fx-fromFx,dy=m.fy-fromFy,len=Math.hypot(dx,dy)||1,kb=m.mini?1.5:7;m.kx=dx/len*kb;m.ky=dy/len*kb;
  if(!m.mini)m.pauseUntil=Math.max(m.pauseUntil,now+300);m.state="chase";m.angryUntil=now+ANGRY_MS;m.calmUntil=0;
  kick_(m,-9);if(m._m)m._m.tilt=(dx<0?-1:1)*(m.mini?0.06:0.3);const big=!!layers||m.hp<=0;impact_(mx-dx/len*4,my-monBody_(m)[1]*0.5,dx/len,dy/len,big);hitStop_(big?85:45);shake_(big?2.6:1.1,big?240:140);
  floatText2_("-"+dmg,mx,top,"#fde047",now);canvasFx_("hit",mx,my-10,0.35,30);SFX.hit&&SFX.hit();
  if(m.hp<=0){killMon_(m,now);return true}
  return false;
}
function killMon_(m,now){
  m.dead=true;m.anim="death";m.animAt=now;m.animUntil=now+500;m.kx=m.ky=0;
  const [mx,my]=footPx_(m.fx,m.fy),e=save.explore,z=m.stage,wasReady=gateReady_(z,e.kills[z],(e.armorKills||{})[z],QUEST_KILLS);
  later_(now,190,()=>{canvasFx_("smoke",mx,my-8,0.45,28);puffs_(mx,my-monBody_(m)[1]*0.45,{n:m.mini?30:14,speed:m.mini?150:95,cols:["#ffffff","#ffe9b0","#c0cbdc"],life:480,r:2.6})});
  setTimeout(()=>{if(X)X.mons=X.mons.filter(q=>q!==m)},500);
  if(m.minion){dropLoot_(m,mx,my,now);persist();return}   // ลูกสมุนของราชา: ไม่นับภารกิจ ไม่เกิดใหม่
  const s=monsterStats(z),r=m.king?kingReward_():fieldReward_(s.gold,s.xp,!!m.night||!!m.mini,rewardMul());
  if(typeof dropLoot_==="function")dropLoot_(m,mx,my,now);
  coinSplit_(r.gold*gemGoldMul_()).forEach(v=>{const a=Math.random()*Math.PI*2,sp=18+Math.random()*16;
    (X.coins=X.coins||[]).push({wx:mx,wy:my-6,vx:Math.cos(a)*sp*2.2,vy:Math.sin(a)*sp*1.5,gold:v,t0:now})});
  // นับการปราบ (ภารกิจประตูทุ่ง · ภารกิจรายวัน · สมุดมอนสเตอร์ · สถิติ)
  if(!m.king)e.kills[z]=(e.kills[z]||0)+1;
  if(m.armorMax>0&&!m.king){e.armorKills=e.armorKills||{};e.armorKills[z]=(e.armorKills[z]||0)+1}
  dailyAdd_("kill");
  const name=foeName_(m);
  if(typeof recordFieldKill_==="function")recordFieldKill_(name,m.night||m.tiny,m.hue||0,z);
  save.stats.battles++;save.stats.wins++;
  if(m.night)NIGHT_STATE.gone[m.night]=true;
  else if(m.king)kingKilled_(m,now);
  else if(m.mini)miniKilled_(m,now);
  else (X.respawns=X.respawns||[]).push({at:now+RESPAWN_MS,proto:{id:m.id,stage:z,zone:m.zone,tiny:m.tiny,hue:m.hue},index:m.index,home:[m.hx,m.hy]});
  if(typeof folkKill_==="function")folkKill_(m);
  const ups=gainXp_(r.xp);
  if(ups.length){SFX.levelUp();spriteFx_("levelup",{scale:2.2,fps:20});toast(`⬆️ เลเวลอัป! Lv.${save.level} · ไปอัปทักษะได้ที่เมนู ☰`)}
  persist();updateExHud_();
  if(!m.king)killProgress_(z,wasReady);
}
// ข้อความความคืบหน้าภารกิจทุ่ง (ไม่หยุดเกม ยกเว้นตอนครบ)
function killProgress_(z,wasReady){
  const e=save.explore,k=e.kills[z],a=(e.armorKills||{})[z]||0,ready=gateReady_(z,k,a,QUEST_KILLS);
  if(FOREST_ZONES.includes(z)){
    if(ready&&!wasReady){if(typeof objsInit_==="function")objsInit_();exSay_([{mood:"happy",text:`ปราบครบแล้ว! ปริศนาของ${ZONE_NAMES[z]}ตื่นขึ้นมาแล้ว ไปที่ลานปริศนากลางโซนได้เลย`}])}
    else if(!ready)toast(`${ZONE_NAMES[z]}: ปราบแล้ว ${k}/${QUEST_KILLS}`);
    return;
  }
  if(ready&&!wasReady){exSay_([{mood:"happy",text:`ภารกิจ${ZONE_NAMES[z]}ครบแล้ว! ตอนนี้ไปไขปริศนาเพื่อเปิดทางไป${nextZoneName_(z)}ได้เลย`}]);return}
  if(ready)return;
  toast(`${ZONE_NAMES[z]}: ปราบแล้ว ${Math.min(k,QUEST_KILLS)}/${QUEST_KILLS}`+(gateNeedsArmor_(z)?` · มอนเกราะ ${Math.min(a,1)}/1`:""));
}
function updateRespawns_(now){
  if(!X.respawns||!X.respawns.length)return;
  X.respawns=X.respawns.filter(r=>{
    if(now<r.at)return true;
    const z=r.proto.zone;
    for(let k=0;k<20;k++){
      // เกิดใหม่ใกล้ที่เดิม นอกเขตสงบ ไม่โผล่บนทางหรือข้างตัวผู้เล่น
      const h=r.home,x=h?clamp(h[0]+rng(-5,5),z.x0,z.x1):rng(z.x0,z.x1),y=h?clamp(h[1]+rng(-4,4),z.y0,z.y1):rng(z.y0,z.y1);if(h&&quietAt_(x,y))continue;
      if(blocked_(x,y)||npcAt_(x,y)||onRoad_(x,y)||Math.abs(x-X.p.x)+Math.abs(y-X.p.y)<8)continue;
      const m=initMon_({...r.proto,x,y,fx:x,fy:y},r.index);X.mons.push(m);dust_(x*TS+8,y*TS+TS,4);return false;
    }
    r.at=now+2000;return true;   // ยังหาที่ไม่ได้ → ลองใหม่
  });
}
// เก็บเหรียญ/ของดรอป 1 ชิ้น · quiet = เก็บให้เอง (หมดเวลา/ออกจากแผนที่)
function coinGet_(c,quiet){
  if(c.it)bagAdd_(c.it,quiet);else save.gold+=c.gold;
  if(!quiet)SFX.coin&&SFX.coin();updateExHud_();persist();
}
// ออกจากแผนที่/ปิดเกม → ของที่ยังตกอยู่เข้ากระเป๋าเอง (เฉพาะของผู้เล่นคนเดิม)
function grabAll_(){if(!X||!X.coins||!save||X.owner!==save.playerId)return;const a=X.coins;X.coins=[];a.forEach(c=>coinGet_(c,true))}
window.addEventListener("pagehide",()=>{try{grabAll_()}catch(e){}});
function updateCoins_(now,sec){
  if(!X.coins||!X.coins.length)return;
  const [px,py]=footPx_(X.p.fx,X.p.fy);
  X.coins=X.coins.filter(c=>{
    const age=now-c.t0;if(age>20000){coinGet_(c,true);return false}   // หมดเวลา → เงินเข้าอยู่ดี
    const dx=px-c.wx,dy=(py-6)-c.wy,d=Math.hypot(dx,dy);
    if(age>400&&d<TS*COIN_PULL_TILES){if(d<5){coinGet_(c);return false}const v=60+Math.min(200,(age-400)*0.5),k=toward_(sec,14);c.vx+=(dx/d*v-c.vx)*k;c.vy+=(dy/d*v-c.vy)*k}
    else{const q=Math.pow(0.02,sec);c.vx*=q;c.vy*=q}
    c.wx+=c.vx*sec;c.wy+=c.vy*sec;return true;
  });
}

/* ---- เอฟเฟกต์ภาพเคลื่อนไหวในพิกัดโลก (ตามกล้อง) จากแถบใน assets/fx ---- */
const FX_IMG={};
function fxImg_(name){if(!FX_IMG[name]){const i=new Image();i.src=`assets/fx/${name}.png?v=${FX_VER}`;FX_IMG[name]=i}return FX_IMG[name]}
function canvasFx_(name,wx,wy,scale,fps){if(!X||!FX_SHEETS[name])return;fxImg_(name);(X.fxs=X.fxs||[]).push({name,wx,wy,scale:scale||1,fps:fps||26,t0:performance.now()})}
function drawCanvasFx_(c,camX,camY,now){
  if(!X.fxs||!X.fxs.length)return;
  X.fxs=X.fxs.filter(f=>{
    const [w,h,n]=FX_SHEETS[f.name],fr=Math.floor(Math.max(0,now-f.t0)*f.fps/1000);if(fr>=n)return false;
    const img=fxImg_(f.name);if(!img.complete||!img.naturalWidth)return true;
    const W=w*f.scale,H=h*f.scale,k=(now-f.t0)*f.fps/1000/n;c.imageSmoothingEnabled=true;c.globalAlpha=k>0.7?1-(k-0.7)/0.3:1;c.drawImage(img,fr*w,0,w,h,f.wx-W/2-camX,f.wy-H/2-camY,W,H);c.globalAlpha=1;c.imageSmoothingEnabled=false;
    return true;
  });
}
// แถบเกราะ/HP เหนือหัวมอน + เหรียญ (รอยดาบมีอยู่ในภาพท่าฟันแล้ว)
function drawCombatMarks_(c,camX,camY,now){
  X.mons.forEach(m=>{
    if(m.dead||airborne_(m)||(m.armor<=0&&m.hp>=m.maxHp))return;
    const [mx,my]=footPx_(m.fx,m.fy),W=m.mini?44:16,x=snap_(mx-W/2-camX),y=snap_(my-monBody_(m)[1]-8-camY);
    c.fillStyle="#181425";c.fillRect(x-1,y-1,W+2,4);c.fillStyle="#3a0f17";c.fillRect(x,y,W,2);
    m.hpv=m.hpv==null||m.hpv<m.hp?m.hp:m.hpv+(m.hp-m.hpv)*0.07;c.fillStyle="#fff3b0";c.fillRect(x,y,W*m.hpv/m.maxHp,2);c.fillStyle="#e43b44";c.fillRect(x,y,W*m.hp/m.maxHp,2);   // แถบสว่าง = เลือดที่เพิ่งหาย ค่อย ๆ ไหลตาม
    for(let i=0;i<m.armor;i++){const ax=x+W+1+i*6,ay=y-3;   // โล่เล็ก ๆ = เกราะ 1 ชั้น
      c.fillStyle="#181425";c.fillRect(ax-1,ay-1,7,8);c.fillStyle="#8b9bb4";c.fillRect(ax,ay,5,5);c.fillRect(ax+1,ay+5,3,1);c.fillStyle="#c0cbdc";c.fillRect(ax+1,ay+1,1,3)}
  });
  (X.coins||[]).forEach(cn=>{if(cn.it){drawDrop_(c,cn,camX,camY,now);return}const a=now-cn.t0,b=a<380?16*4*(a/380)*(1-a/380):a<620?6*4*((a-380)/240)*(1-(a-380)/240):a<760?2*4*((a-620)/140)*(1-(a-620)/140):0;   // กระดอนพื้น 3 ครั้ง แล้วหมุนวาว
    const x=cn.wx-camX,y=cn.wy-camY,w=Math.max(0.22,Math.abs(Math.cos(a/170+cn.wx)));c.fillStyle="rgba(0,0,0,.22)";c.beginPath();c.ellipse(x,y+3,2.6*w+0.4,1,0,0,Math.PI*2);c.fill();
    const o=(rx,ry,q)=>{c.fillStyle=q;c.beginPath();c.ellipse(x,y-b,rx*w,ry,0,0,Math.PI*2);c.fill()};o(3.3,3.3,"#7a4a10");o(2.6,2.6,"#feae34");o(1.5,1.7,"#fee761")});
}

// ปุ่ม ✨: วงคูลดาวน์ · จางเมื่อไม่มีเป้าหมาย · ซ่อนเมื่อไม่ได้อยู่ในทุ่ง
function updateSkillButton_(now){
  const b=$("ex-skill");if(!b||!X)return;
  const field=!!(X.m.zones&&X.m.zones.length);b.classList.toggle("hidden",!field);if(!field)return;
  const left=Math.max(0,(X.skillReadyAt||0)-now);
  b.style.setProperty("--cd",left>0?Math.min(1,left/(X.skillCdMs||left)).toFixed(3):"0");
  const s=heroKit_(heroKey(save.avatar)).skill;
  b.classList.toggle("disabled",left>0||!skillTarget_(s));
  if(b.dataset.icon!==s.icon){b.dataset.icon=s.icon;b.innerHTML=`<span>${s.icon}</span><span class="cd"></span>`;b.setAttribute("aria-label","สกิล "+s.name)}
}

/* ====================================================================== */
/* โจทย์จู่โจม ⚡ · พลังคณิต · โล่จากต้นไม้ทักษะ                                */
/* ====================================================================== */
const POWER_MS=15000;
function enemyNear_(tiles){const [px,py]=footPx_(X.p.fx,X.p.fy);return X.mons.some(m=>{if(m.dead)return false;if(m.state==="chase")return true;const [mx,my]=footPx_(m.fx,m.fy);return Math.hypot(mx-px,my-py)<=tiles*TS})}
function updateAmbush_(now){
  if(!(X.m.zones&&X.m.zones.length))return;
  if(X.nextAmbushAt==null){X.nextAmbushAt=now+nextAmbushDelay_(Math.random());return}
  if(now<X.nextAmbushAt||X.busy||!enemyNear_(5)||X.chase||quietAt_(X.p.x,X.p.y)||X.mons.some(m=>m.mini&&!m.dead&&m.state==="chase"))return;   // ไม่รบกวนตอนทำปริศนา/กิจกรรม/สู้มินิบอส
  X.nextAmbushAt=Infinity;ambush_();
}
async function ambush_(){
  const z=(X.m.zones||[]).find(z=>inZone_(z,X.p.x,X.p.y))||(nearestMon_(8)||{}).zone;
  if(!z){X.nextAmbushAt=performance.now()+10000;return}
  const q=makeQuestion({id:z.stage},1+Math.floor(Math.random()*3));
  const res=await askTimed_({title:"⚡ โจทย์จู่โจม!",text:q.text,answer:q.answer,options:q.options,seconds:10+bonusTime(),portrait:`<img class="pixelated" src="${mascotSrc("excited")}" alt="">`});
  if(!X)return;
  const now=performance.now(),e=save.explore,[px,py]=footPx_(X.p.fx,X.p.fy);
  X.nextAmbushAt=now+nextAmbushDelay_(Math.random());
  if(!res.ok){save.stats.wrong++;persist();return}
  save.stats.correct++;
  const r=pickAmbushReward_(Math.random());
  if(r==="heal"){const max=effMaxHp(),h=Math.round(max*0.2);e.hp=Math.min(max,e.hp+h);canvasFx_("heal",px,py-10,0.6);floatText2_("+"+h+" HP",px,py-34,"#86efac",now);toast(`⚡ ตอบถูก! ฟื้น HP +${h}`)}
  else if(r==="power"){X.powerUntil=now+POWER_MS;canvasFx_("crit",px,py-10,0.5);toast("⚡ ตอบถูก! พลังคณิต: โจมตีแรง ×2 นาน 15 วินาที")}
  else{const g=10+Math.floor(Math.random()*11);save.gold+=g;SFX.coin&&SFX.coin();toast(`⚡ ตอบถูก! ได้ 🪙 ${g}`)}
  updateExHud_();persist();
}
// ชิปนับถอยหลัง "พลังคณิต" ใน HUD
function updatePowerChip_(now){
  let chip=$("ex-power");const left=(X.powerUntil||0)-now;
  if(left<=0){if(chip)chip.classList.add("hidden");return}
  if(!chip){chip=document.createElement("span");chip.id="ex-power";chip.className="chip ex-power";document.querySelector(".ex-right").prepend(chip)}
  chip.classList.remove("hidden");chip.textContent=`⚡ พลังคณิต ${Math.ceil(left/1000)}s`;
}
