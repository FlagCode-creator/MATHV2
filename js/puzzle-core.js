/* Math Quest V2 — กฎปริศนาป่าเศษส่วนและรางวัลของลับ (ฟังก์ชันล้วน ไม่แตะ DOM / X / save · ทดสอบใน tests/puzzle-core.test.mjs)
   rand = ฟังก์ชันสุ่ม 0–1 (ส่งเข้ามาได้เพื่อทดสอบ) */

const ri_=(rand,a,b)=>a+Math.floor(rand()*(b-a+1));
function mixUp_(arr,rand){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=ri_(rand,0,i);[a[i],a[j]]=[a[j],a[i]]}return a}
const hcf_=(a,b)=>b?hcf_(b,a%b):a;

/* ---- เศษส่วน: เหยียบเห็ด 5 ดอกจากน้อยไปมาก (ตัวส่วน 2–8 ค่าไม่ซ้ำกัน) ---- */
const fracLess_=(p,q)=>p.n*q.d<q.n*p.d;
function genFractions_(rand=Math.random){
  for(;;){
    const out=[];
    while(out.length<5){const d=ri_(rand,2,8),n=ri_(rand,1,d-1);if(!out.some(f=>f.n*d===n*f.d))out.push({n,d})}
    if(out.some((f,i)=>i&&fracLess_(f,out[i-1])))return out;   // ไม่เรียงมาให้แล้ว (เดินซ้ายไปขวาเฉย ๆ ไม่ผ่าน)
  }
}
function fracOrder_(set){return set.map((f,i)=>i).sort((a,b)=>set[a].n*set[b].d-set[b].n*set[a].d)}
// done = จำนวนดอกที่เหยียบถูกแล้ว · คืน "done" (เหยียบไปแล้ว) | "ok" | "win" | "bad"
function fracStep_(set,done,i){const o=fracOrder_(set),at=o.indexOf(i);return at<done?"done":at>done?"bad":done===set.length-1?"win":"ok"}

/* ---- ทศนิยม: เลือกคันโยก 2–3 อันจาก 5 ให้รวมพอดี (หน่วย = เซนติลิตร กันทศนิยมเพี้ยน) · มีคำตอบเดียว ---- */
function leverSum_(vals,on){return vals.reduce((s,v,i)=>s+(on[i]?v:0),0)}
function leverSolutions_(vals,target){let n=0;for(let m=1;m<32;m++)if(vals.reduce((s,v,i)=>s+(m>>i&1?v:0),0)===target)n++;return n}
function genLevers_(rand=Math.random){
  for(;;){
    const vals=[];while(vals.length<5){const v=5*ri_(rand,3,28);if(!vals.includes(v))vals.push(v)}
    const target=mixUp_(vals,rand).slice(0,ri_(rand,2,3)).reduce((a,b)=>a+b,0);
    if(vals.some(v=>v%10)&&target%100&&leverSolutions_(vals,target)===1)return {vals,target};
  }
}
const liters_=cl=>(cl/100).toFixed(2);

/* ---- ร้อยละ: 3 ร้าน ร้านถูกสุดไม่ใช่ร้านที่ลดมากสุดและไม่ใช่ป้ายถูกสุด ---- */
const shopPrice_=s=>s.tag*(100-s.pct)/100;
function shopBest_(shops){let b=0;shops.forEach((s,i)=>{if(shopPrice_(s)<shopPrice_(shops[b]))b=i});return b}
function shopsFair_(shops){
  const net=shops.map(shopPrice_),b=shopBest_(shops),uniq=a=>new Set(a).size===3;
  return net.every(Number.isInteger)&&uniq(net)&&uniq(shops.map(s=>s.tag))&&uniq(shops.map(s=>s.pct))
    &&shops[b].pct<Math.max(...shops.map(s=>s.pct))&&shops[b].tag>Math.min(...shops.map(s=>s.tag));
}
function genShops_(rand=Math.random){
  for(;;){const shops=[0,1,2].map(()=>({tag:10*ri_(rand,8,40),pct:5*ri_(rand,1,12)}));if(shopsFair_(shops))return shops}
}

/* ---- อัตราส่วน: แดง : น้ำเงิน = a : b รวม total ถ้วย (ไม่เกิน 12 · ต้องคูณขยายอย่างน้อย 2 เท่า) ---- */
function genPotion_(rand=Math.random){
  for(;;){
    const a=ri_(rand,1,5),b=ri_(rand,1,5);if(a===b||hcf_(a,b)!==1)continue;
    const kMax=Math.floor(12/(a+b));if(kMax<2)continue;
    return {a,b,total:(a+b)*ri_(rand,2,kMax)};
  }
}
const POT_MAX=12;
// คืน "ok" | "empty" | "less" | "more" (จำนวนรวมไม่ตรง) | "ratio" (รวมตรงแต่สัดส่วนไม่ตรง)
function potionCheck_(p,red,blue){
  const n=red+blue;if(!n)return "empty";if(n<p.total)return "less";if(n>p.total)return "more";
  return red*p.b===blue*p.a?"ok":"ratio";
}

/* ---- ผิดกี่ครั้งแล้วช่วยอย่างไร: ครั้งที่ 2–3 = คำใบ้ · ทุก ๆ 4 ครั้ง = ครูอธิบาย ---- */
function missHelp_(miss){return miss>0&&miss%4===0?"teach":miss>=2?"hint":"none"}

/* ---- สถานะด่านป่า + เติมเซฟเก่า ---- */
const FOREST_ZONES=["F","G","H","I"];
function newForestPuzzle_(z,rand=Math.random){
  return z==="F"?{set:genFractions_(rand),done:0,miss:0}
    :z==="G"?{...genLevers_(rand),on:[false,false,false,false,false],miss:0}
    :z==="H"?{shops:genShops_(rand),streak:0,miss:0}
    :{...genPotion_(rand),red:0,blue:0,miss:0};
}
function forestPuzzleOk_(z,p){
  if(!p)return false;
  return z==="F"?Array.isArray(p.set)&&p.set.length===5:z==="G"?Array.isArray(p.vals)&&p.vals.length===5&&Array.isArray(p.on)
    :z==="H"?Array.isArray(p.shops)&&p.shops.length===3:p.total>0&&p.a>0&&p.b>0;
}
const allSeals_=seals=>FOREST_ZONES.every(z=>seals&&seals[z]);
// เติมช่องที่เซฟเก่าไม่มี โดยไม่แตะค่าที่มีอยู่แล้ว (เรียกได้ซ้ำ)
function fillExplore_(e,rand=Math.random){
  const dflt=(o,k,v)=>{if(o[k]==null)o[k]=v};
  dflt(e,"kills",{});dflt(e,"armorKills",{});dflt(e,"open",{});dflt(e,"chests",{});dflt(e,"mini",{});
  [..."ABCDE",...FOREST_ZONES].forEach(z=>{dflt(e.kills,z,0);dflt(e.armorKills,z,0)});
  dflt(e,"forest",{});const f=e.forest;
  dflt(f,"visited",false);dflt(f,"bossDone",false);dflt(f,"reported",false);dflt(f,"seals",{});dflt(f,"puz",{});
  FOREST_ZONES.forEach(z=>{if(!forestPuzzleOk_(z,f.puz[z]))f.puz[z]=newForestPuzzle_(z,rand)});
  dflt(e,"secrets",{});const s=e.secrets;
  dflt(s,"seeds",{});dflt(s,"eggs",{});dflt(s,"well",0);dflt(s,"hint",0);dflt(s,"retro",false);
  if(typeof fillForest_==="function")fillForest_(e,rand);      // กิจกรรม ชาวป่า กองไฟ แผนที่ (js/activity-core.js)
  // แผนที่ป่าผืนใหม่: ตำแหน่งที่บันทึกไว้ในผืนเก่าใช้ไม่ได้แล้ว → เริ่มที่หน้าป่า
  if(typeof FOREST_MAP_V!=="undefined"&&f.mapV!==FOREST_MAP_V){f.mapV=FOREST_MAP_V;if(e.map==="forest"){const sp=EXPLORE_MAPS.forest.spawn;e.x=sp.x;e.y=sp.y;e.px=e.py=null}}
  if(typeof FIELD_MAP_V!=="undefined"&&e.fieldV!==FIELD_MAP_V){e.fieldV=FIELD_MAP_V;if(e.map==="field"){const sp=EXPLORE_MAPS.field.spawn;e.x=sp.x;e.y=sp.y;e.px=e.py=null}}
  if(allSeals_(f.seals))e.open.gW2=true;                       // ปิดเกมระหว่างประตูกำลังเปิด
  return e;
}

/* ---- ของลับ: รางวัลตามจำนวนเมล็ดทอง ---- */
const SEED_REWARDS=[
  {need:5,outfit:"firefly",name:"ชุดหิ่งห้อย",desc:"มีหิ่งห้อยบินตาม",title:"นักสำรวจ"},
  {need:10,outfit:"leaf",name:"ชุดใบไม้ร่วง",desc:"ใบไม้ปลิวตอนเดิน",title:"นักล่าสมบัติ"},
  {need:15,outfit:"galaxy",name:"ชุดดาราจักร",desc:"ทิ้งรอยดาวไว้ข้างหลัง",title:"ตำนานแห่งป่า"}
];
const seedCount_=seeds=>Object.keys(seeds||{}).filter(k=>seeds[k]).length;
function seedRewards_(n){return SEED_REWARDS.filter(r=>n>=r.need)}
function secretTitle_(n){const r=seedRewards_(n);return r.length?r[r.length-1].title:""}
// ไก่เอาคืน: นับการตี 10 ครั้งใน 20 วินาที · คืน {hits,rage}
function chickenHits_(hits,now){const h=hits.filter(t=>now-t<20000).concat(now);return h.length>=10?{hits:[],rage:true}:{hits:h,rage:false}}
