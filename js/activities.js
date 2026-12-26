/* Math Quest V2 — กิจกรรมเสริมของป่าเศษส่วน 8 อย่าง (วาด + การโต้ตอบ)
   การสุ่ม/ตรวจคำตอบอยู่ใน js/activity-core.js · ตำแหน่งอยู่ใน js/forest-extra.js · วัตถุลงทะเบียนใน OBJ_KINDS (js/puzzles.js)
   ความคืบหน้า: save.explore.forest.act[id] = {n: ทำสำเร็จกี่ครั้ง, r: ผ่านมาแล้วกี่รอบ, miss, q: โจทย์ปัจจุบัน} */

const act_=id=>save.explore.forest.act[id];
const ACT_INFO={
  F1:{z:"F",name:"โต๊ะพิซซ่าของภูต",rule:"แบ่งพิซซ่าให้ภูตทุกตนเท่า ๆ กันโดยไม่เหลือ เลือกว่าจะตัดถาดละกี่ชิ้น แล้วแจกตนละกี่ชิ้น",
    hint:"จำนวนชิ้นทั้งหมดต้องหารด้วยจำนวนภูตได้ลงตัว ลองตัดถาดละเท่ากับจำนวนภูตดูก่อน",
    teach:["ตัวอย่าง พิซซ่า 2 ถาด ภูต 3 ตน ตัดถาดละ 3 ชิ้น จะได้ทั้งหมด 2 × 3 = 6 ชิ้น","6 ชิ้น แบ่ง 3 ตน ได้ตนละ 2 ชิ้น แต่ละชิ้นคือ 1/3 ถาด จึงได้ตนละ 2/3 ถาด ซึ่งก็คือ 2 ÷ 3 นั่นเอง"]},
  F2:{z:"F",name:"เขาวงกตฝาแฝดเศษส่วน",rule:"เดินเข้าเขาวงกตทางซ้าย มี 3 ด่าน ด่านละ 3 ประตู เปิดบานที่มีค่าเท่ากับเศษส่วนบนป้าย เปิดผิดจะถูกส่งกลับทางเข้าและเปลี่ยนเลขใหม่",
    hint:"เศษส่วนที่เท่ากันต้องคูณทั้งเศษและส่วนด้วยเลขตัวเดียวกัน บวกเพิ่มเท่ากันไม่ได้นะ",
    teach:["ตัวอย่าง 1/2 คูณทั้งบนและล่างด้วย 3 ได้ 3/6 สองอันนี้เท่ากัน","แต่ 1/2 ถ้าบวก 3 ทั้งบนและล่างจะเป็น 4/5 ซึ่งมากกว่าครึ่ง จึงไม่เท่ากัน"]},
  G1:{z:"G",name:"กบกระโดดเส้นจำนวน",rule:"ดอกไม้ 11 ดอกคือเส้นจำนวน ดูเลขที่ดอกแรกกับดอกสุดท้าย แล้วกด A ที่ดอกที่ตรงกับโจทย์ กบจะกระโดดไปให้",
    hint:"เอาเลขดอกสุดท้ายลบเลขดอกแรก แล้วแบ่ง 10 ช่อง จะรู้ว่าหนึ่งช่องคือเท่าไร",
    teach:["ตัวอย่าง ดอกแรก 3.0 ดอกสุดท้าย 4.0 ห่างกัน 1 แบ่ง 10 ช่อง ช่องละ 0.1","ถ้าต้องไปที่ 3.4 ก็นับจากดอกแรกไป 4 ช่อง ถ้าห่างกันแค่ 0.1 หนึ่งช่องจะเป็น 0.01"]},
  G2:{z:"G",name:"ตาชั่งน้ำผึ้ง",rule:"เก็บไหน้ำผึ้งในทุ่ง (กด A ถือได้ครั้งละ 3 ไห) มาวางบนตาชั่ง ให้น้ำหนักรวมพอดีกับเป้า",
    hint:"ดูหลักสุดท้ายของเป้าก่อน แล้วหาไหที่บวกกันลงท้ายแบบนั้น ต้องใช้ไม่เกิน 3 ไห",
    teach:["ตัวอย่าง เป้า 1.25 กก. ถ้ามีไห 0.55 เหลืออีก 1.25 − 0.55 = 0.70","จากนั้นหาไหที่รวมกันได้ 0.70 เช่น 0.40 กับ 0.30 ลองกับเลขชุดใหม่ดูนะ"]},
  H1:{z:"H",name:"ตะกร้าในงบ",rule:"เลือกของ 3 อย่างจาก 5 อย่าง (กด A ที่ลัง) ให้ราคาหลังลดรวมกันไม่เกินงบ แล้วไปจ่ายเงินที่เคาน์เตอร์",
    hint:"คิดราคาหลังลดของทุกอย่างก่อน แล้วเลือก 3 อย่างที่จ่ายจริงน้อยที่สุด",
    teach:["ตัวอย่าง ป้าย 200 ลด 40% จ่าย 60% → 200 × 60 ÷ 100 = 120","อีกอย่างป้าย 140 ลด 10% → 140 × 90 ÷ 100 = 126 ป้ายถูกกว่าแต่จ่ายแพงกว่า ต้องดูราคาหลังลดเสมอ"]},
  H2:{z:"H",name:"จับจิ้งจอกขโมยป้าย",rule:"จิ้งจอก 3 ตัวขโมยป้ายไป วิ่งไล่จับตัวที่ป้ายมีค่าเท่ากับร้อยละที่กำหนด จับให้ถูก 3 ครั้งใน 60 วินาที จับผิดเสียเวลา 5 วินาที",
    hint:"ร้อยละคือส่วนใน 100 เช่น 25% = 25/100 = 0.25 = 1/4",
    teach:["แปลงร้อยละเป็นทศนิยม ให้เลื่อนจุดไปทางซ้าย 2 ตำแหน่ง 40% = 0.40","แปลงเป็นเศษส่วน ให้เขียนส่วน 100 แล้วย่อ 40/100 = 4/10 = 2/5"]},
  I1:{z:"I",name:"โคมสองสี",rule:"กด A ที่โคมเพื่อเปลี่ยนสี ให้จำนวนโคมแดงต่อโคมน้ำเงินตรงกับอัตราส่วนบนป้าย โคมที่มีฐานทองเปลี่ยนไม่ได้ เสร็จแล้วกด A ที่ป้ายเพื่อตรวจ",
    hint:"นับโคมที่จุดไว้แล้วก่อน ดูว่าเป็นกี่เท่าของเลขในอัตราส่วน แล้วคูณอีกตัวด้วยเลขเดียวกัน",
    teach:["ตัวอย่าง แดง : น้ำเงิน = 2 : 3 มีแดงแล้ว 6 ดวง 6 คือ 3 เท่าของ 2","น้ำเงินจึงต้องเป็น 3 เท่าของ 3 คือ 9 ดวง · ถ้าต้องจุดครบ 12 ดวง ให้หาร 12 ด้วยจำนวนส่วนรวมก่อน"]},
  I2:{z:"I",name:"แผนที่ขุดสมบัติ",rule:"อ่านแผนที่ คูณระยะบนแผนที่ด้วยมาตราส่วน แล้วเดินจากหินพระจันทร์ไปตะวันออกและลงใต้ตามจำนวนก้าว กด A เพื่อขุดตรงที่ยืน",
    hint:"1 ซม. แทนกี่ก้าว ให้คูณจำนวนเซนติเมตรด้วยเลขนั้น ทำทีละทิศ",
    teach:["ตัวอย่าง 1 ซม. แทน 3 ก้าว ไปตะวันออก 4 ซม. = 4 × 3 = 12 ก้าว","ถ้าเป็น 2.5 ซม. แทนซม.ละ 4 ก้าว = 2.5 × 4 = 10 ก้าว ป้ายเหนือหัวจะบอกว่าเดินมาแล้วกี่ก้าว"]}
};
// ผ่าน 1 รอบ · ครบทุกรอบ → รางวัล (ครั้งแรกมาก ครั้งต่อไปน้อย)
async function actRight_(id,text){
  const a=act_(id),need=ACT_NEED[id],e=save.explore;a.r++;
  if(a.r<need){a.miss=0;a.q=newAct_(id,a.r);persist();SFX.win();return exSay_([kru_("happy",`${text} ผ่านรอบที่ ${a.r}/${need} แล้ว`)])}
  const first=!a.n,gold=first?60:12;a.n++;a.r=0;a.miss=0;a.q=newAct_(id,0);save.gold+=gold;if(first)save.items.time=(save.items.time||0)+1;
  persist();SFX.levelUp();updateExHud_();
  await exSay_([kru_("celebrate",`${text} สำเร็จแล้ว! ได้ 🪙 ${gold}${first?" และ ⏳ นาฬิกาทราย":""} เล่นอีกได้ โจทย์จะเปลี่ยนใหม่ทุกครั้ง`)]);
  await zoneFull_(ACT_INFO[id].z);
}
// ผิด: ครั้งที่ 2–3 คำใบ้ · ทุก 4 ครั้ง ครูสอนและเปลี่ยนเลข · fresh = เปลี่ยนเลขทุกครั้งที่ผิด (กันเดา)
async function actMiss_(id,lines,fresh){
  const a=act_(id),i=ACT_INFO[id];a.miss++;const help=missHelp_(a.miss);
  if(fresh||help==="teach")a.q=newAct_(id,a.r);
  persist();SFX.hurt();
  await exSay_(lines.concat(help==="hint"?[kru_("remind","คำใบ้: "+i.hint)]:help==="teach"?i.teach.map(t=>kru_("explain",t)):[]));
}
const ruleLine_=id=>({sprite:"obj_sign",name:ACT_INFO[id].name,text:ACT_INFO[id].rule});
// หน้าต่างกิจกรรม: วาดใหม่ทุกครั้งที่กดปุ่ม [data-a] · on(รหัสปุ่ม) คืนค่าที่ไม่ใช่ undefined = ปิดหน้าต่าง
function actPanel_(render,on){
  return new Promise(res=>{
    SFX.click();X.busy=true;X.held=null;X.attackHeld=false;const map=X,body=$("ex-menu-body"),draw=()=>{body.innerHTML=render()};
    const done=v=>{document.removeEventListener("keydown",onKey,true);body.onclick=null;$("ex-menu").classList.add("hidden");map.busy=false;res(v)};
    const onKey=ev=>{ev.stopPropagation();if(ev.code==="Escape"){ev.preventDefault();done(null)}};
    body.onclick=ev=>{const b=ev.target.closest("button[data-a]");if(!b)return;if(b.dataset.a==="x")return done(null);const v=on(b.dataset.a);if(v===undefined){SFX.click();draw()}else done(v)};
    document.addEventListener("keydown",onKey,true);draw();$("ex-menu").classList.remove("hidden");
  });
}
const actHead_=id=>`<h3 style="margin:4px 0 6px">${ACT_INFO[id].name}</h3>`+(ACT_NEED[id]>1?`<p class="act-round">รอบที่ ${act_(id).r+1}/${ACT_NEED[id]}</p>`:"");
const btn_=(a,label,cls="btn-ghost",off)=>`<button type="button" class="btn ${cls} btn-block" data-a="${a}"${off?" disabled":""}>${label}</button>`;

/* ---------------- ป้ายกติกา ---------------- */
OBJ_KINDS.act={
  draw(c,x,y,o,now){
    const R=px_(c,x,y),a=act_(o.id),q=a.q;shade_(c,x,y,9);R(-1,-8,3,8,"#5a3420");R(-9,-19,18,12,"#181425");R(-8,-18,16,10,"#8fc97a");R(-8,-18,16,1,"#d8f5b0");R(-2,-16,4,1,"#265c42");R(-3,-15,2,2,"#265c42");R(1,-15,2,2,"#265c42");R(-1,-13,2,2,"#265c42");R(-1,-10,2,1,"#265c42");
    const t=o.id==="I1"?[`แดง : น้ำเงิน = ${q.a} : ${q.b}`].concat(q.all?["จุดครบ 12 ดวง"]:[]):o.id==="F2"?`เท่ากับ ${q.t.n}/${q.t.d}`:o.id==="H2"&&X.chase?"":near_(o,4)?ACT_INFO[o.id].name:Math.floor(now/500)%2?"!":"";
    if(t&&t.length)tag_(x,y-21,t,{bg:a.n?"#d8f5b0":"#fee761",...(o.id==="F2"?{pie:[q.t.n,q.t.d]}:{})});
  },
  use(o){return ({F2:mazeSign_,G1:()=>exSay_([ruleLine_("G1")]),H2:chaseSign_,I1:lampSign_,I2:digSign_})[o.id]()}};

/* ---------------- F1 พิซซ่า ---------------- */
const FAIRY_COL=["#f6757a","#6cd0f5","#fee761","#a4e07e","#c7a0ff","#feae34"];
OBJ_KINDS.pizza={
  draw(c,x,y,o,now){
    const R=px_(c,x,y),q=act_("F1").q;shade_(c,x,y,18);R(-16,-11,32,8,"#181425");R(-15,-10,30,5,"#b87a48");R(-15,-10,30,1,"#e4a672");R(-13,-5,4,5,"#5a3420");R(9,-5,4,5,"#5a3420");
    [-7,7].forEach(k=>{R(k-6,-14,12,5,"#181425");R(k-5,-14,10,4,"#e4a672");R(k-4,-14,8,3,"#feae34");R(k-2,-13,2,1,"#e43b44");R(k+1,-12,2,1,"#e43b44")});
    for(let i=0;i<q.m;i++){const a=now/1600+i*2*Math.PI/q.m,fx=Math.round(Math.cos(a)*24),fy=Math.round(-20+Math.sin(a)*8+Math.sin(now/200+i)*1.5);R(fx-2,fy-2,4,5,"#181425");R(fx-1,fy-1,2,3,FAIRY_COL[i]);R(fx-3,fy-2,1,2,"#e8f6ff");R(fx+2,fy-2,1,2,"#e8f6ff")}
    tag_(x,y-34,`พิซซ่า ${q.n} ถาด · ภูต ${q.m} ตน`,{bg:act_("F1").n?"#d8f5b0":"#fee761"});
  },
  use(){pizzaPlay_();return true}};
function pizzaSVG_(cut){let s="";for(let i=0;i<cut&&cut>1;i++){const a=-Math.PI/2+i*2*Math.PI/cut;s+=`<line x1="30" y1="30" x2="${30+26*Math.cos(a)}" y2="${30+26*Math.sin(a)}" stroke="#5a2a14" stroke-width="2"/>`}
  return `<svg viewBox="0 0 60 60" width="60" height="60"><circle cx="30" cy="30" r="28" fill="#c47b22"/><circle cx="30" cy="30" r="24" fill="#fee08b"/>${[[20,20],[38,18],[42,36],[24,40],[31,30]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="4" fill="#e43b44"/>`).join("")}${s}</svg>`}
async function pizzaPlay_(){
  const q=act_("F1").q;let cut=1,give=1;
  const step=(k,name,v)=>`<div class="act-step"><span>${name}</span><button type="button" class="btn btn-ghost" data-a="${k}-">−</button><b>${v}</b><button type="button" class="btn btn-ghost" data-a="${k}+">+</button></div>`;
  const v=await actPanel_(()=>`${actHead_("F1")}<p>แบ่งพิซซ่า <b>${q.n} ถาด</b> ให้ภูต <b>${q.m} ตน</b> เท่า ๆ กัน ไม่ให้เหลือ</p>
    <div class="act-pizza">${pizzaSVG_(cut).repeat(q.n)}</div>${step("c","ตัดถาดละ (ชิ้น)",cut)}${step("g","แจกตนละ (ชิ้น)",give)}${btn_("go","แจกเลย","btn-lime")}${btn_("rule","วิธีเล่น")}${btn_("x","ไว้ก่อน")}`,
    k=>{if(k==="c+")cut=Math.min(8,cut+1);else if(k==="c-")cut=Math.max(1,cut-1);else if(k==="g+")give=Math.min(8,give+1);else if(k==="g-")give=Math.max(1,give-1);else return k});
  if(v==="rule"){await exSay_([ruleLine_("F1")]);return pizzaPlay_()}
  if(v!=="go")return;
  const left=pizzaLeft_(q,cut,give),all=q.n*cut;
  if(!left)return actRight_("F1",`ลงตัวพอดี! ได้ตนละ ${give}/${cut} ถาด ซึ่งเท่ากับ ${q.n} ÷ ${q.m}`);
  return actMiss_("F1",[kru_("thinking",left>0?`มีทั้งหมด ${all} ชิ้น แจกตนละ ${give} แล้วยังเหลืออีก ${left} ชิ้น`:`มีทั้งหมด ${all} ชิ้น แต่ต้องใช้ ${q.m} × ${give} = ${q.m*give} ชิ้น ยังขาด ${-left} ชิ้น`)]);
}

/* ---------------- F2 เขาวงกต ---------------- */
const MAZE_IN={x:35,y:16};
const doorOpen_=o=>{const q=act_("F2").q;return q.at>o.s&&sameFrac_(q.doors[o.s][o.i],q.t)};
OBJ_KINDS.mdoor={solid:o=>!doorOpen_(o),
  draw(c,x,y,o,now){
    const R=px_(c,x,y),q=act_("F2").q;if(doorOpen_(o)){R(-8,-3,2,3,"#8a5a32");R(6,-3,2,3,"#8a5a32");return}
    const live=q.at===o.s;R(-8,-17,16,17,"#181425");R(-7,-16,14,15,live?"#b87a48":"#6a5a50");for(let i=-7;i<7;i+=4)R(i,-16,1,15,live?"#8a5a32":"#4a3a36");R(-7,-12,14,1,"#5a6988");R(-7,-5,14,1,"#5a6988");R(3,-9,2,2,live?"#fee761":"#8b9bb4");
    if(live){const f=q.doors[o.s][o.i];tag_(x,y-18,`${f.n}/${f.d}`,{size:8});}
  },
  use(o){
    const a=act_("F2"),q=a.q;if(doorOpen_(o))return NO_HIT;
    if(q.at!==o.s){toast(q.at>o.s?"ประตูนี้ไม่ต้องใช้แล้ว":"เปิดด่านก่อนหน้าก่อนนะ");return true}
    const f=q.doors[o.s][o.i],[wx,wy]=[o.x*TS+8,o.y*TS+8];
    if(sameFrac_(f,q.t)){q.at++;persist();objsInit_();SFX.win();dust_(wx,wy+6,6);floatText2_(`${f.n}/${f.d} = ${q.t.n}/${q.t.d}`,wx,wy-18,"#b8f08a",performance.now());return true}
    mazeBack_(f,q.t);return true;
  }};
async function mazeBack_(f,t){
  const map=X;await actMiss_("F2",[{sprite:MONSTERS.F.sprite,name:"ประตูเขาวงกต",text:`${f.n}/${f.d} ไม่เท่ากับ ${t.n}/${t.d} ประตูหมุนแล้วส่งเธอกลับทางเข้า เลขเปลี่ยนใหม่แล้วนะ`}],true);
  if(X!==map)return;const p=X.p;p.x=p.fx=MAZE_IN.x;p.y=p.fy=MAZE_IN.y;playerTileChanged_();objsInit_();persist();
}
async function mazeSign_(){
  const a=act_("F2");
  if(!a.q.won)return exSay_([ruleLine_("F2")]);
  if(await choose_({title:ACT_INFO.F2.name,text:"ผ่านเขาวงกตแล้ว ประตูเปิดค้างไว้ให้ จะสุ่มเลขชุดใหม่แล้วเล่นอีกรอบไหม?",options:[{label:"เล่นอีกรอบ",cls:"btn-lime",value:1}]})){a.q=newAct_("F2",0);persist();objsInit_()}
}
OBJ_KINDS.statue={
  draw(c,x,y,o,now){const R=px_(c,x,y),q=act_("F2").q;shade_(c,x,y,9);R(-8,-6,16,6,"#181425");R(-7,-5,14,4,"#8b9bb4");R(-3,-9,6,4,"#c47b22");R(-7,-22,14,13,"#181425");R(-6,-21,12,8,"#feae34");R(-4,-13,8,3,"#feae34");R(-5,-20,3,6,"#fee761");R(-9,-20,3,6,"#c47b22");R(6,-20,3,6,"#c47b22");
    if(!q.won&&q.at>=3&&Math.floor(now/400)%2)tag_(x,y-24,"!",{bg:"#fee761"})},
  async use(){
    const a=act_("F2"),q=a.q;if(q.won||q.at<3)return toast(q.won?"ถ้วยนี้ได้ไปแล้ว ถ้าอยากเล่นอีก กดที่ป้ายหน้าเขาวงกต":"ถ้วยทองของเขาวงกต");
    const keep=q;keep.won=true;await actRight_("F2","ถึงถ้วยทองกลางเขาวงกตแล้ว!");a.q=keep;persist();objsInit_();   // ประตูเปิดค้าง เดินกลับออกได้
  }};

/* ---------------- G1 เส้นจำนวน ---------------- */
OBJ_KINDS.npad={
  draw(c,x,y,o){
    const R=px_(c,x,y),q=act_("G1").q,end=o.i===0||o.i===10,mid=o.i===5,m=end?"#feae34":mid?"#f6757a":"#ffffff";
    R(-8,-2,16,1,"rgba(255,255,255,.55)");R(-1,-7,2,7,"#265c42");R(-5,-13,10,8,"#181425");R(-6,-11,12,4,"#181425");R(-4,-12,8,6,m);R(-5,-10,10,2,m);R(-2,-10,4,3,"#fee761");
    if(end)tag_(x,y+11,cl_(q.lo+o.i*q.step,q.step===10?1:2),{size:7,bg:"#fee08b"});
  },
  use(o){hopTo_(o.i);return true}};
const frogAt_=()=>X.frog?X.frog.to:act_("G1").q.start!=null?act_("G1").q.start:0;
async function hopTo_(i){
  if(X.busy)return;const map=X,q=act_("G1").q,from=frogAt_(),v=cl_(q.lo+i*q.step,q.step===10?1:2);
  X.busy=true;X.frog={from,to:i,t0:performance.now(),ms:260+Math.abs(i-from)*70};SFX.click();await sleep(X.frog.ms+120);if(X!==map)return;X.busy=false;
  if(i===q.ans)await actRight_("G1",`ดอกนี้คือ ${v} พอดีเลย!`);
  else await actMiss_("G1",[kru_("thinking",`ดอกนี้คือ ${v} ${i>q.ans?"เลย":"ยังไม่ถึง"}จุดที่ต้องการอยู่ ${Math.abs(i-q.ans)} ช่อง เปลี่ยนเลขใหม่แล้ว ลองอีกครั้งนะ`)],true);
  if(X===map)X.frog=null;
}
function drawFrog_(ents,c,camX,camY,now){
  const f=X.frog,k=f?Math.min(1,(now-f.t0)/f.ms):1,at=f?f.from+(f.to-f.from)*k:frogAt_(),h=f?Math.sin(k*Math.PI)*14:0,x=Math.round((37+at)*TS+8-camX),y=Math.round(84*TS+4-h-camY);
  const q=act_("G1").q,cut=q.text.indexOf(" แล้ว");
  tag_(42.5*TS-camX,82.6*TS-camY,cut>0?[q.text.slice(0,cut),q.text.slice(cut+1)]:q.text,{bg:act_("G1").n?"#d8f5b0":"#fee761"});
  ents.push({y:84.4,draw:()=>{const R=px_(c,x,y);R(-6,-6,12,6,"#181425");R(-5,-9,4,4,"#181425");R(1,-9,4,4,"#181425");R(-5,-5,10,4,"#63c74d");R(-3,-2,6,1,"#d8f5b0");R(-4,-8,2,2,"#fff");R(2,-8,2,2,"#fff");R(-3,-7,1,1,"#181425");R(3,-7,1,1,"#181425");R(-7,-2,2,2,"#3e8948");R(5,-2,2,2,"#3e8948")}});
}

/* ---------------- G2 ชั่งน้ำผึ้ง ---------------- */
const kg_=v=>cl_(v)+" กก.",HOLD_MAX=3;
const potImg_=(R,o=0)=>{R(-5,-10+o,10,9,"#181425");R(-6,-8+o,12,6,"#181425");R(-4,-9+o,8,7,"#c98a52");R(-5,-7+o,10,4,"#c98a52");R(-4,-12+o,8,3,"#181425");R(-3,-11+o,6,2,"#fee761");R(-3,-7+o,2,3,"#feae34")};
OBJ_KINDS.hpot={
  draw(c,x,y,o){const q=act_("G2").q;if(q.at[o.i])return;shade_(c,x,y,6);potImg_(px_(c,x,y));tag_(x,y-14,kg_(q.w[o.i]))},
  use(o){
    const q=act_("G2").q;if(q.at[o.i])return NO_HIT;
    if(q.at.filter(Boolean).length>=HOLD_MAX){toast("ถือได้แค่ 3 ไห ไปที่ตาชั่งเพื่อคืนไหที่ไม่ใช้ก่อน");return true}
    q.at[o.i]=1;persist();SFX.item&&SFX.item();floatText2_(`ถือ ${kg_(q.w[o.i])} (${q.at.filter(Boolean).length}/3)`,o.x*TS+8,o.y*TS-10,"#fee761",performance.now());return true}};
OBJ_KINDS.scale={
  draw(c,x,y){const R=px_(c,x,y),q=act_("G2").q,on=q.at.filter(v=>v===2).length;shade_(c,x,y,17);R(-15,-6,30,6,"#181425");R(-14,-5,28,4,"#8a5a32");R(-1,-24,3,19,"#181425");R(0,-23,1,18,"#c0cbdc");const t=on?2:0;R(-13,-22+t,14,2,"#5a6988");R(1,-22,13,2,"#5a6988");R(-15,-13+t,11,3,"#feae34");R(4,-13,11,3,"#feae34");R(-10,-21+t,1,8,"#c0cbdc");R(9,-21,1,8,"#c0cbdc");R(6,-19,7,6,"#5a6988");
    for(let i=0;i<on;i++)R(-14+i*3,-17+t,3,4,"#c98a52");tag_(x,y-27,"เป้า "+kg_(q.target),{bg:act_("G2").n?"#d8f5b0":"#fee761"})},
  use(){scalePlay_();return true}};
async function scalePlay_(){
  const q=act_("G2").q,have=q.at.map((v,i)=>v?i:-1).filter(i=>i>=0);
  if(!have.length)return exSay_([ruleLine_("G2")]);
  const v=await actPanel_(()=>`${actHead_("G2")}<p>เป้าหมาย <b>${kg_(q.target)}</b> · แตะไหเพื่อวางหรือยกออกจากตาชั่ง</p>
    <div class="act-grid">${have.map(i=>`<button type="button" class="btn btn-ghost${q.at[i]===2?" on":""}" data-a="p${i}">🍯 ${kg_(q.w[i])}<small>${q.at[i]===2?"อยู่บนตาชั่ง":"ถืออยู่"}</small></button>`).join("")}</div>
    ${btn_("go","ชั่งเลย","btn-lime",!q.at.includes(2))}${btn_("back","คืนไหทั้งหมดไปที่เดิม")}${btn_("x","ไว้ก่อน")}`,
    k=>{if(k[0]==="p"){const i=+k.slice(1);q.at[i]=3-q.at[i]}else if(k==="back"){q.at.fill(0);return k}else return k});
  persist();if(v!=="go")return;
  const d=honeyOn_(q)-q.target;if(!d)return actRight_("G2",`${q.w.filter((w,i)=>q.at[i]===2).map(w=>cl_(w)).join(" + ")} = ${cl_(q.target)} เข็มตรงพอดี!`);
  return actMiss_("G2",[kru_("thinking",d<0?`ยังเบาไป ${kg_(-d)}`:`หนักเกินไป ${kg_(d)}`)]);
}

/* ---------------- H1 ตะกร้าในงบ ---------------- */
const GOODS=[["ชา","#3e8948"],["ร่ม","#e43b44"],["หมวก","#feae34"],["กลอง","#b55088"],["ว่าว","#0099db"]];
OBJ_KINDS.goods={
  draw(c,x,y,o){const R=px_(c,x,y),q=act_("H1").q,g=q.goods[o.i],on=q.on[o.i],[n,m]=GOODS[o.i];shade_(c,x,y,9);R(-8,-10,16,10,"#181425");R(-7,-9,14,8,"#b87a48");R(-7,-9,14,1,"#e4a672");R(-7,-5,14,1,"#8a5a32");
    if(!on){R(-5,-16,10,7,"#181425");R(-4,-15,8,6,m);R(-3,-14,2,2,"#fff")}
    tag_(x,y-18,on?[n,"ในตะกร้า ✓"]:[`${n} ${g.tag}`,`ลด ${g.pct}%`],{size:6,bg:on?"#b8f08a":"#fff4dc"})},
  use(o){const q=act_("H1").q;if(!q.on[o.i]&&q.on.filter(Boolean).length>=3){toast("ครบ 3 อย่างแล้ว เอาออกก่อน หรือไปจ่ายเงินที่เคาน์เตอร์");return true}q.on[o.i]=!q.on[o.i];persist();SFX.click();return true}};
OBJ_KINDS.till={
  draw(c,x,y){const R=px_(c,x,y),q=act_("H1").q;shade_(c,x,y,9);R(-8,-12,16,12,"#181425");R(-7,-11,14,10,"#68386c");R(-7,-11,14,2,"#b55088");R(-5,-18,10,7,"#181425");R(-4,-17,8,3,"#b8f08a");R(-4,-13,8,2,"#c0cbdc");tag_(x,y-20,`งบ ${q.budget} บาท`,{bg:act_("H1").n?"#d8f5b0":"#fee761"})},
  use(){tillPlay_();return true}};
async function tillPlay_(){
  const q=act_("H1").q,n=q.on.filter(Boolean).length;if(!n)return exSay_([ruleLine_("H1")]);
  if(n<3)return toast(`เลือกแล้ว ${n} อย่าง ต้องเลือกให้ครบ 3 อย่าง`);
  const names=q.goods.map((g,i)=>q.on[i]?GOODS[i][0]:"").filter(Boolean).join(" ");
  if(!await choose_({title:ACT_INFO.H1.name,text:`ในตะกร้ามี ${names} งบ ${q.budget} บาท จ่ายเงินเลยไหม? (รอบที่ ${act_("H1").r+1}/${ACT_NEED.H1})`,cancel:"ขอคิดก่อน",options:[{label:"จ่ายเงิน",cls:"btn-lime",value:1}]}))return;
  const sum=basketSum_(q,q.on);if(sum<=q.budget)return actRight_("H1",`จ่ายจริง ${sum} บาท ไม่เกินงบ ${q.budget} บาท!`);
  q.on.fill(false);return actMiss_("H1",[kru_("thinking",`ราคาหลังลดรวม ${sum} บาท เกินงบไป ${sum-q.budget} บาท คืนของขึ้นลังแล้ว ลองเลือกใหม่นะ`)]);
}

/* ---------------- H2 จับจิ้งจอกขโมยป้าย ---------------- */
const CHASE_MS=60000,FOX_FLEE=4.2,FOX_WALK=1.8;
async function chaseSign_(){
  if(X.chase)return toast("กำลังจับเวลาอยู่ ไล่จับเลย!");
  const v=await choose_({title:ACT_INFO.H2.name,text:ACT_INFO.H2.rule,options:[{label:"เริ่มจับเวลา",cls:"btn-lime",value:1}]});if(!v)return;
  const a=act_("H2");a.r=0;a.q=newAct_("H2",0);X.chase={left:CHASE_MS};foxesOut_();SFX.charge&&SFX.charge();
}
function foxesOut_(){
  const A=CHASE_AREA,q=act_("H2").q;
  X.chase.foxes=q.tags.map((t,i)=>{let x,y,k=0;do{x=rng(A.x0,A.x1);y=rng(A.y0,A.y1)}while(++k<60&&(blocked_(x,y)||Math.hypot(x-X.p.fx,y-X.p.fy)<5));return {...t,i,fx:x,fy:y,gx:x,gy:y,cool:0,flip:false}});
}
const foxBlock_=(x,y)=>x<CHASE_AREA.x0||x>CHASE_AREA.x1||y<CHASE_AREA.y0||y>CHASE_AREA.y1||blocked_(x,y);
function updateActs_(now,sec){
  const C=X.chase;if(!C)return;
  C.left-=sec*1000;const p=X.p,a=act_("H2"),A=CHASE_AREA;
  if(C.left<=0){X.chase=null;a.r=0;actMiss_("H2",[kru_("sad","หมดเวลาแล้ว! จิ้งจอกหนีไปได้ กดที่ป้ายเพื่อลองใหม่ได้เสมอ")],true);return}
  if(p.fx<A.x0-6||p.fx>A.x1+4||p.fy<A.y0-6||p.fy>A.y1+6){X.chase=null;a.r=0;persist();toast("ออกจากลานแล้ว ยกเลิกการไล่จับ");return}
  let near=null,nd=0.85;   // ชนหลายตัวพร้อมกัน → นับตัวที่ใกล้ที่สุด
  for(const f of C.foxes){
    f.cool=Math.max(0,f.cool-sec);const dx=f.fx-p.fx,dy=f.fy-p.fy,d=Math.hypot(dx,dy);let vx,vy,s;
    if(d<4){   // หนี: ออกห่างผู้เล่น เบี่ยงเข้ากลางลานเมื่อใกล้ขอบ
      vx=dx/(d||1)+((A.x0+A.x1)/2-f.fx)*0.09;vy=dy/(d||1)+((A.y0+A.y1)/2-f.fy)*0.16;s=FOX_FLEE}
    else{if(Math.hypot(f.gx-f.fx,f.gy-f.fy)<0.4||Math.random()<0.004){f.gx=rng(A.x0,A.x1);f.gy=rng(A.y0,A.y1)}vx=f.gx-f.fx;vy=f.gy-f.fy;s=FOX_WALK}
    const l=Math.hypot(vx,vy)||1,ox=f.fx;[f.fx,f.fy]=moveBox_(f.fx,f.fy,vx/l*s*sec,vy/l*s*sec,MON_W,MON_H,foxBlock_);if(Math.abs(f.fx-ox)>1e-3)f.flip=f.fx<ox;
    if(d<nd&&!f.cool){nd=d;near=f}
  }
  if(near)foxCaught_(near,a,now);
}
function foxCaught_(f,a,now){
  const wx=f.fx*TS+8,wy=f.fy*TS-14;
  if(f.p!==a.q.pct){f.cool=2;X.chase.left-=5000;SFX.hurt();floatText2_(`${f.t} = ${f.p}% (−5 วิ)`,wx,wy,"#ff9a9a",now);return}
  dust_(wx,wy+20,6);floatText2_(`${f.t} = ${f.p}% ✓`,wx,wy,"#b8f08a",now);
  if(a.r+1>=ACT_NEED.H2){X.chase=null;actRight_("H2","จับจิ้งจอกได้ครบ 3 ครั้ง!");return}
  a.r++;a.q=newAct_("H2",a.r);persist();SFX.win();foxesOut_();
}
function drawChase_(ents,c,camX,camY,now){
  const C=X.chase,a=act_("H2"),p=X.p,im=packImg_("field_mons");
  C.foxes.forEach(f=>ents.push({y:f.fy,draw:()=>{const x=Math.round(f.fx*TS+8-camX),y=Math.round(f.fy*TS+TS-camY);shade_(c,x,y,8);
    c.save();c.translate(x,y);if(f.flip)c.scale(-1,1);if(im.naturalWidth)c.drawImage(im,(4+Math.floor(now/80+f.i)%6)*48,7*40,48,40,-24,-37,48,40);
    c.fillStyle="#181425";c.fillRect(-14,-14,8,9);c.fillStyle="#e4c8a0";c.fillRect(-13,-13,6,7);c.fillStyle="#8a5a32";c.fillRect(-12,-15,4,2);c.restore();   // ถุงของที่ขโมยมา
    tag_(x,y-24,f.t,{size:8,bg:f.cool?"#fbd0d0":"#fff4dc"})}}));
  tag_(p.fx*TS+8-camX,p.fy*TS+TS+30-camY,[`จับป้ายที่เท่ากับ ${a.q.pct}%`,`${a.r}/3 · เหลือ ${Math.ceil(C.left/1000)} วินาที`],{bg:C.left<10000?"#fbd0d0":"#fee761"});
}

/* ---------------- I1 โคมสองสี ---------------- */
const LAMP_COL=[["#5a6988","#8b9bb4"],["#e43b44","#f6757a"],["#0099db","#6cd0f5"]];
OBJ_KINDS.duo={
  draw(c,x,y,o,now){const R=px_(c,x,y),q=act_("I1").q,v=q.cells[o.i],lock=q.lock&&v===q.lock,[m,l]=LAMP_COL[v];shade_(c,x,y,7);R(-5,-4,10,4,"#181425");R(-4,-3,8,2,lock?"#feae34":"#5a6988");R(-1,-9,2,6,"#5a3420");R(-6,-21,12,13,"#181425");R(-5,-20,10,11,m);R(-3,-19,3,8,l);R(-4,-22,8,2,"#5a3420");
    if(v){const g=c.createRadialGradient(x,y-15,1,x,y-15,17);g.addColorStop(0,m);g.addColorStop(1,"rgba(0,0,0,0)");c.save();c.globalCompositeOperation="lighter";c.globalAlpha=0.4+0.08*Math.sin(now/300+o.i);c.fillStyle=g;c.fillRect(x-17,y-32,34,34);c.restore()}},
  use(o){const q=act_("I1").q,v=q.cells[o.i];lampTap_(q,o.i);if(q.cells[o.i]===v)toast("โคมฐานทองเปลี่ยนสีไม่ได้ ใช้ดวงอื่นนะ");else{persist();SFX.click()}return true}};
async function lampSign_(){
  const q=act_("I1").q,n=[1,2].map(k=>lampCount_(q,k)),v=await choose_({title:ACT_INFO.I1.name,text:`รอบที่ ${act_("I1").r+1}/3 · ต้องการ แดง : น้ำเงิน = ${q.a} : ${q.b}${q.all?" และจุดให้ครบ 12 ดวง":""} · ตอนนี้แดง ${n[0]} ดวง น้ำเงิน ${n[1]} ดวง`,cancel:"กลับไปจุดต่อ",
    options:[{label:"ตรวจคำตอบ",cls:"btn-lime",value:"go"},{label:"วิธีเล่น",value:"rule"}]});
  if(v==="rule")return exSay_([ruleLine_("I1")]);
  if(v!=="go")return;
  const r=lampCheck_(q);if(r==="ok")return actRight_("I1",`${n[0]} : ${n[1]} ย่อแล้วได้ ${q.a} : ${q.b} ถูกต้อง!`);
  return actMiss_("I1",[kru_("thinking",r==="off"?`ยังมีโคมดับอยู่ ${12-n[0]-n[1]} ดวง รอบนี้ต้องจุดให้ครบ 12 ดวง`:!n[0]||!n[1]?"ต้องมีโคมทั้งสองสีนะ":`${n[0]} : ${n[1]} ยังไม่เท่ากับ ${q.a} : ${q.b}`)]);
}

/* ---------------- I2 แผนที่ขุดสมบัติ ---------------- */
const inDig_=(x,y)=>x>=DIG0.x&&x<=DIG0.x+DIG_W&&y>=DIG0.y&&y<=DIG0.y+DIG_H;
OBJ_KINDS.moon={draw(c,x,y,o,now){const R=px_(c,x,y);shade_(c,x,y,10);R(-9,-16,18,16,"#181425");R(-7,-19,14,4,"#181425");R(-8,-15,16,14,"#5a6988");R(-6,-18,12,4,"#8b9bb4");R(-8,-15,3,12,"#8b9bb4");R(-3,-14,6,8,"#fee761");R(-1,-14,5,6,"#5a6988");if(near_(o,3)&&!act_("I2").q.open)tag_(x,y-21,"หินพระจันทร์ (จุดเริ่ม)",{size:6})},
  use(){return exSay_([{sprite:"obj_tablet",name:"หินพระจันทร์",text:"เริ่มนับก้าวจากหินก้อนนี้ ไปตะวันออก (ขวา) แล้วลงใต้ (ล่าง) ตามแผนที่บนป้าย"}])}};
function digSVG_(q){const u=22,w=q.ex*u,h=q.sy*u;let g="";for(let i=0;i<=8;i++)g+=`<path d="M${20+i*u} 16V${16+5*u}M20 ${16+Math.min(i,5)*u}H${20+8*u}" stroke="#c9a66b" stroke-width="1"/>`;
  return `<svg viewBox="0 0 220 146" class="act-map"><rect width="220" height="146" rx="6" fill="#f2dfb3"/>${g}<path d="M20 16H${20+w}V${16+h}" fill="none" stroke="#9e2835" stroke-width="3" stroke-dasharray="6 4"/><circle cx="20" cy="16" r="6" fill="#feae34" stroke="#3a2618" stroke-width="2"/><path d="M${14+w} ${10+h}l12 12m0-12l-12 12" stroke="#e43b44" stroke-width="4"/><text x="22" y="140" font-size="10" fill="#3a2618">ตาราง 1 ช่อง = 1 ซม.</text></svg>`}
async function digSign_(){
  const a=act_("I2"),q=a.q,v=await actPanel_(()=>`${actHead_("I2")}${digSVG_(q)}<p><b>มาตราส่วน 1 ซม. แทน ${q.sc} ก้าว</b><br>จากหินพระจันทร์ ไปตะวันออก ${q.ex} ซม. แล้วลงใต้ ${q.sy} ซม.</p>${btn_("go","ออกไปขุด","btn-lime")}${btn_("rule","วิธีเล่น")}`,k=>k);
  q.open=true;persist();if(v==="rule")return exSay_([ruleLine_("I2")]);
}
// กด A บนช่องที่ยืนในลานขุด · คืน true = ขุดแล้ว
function actDig_(tx,ty){
  if(X.mapId!=="forest"||tx!==X.p.x||ty!==X.p.y||!inDig_(tx,ty)||!act_("I2").q.open)return false;
  digHere_(tx,ty);return true;
}
async function digHere_(tx,ty){
  const q=act_("I2").q,dx=tx-DIG0.x,dy=ty-DIG0.y;dust_(tx*TS+8,ty*TS+12,8);SFX.hit&&SFX.hit();(X.holes=X.holes||[]).push([tx,ty]);
  if(dx===q.dx&&dy===q.dy){X.holes=[];return actRight_("I2",`เจอสมบัติแล้ว! ตะวันออก ${q.ex} × ${q.sc} = ${dx} ก้าว ใต้ ${q.sy} × ${q.sc} = ${dy} ก้าว`)}
  await actMiss_("I2",[kru_("thinking",dx===q.dx?`ระยะไปตะวันออกถูกแล้ว! แต่ลงใต้ ${dy} ก้าวยังไม่ตรง`:dy===q.dy?`ระยะลงใต้ถูกแล้ว! แต่ไปตะวันออก ${dx} ก้าวยังไม่ตรง`:`ตรงนี้อยู่ห่างจากหินไปตะวันออก ${dx} ก้าว ลงใต้ ${dy} ก้าว ยังไม่ใช่ทั้งสองทิศ`)]);
  if(!act_("I2").q.open){X.holes=[];await digSign_()}   // ครูสอนแล้วเปลี่ยนแผนที่ → ให้ดูแผนที่ใหม่
}
function drawActs_(ents,c,camX,camY,now){
  if(X.mapId!=="forest")return;
  drawFrog_(ents,c,camX,camY,now);if(X.chase)drawChase_(ents,c,camX,camY,now);
  if(X.holes&&X.holes.length)ents.push({y:-1,draw:()=>X.holes.forEach(([x,y])=>{const R=px_(c,x*TS+8-camX,y*TS+12-camY);R(-6,-3,12,5,"#5a3420");R(-5,-2,10,3,"#2a1810")})});
  const p=X.p,mz=act_("F2").q;if(!X.busy&&!mz.won&&mz.at<3&&p.x>=36&&p.x<=51&&p.y>=4&&p.y<=16)tag_(p.fx*TS+8-camX,p.fy*TS+TS+20-camY,`เท่ากับ ${mz.t.n}/${mz.t.d}`,{bg:"#fee761",pie:[mz.t.n,mz.t.d]});
  if(inDig_(p.x,p.y)&&act_("I2").q.open&&!X.busy)tag_(p.fx*TS+8-camX,p.fy*TS-22-camY,`ตะวันออก ${p.x-DIG0.x} · ใต้ ${p.y-DIG0.y} ก้าว`,{size:6,bg:"#e8d8fa"});
}
