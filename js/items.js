/* Math Quest V2 — กระเป๋าและของดรอปบนแผนที่ (กฎและข้อมูลอยู่ใน js/items-core.js)
   ของดรอปใช้รายการเดียวกับเหรียญ (X.coins ที่มี it) → ดูดเข้าตัว/หมดเวลา/ออกจากแผนที่ ทำงานเหมือนกัน */

const itIcon_=(i,s)=>`<i class="it" style="--i:${i};--s:${s||32}px"></i>`;
const lootName_=it=>it.mat?MATS[it.mat].name:gemInfo_(it.gem).name;
const lootI_=it=>it.mat?MATS[it.mat].i:gemInfo_(it.gem).i;
packImg_("items");

/* ---------------- ของดรอป ---------------- */
function dropLoot_(m,wx,wy,now){
  rollDrops_({mat:matOfMon_(m),armored:m.armorMax>0,mini:!!m.mini,night:!!m.night,minion:!!m.minion}).forEach(it=>{
    for(let i=0;i<(it.n||1);i++){const a=Math.random()*Math.PI*2,v=26+Math.random()*22;
      (X.coins=X.coins||[]).push({it:it.mat?{mat:it.mat,n:1}:it,wx,wy:wy-6,vx:Math.cos(a)*v*1.6,vy:Math.sin(a)*v*1.1,t0:now})}});
}
function bagAdd_(it,quiet){
  const b=save.bag,n=it.n||1,first=!Object.keys(b.mats).length&&!Object.keys(b.gems).length&&!b.slots.some(Boolean);
  if(it.mat)addTo_(b.mats,it.mat,n);else{addTo_(b.gems,it.gem,n);b.fresh=true}
  if(quiet||!X)return;
  const [px,py]=footPx_(X.p.fx,X.p.fy),g=it.gem&&gemInfo_(it.gem);floatText2_(`+${n} ${lootName_(it)}`,px,py-34-(X.lootRow=((X.lootRow||0)+1)%3)*9,g?g.css:"#e8ffc8",performance.now());
  if(g){SFX.item&&SFX.item();puffs_(px,py-14,{n:16,speed:80,cols:["#ffffff",g.css],life:520,r:2.2,glow:true})}
  if(first)toast("🎒 ได้ของชิ้นแรกแล้ว! กดรูปกระเป๋ามุมขวาบนเพื่อดูและคราฟต์");
}
function drawDrop_(c,cn,camX,camY,now){
  const img=packImg_("items");if(!img.complete||!img.naturalWidth)return;
  const a=now-cn.t0,b=a<420?20*4*(a/420)*(1-a/420):a<680?7*4*((a-420)/260)*(1-(a-420)/260):1.5+1.5*Math.sin(a/260),g=cn.it.gem&&gemInfo_(cn.it.gem),x=snap_(cn.wx-camX),y=snap_(cn.wy-camY);
  c.fillStyle="rgba(0,0,0,.24)";c.beginPath();c.ellipse(x,y+4,4.2,1.4,0,0,Math.PI*2);c.fill();
  if(g){glow_(c,x,y-b-1,14,g.css,0.45+0.15*Math.sin(now/180));if(Math.random()<0.06)part_({x:cn.wx+(Math.random()-0.5)*10,y:cn.wy-b-4-Math.random()*6,vy:-10,life:420,r:1.4,cols:["#ffffff",g.css],glow:true})}
  const S=11;c.imageSmoothingEnabled=false;c.drawImage(img,lootI_(cn.it)*16,0,16,16,snap_(x-S/2),snap_(y+4-S-b),S,S);
}

/* ---------------- หน้าต่างกระเป๋า ---------------- */
const BAG={tab:"use",qty:{}};
function toggleBag_(){
  if(!X)return;
  if(!$("ex-menu").classList.contains("hidden")){if($("ex-menu-body").querySelector(".bag-body")){SFX.click();closeExMenu()}return}
  if(!X.busy)openBag_();
}
function openBag_(tab,quiet){
  if(!quiet)SFX.click();if(tab)BAG.tab=tab;X.busy=true;X.held=null;X.attackHeld=false;
  if(BAG.tab==="gem"){save.bag.fresh=false;updateExHud_()}
  const old=$("ex-menu-body").querySelector(".bag-body"),top=old&&quiet?old.scrollTop:0;
  const T=[["use","ของใช้"],["mat","วัตถุดิบ"],["gem","อัญมณี"]];
  $("ex-menu-body").innerHTML=`<p class="pixel-label">BAG</p>
    <div class="bag-tabs">${T.map(([k,n])=>`<button type="button" class="${k===BAG.tab?"on":""}" onclick="openBag_('${k}')">${n}</button>`).join("")}</div>
    <div class="bag-body">${{use:bagUse_,mat:bagMat_,gem:bagGem_}[BAG.tab]()}</div>
    <button type="button" class="btn btn-gold btn-block" onclick="closeExMenu()">ปิดกระเป๋า</button>`;
  $("ex-menu").classList.remove("hidden");$("ex-menu-body").querySelector(".bag-body").scrollTop=top;
}
function bagUse_(){
  const e=save.explore,full=e.hp>=effMaxHp();
  return ["potion","tonic","shield","fifty","time"].map(k=>{
    const I=ITEMS[k],n=save.items[k]||0,map=k==="potion"||k==="tonic"||k==="shield",off=!n||k==="potion"&&full||k==="shield"&&X.defShield;
    const why=!map?"ใช้ในฉากต่อสู้ด่านและบอส":!n?(k==="tonic"?"ทำได้จากการคราฟต์":"ยังไม่มี"):k==="potion"&&full?"HP เต็มแล้ว":k==="shield"&&X.defShield?"มีโล่อยู่แล้ว":"";
    return `<div class="bag-row"><span class="big">${I.icon}</span><div><b>${esc(I.name)} ×${n}</b><small>${esc(I.desc)}${why?` · ${why}`:""}</small></div>
      ${map?`<button type="button" class="btn btn-lime btn-small" ${off?"disabled":""} onclick="bagUseItem_('${k}')">ใช้</button>`:""}</div>`}).join("")
    +(e.key?`<div class="bag-row"><span class="big">🗝️</span><div><b>กุญแจทองเหลือง</b><small>ใช้เปิดประตูทางตะวันออกของทุ่งคูณ</small></div></div>`:"");
}
function bagUseItem_(k){
  const e=save.explore,max=effMaxHp();if(!X||!(save.items[k]>0))return;
  if(k==="potion"){if(e.hp>=max)return;const h=Math.min(max-e.hp,Math.round(max*0.4));e.hp+=h;save.items.potion--;persist();SFX.heal();toast(`🧪 ฟื้นพลัง +${h} HP`);updateExHud_();openBag_("use",true);return}
  if(k==="shield"&&X.defShield)return;
  save.items[k]--;closeExMenu();const now=performance.now(),[px,py]=footPx_(X.p.fx,X.p.fy);
  if(k==="shield"){X.defShield=true;canvasFx_("shield",px,py-10,0.6);SFX.block&&SFX.block();toast("🛡️ มีโล่แล้ว กันการโจมตีครั้งถัดไป 1 ครั้ง")}
  if(k==="tonic"){X.powerUntil=Math.max(now,X.powerUntil||0)+20000;canvasFx_("crit",px,py-10,0.5);SFX.item&&SFX.item();toast("🍶 โจมตีแรง ×2 นาน 20 วินาที!")}
  persist();updateExHud_();
}
/* ---- วัตถุดิบ + คราฟต์ ---- */
const recipeName_=r=>r.name||(r.out.item?ITEMS[r.out.item].name:gemInfo_(r.out.gem).name);
const recipeIcon_=r=>r.out.item?`<span class="big">${ITEMS[r.out.item].icon}</span>`:r.out.gem==="*2"?`<span class="big">💎</span>`:itIcon_(gemInfo_(r.out.gem).i);
function bagMat_(){
  const b=save.bag,known=MAT_IDS.filter(k=>b.mats[k]||(k.length&&"jelly wing fluff claw tusk".includes(k))||save.explore.forest.visited||k==="night");
  const rows=RECIPES.filter(r=>Object.keys(r.need).every(k=>known.includes(k))).map(r=>({r,max:craftMax_(b,r)})).sort((x,y)=>(y.max>0)-(x.max>0));
  return `<div class="bag-grid">${known.map(k=>{const n=b.mats[k]||0,M=MATS[k];return `<div class="bag-cell ${n?"":"none"}" title="ได้จาก${esc(M.at)}">${itIcon_(M.i)}<i class="n" style="font-style:normal">${n||""}</i><span>${esc(M.name)}</span></div>`}).join("")}</div>
    <p class="bag-h">🔨 คราฟต์ด้วยการคิดเลข</p><small style="opacity:.75">ตอบโจทย์ให้ถูกแล้วได้ของ ตอบผิดหรือยกเลิก วัตถุดิบไม่หาย</small>
    ${rows.map(({r,max})=>{const n=clamp(BAG.qty[r.id]||1,1,Math.max(1,max));BAG.qty[r.id]=n;
      return `<div class="bag-row craft-row">${recipeIcon_(r)}<div><b>${esc(recipeName_(r))}${r.out.gem&&r.out.gem!=="*2"?` · ${esc(gemInfo_(r.out.gem).text)}`:""}</b>
        <small>${Object.keys(r.need).map(k=>{const h=b.mats[k]||0;return `<span class="need ${h>=r.need[k]*n?"yes":"no"}" title="${esc(MATS[k].name)} จาก${esc(MATS[k].at)}">${itIcon_(MATS[k].i,20)} ${h}/${r.need[k]*n}</span>`}).join("")}</small>${max?"":`<small>หาได้จาก ${Object.keys(r.need).filter(k=>(b.mats[k]||0)<r.need[k]).map(k=>esc(MATS[k].at)).join(" และ ")}</small>`}</div>
        ${max?`<div class="qty"><button type="button" ${n<=1?"disabled":""} onclick="craftQty_('${r.id}',-1)" aria-label="ลด">−</button><b>${n}</b><button type="button" ${n>=max?"disabled":""} onclick="craftQty_('${r.id}',1)" aria-label="เพิ่ม">+</button>
        <button type="button" class="btn btn-lime btn-small" style="width:auto" onclick="craftStart_('${r.id}')">ทำ</button></div>`:""}</div>`}).join("")}`;
}
function craftQty_(id,d){BAG.qty[id]=(BAG.qty[id]||1)+d;SFX.click();openBag_("mat",true)}
async function craftStart_(id){
  const r=RECIPES.find(q=>q.id===id),n=BAG.qty[id]||1;if(!r||!X||craftMax_(save.bag,r)<n)return;
  SFX.click();$("ex-menu").classList.add("hidden");
  const q=craftQuestion_(save.bag,r,n,recipeName_(r).replace(/ \(.*/,"")),ok=await askNumber({title:`🔨 ทำ${recipeName_(r)} ×${n}`,text:q.text,answer:q.answer,hint:q.hint,portrait:`<span class="craft-pic">${recipeIcon_(r)}</span>`});
  if(!X)return;
  if(ok){save.stats.correct++;const got=craftDo_(save,r,n);BAG.qty[id]=1;if(got){if(got.some(g=>g.gem))save.bag.fresh=true;
    toast(`ได้ ${r.out.item?`${ITEMS[r.out.item].icon} ${ITEMS[r.out.item].name} ×${n}`:`💎 ${got.map(g=>gemInfo_(g.gem).name).join(", ")}`}`)}persist();updateExHud_()}
  openBag_("mat",true);
}
/* ---- อัญมณี ---- */
function bagGem_(){
  const b=save.bag,own=GEM_IDS.filter(id=>b.gems[id]);
  return `<div class="gem-slots">${b.slots.map((id,i)=>{const g=gemInfo_(id);
      return g?`<button type="button" class="gem-slot full" style="--gc:${g.css}" onclick="gemSet_(${i},null)">${itIcon_(g.i)}<b>${esc(g.name)}</b><small>${esc(g.text)}<br>แตะเพื่อถอด</small></button>`
        :`<div class="gem-slot"><small>ช่องว่าง ${i+1}<br><br>${own.length?"กด “ใส่” ที่อัญมณีด้านล่าง":"ยังไม่มีอัญมณี"}</small></div>`}).join("")}</div>
    ${own.length?own.map(id=>{const g=gemInfo_(id),n=b.gems[id];return `<div class="bag-row">${itIcon_(g.i)}<div><b style="color:${g.css}">${esc(g.name)} ×${n}</b><small>${esc(g.text)}${g.tier<GEM_MAX?` · รวม 3 เม็ดได้ขั้น ${g.tier+1}`:" · ขั้นสูงสุด"}</small></div>
      ${g.tier<GEM_MAX?`<button type="button" class="btn btn-ghost btn-small" ${n>=GEM_MERGE?"":"disabled"} onclick="gemMerge_('${id}')">รวม 3</button>`:""}<button type="button" class="btn btn-lime btn-small" onclick="gemPut_('${id}')">ใส่</button></div>`}).join("")
      :`<p style="opacity:.8;font-size:.9rem">อัญมณีได้จากมินิบอสครั้งแรก มอนที่มีเกราะ 🛡️ ปีศาจกลางคืน หรือคราฟต์เองในแท็บวัตถุดิบ</p>`}`;
}
function gemSet_(slot,id){if(equipGem_(save.bag,slot,id)){SFX.item?SFX.item():SFX.click();const e=save.explore;e.hp=Math.min(e.hp,effMaxHp());persist();updateExHud_()}openBag_("gem",true)}
function gemPut_(id){const i=save.bag.slots.indexOf(null);gemSet_(i<0?BAG.last=((BAG.last||0)+1)%GEM_SLOTS:i,id)}   // เต็มแล้ว → สลับทีละช่อง
function gemMerge_(id){const up=mergeGem_(save.bag,id);if(up){SFX.levelUp();toast(`💎 รวมเป็น ${gemInfo_(up).name} แล้ว!`);persist()}openBag_("gem",true)}
