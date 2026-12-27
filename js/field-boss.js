/* Math Quest V2 — บอสในทุ่งหญ้า: ลานรังมินิบอส 5 ตัว + ราชาสไลม์ตัวเลขที่สู้กันบนแผนที่
   ท่าโจมตีและตัวเลขสมดุลอยู่ในตาราง FOE (js/foes.js) · ภาพจาก tools/make_field_bosses.py
   ราชา: เดินเข้าลานบอสแล้วตื่น → เหลือ HP 3/4, 2/4, 1/4 กางเกราะ 2 ชั้นและแตกตัวเป็นสไลม์เล็ก 3 ตัว → ออกจากลาน/แพ้ = เริ่มใหม่ */

/* ---------------- ลานรัง: พื้นดิน + เสาธงเครื่องหมายคณิต ---------------- */
const DEN_SIGN={A:"+",B:"−",C:"×",D:"÷",E:"="},DEN_COL={A:["#2f8a3a","#63c74d"],B:["#4d2a8a","#8a5ad0"],C:["#a02a80","#e85ac0"],D:["#a01e30","#e8505a"],E:["#6a4020","#b8763a"]};
const FIELD_OBJS=[["A",11,16],["A",20,16],["B",27,8],["B",37,8],["C",52,14],["C",61,14],["D",73,14],["D",82,14],["E",87,14],["E",98,14]].map(([z,x,y])=>({k:"den",z,x,y,solid:true}));
OBJ_KINDS.den={
  use(o){const n=FOE["mb"+o.z].name;exSay_([kru_("determined",save.explore.mini[o.z]?`รังของ${n} เธอเคยชนะมาแล้ว จะเข้าไปซ้อมมืออีกก็ได้`:`ข้างหน้าเป็นรังของ${n} ไม่ต้องสู้ก็ไปต่อได้ แต่ถ้าชนะครั้งแรกจะได้อัญมณี 1 เม็ด`)]);return ""},
  draw(c,x,y,o,now){
    const R=px_(c,x,y),[d,l]=DEN_COL[o.z],w=Math.sin(now/420+o.x)*1.2;
    c.fillStyle="rgba(0,0,0,.24)";c.beginPath();c.ellipse(x,y-1,7,2.2,0,0,Math.PI*2);c.fill();
    R(-5,-5,10,5,"#181425");R(-4,-4,8,3,"#8b9bb4");R(-4,-4,8,1,"#c0cbdc");R(-2,-34,4,30,"#181425");R(-1,-33,2,29,"#8a5a32");R(-3,-37,6,4,"#181425");R(-2,-36,4,2,"#fee761");
    for(let i=0;i<13;i++){const s=Math.round(Math.sin(now/300+i*0.5+o.x)*(i/13)*1.3);R(-7+s,-31+i,14,1,"#181425");R(-6+s,-31+i,12,1,i<2||i>11?d:l)}
    const s=Math.round(w*0.5);R(-7+s,-18,14,1,"#181425");
    if(o.z==="C"){for(let i=-2;i<=2;i++){R(i+s-1,-25+i,2,1,"#fff");R(-i+s-1,-25+i,2,1,"#fff")}}
    else{R(-3+s,-25,6,2,"#fff");if(o.z==="A")R(-1+s,-27,2,6,"#fff");if(o.z==="D"){R(-1+s,-28,2,2,"#fff");R(-1+s,-22,2,2,"#fff")}if(o.z==="E"){R(-3+s,-25,6,2,l);R(-3+s,-27,6,2,"#fff");R(-3+s,-23,6,2,"#fff")}}
  }
};
const DEN_CV={};
// พื้นดินที่ถูกเหยียบจนหญ้าหาย (วาดครั้งเดียวต่อรัง) · เว้นช่องต้นไม้/หิน
function denCanvas_(z){
  if(DEN_CV[z.id])return DEN_CV[z.id];
  const d=z.den,W=(d.x1-d.x0+1)*TS,H=(d.y1-d.y0+1)*TS,cv=document.createElement("canvas");cv.width=W;cv.height=H;const c=cv.getContext("2d"),rnd=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=(x-W/2)/(W/2-6),v=(y-H/2)/(H/2-5),a=Math.atan2(v,u),q=Math.sqrt(u*u+v*v)+0.05*Math.sin(a*7+d.x)+0.035*Math.sin(a*13)+0.03*rnd(x>>1,y>>1);
    if(q>1)continue;const n=rnd(x,y),n2=rnd(x>>2,y>>2);
    c.fillStyle=q>0.965?"#7a9a4a":q>0.92?"#a5784a":n>0.985?"#e2c496":n<0.02?"#8a5f3a":n2>0.8?"#c69a66":"#ba8c5a";c.fillRect(x,y,1,1);
  }
  c.strokeStyle="rgba(122,80,46,.5)";c.lineWidth=1.5;   // รอยข่วน
  for(let i=0;i<7;i++){const x=W*(0.25+0.5*rnd(i,3)),y=H*(0.3+0.4*rnd(i,9));for(let j=0;j<3;j++){c.beginPath();c.moveTo(x+j*4,y);c.lineTo(x+j*4+5,y+8);c.stroke()}}
  return DEN_CV[z.id]=cv;
}
function drawDens_(ents,c,camX,camY,vw,vh){
  if(X.mapId!=="field")return;
  X.m.zones.forEach(z=>{const d=z.den,x=d.x0*TS-camX,y=d.y0*TS-camY;if(!d||x>vw||y>vh||x+(d.x1-d.x0+1)*TS<0||y+(d.y1-d.y0+1)*TS<0)return;
    ents.push({y:-3,draw:()=>{c.globalAlpha=0.92;c.drawImage(denCanvas_(z),snap_(x),snap_(y));c.globalAlpha=1}})});
}
const DEN_GOLD=[80,30];   // ครั้งแรก · ครั้งต่อไป
function fieldMiniKilled_(m){
  const e=save.explore,first=!e.mini[m.stage],g=DEN_GOLD[first?0:1],gem=FOE[m.tiny].gem;e.mini[m.stage]=true;save.gold+=g;X.foeShots=[];
  if(first)bagAdd_({gem});SFX.levelUp();updateExHud_();const n=Object.keys(e.mini).filter(z=>e.mini[z]).length;
  setTimeout(()=>{if(X&&!X.busy)exSay_([kru_("celebrate",first?`ปราบ${foeName_(m)}ได้แล้ว! ได้ 🪙 ${g} กับ 💎 ${gemInfo_(gem).name} เปิดกระเป๋าแล้วใส่อัญมณีได้เลย (มินิบอสทุ่งหญ้า ${n}/5)`:`ชนะ${foeName_(m)}อีกแล้ว! ได้ 🪙 ${g}`)])},900);
}

/* ---------------- ราชาสไลม์ ---------------- */
const KING_MINIONS=3,KING_MINION_MAX=6;
const king_=()=>X&&X.mons.find(m=>m.king);
function spawnKing_(){
  const b=X.m.boss,a=X.m.bossArea;if(!b||!b.king||bossDone_())return;
  X.mons.push({id:"king",king:true,mini:true,stage:"E",tiny:"king",x:b.x,y:b.y,fx:b.x,fy:b.y,t:1,awake:false,zone:{id:"boss",stage:"E",x0:a.x0,x1:a.x1,y0:a.y0,y1:a.y1}});
}
// ราชาที่ยังไม่ตื่น (ตื่นแล้วดู miniState_ ใน foes.js): เข้าลานมาใกล้ หรือตีจากขอบลาน → ตื่น
function kingState_(m,dist,near){
  if(monArea_(m,X.p.x,X.p.y)&&dist<=6.5||near&&m.hp<m.maxHp){kingWake_(m);return "chase"}
  return Math.hypot(m.fx-m.hx,m.fy-m.hy)>0.3?"return":"wander";
}
async function kingWake_(m){
  const map=X,b=X.m.boss;m.awake=true;m.away=0;m.cool=1100;m.flip=X.p.fx<m.fx;
  if(map.kingMet){playBgm("boss");toast("👑 ราชาสไลม์ตื่นอีกแล้ว!");return}   // เคยเปิดตัวแล้ว: สู้ต่อได้เลย ไม่ขัดจังหวะ
  map.kingMet=true;
  await exSay_([{sprite:b.sprite,name:b.name,pose:"angry",text:b.line}]);
  if(X!==map)return;
  X.busy=true;playBgm("boss");await bossBanner_(b.name,WORLDS[0].boss.title);if(X===map)X.busy=false;
}
// ผู้เล่นออกจากลาน → ราชากลับไปหลับ เลือดเต็ม (updateFoe_ คืนค่าเกราะ/ช่วงให้) · สไลม์เล็กหายไป
function kingSleep_(m){m.awake=false;m.act=null;kingClear_();playBgm(screenTrack_("explore"))}
function kingClear_(){
  X.foeShots=[];X.foeWaves=[];X.mons=X.mons.filter(q=>{if(!q.minion||q.dead)return true;const [x,y]=footPx_(q.fx,q.fy);dust_(x,y,4);return false});
}
function kingSplit_(m,now){
  const [mx,my]=footPx_(m.fx,m.fy),Z=m.zone;puffs_(mx,my-20,{n:26,speed:150,cols:["#d8ff9a","#6fe04a","#2f8a3a"],life:560,r:3.4,g:220,drag:1.6});
  let left=Math.min(KING_MINIONS,KING_MINION_MAX-X.mons.filter(q=>q.minion&&!q.dead).length);
  for(let k=0;k<24&&left>0;k++){const a=k*2.4+m.phase,x=clamp(Math.round(m.fx+Math.cos(a)*2.4),Z.x0,Z.x1),y=clamp(Math.round(m.fy+Math.sin(a)*2),Z.y0,Z.y1);
    if(blocked_(x,y)||monAt_(x,y)||Math.hypot(x-X.p.fx,y-X.p.fy)<1.3)continue;
    const q=initMon_({id:"minion"+now+k,minion:true,stage:"A",tiny:"fmA",zone:Z,x,y,fx:x,fy:y},1);q.state="chase";q.pauseUntil=now+500;X.mons.push(q);dust_(x*TS+8,y*TS+TS,4);left--}
  toast("👑 ราชาแตกตัว! ใช้สกิลคิดเลขทำลายเกราะ");
}
const kingFirst_=()=>!((save.bosses[WORLDS[0].id]||{}).clears>0);
function kingReward_(){const s=bossStats(0),k=(kingFirst_()?1:0.5)*rewardMul();return {gold:Math.round(s.gold*k),xp:Math.round(s.xp*k)}}
// ผลเหมือนชนะบอสในฉากต่อสู้แบบเดิม: ดาวตาม HP ที่เหลือ · สถิติ · ทางเข้าป่าเปิด + อัญมณีขั้น 2 ครั้งแรก
function kingKilled_(m,now){
  const e=save.explore,id=WORLDS[0].id,first=kingFirst_(),hp=e.hp/effMaxHp(),stars=hp>=0.7?3:hp>=0.35?2:1,s=save.bosses[id]||{stars:0,clears:0},map=X;
  s.stars=Math.max(s.stars,stars);s.clears++;save.bosses[id]=s;save.stats.bossKills++;
  e.bossDone=true;X.invulnUntil=now+4000;kingClear_();X.zone=null;buildBase_();X.gateAnim={gid:"gForest",t0:now};setTimeout(()=>{if(X===map)X.gateAnim=null},1400);
  const gem=GEM_COLORS[Math.floor(Math.random()*GEM_COLORS.length)]+"2";if(first)bagAdd_({gem});
  SFX.win();shake_(7,600);const [mx,my]=footPx_(m.fx,m.fy);for(let i=0;i<4;i++)later_(now,i*170,()=>{puffs_(mx+(i%2?14:-14),my-16-i*7,{n:22,speed:190,cols:["#d8ff9a","#6fe04a","#2f8a3a"],life:700,r:4,g:240,drag:1.4});dust_(mx,my,6)});
  save.explore.hp=Math.min(effMaxHp(),e.hp+(skillLv("def")>=4?Math.round(effMaxHp()*0.25):0));
  setTimeout(async()=>{if(X!==map)return;playBgm(screenTrack_("explore"));
    await exSay_([kru_("celebrate",`ปราบราชาสไลม์ตัวเลขได้แล้ว! ${"⭐".repeat(stars)} ทุ่งหญ้าจำนวนกลับมาสงบสุข ทางเข้าป่าเศษส่วนฝั่งตะวันออกก็เปิดแล้วด้วย กลับไปรายงานครูที่หมู่บ้านก่อนนะ`),
      ...(first?[kru_("excited",`ราชาทำ 💎 ${gemInfo_(gem).name} ตกไว้ด้วย ครูใส่กระเป๋าให้แล้ว ลองเปิดดูสิ`)]:[])]);updateExHud_()},1500);
}
// แถบเลือดบนจอ (แทนกล่องภารกิจระหว่างสู้) · ขีดแบ่ง = จุดที่กางเกราะ
function kingBar_(){
  const k=king_(),on=!!(k&&k.awake&&!k.dead),el=$("ex-king");if(!el)return;
  if(on!==!el.classList.contains("hidden")){el.classList.toggle("hidden",!on);$("ex-wrap").classList.toggle("kingfight",on)}
  if(!on)return;$("ex-king-hp").style.width=Math.max(0,k.hp/k.maxHp*100)+"%";const t=k.armor?"🛡️ "+k.armor:"";if(el.dataset.ar!==t){el.dataset.ar=t;$("ex-king-ar").textContent=t}
}
// เตือนคลื่น: พื้นแดง = โดน · ช่องเขียว = ยืนตรงนี้ปลอดภัย (เขตเดียวกับ inGap_)
function waveWarn_(c,x,y,R,gap,k){
  c.save();c.translate(snap_(x),snap_(y));c.scale(1,EL_Y);const seg=(a,h,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.arc(0,0,R,a-h,a+h);c.closePath();c.fill()},half=Math.PI/2-WAVE_GAP;
  [gap+Math.PI/2,gap-Math.PI/2].forEach(a=>{seg(a,half,"rgba(228,59,68,.17)");c.save();c.scale(k,k);seg(a,half,"rgba(228,59,68,.2)");c.restore()});
  [gap,gap+Math.PI].forEach(a=>{seg(a,WAVE_GAP,`rgba(134,239,172,${0.26+0.12*Math.sin(k*18)})`);c.strokeStyle="#86efac";c.lineWidth=1.4;c.beginPath();c.moveTo(0,0);c.arc(0,0,R,a-WAVE_GAP,a+WAVE_GAP);c.closePath();c.stroke()});c.restore();
}
