/* Math Quest V2 — ท่าโจมตีและสกิลของแต่ละอาชีพบนแผนที่ (ข้อมูลท่าอยู่ใน js/hero-kit.js)
   - กระสุน (ลูกธนู ลูกเวท คลื่นดาบ) · สกิลคิดเลข ✨: เลือกความยาก → ตอบโจทย์ → ออกท่า · สถานะไฟเผา/แช่แข็ง
   เวลาทั้งหมดหยุดเมื่อมีหน้าต่างเปิด (X.later, frozenUntil, burnUntil ถูกเลื่อนใน resumeTimers_) */

const SKILL_CD_OK=2000,SKILL_CD_BAD=5000,CHEST_DY=9;   // CHEST_DY = ความสูงที่ยิงออก (px เหนือเท้า)

/* ---------------- กระสุน ---------------- */
const SHOT_R={orb:4,water:4,star:4,arrow:3,bolt:3,wave:13};
// มอนที่ยิงโดนได้ = อยู่ในทุ่งเดียวกับผู้เล่น (กันยิงข้ามแม่น้ำ/ประตูไปทุ่งที่ยังไม่เปิด)
function shotTargets_(){return X.mons.filter(m=>!m.dead&&inZone_(m.zone,X.p.x,X.p.y))}
function monMid_(m){const [mx,my]=footPx_(m.fx,m.fy);return {x:mx,y:my-monBody_(m)[1]/2}}
function addShot_(kind,ox,oy,[dx,dy],o){
  (X.shots=X.shots||[]).push({kind,x:ox+dx*8,y:oy-CHEST_DY+dy*8,dx,dy,speed:o.speed*TS,left:o.range*TS,dmg:o.dmg,layers:o.layers||0,pierce:!!o.pierce,hit:new Set(),broken:o.broken||new Set(),fx:o.fx});
}
function shootAttack_(a,ox,oy,face,dmg){
  const dir=aimDir_(ox,oy-CHEST_DY,face,a.range*TS,shotTargets_().map(monMid_));
  addShot_(a.shot,ox,oy,dir,{speed:a.speed,range:a.range,dmg});
}
function updateShots_(now,sec){
  if(!X.shots||!X.shots.length)return;
  const targets=shotTargets_();
  X.shots=X.shots.filter(s=>{
    const d=s.speed*sec;s.x+=s.dx*d;s.y+=s.dy*d;s.left-=d;
    if(shotObjs_(s,SHOT_R[s.kind]||4,now))return false;
    if(s.left<=0||shotStops_(tileAt_(Math.floor(s.x/TS),Math.floor((s.y+CHEST_DY-1)/TS)))){if(s.left>0)dust_(s.x,s.y+4,2);return false}
    const r=SHOT_R[s.kind]||4;
    for(const m of targets){
      if(m.dead||s.hit.has(m))continue;
      const [mx,my]=footPx_(m.fx,m.fy),[bw,bh]=monBody_(m);
      if(Math.abs(s.x-mx)>=bw+r||s.y<=my-bh-r||s.y>=my+r)continue;
      s.hit.add(m);
      // ธนูหลายดอกในท่าเดียว: เกราะของตัวเดียวกันแตกตามระดับครั้งเดียว (broken ใช้ร่วมกันทุกดอก)
      const layers=s.layers&&s.broken.has(m)?(m.armor?0:s.layers):s.layers;if(s.layers)s.broken.add(m);
      if(s.fx)canvasFx_(s.fx,s.x,s.y,0.5);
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
async function useSkill_(){
  if(!X||X.busy)return;
  if(performance.now()<(X.skillReadyAt||0))return;
  const kit=heroKit_(heroKey(save.avatar)),target=nearestMon_(kit.skill.range);
  if(!target){toast(`${kit.skill.icon} ไม่มีมอนสเตอร์อยู่ใกล้ ๆ`);return}
  const level=await askLevel_(kit,target);
  if(level==null||!X)return;
  const L=SKILL_LEVELS[level],stage=target.stage,sub=skillSubFor_(level,stage,save.explore.kills[stage],!!target.night);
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
  const S=kit.skill,L=SKILL_LEVELS[level],p=X.p,streak=X.skillStreak||0,dmg=kitSkillDmg_(kit,level,effAtk(),streak);
  X.skillStreak=streak+1;X.skillReadyAt=now+SKILL_CD_OK;X.skillCdMs=SKILL_CD_OK;
  if(target.dead||!X.mons.includes(target))target=nearestMon_(S.range)||target;
  const [px,py]=footPx_(p.fx,p.fy),[tx,ty]=footPx_(target.fx,target.fy),layers=L.armor+(S.extraArmor||0);
  const dx=tx-px,dy=ty-py,len=Math.hypot(dx,dy)||1,dir=[dx/len,dy/len];
  p._face=dx<0?"left":"right";p.swingAt=now;p.swingUntil=now+420;p.pendingHit=null;
  (SFX.crit||SFX.hit)();
  floatText2_(`${S.icon} ${S.name}!`+(X.skillStreak>1?` ×${X.skillStreak}`:""),px,py-40,"#c4b5fd",now);
  // โดนทุกตัวในวงรอบจุด (x,y)
  const blast=(x,y,r,t,extra)=>X.mons.slice().forEach(m=>{if(m.dead)return;const [mx,my]=footPx_(m.fx,m.fy);
    if(Math.hypot(mx-x,my-y)<=r*TS){hitMon_(m,dmg,(x-8)/TS,(y-FOOT_DY)/TS,t,layers);if(extra&&!m.dead)extra(m)}});
  const shot=(kind,d,o)=>addShot_(kind,px,py,d,{speed:14,range:S.range+2,dmg,layers,...o});
  const MOVES={
    circle(){ring_("compass",px,py-6,S.radius,now);blast(px,py,S.radius,now)},
    wave(){shot("wave",dir,{speed:11,pierce:true})},
    inferno(){canvasFx_("fire",tx,ty-10,1);canvasFx_("crit",tx,ty-10,0.45);
      const each=Math.max(1,Math.round(dmg*S.burn/4));
      blast(tx,ty,S.radius,now,m=>{m.statusAt=now;m.burnUntil=now+2100;for(let i=1;i<=4;i++)later_(now,i*500,t=>burnTick_(m,each,t))})},
    meteor(){ring_("mark",tx,ty-2,S.radius*0.6,now,480);
      (X.meteors=X.meteors||[]).push({x:tx,y:ty,t0:now,ms:450});
      later_(now,450,t=>{canvasFx_("fire",tx,ty-12,1.1);canvasFx_("magic",tx,ty-10,0.9);blast(tx,ty,S.radius,t)})},
    freeze(){canvasFx_("water",tx,ty-8,0.9);ring_("ice",tx,ty-4,S.radius,now);
      blast(tx,ty,S.radius,now,m=>{m.statusAt=now;m.frozenUntil=now+S.freezeMs})},
    dash(){dashThrough_(dir,len+26,dmg,layers,now)},
    triple(){const broken=new Set();[-13,0,13].forEach(a=>shot("arrow",rotate_(dir,a),{broken}))},
    pierce(){shot("bolt",dir,{speed:18,pierce:true,fx:"crit"})},
    light(){ring_("light",px,py-6,S.radius,now);canvasFx_("heal",px,py-10,0.8);blast(px,py,S.radius,now);
      const e=save.explore,max=effMaxHp(),h=Math.min(max-e.hp,Math.round(max*S.heal));if(h>0){e.hp+=h;floatText2_("+"+h+" HP",px,py-52,"#86efac",now)}updateExHud_()},
    guard(){canvasFx_("slash",px,py-8,0.7);ring_("gold",px,py-6,S.radius,now);canvasFx_("shield",px,py-10,0.6);blast(px,py,S.radius,now);X.defShield=true}
  };
  MOVES[S.type]();
}
// พุ่งทีละ 4 px (ชนกำแพง/ประตูแล้วหยุด) แล้วฟันทุกตัวที่อยู่ใกล้เส้นทาง
function dashThrough_([dx,dy],distPx,dmg,layers,now){
  const p=X.p,[ax,ay]=footPx_(p.fx,p.fy),ox=p.x,oy=p.y;X.ghosts=[];
  for(let d=0;d<distPx;d+=4){
    const fx=p.fx,fy=p.fy;[p.fx,p.fy]=moveBox_(fx,fy,dx*4/TS,dy*4/TS,FOOT_W,FOOT_H,playerBlocked_);
    if((p.fx-fx)*dx+(p.fy-fy)*dy<0.5/TS)break;
    if(d%12===0)X.ghosts.push({fx,fy,t0:now+d*2});
  }
  [p.x,p.y]=footTile_(p.fx,p.fy);X.invulnUntil=Math.max(X.invulnUntil||0,now+800);
  const [bx,by]=footPx_(p.fx,p.fy);canvasFx_("slash",(ax+bx)/2,(ay+by)/2-8,0.8);
  X.mons.slice().forEach(m=>{if(m.dead)return;const [mx,my]=footPx_(m.fx,m.fy);if(segDist_(mx,my,ax,ay,bx,by)<=monBody_(m)[0]+8)hitMon_(m,dmg,m.fx-dx,m.fy-dy,now,layers)});
  if(p.x!==ox||p.y!==oy)playerTileChanged_();
}

/* ---------------- วาดกระสุน วงเวท ดาวตก เงาพุ่ง ---------------- */
function ring_(kind,x,y,tiles,now,ms){(X.rings=X.rings||[]).push({kind,x,y,r:tiles*TS,t0:now,ms:ms||520})}
const RING_COL={compass:["#fee761","#feae34"],mark:["#e43b44","#feae34"],ice:["#e0f7ff","#38bdf8"],light:["#ffd1e8","#ff77a8"],gold:["#fee761","#ffffff"]};
function drawMoves_(c,camX,camY,now){
  const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
  if(X.ghosts&&X.ghosts.length){const row=heroRow_(save.avatar,save.outfit),A=HERO_ATLAS;
    X.ghosts=X.ghosts.filter(g=>{const k=(now-g.t0)/320;if(k>=1)return false;if(k<0||!row)return true;
      c.save();c.globalAlpha=0.5*(1-k);c.translate(Math.round(g.fx*TS+8-camX),Math.round(g.fy*TS+TS-camY));if(X.p._face==="left")c.scale(-1,1);
      c.drawImage(row,(A.anims.attack[0]+3)*A.w,0,A.w,A.h,-A.cx,-A.foot-1,A.w,A.h);c.restore();return true})}
  (X.rings||[]).length&&(X.rings=X.rings.filter(q=>{const k=(now-q.t0)/q.ms;if(k>=1)return false;
    const [a,b]=RING_COL[q.kind],x=q.x-camX,y=q.y-camY,spin=k*4,r=q.kind==="mark"?q.r:q.r*Math.min(1,0.35+k*1.3),n=Math.max(16,Math.round(r*1.1));
    c.globalAlpha=k<0.6?1:1-(k-0.6)/0.4;
    for(let i=0;i<n;i++){const an=i/n*Math.PI*2+spin;R(x+Math.cos(an)*r-1,y+Math.sin(an)*r*0.72-1,2,2,i%4?a:b)}
    if(q.kind==="compass"){for(const s of[0,Math.PI*0.17])for(let d=0;d<r;d+=2)R(x+Math.cos(spin*2+s)*d-1,y+Math.sin(spin*2+s)*d*0.72-1,2,2,s?"#8b9bb4":"#ffffff");   // ขาวงเวียน
      for(let i=0;i<8;i++){const an=i/8*Math.PI*2;R(x+Math.cos(an)*r*0.86,y+Math.sin(an)*r*0.62,1,3,"#ffffff")}}
    if(q.kind==="ice"||q.kind==="light")for(let i=0;i<10;i++){const an=i*2.4,d=r*((i*0.37)%1);R(x+Math.cos(an)*d,y+Math.sin(an)*d*0.72-k*10,1,3,a);R(x+Math.cos(an)*d-1,y+Math.sin(an)*d*0.72-k*10+1,3,1,a)}
    c.globalAlpha=1;return true}));
  (X.meteors||[]).length&&(X.meteors=X.meteors.filter(q=>{const k=(now-q.t0)/q.ms;if(k>=1)return false;
    const x=q.x-camX+(1-k)*70,y=q.y-camY-8-(1-k)*130;
    for(let i=7;i>=0;i--){const z=Math.max(2,9-i);R(x+i*4-z/2,y-i*7.5-z/2,z,z,i>4?"#9e2835":i>2?"#e43b44":i>0?"#feae34":"#fff3b0")}return true}));
  (X.shots||[]).forEach(s=>{
    const x=s.x-camX,y=s.y-camY;
    if(s.kind==="orb"||s.kind==="water"||s.kind==="star"){const [a,b,l]={orb:["#68429e","#c86be8","#f3c4ff"],water:["#124e89","#2ce8f5","#d8ffff"],star:["#b55088","#ff77a8","#fff3b0"]}[s.kind];
      for(let i=1;i<4;i++)R(x-s.dx*i*4-1,y-s.dy*i*4-1,i>2?1:2,i>2?1:2,b);
      if(s.kind==="star"){R(x-1,y-4,2,8,b);R(x-4,y-1,8,2,b);R(x-2,y-2,4,4,l)}
      else{R(x-3,y-2,6,4,b);R(x-2,y-3,4,6,b);R(x-2,y+2,4,1,a);R(x+2,y-1,1,3,a);R(x-2,y-2,2,2,l)}
    }else{c.save();c.translate(Math.round(x),Math.round(y));c.rotate(Math.atan2(s.dy,s.dx));
      if(s.kind==="wave"){for(let i=-13;i<=13;i++){const w=Math.round(7*(1-(i/13)**2))+1,o=-Math.abs(i)*0.45;R(o-w,i,w,1,"#4fb7f0");R(o-Math.ceil(w/2),i,Math.ceil(w/2),1,"#ffffff")}}
      else{const big=s.kind==="bolt";R(-9,-1,12,big?2:1,big?"#8b9bb4":"#b86f50");R(3,-1,big?4:2,big?2:1,"#ffffff");R(-10,-2,3,1,"#ffffff");R(-10,big?1:0,3,1,"#ffffff");if(s.pierce)R(-18,-1,8,1,"#fee761")}
      c.restore()}
  });
}
