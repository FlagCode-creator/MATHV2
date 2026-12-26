/* Math Quest V2 — ของลับ: เมล็ดทอง 15 เม็ด · สมุดของลับ · ชุดพิเศษ · ห้องลับ · อีสเตอร์เอ้ก 5 อย่าง
   ตำแหน่ง/คำใบ้อยู่ใน SEEDS, EGGS (js/forest-data.js) · จำนวนรางวัลอยู่ใน SEED_REWARDS (js/puzzle-core.js)
   วัตถุที่วาด/กด/เหยียบ ลงทะเบียนใน OBJ_KINDS (js/puzzles.js) */

const secrets_=()=>save.explore.secrets;
const mapSeeds_=m=>SEEDS.filter(s=>s.map===m);
function secretObjs_(mapId){
  const out=mapSeeds_(mapId).filter(s=>!secrets_().seeds[s.id]).map(s=>({k:s.how,s,x:s.x,y:s.y,solid:s.how==="bush"||s.how==="rock"}));
  if(mapId==="hollow")out.push({k:"arcade",x:3,y:3,solid:true},...[[2,6],[9,6],[6,2]].map(([x,y],i)=>({k:"glowmush",i,x,y})));
  applyRetro_();
  return out;
}

/* ---------------- เก็บเมล็ดทอง ---------------- */
async function getSeed_(o){
  const S=secrets_(),s=o.s;if(S.seeds[s.id])return;
  const n0=seedCount_(S.seeds);S.seeds[s.id]=true;persist();objsInit_();
  const n=n0+1,now=performance.now(),won=SEED_REWARDS.find(r=>r.need===n);
  canvasFx_("crit",s.x*TS+8,s.y*TS,0.5);floatText2_("🌟 "+n+"/"+SEEDS.length,s.x*TS+8,s.y*TS-14,"#fee761",now);SFX.levelUp();
  const say=[kru_("excited",`เจอเมล็ดทองแล้ว! ตอนนี้มี ${n} จาก ${SEEDS.length} เม็ด`+(n===1?" ดูว่าที่ไหนยังเหลือได้ใน \"สมุดของลับ\" ที่เมนู ☰":""))];
  if(won)say.push(kru_("celebrate",`ครบ ${won.need} เม็ด! ปลดล็อก${won.name} (${won.desc}) และฉายา "${won.title}" เปลี่ยนชุดได้ในสมุดของลับ`));
  await exSay_(say);updateExHud_();
}
const seedGem_=(c,x,y,now)=>{   // เมล็ดทองลอยขึ้นลง
  const R=px_(c,x,y-4+Math.round(Math.sin(now/300)*1.5));
  c.save();c.globalCompositeOperation="lighter";c.globalAlpha=0.35+0.12*Math.sin(now/250);const g=c.createRadialGradient(x,y-9,0,x,y-9,13);g.addColorStop(0,"#fee761");g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect(x-13,y-22,26,26);c.restore();
  R(-3,-9,6,8,"#181425");R(-4,-7,8,5,"#181425");R(-2,-8,4,6,"#feae34");R(-3,-6,6,3,"#feae34");R(-2,-7,2,3,"#fee761");R(-1,-7,1,1,"#fff");R(0,-11,1,2,"#3e8948");R(1,-12,2,1,"#63c74d");
};
const star_=(c,x,y,r,q)=>{c.fillStyle=q;c.fillRect(x-r,y,r*2+1,1);c.fillRect(x,y-r,1,r*2+1);if(r>2)c.fillRect(x-1,y-1,3,3)};
OBJ_KINDS.tree={draw:(c,x,y,o,now)=>seedGem_(c,x,y,now),step:o=>{getSeed_(o)}};
OBJ_KINDS.dig={flat:true,
  draw(c,x,y,o,now){c.fillStyle="rgba(60,36,20,.35)";c.fillRect(x-4,y-5,8,2);c.fillRect(x-2,y-7,5,1);
    const t=now%4000;if(t<700){const k=Math.sin(t/700*Math.PI);star_(c,x,y-8,Math.round(k*5),"#fff8c8");star_(c,x+5,y-13,Math.round(k*2),"#fee761")}},
  use(o){SFX.hit&&SFX.hit();dust_(o.x*TS+8,o.y*TS+10,6);getSeed_(o);return true}};
OBJ_KINDS.bush={
  draw(c,x,y,o,now){const im=themed_("bush",(o.x+o.y)%2,themeAt_(X.mapId,o.x,o.y)),t=(now+o.x*330)%2200,sh=t<520?Math.round(Math.sin(t/38)*1.4):0;
    shade_(c,x,y,8);c.drawImage(im,x-Math.round(im.width/2)+sh,y-im.height);if(sh>0){c.fillStyle="#fee761";c.fillRect(x-1,y-im.height+4,1,1)}}};
OBJ_KINDS.rock={
  draw(c,x,y,o,now){const im=spriteCanvas("obj_rock"),R=px_(c,x,y);shade_(c,x,y,8);c.drawImage(im,x-Math.round(im.width/2),y-im.height);
    const q=0.6+0.4*Math.sin(now/300);c.globalAlpha=q;[[-1,-11],[0,-10],[0,-9],[1,-8],[0,-7],[-1,-6],[2,-9],[3,-10],[-2,-7],[-3,-8],[-1,-5]].forEach(([a,b])=>R(a,b,1,1,"#fee761"));c.globalAlpha=1},
  use(o){crackRock_(o);return true}};
async function crackRock_(o){
  if((await askSecret_("🪨 หินร้าวสีทอง","หินก้อนนี้มีบางอย่างอยู่ข้างใน ตอบโจทย์ให้ถูกแล้วหินจะแตก"))!==true)return;
  dust_(o.x*TS+8,o.y*TS+10,8);SFX.hit&&SFX.hit();await getSeed_(o);
}
// โจทย์ระดับยาก 1 ข้อ: หมู่บ้าน/ทุ่ง = หัวข้อ A–E · ป่า = F–I · คืน true/false หรือ null เมื่อยังไม่พร้อม
async function askSecret_(title,intro,zone,lv=2){
  if(intro&&!await choose_({title,text:intro,options:[{label:`ลองตอบ (โจทย์ระดับ${SKILL_LEVELS[lv].name})`,cls:"btn-lime",value:1}]}))return null;
  const stage=zone||pickOne(regionOf_(X.mapId).zones),L=SKILL_LEVELS[lv];
  const q=pickForLevel_(lv,()=>makeQuestion({id:stage},skillSubFor_(lv,stage,save.explore.kills[stage]||0,false)));
  const r=await askTimed_({title,text:q.text,answer:q.answer,options:q.options,seconds:L.seconds+bonusTime(),portrait:`<img class="pixelated" src="${mascotSrc("thinking")}" alt="">`});
  save.stats[r.ok?"correct":"wrong"]++;persist();return r.ok;
}

/* ---------------- โจมตีโดนพุ่มไม้/ไก่ (เรียกจาก resolveSwing_ และ updateShots_) ---------------- */
const isChicken_=a=>a.kind!=="cow";
function swingObjs_(box,ox,oy,face,now){
  const front=facingTile_(X.p.fx,X.p.fy,X.p.dir),hit=(mx,my,bw,bh)=>box&&meleeHits_(box,ox,oy,face,mx,my,bw,bh);
  const bush=(X.objs||[]).find(o=>o.k==="bush"&&(o.x===front[0]&&o.y===front[1]||hit(o.x*TS+8,o.y*TS+15,7,14)));if(bush)cutBush_(bush);
  const a=(X.critters||[]).find(a=>isChicken_(a)&&(hit(a.x,a.y,6,12)||Math.floor(a.x/TS)===front[0]&&Math.floor((a.y-1)/TS)===front[1]));if(a)pokeChicken_(a,now);
}
function shotObjs_(s,r,now){   // คืน true = กระสุนหยุด
  const bush=(X.objs||[]).find(o=>o.k==="bush"&&Math.abs(s.x-(o.x*TS+8))<8+r&&s.y>o.y*TS-6&&s.y<o.y*TS+TS+r);if(bush){cutBush_(bush);return true}
  const a=(X.critters||[]).find(a=>isChicken_(a)&&!s.hit.has(a)&&Math.abs(s.x-a.x)<6+r&&s.y>a.y-14-r&&s.y<a.y+r);if(a){s.hit.add(a);pokeChicken_(a,now)}
  return false;
}
function cutBush_(o){for(let i=0;i<8;i++)leaf_(o.x*TS+3+Math.random()*10,o.y*TS+Math.random()*10);SFX.hit&&SFX.hit();getSeed_(o)}
function leaf_(wx,wy,col){(X.leafs=X.leafs||[]).push({wx,wy,vx:(Math.random()-0.5)*26,vy:-14-Math.random()*16,t0:performance.now(),col:col||pickOne(["#63c74d","#3e8948","#a4e07e"])})}

/* ---------------- 1) ฝูงไก่เอาคืน (สถานะอยู่ใน X เท่านั้น ปิดเกมแล้วหาย) ---------------- */
function pokeChicken_(a,now){
  if(X.rage&&now<X.rage.until)return;
  a.hop=now;a.next=now;floatText2_(a.kind==="chick"?"จิ๊บ!":"กุ๊ก!",a.x,a.y-18,"#fff4dc",now);
  const r=chickenHits_(X.pokes||[],now);X.pokes=r.hits;if(!r.rage)return;
  X.rage={until:now+10000};foundEgg_("chicken");toast("🐔 ฝูงไก่โกรธแล้ว! หนีเร็ว!");SFX.crit&&SFX.crit();
  for(let i=0;i<4;i++){const t=i*Math.PI/2+0.6,x=a.x+Math.cos(t)*20,y=a.y+Math.sin(t)*14,ok=!blocked_(Math.floor(x/TS),Math.floor((y-2)/TS));   // เพื่อนไก่มาช่วย
    X.critters.push({...a,kind:i%2?"hen":"chicken",x:ok?x:a.x,y:ok?y:a.y,tx:null,ty:null,temp:true,seen:now})}
  X.critters.filter(isChicken_).forEach(q=>emote_(q,"!",18));
}
function updateRage_(now){
  if(!X.rage)return;
  if(now>=X.rage.until){X.rage=null;X.critters=X.critters.filter(a=>!a.temp);X.critters.forEach(a=>{if(isChicken_(a))a.tx=null});return}
  if(X.busy)return;
  const [px,py]=footPx_(X.p.fx,X.p.fy);
  X.critters.forEach((a,i)=>{if(!isChicken_(a))return;a.tx=px+Math.cos(i*2.4)*3;a.ty=py+Math.sin(i*2.4)*2;
    if(Math.abs(a.x-px)<9&&Math.abs(a.y-py)<8&&canBeHit_(now,X.invulnUntil)){a.hop=now;hurtPlayer_(save.explore.hp>1?1:0,(a.x-8)/TS,(a.y-14)/TS,now)}});
}
const critterSpeed_=(a,K)=>X.rage&&isChicken_(a)?62:K.speed;

/* ---------------- 2) บ่อน้ำเลขเจ็ด ---------------- */
async function openWell_(){
  const S=secrets_(),say=(t,name)=>exSay_([{sprite:"obj_well",name:name||"บ่อน้ำ",text:t}]);
  if(S.eggs.well)return say("น้ำในบ่อใสแจ๋ว ปลาทองโบกครีบทักทายเธออยู่ก้นบ่อ ✨");
  const v=await choose_({title:"บ่อน้ำ",text:"น้ำในบ่อใสแจ๋ว สะท้อนเงาของเธอที่ดูเก่งขึ้นทุกวัน ลองโยนเหรียญลงไปไหม?",options:[{label:"โยนเหรียญ 🪙 1",cls:"btn-lime",value:1}]});
  if(!v)return;
  if(save.gold<1)return toast("ไม่มีเหรียญเลย");
  save.gold--;S.well++;SFX.coin();
  if(S.well<7){persist();updateExHud_();toast(`จ๋อม... เหรียญที่ ${S.well}`+(S.well===5?" มีเงาอะไรว่ายผ่านไป":S.well===6?" น้ำเริ่มเรืองแสง!":""));return}
  save.gold+=77;foundEgg_("well");SFX.levelUp();updateExHud_();
  await say("บุ๋ง บุ๋ง... เธอโยนเหรียญครบ 7 เหรียญพอดี! เลข 7 คือเลขโปรดของข้า รับไปเลย 🪙 77","ปลาทองก้นบ่อ");
}

/* ---------------- 3) ครูแฟล็กแอบเต้นตอนกลางคืน ---------------- */
const isNight_=now=>dayLight_(dayPhase_(now)).dark>=0.3;
function updateDance_(now){
  const f=X.npcs.find(n=>n.id==="flag");if(!f)return;
  const d=Math.hypot(X.p.fx-f.x,X.p.fy-f.y);
  f.dance=d>(f.dance?3:4.5)&&!X.busy&&isNight_(now)&&save.explore.talkedFlag&&!reportDue_();
  if(f.dance){if(d<11)X.sawDance=true;if(now>(f.noteAt||0)){f.noteAt=now+1900;emote_(f,"♪",CHAR_ART_H+2)}return}
  if(X.sawDance&&d<=3&&!X.busy){
    X.sawDance=false;f.dir="down";emote_(f,"!",CHAR_ART_H+2);
    if(secrets_().eggs.dance)floatText2_("ครูไม่ได้เต้นนะ!",f.x*TS+8,f.y*TS-22,"#fff4dc",now);
    else{foundEgg_("dance");exSay_([kru_("remind","อ้าว! มาตั้งแต่เมื่อไหร่ ครูไม่ได้เต้นนะ! ครูแค่... ยืดเส้นก่อนตรวจการบ้าน")])}
  }
}
// ท่าเต้น: หันตามจังหวะ + กระโดด · คืน {dir, hop, lean}
function danceStep_(now){const b=Math.floor(now/260);return {dir:["down","left","down","right","down","left","up","right"][b%8],hop:Math.abs(Math.sin(now/260*Math.PI))*4/TS,lean:(b%2?1:-1)*1.5/TS}}

/* ---------------- 4) หินฟีโบนัชชี → ห้องลำดับ · ทางเข้าโพรงเห็ด ---------------- */
const caveMouth_=(c,x,y)=>{const R=px_(c,x,y);R(-7,-13,14,13,"#181425");R(-9,-10,18,10,"#181425");R(-8,-9,16,9,"#2a2028");R(-6,-12,12,12,"#2a2028");R(-5,-9,10,9,"#0b0814");R(-7,-6,2,6,"#5a4a46");R(5,-6,2,6,"#5a4a46")};
OBJ_KINDS.hole={flat:true,draw(c,x,y,o,now){caveMouth_(c,x,y);const R=px_(c,x,y);[[-9,-2,"#2ce8f5"],[8,-3,"#b55088"]].forEach(([a,b,q],i)=>{R(a-2,b-2,5,3,"#181425");R(a-1,b-2,3,2,q);R(a,b,1,2,"#fbe8c8");if(Math.sin(now/500+i*2)>0.4)R(a,b-4,1,1,q)})}};
OBJ_KINDS.fib={solid:()=>!secrets_().eggs.fib,flat:false,
  draw(c,x,y,o,now){
    if(secrets_().eggs.fib)return caveMouth_(c,x,y);
    const R=px_(c,x,y);shade_(c,x,y,11);R(-10,-20,20,20,"#181425");R(-8,-22,16,3,"#181425");R(-9,-19,18,18,"#8b9bb4");R(-7,-21,14,3,"#c0cbdc");R(-9,-19,3,18,"#c0cbdc");R(6,-19,3,18,"#5a6988");
    [1,1,2,3,5].forEach((n,i)=>R(-6+i*2.5,-6-n*2,1,n*2,"#2ce8f5"));
    if(near_(o,2.6))tag_(x,y-25,"1  1  2  3  5  ?",{bg:"#c8fbff"})},
  use(){if(secrets_().eggs.fib)return NO_HIT;fibStone_();return true}};
async function fibStone_(){
  if(!await askNumber({title:"🗿 หินสลักลำดับ",text:"บนหินสลักว่า 1, 1, 2, 3, 5, ? ตัวเลขถัดไปคืออะไร",answer:8,hint:"ลองบวกสองตัวสุดท้ายเข้าด้วยกัน 1+1=2, 1+2=3, 2+3=5 แล้วตัวต่อไปล่ะ"}))return;
  foundEgg_("fib");objsInit_();SFX.levelUp();dust_(106*TS+8,58*TS+12,10);
  await exSay_([kru_("excited","ครืด... หินเลื่อนออก มีทางลงไปข้างใต้! ลำดับแบบนี้ชื่อว่า \"ฟีโบนัชชี\" เจอได้ในเกสรดอกทานตะวันด้วยนะ")]);
}

/* ---------------- 5) ตู้เกมเก่าในโพรงเห็ด · หีบ 3 ข้อติด ---------------- */
OBJ_KINDS.arcade={
  draw(c,x,y,o,now){const R=px_(c,x,y),on=secrets_().retro;shade_(c,x,y,10);R(-9,-30,18,30,"#181425");R(-8,-29,16,28,"#68386c");R(-8,-29,16,5,"#b55088");R(-6,-28,12,2,"#fee761");R(-7,-23,14,11,"#181425");R(-6,-22,12,9,"#306230");
    const f=Math.floor(now/300)%6;R(-5+f,-18,2,2,"#9bbc0f");R(3,-20,2,2,"#9bbc0f");R(-5,-14,10,1,"#8bac0f");R(-8,-11,16,4,"#8b9bb4");R(-5,-13,1,3,"#181425");R(-6,-14,3,2,"#e43b44");R(1,-10,2,2,"#feae34");R(4,-10,2,2,"#2ce8f5");if(on)R(5,-28,2,2,"#63c74d")},
  use(){arcade_();return true}};
OBJ_KINDS.glowmush={draw(c,x,y,o,now){const R=px_(c,x,y),q=["#2ce8f5","#b55088","#63c74d"][o.i%3];R(-1,-5,3,5,"#e4c8a0");R(-6,-10,12,5,"#181425");R(-5,-9,10,3,q);R(-3,-11,6,2,"#181425");R(-2,-10,4,2,q);R(-3,-9,2,1,"#fff");const t=(now/1400+o.i/3)%1;c.globalAlpha=1-t;R(Math.round(Math.sin(t*6+o.i)*4),-12-Math.round(t*12),1,1,q);c.globalAlpha=1}};
Object.assign(EXPLORE_MAPS.hollow,{glow:[[2,6,"#1a8c96"],[9,6,"#7a3560"],[6,2,"#3c7a2e"],[3,3,"#4a6a20"]]});
Object.assign(EXPLORE_MAPS.seqroom,{glow:[[5,3,"#7a6420"],[2,2,"#24507a"],[8,2,"#24507a"]]});
async function arcade_(){
  const S=secrets_(),on=S.retro;
  const v=await choose_({title:"🕹️ ตู้เกมเก่า",text:on?"จอเปลี่ยนเป็นสีเขียวอยู่ ปิดเครื่องแล้วกลับเป็นสีปกติไหม?":"ตู้เกมฝุ่นจับ แต่ไฟยังติดอยู่! มีปุ่มใหญ่เขียนว่า \"1989\" กดดูไหม?",options:[{label:on?"ปิดเครื่อง":"กดปุ่ม",cls:"btn-lime",value:1}]});
  if(!v)return;
  S.retro=!on;foundEgg_("arcade");applyRetro_();SFX.win();
  if(!on)await exSay_([kru_("excited","โลกทั้งใบกลายเป็นสีเขียว! เปิดปิดได้ตลอดในสมุดของลับ ที่เมนู ☰")]);
}
function applyRetro_(){$("ex-canvas").classList.toggle("retro",!!(save&&save.explore&&save.explore.secrets&&save.explore.secrets.retro))}
// หีบในห้องลับ · คืนข้อความรางวัล หรือ "" ถ้ายังไม่ได้
async function secretChest_(ch){
  if(ch.kind==="gift"){save.gold+=150;save.items.potion=(save.items.potion||0)+2;return "ได้ 🪙 150 และ 🧪 ยาฟื้นพลัง 2 ขวด"}
  if(!await choose_({title:"🧰 หีบเห็ดเรืองแสง",text:"หีบนี้มีกุญแจ 3 ดอก ต้องตอบโจทย์ให้ถูก 3 ข้อติดกัน ผิดข้อเดียวต้องเริ่มใหม่ พร้อมไหม?",options:[{label:"เริ่มเลย",cls:"btn-lime",value:1}]}))return "";
  for(let i=1;i<=3;i++){if(await askSecret_(`🧰 กุญแจดอกที่ ${i}/3`)!==true){toast("กุญแจล็อกกลับหมดแล้ว ลองใหม่ได้เสมอนะ");return ""}}
  save.gold+=150;return "ได้ 🪙 150";
}
function foundEgg_(id){const S=secrets_();if(S.eggs[id])return;S.eggs[id]=true;persist();toast(`🥚 พบอีสเตอร์เอ้ก: ${EGGS.find(q=>q.id===id).name}`)}

/* ---------------- คำใบ้จากน้องต้นกล้า: ครั้งละ 1 เม็ดที่ยังไม่เจอ ---------------- */
function seedHint_(){
  const S=secrets_(),maps=["village","field"].concat(save.explore.forest.visited?["forest"]:[]);
  const left=maps.flatMap(mapSeeds_).filter(s=>!S.seeds[s.id]);if(!left.length)return "";
  const s=left[S.hint%left.length];S.hint++;persist();return s.hint;
}

/* ---------------- สมุดของลับ + ชุดพิเศษ ---------------- */
Object.assign(OUTFIT_PAL,{firefly:["#22381c","#4a6a24","#c8e05a"],leaf:["#6a2a14","#c8641e","#f5b041"],galaxy:["#1a1440","#4a34a0","#9ad8ff"]});
function openSecrets_(){
  SFX.click();X.busy=true;X.held=null;
  const S=secrets_(),n=seedCount_(S.seeds),row=(m,name)=>{const all=mapSeeds_(m),got=all.filter(s=>S.seeds[s.id]).length;
    return `<div class="sec-row"><span>${name}</span><div class="daily-bar"><span style="width:${got/all.length*100}%;background:#fbbf24"></span></div><b>${got}/${all.length}</b></div>`};
  const eggs=EGGS.filter(q=>S.eggs[q.id]).length;
  $("ex-menu-body").innerHTML=`<p class="pixel-label">SECRETS</p><h3 style="margin:4px 0 8px">🌟 สมุดของลับ</h3>
    <div class="sec-box"><b>เมล็ดทอง ${n}/${SEEDS.length}</b>${row("village","หมู่บ้าน")}${row("field","ทุ่งหญ้า")}${save.explore.forest.visited?row("forest","ป่าเศษส่วน"):`<div class="sec-row"><span>???</span><small>ที่ที่ยังไปไม่ถึง</small></div>`}
      <small>หาไม่เจอ? ลองคุยกับน้องต้นกล้าในหมู่บ้าน</small></div>
    <div class="outfit-grid sec-grid">${SEED_REWARDS.map(r=>{const own=n>=r.need,on=save.outfit===r.outfit,[a,b,c]=OUTFIT_PAL[r.outfit];
      return `<button type="button" class="btn btn-ghost outfit-btn${on?" on":""}" ${own?"":"disabled"} onclick="wearSecret_('${r.outfit}')"><span class="swatch" style="background:linear-gradient(135deg,${c},${b} 55%,${a})"></span>${own?r.name:"???"}<small>${on?"ถอดชุดนี้":own?r.desc:`ครบ ${r.need} เม็ด`}</small></button>`}).join("")}</div>
    <div class="sec-box"><b>อีสเตอร์เอ้ก ${eggs}/${EGGS.length}</b>${EGGS.map(q=>`<div class="sec-egg">${S.eggs[q.id]?`🥚 <b>${q.name}</b> <small>${q.desc}</small>`:`<span>❔ ???</span>`}</div>`).join("")}</div>
    ${S.eggs.arcade?`<button type="button" class="btn btn-ghost btn-block" onclick="toggleRetro_()">🕹️ จอเกมเก่าสีเขียว: ${S.retro?"เปิดอยู่":"ปิดอยู่"}</button>`:""}
    <button type="button" class="btn btn-gold btn-block" onclick="closeExMenu()">ปิด</button>`;
  $("ex-menu").classList.remove("hidden");
}
function wearSecret_(id){const r=SEED_REWARDS.find(r=>r.outfit===id);if(!r||seedCount_(secrets_().seeds)<r.need)return;save.outfit=save.outfit===id?null:id;persist();updateExHud_();openSecrets_()}
function toggleRetro_(){const S=secrets_();if(!S.eggs.arcade)return;S.retro=!S.retro;persist();applyRetro_();openSecrets_()}

/* ---------------- วาด/อัปเดตทุกเฟรม: ใบไม้ที่ต้นลอดได้ · เอฟเฟกต์ชุดพิเศษ ---------------- */
function secretsFrame_(ents,c,camX,camY,now){
  updateRage_(now);updateDance_(now);
  if(!X.passages){X.passages=[];X.m.rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==="t")X.passages.push([x,y])}))}
  X.passages.forEach(([x,y],i)=>{for(let k=0;k<2;k++){const t=((now+i*700+k*1300)%2600)/2600,wx=x*TS+8+Math.sin(t*7+k*2)*7-camX,wy=y*TS-14+t*30-camY;
    if(wx<-8||wy<-8||wx>999||wy>999)continue;
    ents.push({y:y+0.5,draw:()=>{c.globalAlpha=t>0.8?(1-t)*5:1;c.fillStyle=pick2_(LEAF_COL[themeAt_(X.mapId,x,y)]||["#9ad35a","#e9b949"],k);c.fillRect(Math.round(wx),Math.round(wy),2,1);c.fillRect(Math.round(wx)+1,Math.round(wy)+1,1,1);c.globalAlpha=1}})}});
  const p=X.p,[px,py]=footPx_(p.fx,p.fy),id=save.outfit;
  if(id==="leaf"&&p.moving&&now>(X.nextLeaf||0)){X.nextLeaf=now+110;leaf_(px+(Math.random()-0.5)*10,py-4-Math.random()*14,pickOne(["#d9702a","#f5b041","#c0392b"]))}
  if(id==="galaxy"&&p.moving&&now>(X.nextStar||0)){X.nextStar=now+70;(X.trail=X.trail||[]).push({x:px+(Math.random()-0.5)*9,y:py-2-Math.random()*16,t0:now,q:pickOne(["#fff","#9ad8ff","#c7a0ff","#fee761"])})}
  if(X.trail){X.trail=X.trail.filter(s=>now-s.t0<900);if(X.trail.length)ents.push({y:p.fy-0.02,draw:()=>X.trail.forEach(s=>{const k=1-(now-s.t0)/900;c.globalAlpha=k;star_(c,Math.round(s.x-camX),Math.round(s.y-camY),k>0.6?2:1,s.q);c.globalAlpha=1})})}
  if(id==="firefly")ents.push({y:p.fy+0.02,draw:()=>{c.globalCompositeOperation="lighter";for(let i=0;i<4;i++){const a=now/900+i*1.57,x=Math.round(px+Math.cos(a)*13-camX),y=Math.round(py-14+Math.sin(a*1.7+i)*9-camY),b=0.55+0.45*Math.sin(now/260+i*2);
    const g=c.createRadialGradient(x,y,0,x,y,6);g.addColorStop(0,`rgba(210,240,90,${0.7*b})`);g.addColorStop(1,"rgba(120,180,30,0)");c.fillStyle=g;c.fillRect(x-6,y-6,12,12);c.fillStyle="#f8ffb0";c.fillRect(x,y,1,1)}c.globalCompositeOperation="source-over"}});
  if(X.leafs){X.leafs=X.leafs.filter(l=>now-l.t0<900);if(X.leafs.length)ents.push({y:p.fy+0.03,draw:()=>X.leafs.forEach(l=>{const s=(now-l.t0)/1000;c.globalAlpha=1-s/0.9;c.fillStyle=l.col;c.fillRect(Math.round(l.wx+l.vx*s+Math.sin(s*9)*2-camX),Math.round(l.wy+l.vy*s+42*s*s-camY),2,2);c.globalAlpha=1})})}
}
const pick2_=(a,i)=>a[i%a.length];
