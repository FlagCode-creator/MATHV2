/* Math Quest V2 — วัตถุบนแผนที่ที่วาดแยกจากพื้น + ปริศนา 4 โซนของป่าเศษส่วน
   กฎ/การสุ่ม/คำตอบอยู่ใน js/puzzle-core.js · ตำแหน่งอยู่ใน FOREST_OBJS (js/forest-data.js) · ของซ่อนอยู่ใน js/secrets.js
   วัตถุชนิด k ลงทะเบียนที่ OBJ_KINDS[k] = {draw(c,x,y,o,now), use(o), step(o), flat}   (x,y = กลางขอบล่างของช่อง หน่วยพิกเซลแผนที่บนจอ) */

const OBJ_KINDS={};
const puz_=z=>save.explore.forest.puz[z],sealed_=z=>!!save.explore.forest.seals[z];
const puzOn_=z=>(save.explore.kills[z]||0)>=QUEST_KILLS&&!sealed_(z);

/* ---------------- รายการวัตถุของแผนที่ปัจจุบัน ---------------- */
function objsInit_(){
  X.objs=X.mapId==="forest"?FOREST_OBJS.slice():X.mapId==="field"?FIELD_OBJS.slice():[];
  if(typeof secretObjs_==="function")X.objs.push(...secretObjs_(X.mapId));
  X.objAt={};X.solid={};X.passages=null;
  if(X.mapId==="forest"&&typeof seenHere_==="function")seenHere_();
  X.objs.forEach(o=>{for(let i=0;i<(o.w||1);i++){X.objAt[(o.x+i)+","+o.y]=o;if(o.solid||OBJ_KINDS[o.k].solid&&OBJ_KINDS[o.k].solid(o))X.solid[(o.x+i)+","+o.y]=true}});
}
function objsUse_(tx,ty){const o=X.objAt&&X.objAt[tx+","+ty],k=o&&OBJ_KINDS[o.k];return k&&k.use?k.use(o):NO_HIT}
function objsStep_(x,y){
  if(X.mapId==="field")denStep_(x,y);
  if(X.mapId==="forest"&&typeof forestStep_==="function")forestStep_(x,y);   // เปิดแผนที่ + ชื่อรัง
  const o=X.objAt&&X.objAt[x+","+y],k=o&&OBJ_KINDS[o.k];
  if(!(o&&o.k==="mush"))X.safe={x,y};              // จุดที่จะเด้งกลับเมื่อเหยียบเห็ดผิด
  if(k&&k.step)k.step(o);
}
function objsDraw_(ents,c,camX,camY,now,vw,vh){
  X.tags=[];X.tagHero=[X.p.fx*TS+8-camX,X.p.fy*TS+TS-camY];
  if(typeof secretsFrame_==="function")secretsFrame_(ents,c,camX,camY,now);
  (X.objs||[]).forEach(o=>{
    const k=OBJ_KINDS[o.k],x=(o.x+(o.w||1)/2)*TS-camX,y=(o.y+1)*TS-camY;
    if(!k||!k.draw||x<-40||y<-10||x>vw+40||y>vh+50)return;
    ents.push({y:o.y+(k.flat?-0.9:0.15),draw:()=>k.draw(c,Math.round(x),Math.round(y),o,now)});
  });
}
// ป้ายตัวเลขของปริศนา วาดทับทุกอย่างเพื่อให้อ่านได้เสมอ
function tag_(x,y,text,o={}){X.tags.push({x,y,text,...o})}
function objsTags_(c){
  if(!X.tags||!X.tags.length)return;
  c.save();c.textAlign="center";c.textBaseline="middle";
  const pb=X.tagHero;   // กรอบตัวผู้เล่นบนจอ: ป้ายที่บังตัวผู้เล่นจะโปร่งแสง
  X.tags.forEach(t=>{
    const lines=[].concat(t.text),f=t.size||7,pie=t.pie?13:0;c.font=`600 ${f}px Kanit,sans-serif`;
    const w=Math.ceil(Math.max(...lines.map(l=>c.measureText(l).width)))+6+pie,h=lines.length*(f+1.5)+3,x=snap_(t.x-w/2),y=snap_(t.y-h);
    c.globalAlpha=pb&&x<pb[0]+7&&x+w>pb[0]-7&&y<pb[1]-2&&y+h>pb[1]-20?0.4:1;
    c.fillStyle="#181425";c.fillRect(x-1,y,w+2,h);c.fillRect(x,y-1,w,h+2);c.fillStyle=t.bg||"#fff4dc";c.fillRect(x,y,w,h);
    if(t.pie){const [n,d]=t.pie,px=x+8,py=y+h/2,a=i=>-Math.PI/2+i*2*Math.PI/d;
      c.fillStyle="#fff";c.beginPath();c.arc(px,py,5,0,Math.PI*2);c.fill();
      c.fillStyle="#e43b44";c.beginPath();c.moveTo(px,py);c.arc(px,py,5,a(0),a(n));c.fill();
      c.strokeStyle="#3a2618";c.lineWidth=0.6;c.beginPath();c.arc(px,py,5,0,Math.PI*2);for(let i=0;i<d;i++){c.moveTo(px,py);c.lineTo(px+5*Math.cos(a(i)),py+5*Math.sin(a(i)))}c.stroke()}
    c.fillStyle=t.ink||"#3a2618";lines.forEach((l,i)=>c.fillText(l,x+pie+(w-pie)/2,y+2+(i+0.5)*(f+1.5)+0.5));
  });
  c.restore();
}

/* ---------------- กติการ่วม: ยังไม่ตื่น / ผิด / ได้ผนึก ---------------- */
const PUZ_INFO={
  F:{name:"ทางเห็ดเศษส่วน",rule:"เหยียบเห็ดทั้ง 5 ดอก เรียงจากเศษส่วนน้อยไปหามาก เหยียบผิดเห็ดจะเด้งเธอกลับและเปลี่ยนเลขชุดใหม่ เดินอ้อมระหว่างดอกได้",
    hint:"ดูรูปวงกลมบนป้าย ส่วนที่ระบายสีน้อยคือค่าน้อย ถ้าใกล้กันมาก ให้ทำตัวส่วนให้เท่ากันก่อนแล้วค่อยเทียบตัวเศษ",
    teach:["ลองเทียบ 1/2 กับ 2/5 ด้วยกันนะ ทำตัวส่วนให้เท่ากันเป็น 10 ก่อน","1/2 = 5/10 ส่วน 2/5 = 4/10 พอตัวส่วนเท่ากันก็ดูแค่ตัวเศษ 4 น้อยกว่า 5 ดังนั้น 2/5 มาก่อน 1/2"]},
  G:{name:"คันโยกน้ำผึ้ง",rule:"กด ✋ ที่คันโยกเพื่อเปิดหรือปิด เลือกให้น้ำผึ้งรวมกันพอดีกับเป้าบนถัง แล้วไปเปิดก๊อกที่ถัง",
    hint:"ดูหลักสุดท้ายของเป้าก่อน แล้วหาคันโยกที่บวกกันลงท้ายแบบเดียวกัน อย่าลืมตั้งจุดทศนิยมให้ตรงกัน",
    teach:["สมมติเป้าคือ 2.15 ลิตร หลักสุดท้ายเป็น 5 แปลว่าต้องมีคันโยกที่ลงท้ายด้วย 5 อยู่ด้วย เช่น 1.35","2.15 − 1.35 = 0.80 เหลือแค่หาคันโยก 0.80 หรือสองอันที่รวมกันได้ 0.80 ลองแบบนี้กับเลขชุดใหม่ดูนะ"]},
  H:{name:"ร้านจิ้งจอก",rule:"จิ้งจอก 3 ร้านขายโคมไฟแบบเดียวกัน เลือกซื้อร้านที่จ่ายจริงถูกที่สุด ต้องเลือกถูก 2 รอบติดกัน",
    hint:"ลด 30% แปลว่าจ่ายจริง 70% ของราคาป้าย คิดราคาจริงให้ครบทั้ง 3 ร้านก่อนเลือก",
    teach:["ตัวอย่าง ป้าย 250 ลด 20% แปลว่าจ่าย 80% → 250 × 80 ÷ 100 = 200","อีกร้านป้าย 220 ลด 5% → 220 × 95 ÷ 100 = 209 ป้ายถูกกว่าก็จริง แต่จ่ายแพงกว่า ต้องคิดให้ครบทุกร้านนะ"]},
  I:{name:"หม้อยาอัตราส่วน",rule:"กด ✋ ที่ถังเพื่อตักน้ำยาลงหม้อทีละ 1 ถ้วย ให้ได้ทั้งอัตราส่วนและจำนวนรวมตามสูตรบนหม้อ แล้วกดคนที่หม้อ",
    hint:"บวกตัวเลขในอัตราส่วนก่อนว่ามีกี่ส่วน แล้วเอาจำนวนถ้วยรวมหารด้วยจำนวนส่วน จะรู้ว่า 1 ส่วนคือกี่ถ้วย",
    teach:["ตัวอย่าง แดง : น้ำเงิน = 1 : 2 รวม 9 ถ้วย มีทั้งหมด 1 + 2 = 3 ส่วน","9 ÷ 3 = 3 แปลว่า 1 ส่วนคือ 3 ถ้วย จึงใช้แดง 1 × 3 = 3 ถ้วย และน้ำเงิน 2 × 3 = 6 ถ้วย"]}
};
// ปริศนายังไม่ตื่นหรือแก้ไปแล้ว → บอกเหตุผลสั้น ๆ (ไม่ถี่เกิน) · คืน true ถ้าเล่นไม่ได้
function puzIdle_(z){
  if(puzOn_(z))return false;
  const now=performance.now();if(now-(X.idleToast||-1e9)>2500){X.idleToast=now;
    toast(sealed_(z)?"ปริศนานี้ปลดผนึกแล้ว":`ปริศนายังหลับอยู่ ปราบ${zoneMonName_(z)}ก่อน (${save.explore.kills[z]}/${QUEST_KILLS})`)}
  return true;
}
const kru_=(mood,text)=>({mood,text});
// นับครั้งที่ผิด + ช่วยเหลือตามจำนวนครั้ง · fresh = สุ่มเลขใหม่แล้วหรือยัง (ครูสอนครั้งที่ 4 จะเปลี่ยนเลขให้เสมอ)
async function puzMiss_(z,lines){
  const p=puz_(z),miss=p.miss+1,help=missHelp_(miss),info=PUZ_INFO[z];
  if(help==="teach"){let q;do{q=newForestPuzzle_(z)}while(q.total===9&&q.a===1&&q.b===2);save.explore.forest.puz[z]=q}
  puz_(z).miss=miss;persist();SFX.hurt();
  const say=lines.slice();
  if(help==="hint")say.push(kru_("remind","คำใบ้: "+info.hint));
  if(help==="teach")say.push(...info.teach.map(t=>kru_("explain",t)));
  if(say.length)await exSay_(say);
}
async function sealWon_(z){
  const e=save.explore,gold=40,map=X;
  e.forest.seals[z]=true;save.gold+=gold;const all=allSeals_(e.forest.seals);if(all)e.open.gW2=true;
  persist();SFX.levelUp();updateExHud_();
  await exSay_([kru_("celebrate",`สำเร็จ! ปลดผนึกแห่ง${TOPICS[z]}ได้แล้ว (+🪙 ${gold})`)]);
  if(X!==map)return;
  // กล้องพาไปดูเสาผนึกสว่าง และประตูบอสเปิดเมื่อครบ
  const o=FOREST_OBJS.find(o=>o.k==="pillar"&&o.z===z);X.busy=true;X.sealFx={z,t0:Infinity};
  if(all)X.gateAnim={gid:"gW2",t0:Infinity};
  await lookTo_(o.x,o.y);X.sealFx={z,t0:performance.now()};SFX.win();await sleep(1100);
  if(all){await lookTo_(100,47);X.gateAnim={gid:"gW2",t0:performance.now()};SFX.levelUp();await sleep(1400);X.gateAnim=null;buildBase_()}
  await lookTo_(X.p.fx,X.p.fy);X.look=null;X.sealFx=null;X.busy=false;updateExHud_();
  await zoneFull_(z);
  if(all)await exSay_([kru_("excited","ผนึกครบทั้ง 4 ดวงแล้ว! ประตูลานต้นไม้ยักษ์ทางตะวันออกเปิดแล้ว เติม HP ให้พร้อมก่อนเข้าไปนะ")]);
}
async function lookTo_(fx,fy,ms=600){
  const a=X.look||{fx:X.p.fx,fy:X.p.fy},t0=performance.now();
  for(let t=0;t<1;){t=Math.min(1,(performance.now()-t0)/ms);const s=t*t*(3-2*t);X.look={fx:a.fx+(fx-a.fx)*s,fy:a.fy+(fy-a.fy)*s};await sleep(16)}
}

/* ---------------- วาดแบบพิกเซล ---------------- */
const px_=(c,X0,Y0)=>(x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(X0+x,Y0+y,w,h)};
const shade_=(c,x,y,rx)=>{c.fillStyle="rgba(10,30,20,.25)";c.beginPath();c.ellipse(x,y-1,rx,2.6,0,0,Math.PI*2);c.fill()};
const near_=(o,r)=>Math.hypot(o.x+(o.w||1)/2-0.5-X.p.fx,o.y-X.p.fy)<=r;

/* ---------------- เศษส่วน: ทางเห็ด ---------------- */
OBJ_KINDS.mush={flat:true,
  draw(c,x,y,o,now){
    const on=puzOn_("F"),won=sealed_("F"),p=puz_("F"),done=on&&fracOrder_(p.set).indexOf(o.i)<p.done,R=px_(c,x,y);
    const hop=X.mushHop&&X.mushHop.i===o.i?Math.max(0,1-(now-X.mushHop.t0)/300):0,sq=done||won?3:Math.round(hop*4);
    const [d,m,l]=done||won?["#265c42","#3e8948","#63c74d"]:on?["#9e2835","#e43b44","#f6757a"]:["#5a6988","#8b9bb4","#c0cbdc"];
    shade_(c,x,y,13);R(-4,-8,8,7,"#181425");R(-3,-8,6,6,"#e4c8a0");R(1,-8,2,6,"#b98f68");
    const h=12-sq;for(let j=0;j<h;j++){const w=Math.round(12.5*Math.sqrt(1-((h-1-j)/h)**2));R(-w-1,-7-h+j,w*2+2,1,"#181425");if(w>0&&j>0&&j<h-1){R(-w,-7-h+j,w*2,1,j>h-4?d:m);if(j<h*0.6)R(-w+1,-7-h+j,Math.max(1,Math.round(w*0.6)),1,l)}}
    if(h>9){R(-8,-13,3,2,"#fff4dc");R(-1,-17,4,2,"#fff4dc");R(6,-13,3,2,"#fff4dc")}
    if(on){const f=p.set[o.i];tag_(x,y-22,`${f.n}/${f.d}`,{pie:[f.n,f.d],size:8,bg:done?"#b8f08a":"#fff4dc"})}
  },
  step(o){
    if(performance.now()-(X.hurtAt||-1e9)<600)return;          // โดนมอนชนกระเด็นมาเหยียบ ไม่นับ
    if(puzIdle_("F"))return;
    const p=puz_("F"),r=fracStep_(p.set,p.done,o.i);if(r==="done")return;
    X.mushHop={i:o.i,t0:performance.now()};
    if(r==="bad")return mushBounce_(o);
    p.done++;persist();SFX.coin();floatText2_(`${p.done}/5`,o.x*TS+8,o.y*TS-16,"#b8f08a",performance.now());
    if(r==="win")sealWon_("F");
  }};
async function mushBounce_(o){
  const map=X,p=X.p,s=X.safe||{x:o.x,y:o.y+1},x0=p.fx,y0=p.fy,miss=puz_("F").miss,old=puz_("F").set[o.i];
  X.busy=true;X.held=null;dust_(o.x*TS+8,o.y*TS+10,5);
  for(let i=1;i<=10;i++){await sleep(16);if(X!==map||X.p!==p)return;p.fx=x0+(s.x-x0)*i/10;p.fy=y0+(s.y-y0)*i/10}
  p.x=s.x;p.y=s.y;save.explore.x=s.x;save.explore.y=s.y;save.explore.px=p.fx;save.explore.py=p.fy;X.busy=false;
  save.explore.forest.puz.F={...newForestPuzzle_("F"),miss};
  await puzMiss_("F",[{sprite:MONSTERS.F.sprite,name:"เห็ดเด้ง",text:`ดึ๋ง! ${old.n}/${old.d} ยังไม่ใช่ดอกถัดไป เห็ดเปลี่ยนเลขชุดใหม่แล้ว เริ่มจากค่าน้อยที่สุดนะ`}]);
}

/* ---------------- ทศนิยม: คันโยกกับถังน้ำผึ้ง ---------------- */
OBJ_KINDS.lever={
  draw(c,x,y,o){
    const p=puz_("G"),live=puzOn_("G"),on=live&&p.on[o.i],R=px_(c,x,y);
    shade_(c,x,y,8);R(-7,-7,14,7,"#181425");R(-6,-6,12,5,"#8a5a32");R(-6,-6,12,1,"#c98a52");R(-3,-5,6,2,"#3a2618");
    for(let i=0;i<8;i++){const q=on?i*0.7:-i*0.7;R(Math.round(q)-1,-6-i,3,1,"#181425");R(Math.round(q),-6-i,1,1,"#c0cbdc")}
    const kx=on?5:-5;R(kx-3,-17,6,6,"#181425");R(kx-2,-16,4,4,!live?"#8b9bb4":on?"#feae34":"#e43b44");R(kx-2,-16,2,1,"#fff4dc");
    if(live)tag_(x,y-20,liters_(p.vals[o.i]),{bg:on?"#fee08b":"#fff4dc"});
  },
  use(o){if(puzIdle_("G"))return true;const p=puz_("G");p.on[o.i]=!p.on[o.i];persist();SFX.click();return true}};
OBJ_KINDS.tank={
  draw(c,x,y,o,now){
    const live=puzOn_("G"),won=sealed_("G"),R=px_(c,x,y);
    shade_(c,x,y,17);R(-15,-29,30,28,"#181425");R(-14,-28,28,26,"#b86f50");for(let i=-14;i<14;i+=7)R(i,-28,1,26,"#8a4836");R(-14,-28,28,2,"#e4a672");
    R(-14,-23,28,2,"#5a6988");R(-14,-8,28,2,"#5a6988");R(-8,-20,16,10,"#181425");R(-7,-19,14,8,live||won?"#feae34":"#5a4a46");if(live||won){R(-7,-19,14,1,"#fee761");R(-5+Math.floor(now/500)%8,-16,2,2,"#fee761")}
    R(-3,-6,6,4,"#181425");R(-2,-5,4,2,"#c0cbdc");if(live)tag_(x,y-32,"เป้า "+liters_(puz_("G").target)+" ลิตร",{bg:"#fee08b"});
  },
  async use(){
    if(puzIdle_("G"))return true;
    const p=puz_("G"),goal=liters_(p.target),n=p.on.filter(Boolean).length;
    const v=await choose_({title:"🍯 ถังน้ำผึ้ง",text:`เป้า ${goal} ลิตร ตอนนี้เปิดคันโยกไว้ ${n} อัน เปิดก๊อกเลยไหม?`,cancel:"กลับไปคิดก่อน",
      options:[{label:"เปิดก๊อก",cls:"btn-lime",value:"go"},{label:"ปิดคันโยกทั้งหมด",value:"reset"}]});
    if(v==="reset"){p.on=[false,false,false,false,false];persist();return}
    if(v!=="go")return;
    if(!n)return toast("ยังไม่ได้เปิดคันโยกเลย");
    const d=leverSum_(p.vals,p.on)-p.target;if(!d)return sealWon_("G");
    await puzMiss_("G",[kru_("thinking",d<0?`น้ำผึ้งขาดไป ${liters_(-d)} ลิตร ยังไม่ถึง ${goal} ลิตร`:`น้ำผึ้งล้นไป ${liters_(d)} ลิตร เกิน ${goal} ลิตร`)]);
  }};

/* ---------------- ร้อยละ: ร้านจิ้งจอก ---------------- */
OBJ_KINDS.stall={
  draw(c,x,y,o,now){
    const live=puzOn_("H"),R=px_(c,x,y),col=[["#e43b44","#9e2835"],["#3e8948","#265c42"],["#0099db","#124e89"]][o.i];
    shade_(c,x,y,18);R(-16,-26,2,26,"#5a3420");R(14,-26,2,26,"#5a3420");
    if(typeof packImg_==="function"){const im=packImg_("field_mons");if(im&&im.complete&&im.naturalWidth)c.drawImage(im,Math.floor(now/400+o.i)%4*48,7*40,48,40,x-24,y-41,48,40)}   // จิ้งจอกเจ้าของร้าน
    R(-17,-11,34,11,"#181425");R(-16,-10,32,9,"#b87a48");R(-16,-10,32,2,"#e4a672");for(let i=-16;i<16;i+=8)R(i,-8,1,7,"#8a5a32");
    [-9,0,9].forEach(q=>{R(q-2,-16,4,6,"#181425");R(q-1,-15,2,4,"#fee761");R(q-1,-17,2,1,"#8b9bb4")});
    R(-19,-34,38,9,"#181425");for(let i=0;i<9;i++){R(-18+i*4,-33,4,7,i%2?"#fff4dc":live||sealed_("H")?col[0]:"#8b9bb4");R(-18+i*4,-27,4,1,i%2?"#d9b98a":col[1])}
    if(live){const s=puz_("H").shops[o.i];tag_(x,y-37,[`ป้าย ${s.tag}`,`ลด ${s.pct}%`])}
  },
  async use(o){
    if(puzIdle_("H"))return true;
    const p=puz_("H"),s=p.shops[o.i],fox=t=>({sprite:MONSTERS.H.sprite,name:`จิ้งจอกร้านที่ ${o.i+1}`,text:t});
    const v=await choose_({title:`🦊 ร้านที่ ${o.i+1}`,text:`โคมไฟ ป้ายราคา ${s.tag} บาท ลด ${s.pct}% ซื้อร้านนี้ไหม? (ถูกติดกันแล้ว ${p.streak}/2)`,cancel:"ขอดูร้านอื่นก่อน",options:[{label:"ซื้อร้านนี้",cls:"btn-lime",value:1}]});
    if(!v)return;
    const best=shopBest_(p.shops),b=p.shops[best],pay=shopPrice_(s),miss=p.miss;
    if(best===o.i){
      if(p.streak>=1)return sealWon_("H");
      Object.assign(p,{shops:genShops_(),streak:1});persist();SFX.coin();
      return exSay_([fox(`ตาแหลมมาก! จ่ายจริงแค่ ${pay} บาท ถูกที่สุดในตลาด รอบหน้าพวกเราเปลี่ยนราคาใหม่หมดแล้วนะ`)]);
    }
    save.explore.forest.puz.H={...newForestPuzzle_("H"),miss};
    await puzMiss_("H",[fox(`ขอบคุณที่อุดหนุน! ร้านนี้จ่ายจริง ${pay} บาท แต่ร้านที่ ${best+1} ป้าย ${b.tag} ลด ${b.pct}% จ่ายแค่ ${shopPrice_(b)} บาทเอง`),kru_("remind","เปลี่ยนราคาใหม่แล้ว ต้องถูก 2 รอบติดกัน เริ่มนับใหม่นะ")]);
  }};

/* ---------------- อัตราส่วน: ถังน้ำยากับหม้อ ---------------- */
const POT_COL=[["#e43b44","#f6757a","แดง"],["#0099db","#6cd0f5","น้ำเงิน"]];
OBJ_KINDS.barrel={
  draw(c,x,y,o){
    const live=puzOn_("I"),R=px_(c,x,y),[m,l]=POT_COL[o.i];
    shade_(c,x,y,10);R(-8,-17,16,17,"#181425");R(-9,-14,18,11,"#181425");R(-7,-16,14,15,"#8a5a32");R(-8,-13,16,9,"#a87048");R(-8,-13,16,1,"#5a6988");R(-8,-5,16,1,"#5a6988");
    R(-7,-17,14,5,"#181425");R(-6,-16,12,3,live||sealed_("I")?m:"#5a6988");if(live||sealed_("I"))R(-5,-16,5,1,l);
    if(live){const p=puz_("I");tag_(x,y-20,`${POT_COL[o.i][2]} ${o.i?p.blue:p.red} ถ้วย`,{bg:o.i?"#c8ecfa":"#fbd0d0"})}
  },
  use(o){
    if(puzIdle_("I"))return true;
    const p=puz_("I"),now=performance.now();if(p.red+p.blue>=POT_MAX){toast("หม้อเต็มแล้ว (12 ถ้วย) กดที่หม้อเพื่อคนหรือเททิ้ง");return true}
    if(o.i)p.blue++;else p.red++;persist();SFX.click();
    const pot=FOREST_OBJS.find(q=>q.k==="pot");floatText2_("+1",pot.x*TS+8,pot.y*TS-22,POT_COL[o.i][1],now);return true;
  }};
OBJ_KINDS.pot={
  draw(c,x,y,o,now){
    const live=puzOn_("I"),p=puz_("I"),R=px_(c,x,y),n=live?p.red+p.blue:0,mix=(a,b)=>`rgb(${a.map((v,i)=>Math.round((v*p.red+b[i]*p.blue)/n)).join(",")})`;
    shade_(c,x,y,13);R(-10,-3,4,3,"#181425");R(6,-3,4,3,"#181425");R(-12,-16,24,14,"#181425");R(-13,-13,26,8,"#181425");R(-11,-15,22,12,"#3a4466");R(-12,-12,24,6,"#3a4466");R(-9,-11,3,6,"#5a6988");R(-13,-19,26,4,"#181425");R(-12,-18,24,2,"#8b9bb4");
    const col=sealed_("I")?"#9a5ad0":n?mix([228,59,68],[0,153,219]):"#262b44";R(-10,-18,20,3,col);
    if(n||sealed_("I"))for(let i=0;i<3;i++){const t=(now/900+i/3)%1;c.globalAlpha=1-t;R(-7+i*6,-19-Math.round(t*8),2,2,col);c.globalAlpha=1}
    if(live)tag_(x,y-28,[`แดง : น้ำเงิน = ${p.a} : ${p.b}`,`รวม ${p.total} ถ้วย`],{bg:"#e8d8fa"});
  },
  async use(){
    if(puzIdle_("I"))return true;
    const p=puz_("I"),v=await choose_({title:"🧪 หม้อยา",text:`สูตร แดง : น้ำเงิน = ${p.a} : ${p.b} รวม ${p.total} ถ้วย · ในหม้อมีแดง ${p.red} ถ้วย น้ำเงิน ${p.blue} ถ้วย`,cancel:"กลับไปตักต่อ",
      options:[{label:"คนหม้อ",cls:"btn-lime",value:"stir"},{label:"เททิ้งเริ่มใหม่",value:"dump"}]});
    if(v==="dump"){p.red=p.blue=0;persist();SFX.click();return}
    if(v!=="stir")return;
    const r=potionCheck_(p,p.red,p.blue),n=p.red+p.blue;
    if(r==="empty")return toast("หม้อยังว่างอยู่ ไปตักน้ำยาจากถังก่อน");
    if(r==="ok")return sealWon_("I");
    await puzMiss_("I",[kru_("thinking",r==="ratio"?`จำนวนรวม ${p.total} ถ้วยถูกแล้ว แต่ ${p.red} : ${p.blue} ยังไม่เท่ากับ ${p.a} : ${p.b} เททิ้งแล้วลองแบ่งใหม่นะ`
      :r==="less"?`ตอนนี้รวมได้ ${n} ถ้วย ยังขาดอีก ${p.total-n} ถ้วย`:`ตอนนี้รวมได้ ${n} ถ้วย เกินไป ${n-p.total} ถ้วย ต้องเททิ้งแล้วเริ่มใหม่`)]);
  }};

/* ---------------- ป้ายกติกา · เสาผนึก ---------------- */
OBJ_KINDS.note={
  draw(c,x,y,o,now){
    const z=o.z,R=px_(c,x,y),won=sealed_(z),live=puzOn_(z);
    shade_(c,x,y,9);R(-1,-8,3,8,"#5a3420");R(-9,-19,18,12,"#181425");R(-8,-18,16,10,"#e4c8a0");R(-8,-18,16,1,"#fff4dc");
    [-15,-13,-11].forEach((q,i)=>R(-5,q,i===2?6:10,1,"#8a5a32"));
    if(won)tag_(x,y-21,"ปลดผนึกแล้ว",{bg:"#b8f08a",size:6});
    else if(!live)tag_(x,y-21,`ปราบ ${save.explore.kills[z]||0}/${QUEST_KILLS}`,{bg:"#c0cbdc",size:6});
    else if(Math.floor(now/500)%2)tag_(x,y-21,"!",{bg:"#fee761"});
  },
  use(o){
    const z=o.z,i=PUZ_INFO[z],k=save.explore.kills[z]||0;
    return exSay_([{sprite:"obj_sign",name:i.name,text:sealed_(z)?"ผนึกของที่นี่ถูกปลดแล้ว ขอบใจนะ นักเดินทาง":i.rule}]
      .concat(!sealed_(z)&&k<QUEST_KILLS?[kru_("remind",`ปริศนายังหลับอยู่ ปราบ${zoneMonName_(z)}ให้ครบ ${QUEST_KILLS} ตัวก่อน (ตอนนี้ ${k}/${QUEST_KILLS})`)]:[]));
  }};
const SEAL_COL={F:["#e43b44","#f6757a"],G:["#feae34","#fee761"],H:["#f77622","#feae34"],I:["#2ce8f5","#c8fbff"]};
OBJ_KINDS.pillar={
  draw(c,x,y,o,now){
    const R=px_(c,x,y),fx=X.sealFx&&X.sealFx.z===o.z?X.sealFx:null,lit=sealed_(o.z)&&(!fx||now>=fx.t0),[m,l]=SEAL_COL[o.z];
    shade_(c,x,y,9);R(-8,-5,16,5,"#181425");R(-7,-4,14,3,"#8b9bb4");R(-6,-30,12,26,"#181425");R(-5,-29,10,24,"#8b9bb4");R(-5,-29,3,24,"#c0cbdc");R(3,-29,2,24,"#5a6988");R(-7,-32,14,4,"#181425");R(-6,-31,12,2,"#c0cbdc");
    [-12,-9].forEach(q=>R(-2,q,4,1,"#5a6988"));
    R(-4,-24,8,9,"#181425");R(-3,-23,6,7,lit?m:"#3a4466");R(-2,-23,2,2,lit?l:"#5a6988");
    if(lit){const g=c.createRadialGradient(x,y-20,1,x,y-20,24);g.addColorStop(0,m);g.addColorStop(1,"rgba(0,0,0,0)");c.globalCompositeOperation="lighter";c.globalAlpha=0.38+0.1*Math.sin(now/400);c.fillStyle=g;c.fillRect(x-24,y-44,48,48);
      if(fx){const t=Math.min(1,(now-fx.t0)/900);c.globalAlpha=1-t;c.strokeStyle=l;c.lineWidth=2;c.beginPath();c.arc(x,y-20,6+t*34,0,Math.PI*2);c.stroke()}
      c.globalAlpha=1;c.globalCompositeOperation="source-over"}
    if(near_(o,3.2))tag_(x,y-34,TOPICS[o.z],{size:6,bg:lit?l:"#c0cbdc"});
  },
  use(o){return exSay_([{sprite:"obj_tablet",name:"เสาผนึก",text:sealed_(o.z)?`ผนึกแห่ง${TOPICS[o.z]}สว่างแล้ว`:`เสานี้รอผนึกจาก${ZONE_NAMES[o.z]}`}])}};
