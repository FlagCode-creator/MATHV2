/* Math Quest V2 — ท่าโจมตีและสกิลของแต่ละอาชีพบนแผนที่ (ข้อมูลท่าอยู่ใน js/hero-kit.js)
   - กระสุน (ลูกธนู ลูกเวท คลื่นดาบ) · สกิลคิดเลข ✨: เลือกความยาก → ตอบโจทย์ → ออกท่า · สถานะไฟเผา/แช่แข็ง
   เวลาทั้งหมดหยุดเมื่อมีหน้าต่างเปิด (X.later, frozenUntil, burnUntil ถูกเลื่อนใน resumeTimers_) */

const SKILL_CD_OK=2000,SKILL_CD_BAD=5000,CHEST_DY=9;   // CHEST_DY = ความสูงที่ยิงออก (px เหนือเท้า)

/* ---------------- กระสุน ---------------- */
const SHOT_R={orb:4,water:4,star:4,arrow:3,bolt:3,wave:13};   // wave ใช้ค่านี้กับวัตถุปริศนาเท่านั้น (โดนมอนดูที่ WAVE_EDGE)
// มอนที่ยิงโดนได้ = อยู่ในทุ่งเดียวกับผู้เล่น (กันยิงข้ามแม่น้ำ/ประตูไปทุ่งที่ยังไม่เปิด)
function targetable_(m){const p=X.p;return !m.dead&&!airborne_(m)&&(inZone_(m.zone,p.x,p.y)||!(X.m.zones||[]).some(z=>inZone_(z,p.x,p.y)))}   // ยืนนอกทุ่ง (บนทางเชื่อม) → โดนได้ทุกตัวที่อยู่ใกล้
function shotTargets_(){return X.mons.filter(targetable_)}
function monMid_(m){const [mx,my]=footPx_(m.fx,m.fy);return {x:mx,y:my-monBody_(m)[1]/2}}
function addShot_(kind,ox,oy,[dx,dy],o){
  (X.shots=X.shots||[]).push({kind,x:ox+dx*8,y:oy-CHEST_DY+dy*8,dx,dy,speed:o.speed*TS,left:o.range*TS,dmg:o.dmg,layers:o.layers||0,pierce:!!o.pierce,hit:new Set(),broken:o.broken||new Set(),fx:o.fx});
}
function shootAttack_(a,ox,oy,face,dmg){
  const dir=aimDir_(ox,oy-CHEST_DY,face,a.range*TS,shotTargets_().map(monMid_));
  addShot_(a.shot,ox,oy,dir,{speed:a.speed,range:a.range,dmg});
  puffs_(ox+dir[0]*11,oy-CHEST_DY+dir[1]*11,{n:5,speed:55,ang:Math.atan2(dir[1],dir[0]),spread:1.4,cols:SHOT_COL[a.shot]?SHOT_COL[a.shot].slice().reverse():["#ffffff","#e8dcc0"],life:220,r:1.7});
}
function updateShots_(now,sec){
  if(!X.shots||!X.shots.length)return;
  const targets=shotTargets_();
  X.shots=X.shots.filter(s=>{
    const d=s.speed*sec,x0=s.x,y0=s.y;s.x+=s.dx*d;s.y+=s.dy*d;s.left-=d;
    if(shotObjs_(s,SHOT_R[s.kind]||4,now))return false;
    if(s.left<=0||shotStops_(tileAt_(Math.floor(s.x/TS),Math.floor((s.y+CHEST_DY-1)/TS)))){if(s.left>0){dust_(s.x,s.y+4,2);puffs_(s.x,s.y,{n:5,speed:60,cols:(SHOT_COL[s.kind]||["#fff","#fee08b"]).slice().reverse(),life:260,r:1.6})}return false}
    const r=SHOT_R[s.kind]||4;
    for(const m of targets){
      if(m.dead||s.hit.has(m))continue;
      const [mx,my]=footPx_(m.fx,m.fy),[bw,bh]=monBody_(m);
      if(!shotHits_(s.kind,x0,y0,s.x,s.y,s.dx,s.dy,r,mx,my,bw,bh))continue;
      s.hit.add(m);
      // ธนูหลายดอกในท่าเดียว: เกราะของตัวเดียวกันแตกตามระดับครั้งเดียว (broken ใช้ร่วมกันทุกดอก)
      const layers=s.layers&&s.broken.has(m)?(m.armor?0:s.layers):s.layers;if(s.layers)s.broken.add(m);
      if(s.fx)canvasFx_(s.fx,s.x,s.y,0.5);if(SHOT_COL[s.kind])puffs_(s.x,s.y,{n:9,speed:85,cols:SHOT_COL[s.kind].slice().reverse(),life:340,r:2.2,glow:true});
      hitMon_(m,s.dmg,(s.x-s.dx*20-8)/TS,m.fy-s.dy,now,layers);
      if(!s.pierce)return false;
    }
    return true;
  });
}

/* ---------------- งานที่เกิดทีหลัง (ดาวตก ไฟเผา) ---------------- */
function later_(now,ms,fn){(X.later=X.later||[]).push({made:now,at:now+ms,fn})}
function updateLater_(now){
  if(!X.later||!X.later.length)return;
  const due=X.later.filter(q=>now>=q.at);if(!due.length)return;
  X.later=X.later.filter(q=>now<q.at);due.forEach(q=>q.fn(now));
}
function burnTick_(m,dmg,now){
  if(m.dead||m.armor>0)return;
  m.hp=Math.max(0,m.hp-dmg);const [mx,my]=footPx_(m.fx,m.fy);
  floatText2_("🔥-"+dmg,mx,my-monBody_(m)[1]-8,"#feae34",now);if(m.hp<=0)killMon_(m,now);
}

/* ---------------- สกิลคิดเลข ✨ ---------------- */
function nearestMon_(rangeTiles){
  const [px,py]=footPx_(X.p.fx,X.p.fy);let best=null,bd=rangeTiles*TS;
  X.mons.forEach(m=>{if(m.dead)return;const [mx,my]=footPx_(m.fx,m.fy),d=Math.hypot(mx-px,my-py);if(d<=bd){bd=d;best=m}});
  return best;
}
// ไม่มีกำแพง/ต้นไม้/ประตูขวางเส้นยิง
function clearLine_(m){
  const [px,py]=footPx_(X.p.fx,X.p.fy),[mx,my]=footPx_(m.fx,m.fy),n=Math.ceil(Math.hypot(mx-px,my-py)/6);
  for(let i=1;i<n;i++)if(shotStops_(tileAt_(Math.floor((px+(mx-px)*i/n)/TS),Math.floor((py-1+(my-py)*i/n)/TS))))return false;
  return true;
}
// เป้าของสกิล = ตัวใกล้สุดที่ท่านี้โดนได้จริง (กดได้เมื่อไหร่ ต้องโดนเมื่อนั้น)
function skillTarget_(S){
  const [px,py]=footPx_(X.p.fx,X.p.fy);let best=null,bd=Infinity;
  X.mons.forEach(m=>{if(!targetable_(m))return;const [mx,my]=footPx_(m.fx,m.fy),dx=mx-px,dy=my-py,d=Math.hypot(dx,dy);
    if(SELF_SKILL.has(S.type)?!inBlast_(dx,dy,S.radius*TS,monBody_(m)[0]):d>S.range*TS)return;
    const w=m.mini&&m.armor>0?d-1e4:d;   // มินิบอสที่กางเกราะอยู่ มาก่อนตัวอื่นเสมอ
    if(w>=bd||LINE_SKILL.has(S.type)&&!clearLine_(m)||S.type==="dash"&&!dashReaches_(m))return;bd=w;best=m});
  return best;
}
// ลองเดินเส้นทางพุ่งทีละ 4 px (ชนกำแพง/ประตูแล้วหยุด) → คืนตำแหน่งปลายทางและจุดที่ผ่าน
function dashPath_([dx,dy],distPx){
  let fx=X.p.fx,fy=X.p.fy;const pts=[];
  for(let d=0;d<distPx;d+=4){
    const [nx,ny]=moveBox_(fx,fy,dx*4/TS,dy*4/TS,FOOT_W,FOOT_H,playerBlocked_);
    if((nx-fx)*dx+(ny-fy)*dy<0.5/TS)break;
    if(d%12===0)pts.push({fx,fy,d});fx=nx;fy=ny;
  }
  return {fx,fy,pts};
}
const DASH_OVER=26;   // พุ่งเลยตัวเป้าหมายไปอีกกี่ px
function dashTo_(m){const [px,py]=footPx_(X.p.fx,X.p.fy),[mx,my]=footPx_(m.fx,m.fy),len=Math.hypot(mx-px,my-py)||1;return {dir:[(mx-px)/len,(my-py)/len],len:len+DASH_OVER}}
function dashReaches_(m){
  const {dir,len}=dashTo_(m),e=dashPath_(dir,len),[ax,ay]=footPx_(X.p.fx,X.p.fy),[bx,by]=footPx_(e.fx,e.fy),[mx,my]=footPx_(m.fx,m.fy);
  return dashHits_(ax,ay,bx,by,mx,my,...monBody_(m));
}
async function useSkill_(){
  if(!X||X.busy)return;
  if(performance.now()<(X.skillReadyAt||0))return;
  const kit=heroKit_(heroKey(save.avatar)),target=skillTarget_(kit.skill);
  if(!target){toast(`${kit.skill.icon} ไม่มีมอนสเตอร์อยู่ใกล้ ๆ`);return}
  const level=await askLevel_(kit,target);
  if(level==null||!X)return;
  const L=SKILL_LEVELS[level],stage=target.king?pickOne([..."ABCDE"]):target.stage,sub=skillSubFor_(level,stage,save.explore.kills[stage],!!target.night);
  const q=pickForLevel_(level,()=>makeQuestion({id:stage},sub));
  const res=await askTimed_({title:`${kit.skill.icon} ${kit.skill.name} · ${L.name}`,text:q.text,answer:q.answer,options:q.options,seconds:L.seconds+bonusTime(),portrait:heroImg(save.avatar,72)});
  if(!X)return;
  const t=performance.now();
  if(res.ok){save.stats.correct++;castSkill_(kit,level,target,t)}
  else{save.stats.wrong++;X.skillStreak=0;X.skillReadyAt=t+SKILL_CD_BAD;X.skillCdMs=SKILL_CD_BAD}
  persist();
}
// เลือกความยากก่อนตอบ (เกมหยุดรอ) · คีย์บอร์ด 1/2/3 · Enter = ระดับที่ใช้ล่าสุด · Esc = ยกเลิก → คืน 0/1/2 หรือ null
function askLevel_(kit,target){
  return new Promise(res=>{
    X.busy=true;X.held=null;X.attackHeld=false;
    const map=X,last=clamp(save.skillLevel==null?0:save.skillLevel,0,2),box=document.createElement("div");
    box.id="ex-level";box.className="ex-level";
    box.innerHTML=`<div class="lv-card"><b>${kit.skill.icon} ${kit.skill.name}</b><small>${kit.skill.desc}${target.armor?` · 🛡️ ศัตรูมีเกราะ ${target.armor} ชั้น`:""}</small>
      <div class="lv-row">${SKILL_LEVELS.map((L,i)=>`<button type="button" data-lv="${i}" class="${i===last?"last":""}" style="--lc:${L.color}"><b>${L.name}</b><span>แรง ×${L.mul}</span><small>เกราะ −${L.armor+(kit.skill.extraArmor||0)} · ${L.seconds+bonusTime()} วิ</small></button>`).join("")}</div>
      <button type="button" class="lv-no">ยกเลิก</button></div>`;
    const done=v=>{document.removeEventListener("keydown",onKey,true);box.remove();if(v!=null){SFX.click();save.skillLevel=v}else map.busy=false;res(v)};
    const onKey=ev=>{
      const d=/^(?:Digit|Numpad)([123])$/.exec(ev.code);ev.stopPropagation();
      if(d){ev.preventDefault();done(d[1]-1)}
      else if(ev.code==="Enter"||ev.code==="NumpadEnter"){ev.preventDefault();done(last)}
      else if(ev.code==="Escape"){ev.preventDefault();done(null)}
    };
    box.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;done(b.dataset.lv==null?null:Number(b.dataset.lv))});
    document.addEventListener("keydown",onKey,true);
    $("ex-wrap").appendChild(box);if(typeof iconize_==="function")iconize_(box,true);
  });
}

// ออกท่าของอาชีพ (ตอบถูกแล้ว)
function castSkill_(kit,level,target,now){
  const S=kit.skill,L=SKILL_LEVELS[level],p=X.p,streak=X.skillStreak||0,dmg=dmgOut_(kitSkillDmg_(kit,level,effAtk(),streak));
  X.skillStreak=streak+1;X.skillReadyAt=now+SKILL_CD_OK;X.skillCdMs=SKILL_CD_OK;
  if(target.dead||!X.mons.includes(target))target=skillTarget_(S)||target;
  if(target.mini){if(!airborne_(target))target.act=null;target.cool=Math.max(target.cool||0,1000)}   // ตอบถูกแล้วมินิบอสชะงัก ท่าจึงไม่พลาดเพราะมันกระโดดหนี
  const [px,py]=footPx_(p.fx,p.fy),[tx,ty]=footPx_(target.fx,target.fy),layers=L.armor+(S.extraArmor||0);
  const dx=tx-px,dy=ty-py,len=Math.hypot(dx,dy)||1,dir=[dx/len,dy/len];
  const q=monMid_(target),al=Math.hypot(q.x-px,q.y-py+CHEST_DY)||1,aim=[(q.x-px)/al,(q.y-py+CHEST_DY)/al];   // ยิงไปกลางตัวที่วาด (ตัวที่บินอยู่สูงกว่าเท้า)
  p._face=p.swingFace=dx<0?"left":"right";p.swingAt=now;p.swingUntil=now+440;p.swingHit=0;p.pendingHit=null;kick_(p,5);shake_(2.4,240);
  (SFX.crit||SFX.hit)();
  floatText2_(`${S.icon} ${S.name}!`+(X.skillStreak>1?` ×${X.skillStreak}`:""),px,py-40,"#c4b5fd",now);
  // โดนทุกตัวในวงรอบจุด (x,y)
  const blast=(x,y,r,t,extra)=>X.mons.slice().forEach(m=>{if(m.dead)return;const [mx,my]=footPx_(m.fx,m.fy);
    if(targetable_(m)&&inBlast_(mx-x,my-y,r*TS,monBody_(m)[0])){hitMon_(m,dmg,(x-8)/TS,(y-FOOT_DY)/TS,t,layers);if(extra&&!m.dead)extra(m)}});
  const shot=(kind,d,o)=>addShot_(kind,px,py,d,{speed:14,range:S.range+2,dmg,layers,...o});
  const MOVES={
    circle(){ring_("compass",px,py,S.radius,now);blast(px,py,S.radius,now)},
    wave(){shot("wave",aim,{speed:11,pierce:true})},
    inferno(){canvasFx_("fire",tx,ty-10,1);canvasFx_("crit",tx,ty-10,0.45);ring_("gold",tx,ty,S.radius,now,420);puffs_(tx,ty-8,{n:26,speed:120,cols:FIRE_COL,life:560,r:3.4,g:-50,glow:true});shake_(4,320);
      const each=Math.max(1,Math.round(dmg*S.burn/4));
      blast(tx,ty,S.radius,now,m=>{m.statusAt=now;m.burnUntil=now+2100;for(let i=1;i<=4;i++)later_(now,i*500,t=>burnTick_(m,each,t))})},
    meteor(){ring_("mark",tx,ty,S.radius,now,480);
      (X.meteors=X.meteors||[]).push({x:tx,y:ty,t0:now,ms:450});
      later_(now,450,t=>{ring_("gold",tx,ty,S.radius,t,460);puffs_(tx,ty-6,{n:30,speed:150,cols:FIRE_COL,life:620,r:3.8,g:-30,glow:true});dust_(tx,ty,8);shake_(6,420);canvasFx_("fire",tx,ty-12,1.1);canvasFx_("magic",tx,ty-10,0.9);blast(tx,ty,S.radius,t)})},
    freeze(){canvasFx_("water",tx,ty-8,0.9);ring_("ice",tx,ty,S.radius,now);
      blast(tx,ty,S.radius,now,m=>{m.statusAt=now;m.frozenUntil=now+S.freezeMs})},
    dash(){dashThrough_(dir,len+DASH_OVER,dmg,layers,now)},
    triple(){const broken=new Set();[-13,0,13].forEach(a=>shot("arrow",rotate_(aim,a),{broken}))},
    pierce(){shot("bolt",aim,{speed:18,pierce:true,fx:"crit"})},
    light(){ring_("light",px,py,S.radius,now);canvasFx_("heal",px,py-10,0.8);blast(px,py,S.radius,now);
      const e=save.explore,max=effMaxHp(),h=Math.min(max-e.hp,Math.round(max*S.heal));if(h>0){e.hp+=h;floatText2_("+"+h+" HP",px,py-52,"#86efac",now)}updateExHud_()},
    guard(){canvasFx_("slash",px,py-8,0.7);ring_("gold",px,py,S.radius,now);canvasFx_("shield",px,py-10,0.6);blast(px,py,S.radius,now);X.defShield=true}
  };
  MOVES[S.type]();
}
// พุ่งแล้วฟันทุกตัวที่ตัวเรากวาดผ่าน (foes เลือกก่อนพุ่ง เพราะปลายทางอาจข้ามไปอีกทุ่ง)
function dashThrough_([dx,dy],distPx,dmg,layers,now){
  const p=X.p,foes=shotTargets_(),[ax,ay]=footPx_(p.fx,p.fy),ox=p.x,oy=p.y,e=dashPath_([dx,dy],distPx);
  X.ghosts=e.pts.map(q=>({fx:q.fx,fy:q.fy,t0:now+q.d*2}));p.fx=e.fx;p.fy=e.fy;
  [p.x,p.y]=footTile_(p.fx,p.fy);X.invulnUntil=Math.max(X.invulnUntil||0,now+800);
  const [bx,by]=footPx_(p.fx,p.fy);slide_(p,ax-bx,ay-by,150);shake_(3,220);for(let i=0;i<=8;i++)puffs_(ax+(bx-ax)*i/8,ay+(by-ay)*i/8-9,{n:2,speed:60,ang:Math.atan2(-dy,-dx),spread:0.8,cols:["#ffffff","#a9d4ff"],life:300,r:1.8,shape:"streak"});canvasFx_("slash",(ax+bx)/2,(ay+by)/2-8,0.8);
  foes.forEach(m=>{const [mx,my]=footPx_(m.fx,m.fy);if(dashHits_(ax,ay,bx,by,mx,my,...monBody_(m)))hitMon_(m,dmg,m.fx-dx,m.fy-dy,now,layers)});
  if(p.x!==ox||p.y!==oy)playerTileChanged_();
}

/* ---------------- วาดกระสุน วงเวท ดาวตก เงาพุ่ง ---------------- */
function ring_(kind,x,y,tiles,now,ms){(X.rings=X.rings||[]).push({kind,x,y,r:tiles*TS,t0:now,ms:ms||620});ringBurst_(kind,x,y,tiles*TS)}
const RING_COL={compass:["#feae34","#fff3b0"],mark:["#e43b44","#feae34"],ice:["#e0f7ff","#38bdf8"],light:["#ffd1e8","#ff77a8"],gold:["#fee761","#ffffff"]};
// การวาดอยู่ใน js/motion.js (drawMoves_)
