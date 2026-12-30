/* Math Quest V2 — ชาวป่า หีบประจำโซน กองไฟ ของตกแต่ง แผนที่ย่อ และรายการของป่าเศษส่วน
   ข้อมูล (ตำแหน่ง บทพูด) อยู่ใน js/forest-extra.js · ความคืบหน้าโซนอยู่ใน zoneTasks_ (js/activity-core.js) */

const fst_=()=>save.explore.forest;

/* ---------------- ชาวป่า: s = 0 ยังไม่รับงาน · 1 กำลังทำ · 2 เสร็จ · n = ทำไปแล้ว · got = ของที่เก็บแล้ว ---------------- */
const folk_=id=>fst_().folk[id]||(fst_().folk[id]={s:0,n:0,got:[]});
const folkNeed_=q=>q.kind==="letter"?1:q.n;
// ภาพหน้าในกล่องบทสนทนา: ตัดจาก folk.png ครั้งแรกที่ใช้
function folkSprite_(row){
  const k="folk"+row,im=packImg_("folk");
  if(!SPRITE_CACHE[k]&&im.naturalWidth){const cv=document.createElement("canvas");cv.width=cv.height=24;cv.getContext("2d").drawImage(im,0,row*32+2,24,24,0,0,24,24);SPRITE_CACHE[k]=cv.toDataURL()}
  return SPRITE_CACHE[k]?k:"npc_kid";
}
const folkSay_=(q,text)=>({sprite:folkSprite_(q.row),name:q.name,text});
OBJ_KINDS.folk={
  draw(c,x,y,o,now){
    const q=o.q,st=folk_(q.id),im=packImg_("folk");shade_(c,x,y,7);
    if(im.naturalWidth){c.save();c.translate(x,y);if(X.p.fx<o.x)c.scale(-1,1);c.drawImage(im,Math.floor(now/520+q.row)%2*24,q.row*32,24,32,-12,-31,24,32);c.restore()}
    if(st.s===1){const ok=st.n>=folkNeed_(q)&&q.kind!=="letter";tag_(x,y-34,ok?"!":q.kind==="letter"?"จดหมาย":`${st.n}/${folkNeed_(q)}`,{size:ok?7:6,bg:ok?"#b8f08a":"#c0cbdc"})}
    else if(letterFor_(q.id))tag_(x,y-34,"!",{bg:"#b8f08a"});
    else if(!st.s)tag_(x,y-34,near_(o,4)?q.name:Math.floor(now/500)%2?"!":" ",{size:near_(o,4)?6:7,bg:"#fee761"});
    else if(near_(o,3))tag_(x,y-34,q.name,{size:6});
  },
  use(o){SFX.click();folkTalk_(o.q);return true}};
const letterFor_=id=>FOLK.find(q=>q.kind==="letter"&&q.to===id&&folk_(q.id).s===1);
async function folkTalk_(q){
  const mail=letterFor_(q.id);   // ผู้รับจดหมาย: อ่านแล้วถามโจทย์ในจดหมาย
  if(mail){await exSay_([folkSay_(q,`จดหมายจาก${mail.name}เหรอ ขอบใจที่เดินมาไกลเลยนะ ช่วยอ่านแล้วคิดเลขในนี้ให้หน่อยสิ`)]);if(!await folkAsk_(mail,q))return;return folkDone_(mail,q)}
  const st=folk_(q.id),need=folkNeed_(q);
  if(st.s===2)return exSay_([folkSay_(q,q.thanks)]);
  if(!st.s){
    st.s=1;persist();
    const how=q.kind==="fetch"?`เดินเก็บ${q.item}ที่มีประกาย ${need} ชิ้นในโซนนี้ แล้วกลับมาหา${q.name}`:q.kind==="hunt"?`ปราบ${FOE["fm"+q.z+"2"].name} ${need} ตัว แล้วกลับมาหา${q.name}`:q.kind==="letter"?`เอาจดหมายไปให้${FOLK.find(f=>f.id===q.to).name}ที่${ZONE_NAMES[FOLK.find(f=>f.id===q.to).z]}`:"";
    await exSay_([folkSay_(q,q.ask0)].concat(how?[kru_("remind","ภารกิจใหม่: "+how)]:[]));
    if(q.kind!=="quiz")return;
  }
  if(q.kind==="quiz"){
    while(st.n<need){const r=await askSecret_(`${q.name} · คำถามที่ ${st.n+1}/${need}`,`ตอบถูกแล้ว ${st.n}/${need} ข้อ พร้อมตอบข้อต่อไปไหม?`,q.z,1);if(r!==true)return;st.n++;persist()}
    return folkDone_(q,q);
  }
  if(st.n<need||q.kind==="letter")return exSay_([folkSay_(q,q.kind==="letter"?`ฝากจดหมายไปให้${FOLK.find(f=>f.id===q.to).name}ด้วยนะจ๊ะ อยู่ที่${ZONE_NAMES[FOLK.find(f=>f.id===q.to).z]}`:q.kind==="fetch"?`ได้${q.item}มา ${st.n}/${need} แล้ว ยังเหลืออีกนิดเดียว`:`ปราบไปแล้ว ${st.n}/${need} ตัว สู้ ๆ นะ`)]);
  if(await folkAsk_(q,q))return folkDone_(q,q);
}
async function folkAsk_(q,who){const k=q.ask(Math.random);folkSprite_(who.row);return askNumber({title:"💬 "+who.name,text:k.text,answer:k.answer,hint:k.hint,portrait:`<img class="pixelated" style="width:72px;height:72px" src="${spriteURL(folkSprite_(who.row))}" alt="">`})}
async function folkDone_(q,who){
  const st=folk_(q.id);if(st.s===2)return;st.s=2;save.gold+=50;save.items.potion=(save.items.potion||0)+1;persist();SFX.levelUp();updateExHud_();objsInit_();
  await exSay_([folkSay_(who,who===q?q.thanks:"คิดเลขแม่นมาก! เดี๋ยวจัดยาส่งไปให้ รางวัลนี้คุณป้าฝากมาให้เธอด้วยนะ"),kru_("happy","ภารกิจสำเร็จ! ได้ 🪙 50 และ 🧪 ยาฟื้นพลัง")]);
  await zoneFull_(q.z);
}
function folkKill_(m){const q=FOLK.find(q=>q.kind==="hunt"&&m.tiny==="fm"+q.z+"2");if(!q)return;const st=folk_(q.id);if(st.s!==1||st.n>=q.n)return;st.n++;toast(`${q.name}: ปราบ${foeName_(m)}แล้ว ${st.n}/${q.n}`)}
// ของที่ชาวป่าฝากเก็บ: เห็นและเก็บได้เฉพาะตอนรับงานแล้ว
const pickOn_=o=>{const st=fst_().folk[o.q.id];return !!st&&st.s===1&&!st.got.includes(o.i)};
OBJ_KINDS.pick={
  draw(c,x,y,o,now){
    if(!pickOn_(o))return;const R=px_(c,x,y-1+Math.round(Math.sin(now/320+o.i)*1.4)),k=o.q.icon;
    if(k==="acorn"){R(-4,-10,8,9,"#181425");R(-5,-9,10,4,"#181425");R(-4,-9,8,3,"#8a5a32");R(-3,-6,6,4,"#e4a042");R(-2,-6,2,3,"#fee08b");R(-1,-11,2,2,"#5a3420")}
    else if(k==="flower"){R(-1,-5,2,5,"#265c42");R(-5,-12,10,8,"#181425");R(-4,-11,8,6,"#ff77a8");R(-2,-9,4,3,"#fee761");R(-3,-11,2,2,"#ffd1e8")}
    else{R(-1,-6,2,6,"#265c42");R(-6,-10,5,5,"#181425");R(1,-10,5,5,"#181425");R(-3,-13,6,6,"#181425");R(-5,-9,3,3,"#2ce8f5");R(2,-9,3,3,"#2ce8f5");R(-2,-12,4,4,"#c8fbff")}
    const t=(now+o.i*500)%1500;if(t<500)star_(c,x+5,y-12,Math.round(Math.sin(t/500*Math.PI)*3),"#fff8c8");
  },
  step:o=>{takePick_(o)},use(o){return pickOn_(o)?(takePick_(o),true):NO_HIT}};
function takePick_(o){
  if(!pickOn_(o))return;const q=o.q,st=folk_(q.id);st.got.push(o.i);st.n=st.got.length;persist();SFX.item?SFX.item():SFX.coin();
  floatText2_(`${q.item} ${st.n}/${q.n}`,o.x*TS+8,o.y*TS-8,"#b8f08a",performance.now());if(st.n>=q.n)toast(`ครบแล้ว! กลับไปหา${q.name}ได้เลย`);
}

/* ---------------- หีบประจำโซน ---------------- */
async function zoneChest_(ch){
  const give=(gold,items,text)=>{save.gold+=gold;items.forEach(k=>{save.items[k]=(save.items[k]||0)+1});return `ได้ 🪙 ${gold} ${text}`};
  if(ch.kind==="den"){
    if(!fst_().mini[ch.z]){await exSay_([kru_("thinking",`หีบนี้ถูก${FOE["mb"+ch.z].name}เฝ้าอยู่ ต้องปราบให้ได้ก่อนถึงจะเปิดได้`)]);return ""}
    return give(80,["potion","fifty"],"🧪 ยาฟื้นพลัง และ 🔮 ลูกแก้ว 50/50");
  }
  if(ch.kind==="free")return give(50,["potion"],"และ 🧪 ยาฟื้นพลัง");
  const r=await askSecret_(FOREST_ZONES.includes(ch.z)?"🧰 หีบแห่งป่า":"🧰 หีบแห่งทุ่งหญ้า",`ตอบโจทย์เรื่อง${TOPICS[ch.z]}ให้ถูก 1 ข้อ แล้วหีบจะเปิด ตอบผิดก็ลองใหม่ได้`,ch.z,1);
  if(r===false)toast("หีบยังล็อกอยู่ ลองข้อใหม่ได้เลย");
  return r===true?give(40,["time"],"และ ⏳ นาฬิกาทราย"):"";
}
// ทำครบทั้ง 9 อย่างของโซน → รางวัลพิเศษครั้งเดียว
async function zoneFull_(z){
  const f=fst_();if(!FOREST_ZONES.includes(z)||f.full[z]||zoneTasks_(save.explore,z).done<9)return;
  f.full[z]=true;save.gold+=100;persist();SFX.levelUp();updateExHud_();
  await exSay_([kru_("celebrate",`สุดยอด! ทำครบทุกอย่างใน${ZONE_NAMES[z]}แล้ว รับไปเลย 🪙 100`)]);
}

/* ---------------- กองไฟพัก ---------------- */
const restFire_=()=>FIRES.find(f=>f.id===fst_().rest&&fst_().fires[f.id]);
OBJ_KINDS.fire={
  draw(c,x,y,o,now){
    const R=px_(c,x,y),on=fst_().fires[o.f.id],t=Math.floor(now/110);shade_(c,x,y,10);
    [[-9,-4],[-5,-1],[4,-1],[8,-4],[-7,-7],[6,-7]].forEach(([a,b])=>{R(a-2,b-2,5,4,"#181425");R(a-1,b-1,3,2,"#8b9bb4")});R(-6,-5,12,3,"#5a3420");R(-4,-7,8,3,"#8a5a32");
    if(on){const h=[9,12,10,13][t%4];R(-4,-6-h,8,h,"#e43b44");R(-3,-5-h,6,h-1,"#f77622");R(-2+t%2,-4-Math.round(h*0.7),4,Math.round(h*0.7),"#feae34");R(-1,-8,2,3,"#fee761");
      const g=c.createRadialGradient(x,y-9,2,x,y-9,34);g.addColorStop(0,"rgba(255,170,60,.5)");g.addColorStop(1,"rgba(255,120,20,0)");c.save();c.globalCompositeOperation="lighter";c.fillStyle=g;c.fillRect(x-34,y-43,68,68);c.restore()}
    if(near_(o,3.5))tag_(x,y-24,on?"กองไฟ"+o.f.name:"กด ✋ เพื่อจุดไฟ",{size:6,bg:on?"#fee08b":"#c0cbdc"});
  },
  use(o){fireUse_(o.f);return true}};
async function fireUse_(f){
  const F=fst_(),e=save.explore,first=!F.fires[f.id];F.fires[f.id]=true;F.rest=f.id;e.hp=effMaxHp();persist();SFX.heal();updateExHud_();
  const [px,py]=footPx_(X.p.fx,X.p.fy);canvasFx_("heal",px,py-10,0.6);toast("🔥 พักแล้ว HP เต็ม · ถ้าหมดแรงจะกลับมาที่นี่");
  const go=FIRES.filter(q=>q.id!==f.id&&F.fires[q.id]);
  if(!go.length){if(first)await exSay_([kru_("happy","จุดกองไฟแล้ว! พักตรงนี้ HP จะเต็ม ถ้าหมดแรงก็จะกลับมาเริ่มที่นี่ เจอกองไฟอื่นเมื่อไหร่ จะเดินทางไปมาระหว่างกันได้ด้วย")]);return}
  const to=await choose_({title:"🔥 กองไฟ"+f.name,text:"HP เต็มแล้ว จะเดินทางไปกองไฟอื่นไหม?",cancel:"อยู่ที่นี่ต่อ",options:go.map(q=>({label:"ไป"+q.name,value:q}))});
  if(to){F.rest=to.id;persist();warpTo_({to:"forest",tx:to.x,ty:to.y+1,dir:"down"})}
}

/* ---------------- ของตกแต่ง ---------------- */
OBJ_KINDS.deco={draw(c,x,y,o,now){
  const R=px_(c,x,y),t=o.t,v=(o.x*7+o.y*3)%3;
  if(t==="shroom"){const [d,m,l]=[["#7a1f2e","#c8283a","#f0606a"],["#3f2a75","#68429e","#b08ae0"],["#8a4a14","#d97a2a","#feae34"]][v];shade_(c,x,y,11);R(-5,-16,10,16,"#181425");R(-4,-16,8,15,"#fbe8c8");R(1,-16,3,15,"#d9a878");for(let j=0;j<15;j++){const w=Math.round(15*Math.sqrt(1-((14-j)/15)**2));R(-w-1,-30+j,w*2+2,1,"#181425");if(j&&w>1)R(-w,-30+j,w*2,1,j>11?d:m);if(j>1&&j<8)R(-w+2,-30+j,Math.max(1,Math.round(w*0.7)),1,l)}R(-15,-15,30,1,"#181425");R(-7,-24,4,3,"#fff4dc");R(3,-27,3,2,"#fff4dc");R(7,-20,4,3,"#fff4dc")}
  else if(t==="hive"){shade_(c,x,y,9);R(-1,-8,3,8,"#5a3420");R(-9,-24,18,17,"#181425");R(-7,-27,14,3,"#181425");for(let i=0;i<5;i++)R(-8+(i===0||i===4?1:0),-23+i*3,16-(i===0||i===4?2:0),3,i%2?"#c47b22":"#feae34");R(-6,-26,12,3,"#fee761");R(-3,-14,6,4,"#3a2618");for(let i=0;i<2;i++){const a=now/500+i*3+v;R(Math.round(Math.cos(a)*13),-18+Math.round(Math.sin(a*1.4)*8),2,2,"#fee761")}}
  else if(t==="lantern"){shade_(c,x,y,6);R(-1,-30,3,30,"#5a3420");R(-1,-30,11,2,"#5a3420");const s=Math.round(Math.sin(now/700+v));R(4+s,-27,10,13,"#181425");R(5+s,-26,8,11,["#e43b44","#feae34","#f77622"][v]);R(7+s,-25,3,9,"#fee08b");R(8+s,-14,2,4,"#9e2835")}
  else if(t==="ruin"){shade_(c,x,y,9);const h=[22,14,18][v];R(-7,-h,14,h,"#181425");R(-6,-h+1,12,h-2,"#7a84a0");R(-6,-h+1,3,h-2,"#a8b0c8");R(3,-h+1,3,h-2,"#4a5478");R(-8,-4,16,4,"#181425");R(-7,-3,14,2,"#8b9bb4");R(-2,-h-2,5,3,"#181425");R(-4,-h+4,3,2,"#3e8948");R(1,-8,4,2,"#3e8948")}
  else{shade_(c,x,y,10);R(-10,-10,20,10,"#181425");R(-9,-9,18,8,"#8a5a32");R(-9,-9,18,2,"#b87a48");R(5,-8,4,6,"#e4c8a0");R(6,-6,2,2,"#8a5a32");R(-6,-12,5,3,"#3e8948");R(-3,-5,5,1,"#5a3420")}
}};

/* ---------------- แผนที่: เปิดเผยทีละช่อง 8×8 ตามที่เดินผ่าน ---------------- */
function seenHere_(){const f=fst_(),s=seenMark_(f.seen,X.p.x,X.p.y);if(s!==f.seen){f.seen=s;X.miniOld=true}}
function forestStep_(x,y){
  seenHere_();denStep_(x,y);
}
function denStep_(x,y){   // เดินเข้ารังมินิบอส → ขึ้นชื่อ
  const z=(X.m.zones||[]).find(z=>z.den&&inZone_(z.den,x,y)),id=z?z.id:null;
  if(id!==(X.den||null)){X.den=id;if(id&&X.mons.some(m=>m.mini&&!m.dead&&m.stage===z.stage))showArea_("⚔️ รัง"+FOE["mb"+id].name)}
}
const MAP_COL={T:"#1f5a38",t:"#1f5a38","~":"#3a8fd0",":":"#e4c898",p:"#c0cbdc",_:"#a8a0b8",q:"#2f7a3a",G:"#feae34",l:"#fee761"};
let MAP_CV=null;
function mapCanvas_(){
  const f=fst_();if(MAP_CV&&MAP_CV.key===f.seen)return MAP_CV;
  const rows=EXPLORE_MAPS.forest.rows,cv=document.createElement("canvas");cv.width=rows[0].length;cv.height=rows.length;const c=cv.getContext("2d");
  rows.forEach((r,y)=>[...r].forEach((ch,x)=>{c.fillStyle=seenAt_(f.seen,x,y)?MAP_COL[ch]||"#6abe5a":"#101a30";c.fillRect(x,y,1,1)}));
  cv.key=f.seen;return MAP_CV=cv;
}
// จุดบนแผนที่ (เฉพาะส่วนที่เปิดแล้ว): [x, y, สี, ขนาด]
function mapMarks_(){
  const f=fst_(),e=save.explore,out=[],add=(x,y,q,r=1)=>{if(seenAt_(f.seen,x,y))out.push([x,y,q,r])};
  FOREST_OBJS.forEach(o=>{if(o.k==="act"||o.k==="pizza"||o.k==="scale"||o.k==="till")add(o.x,o.y,"#a4f07e");if(o.k==="folk")add(o.x,o.y,folk_(o.q.id).s===2?"#8b9bb4":"#ff9ad0");if(o.k==="note")add(o.x,o.y,f.seals[o.z]?"#8b9bb4":"#fee761")});
  EXPLORE_MAPS.forest.chests.forEach(c=>{if(!e.chests[c.id])add(c.x,c.y,"#feae34")});
  EXPLORE_MAPS.forest.zones.forEach(z=>add(z.den.x,z.den.y,f.mini[z.id]?"#8b9bb4":"#e43b44",2));
  FIRES.forEach(q=>add(q.x,q.y,f.fires[q.id]?"#ff7a1a":"#7a6a60",1));return out;
}
function miniMapShow_(){const el=$("ex-mini");if(el)el.classList.toggle("hidden",!(X&&X.mapId==="forest"));if(X)X.miniOld=true}
function miniMapDraw_(now){
  const cv=$("ex-mini");if(!cv||X.mapId!=="forest"||now<(X.miniAt||0)&&!X.miniOld)return;X.miniAt=now+240;X.miniOld=false;
  const c=cv.getContext("2d"),k=2,w=cv.width/k,h=cv.height/k,p=X.p,x0=clamp(Math.round(p.fx-w/2),0,X.W-w),y0=clamp(Math.round(p.fy-h/2),0,X.H-h);
  c.imageSmoothingEnabled=false;c.drawImage(mapCanvas_(),x0,y0,w,h,0,0,cv.width,cv.height);
  mapMarks_().forEach(([x,y,q,r])=>{if(x<x0||y<y0||x>x0+w||y>y0+h)return;c.fillStyle="#181425";c.fillRect((x-x0-r)*k,(y-y0-r)*k,(r*2+1)*k,(r*2+1)*k);c.fillStyle=q;c.fillRect((x-x0-r)*k+1,(y-y0-r)*k+1,(r*2+1)*k-2,(r*2+1)*k-2)});
  {c.fillStyle="#181425";c.fillRect((p.x-x0)*k-3,(p.y-y0)*k-3,8,8);c.fillStyle="#fff";c.fillRect((p.x-x0)*k-2,(p.y-y0)*k-2,6,6)}
}
function openForestMap_(){
  if(!$("dialog").classList.contains("hidden")||!$("puzzle-modal").classList.contains("hidden"))return;
  SFX.click();X.busy=true;X.held=null;X.attackHeld=false;
  const e=save.explore,row=z=>{const t=zoneTasks_(e,z),q=(n,m,name)=>`<span class="${n>=m?"ok":""}">${n>=m?"✓":""}${name} ${n}/${m}</span>`;
    return `<div class="sec-box"><div class="sec-row"><span>${ZONE_NAMES[z]}</span><div class="daily-bar"><span style="width:${t.done/9*100}%"></span></div><b>${t.done}/9</b></div><div class="fmap-tasks">${q(t.seal,1,"ผนึก")}${q(t.act,2,"กิจกรรม")}${q(t.folk,2,"ชาวป่า")}${q(t.chest,3,"หีบ")}${q(t.mini,1,"มินิบอส")}</div></div>`};
  $("ex-menu-body").innerHTML=`<p class="pixel-label">FOREST MAP</p><h3 style="margin:4px 0 8px">🗺️ แผนที่ป่าเศษส่วน</h3><canvas id="fmap" class="fmap pixelated" width="432" height="288"></canvas>
    <div class="fmap-key">${[["#fff","เธออยู่นี่"],["#fee761","ปริศนา"],["#a4f07e","กิจกรรม"],["#ff9ad0","ชาวป่า"],["#feae34","หีบ"],["#e43b44","รังมินิบอส"],["#ff7a1a","กองไฟ"]].map(([q,n])=>`<span><i style="background:${q}"></i>${n}</span>`).join("")}</div>
    ${FOREST_ZONES.map(row).join("")}<button type="button" class="btn btn-gold btn-block" onclick="closeExMenu()">ปิด</button>`;
  const c=$("fmap").getContext("2d"),k=3;c.imageSmoothingEnabled=false;c.drawImage(mapCanvas_(),0,0,432,288);
  mapMarks_().forEach(([x,y,q,r])=>{const s=r*2+5;c.fillStyle="#181425";c.fillRect(x*k-s/2-1,y*k-s/2-1,s+3,s+3);c.fillStyle=q;c.fillRect(x*k-s/2+.5,y*k-s/2+.5,s,s)});
  c.font="600 13px Kanit,sans-serif";c.textAlign="center";[["F",28,3],["G",28,59],["H",114,3],["I",114,59]].forEach(([z,x,y])=>{c.lineWidth=4;c.strokeStyle="#101a30";c.strokeText(ZONE_NAMES[z],x*k,y*k+6);c.fillStyle="#fff";c.fillText(ZONE_NAMES[z],x*k,y*k+6)});
  if(X.mapId==="forest"){c.fillStyle="#181425";c.fillRect(X.p.x*k-5,X.p.y*k-5,13,13);c.fillStyle="#fff";c.fillRect(X.p.x*k-3,X.p.y*k-3,9,9)}
  $("ex-menu").classList.remove("hidden");$("ex-menu-body").scrollTop=0;
}
