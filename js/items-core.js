/* Math Quest V2 — ไอเทม กระเป๋า อัญมณี คราฟต์: ข้อมูล + ฟังก์ชันล้วน (ทดสอบใน tests/items-core.test.mjs)
   เซฟ: save.bag={mats:{jelly:3},gems:{red1:2},slots:["red1",null],fresh:true} · เพิ่มช่องใหม่ในเซฟให้เติมที่ fillBag_
   ภาพ: assets/packs/items.png ช่อง 16×16 · i = ลำดับช่อง (สร้างจาก tools/make_items.py) */

const MATS={
  jelly:{i:0,name:"เจลสไลม์",from:"fmA",at:"สไลม์ในทุ่งบวก"},wing:{i:1,name:"ปีกค้างคาว",from:"fmB",at:"ค้างคาวในทุ่งลบ"},
  fluff:{i:2,name:"ขนกระต่าย",from:"fmC",at:"กระต่ายในทุ่งคูณ"},claw:{i:3,name:"ก้ามปู",from:"fmD",at:"ปูในทุ่งหาร"},
  tusk:{i:4,name:"เขี้ยวหมูป่า",from:"fmE",at:"หมูป่าในทุ่งผสม"},spore:{i:5,name:"สปอร์เห็ด",from:"fmF",at:"เห็ดในดงเห็ด"},
  honey:{i:6,name:"น้ำผึ้ง",from:"fmG",at:"ผึ้งในทุ่งผึ้ง"},tail:{i:7,name:"ขนหางจิ้งจอก",from:"fmH",at:"จิ้งจอกในตลาด"},
  feather:{i:8,name:"ขนนกฮูก",from:"fmI",at:"นกฮูกในป่าหมอก"},cap:{i:9,name:"หมวกเห็ดม่วง",from:"fmF2",at:"เห็ดพ่นสปอร์"},
  shell:{i:10,name:"กระดองด้วง",from:"fmG2",at:"ด้วงพุ่งชน"},tag:{i:11,name:"ป้ายลดราคา",from:"fmH2",at:"แรคคูนขว้างป้าย"},
  wick:{i:12,name:"ไส้ตะเกียง",from:"fmI2",at:"ผีตะเกียง"},night:{i:13,name:"ผลึกราตรี",from:"night",at:"ปีศาจกลางคืนในทุ่งหญ้า"}
};
const MAT_IDS=Object.keys(MATS);
function matOf_(kind){return MAT_IDS.find(k=>MATS[k].from===kind)||null}
// มินิบอส/ราชา ดรอปวัตถุดิบของลูกน้องในโซนเดียวกัน
function matOfMon_(m){return m.night?"night":matOf_(m.mini?"fm"+m.stage:m.tiny)}

/* ---- อัญมณี: "red1" = สี+ขั้น ---- */
const GEMS={
  red:{i:0,name:"ทับทิมพลัง",stat:"atk",vals:[15,30,50],text:v=>`โจมตีแรงขึ้น ${v}%`,color:"#ff6b6b"},
  green:{i:1,name:"มรกตชีวิต",stat:"hp",vals:[10,20,30],text:v=>`HP สูงสุด +${v}%`,color:"#86efac"},
  blue:{i:2,name:"ไพลินเวลา",stat:"time",vals:[2,4,6],text:v=>`เวลาตอบ +${v} วินาที`,color:"#7dd3fc"},
  yellow:{i:3,name:"บุษราคัมทอง",stat:"gold",vals:[15,30,50],text:v=>`ได้เหรียญเพิ่ม ${v}%`,color:"#fde047"}
};
const GEM_COLORS=Object.keys(GEMS),GEM_SLOTS=2,GEM_MAX=3,GEM_MERGE=3;
function gemInfo_(id){
  const m=/^([a-z]+)([1-3])$/.exec(id||""),G=m&&GEMS[m[1]];if(!G)return null;const t=Number(m[2]),v=G.vals[t-1];
  return {id,color:m[1],tier:t,stat:G.stat,val:v,name:`${G.name} ขั้น ${t}`,text:G.text(v),css:G.color,i:14+G.i*3+t-1};
}
const GEM_IDS=GEM_COLORS.flatMap(c=>[1,2,3].map(t=>c+t));
function gemStat_(bag,stat){return ((bag&&bag.slots)||[]).reduce((s,id)=>{const g=gemInfo_(id);return s+(g&&g.stat===stat?g.val:0)},0)}

/* ---- กระเป๋า ---- */
function fillBag_(b){
  b=b&&typeof b==="object"?b:{};
  const clean=(o,ok)=>{const r={};Object.keys(o||{}).forEach(k=>{const n=Math.floor(Number(o[k]));if(ok(k)&&n>0)r[k]=n});return r};
  b.mats=clean(b.mats,k=>!!MATS[k]);b.gems=clean(b.gems,k=>!!gemInfo_(k));
  b.slots=Array.from({length:GEM_SLOTS},(_,i)=>gemInfo_((b.slots||[])[i])?b.slots[i]:null);
  if(b.fresh==null)b.fresh=false;return b;
}
function addTo_(o,k,n){const v=(o[k]||0)+n;if(v>0)o[k]=v;else delete o[k]}
function equipGem_(b,slot,id){   // id=null = ถอด · คืน true ถ้าสำเร็จ
  if(slot<0||slot>=GEM_SLOTS||id&&!(b.gems[id]>0))return false;
  const old=b.slots[slot];if(!old&&!id)return false;
  if(id)addTo_(b.gems,id,-1);if(old)addTo_(b.gems,old,1);b.slots[slot]=id||null;return true;
}
function mergeGem_(b,id){   // 3 เม็ดเหมือนกัน → ขั้นถัดไป 1 เม็ด · คืนรหัสเม็ดใหม่
  const g=gemInfo_(id);if(!g||g.tier>=GEM_MAX||!(b.gems[id]>=GEM_MERGE))return null;
  const up=g.color+(g.tier+1);addTo_(b.gems,id,-GEM_MERGE);addTo_(b.gems,up,1);return up;
}

/* ---- ของดรอป: คืน [{mat,n}|{gem}] ---- */
function rollDrops_({mat,armored,mini,night,minion},rand=Math.random){
  const out=[];
  if(minion){if(mat&&rand()<0.35)out.push({mat,n:1});return out}
  if(mat){const n=mini?3:armored||night?1+(rand()<0.5?1:0):rand()<0.8?1:0;if(n)out.push({mat,n})}
  if(rand()<(mini?0.4:night?0.3:armored?0.15:0.03))out.push({gem:GEM_COLORS[Math.min(3,Math.floor(rand()*4))]+"1"});
  return out;
}

/* ---- คราฟต์ ---- */
const RECIPES=[
  {id:"potion",out:{item:"potion"},need:{jelly:3},unit:"ขวด"},
  {id:"time",out:{item:"time"},need:{wing:2,fluff:2},unit:"อัน"},
  {id:"shield",out:{item:"shield"},need:{claw:3,tusk:1},unit:"อัน"},
  {id:"tonic",out:{item:"tonic"},need:{tusk:2,fluff:2},unit:"ขวด"},
  {id:"honey",out:{item:"potion"},need:{honey:2,spore:1},unit:"ขวด"},
  {id:"fifty",out:{item:"fifty"},need:{spore:2,feather:2},unit:"ลูก"},
  {id:"red1",out:{gem:"red1"},need:{shell:3,tusk:2},unit:"เม็ด"},
  {id:"green1",out:{gem:"green1"},need:{jelly:4,cap:2},unit:"เม็ด"},
  {id:"blue1",out:{gem:"blue1"},need:{wing:3,wick:2},unit:"เม็ด"},
  {id:"yellow1",out:{gem:"yellow1"},need:{tag:3,tail:2},unit:"เม็ด"},
  {id:"star",out:{gem:"*2"},need:{night:4},unit:"เม็ด",name:"อัญมณีขั้น 2 (สุ่มสี)"}
];
const CRAFT_MAX=9;
function craftMax_(b,r){return Math.min(CRAFT_MAX,...Object.keys(r.need).map(k=>Math.floor((b.mats[k]||0)/r.need[k])))}
// โจทย์จากสูตรจริงและของที่มีจริง · ทำ 1 ชิ้น = ไม่ถามคูณ (ง่ายเกินไป)
function craftQuestion_(b,r,n,outName,rand=Math.random){
  const ks=Object.keys(r.need),k=ks[Math.min(ks.length-1,Math.floor(rand()*ks.length))],a=r.need[k],have=b.mats[k]||0,nm=MATS[k].name,u=r.unit,F=[];
  const all=ks.reduce((s,q)=>s+r.need[q],0),list=ks.map(q=>`${MATS[q].name} ${r.need[q]} ชิ้น`).join(" กับ ");
  if(n>1){
    F.push({text:`${outName} 1 ${u} ใช้${nm} ${a} ชิ้น ถ้าทำ ${n} ${u} ต้องใช้${nm}ทั้งหมดกี่ชิ้น?`,answer:a*n,hint:`${n} ${u} × ${a} ชิ้น`});
    if(ks.length>1)F.push({text:`${outName} 1 ${u} ใช้${list} ถ้าทำ ${n} ${u} ต้องใช้วัตถุดิบรวมทุกอย่างกี่ชิ้น?`,answer:all*n,hint:`1 ${u} ใช้รวม ${all} ชิ้น แล้วคูณด้วย ${n}`});
  }
  F.push({text:`มี${nm} ${have} ชิ้น ทำ${outName} ${n} ${u} ใช้${u}ละ ${a} ชิ้น ทำเสร็จแล้วเหลือ${nm}กี่ชิ้น?`,answer:have-a*n,hint:`ใช้ไป ${n} × ${a} ชิ้นก่อน แล้วเอาไปลบออกจาก ${have}`});
  if(a>1)F.push({text:`มี${nm} ${have} ชิ้น ${outName} 1 ${u} ใช้${nm} ${a} ชิ้น ${nm}ที่มีพอทำได้มากที่สุดกี่${u}?`,answer:Math.floor(have/a),hint:`${have} ÷ ${a} แล้วใช้เฉพาะจำนวนเต็ม เศษที่เหลือทำไม่ครบ 1 ${u}`});
  return F[Math.min(F.length-1,Math.floor(rand()*F.length))];
}
// หักวัตถุดิบและเพิ่มของ (เรียกเมื่อตอบถูกแล้ว) · คืนรายการที่ได้ หรือ null ถ้าของไม่พอ
function craftDo_(save,r,n,rand=Math.random){
  const b=save.bag;if(!(n>=1)||n>craftMax_(b,r))return null;
  Object.keys(r.need).forEach(k=>addTo_(b.mats,k,-r.need[k]*n));
  if(r.out.item){save.items[r.out.item]=(save.items[r.out.item]||0)+n;return [{item:r.out.item,n}]}
  const got=[];for(let i=0;i<n;i++){const id=r.out.gem==="*2"?GEM_COLORS[Math.min(3,Math.floor(rand()*4))]+"2":r.out.gem;addTo_(b.gems,id,1);got.push({gem:id,n:1})}
  return got;
}
