/* Math Quest V2 — กฎกิจกรรมเสริมของป่าเศษส่วน 8 อย่าง + ความคืบหน้าของแต่ละโซน
   ฟังก์ชันล้วน ไม่แตะ DOM / X / save · ทดสอบใน tests/activity-core.test.mjs · ใช้ ri_, mixUp_, hcf_ จาก puzzle-core.js */

const ACT_NEED={F1:3,F2:1,G1:3,G2:1,H1:2,H2:3,I1:3,I2:3};       // ต้องผ่านกี่รอบจึงนับว่าทำสำเร็จ 1 ครั้ง
const ACT_IDS=Object.keys(ACT_NEED);

/* ---- F1 พิซซ่า: n ถาด แบ่งภูต m ตน · ตัดถาดละ cut ชิ้น แจกตนละ give ชิ้น ---- */
function genPizza_(r,rand){for(;;){const m=ri_(rand,3,r?6:4),n=ri_(rand,1,r>1?4:2);if(n<m&&(r<2||n>1))return {n,m}}}
const pizzaLeft_=(q,cut,give)=>q.n*cut-q.m*give;                   // 0 = พอดี · >0 = เหลือ · <0 = ไม่พอ

/* ---- F2 เขาวงกต: 3 ด่าน ด่านละ 3 ประตู บานที่ถูกมีค่าเท่ากับเศษส่วนเป้าหมาย ---- */
const sameFrac_=(p,q)=>p.n*q.d===q.n*p.d;
function genMaze_(r,rand){
  const [n,d]=[[1,2],[1,3],[2,3],[1,4],[3,4],[2,5],[3,5]][ri_(rand,0,6)],t={n,d},ks=mixUp_([2,3,4,5],rand);
  const doors=[0,1,2].map(i=>{const k=ks[i],ok={n:n*k,d:d*k},out=[ok];
    // ตัวหลอก: บวกจำนวนเท่ากันทั้งเศษและส่วน (เข้าใจผิดบ่อย) และเศษเคลื่อนไป 1
    for(const c of mixUp_([{n:n+k,d:d+k},{n:n*k+1,d:d*k},{n:n*k-1,d:d*k},{n:n*k,d:d*k+1}],rand))if(out.length<3&&c.n>0&&c.n<c.d&&!out.some(o=>sameFrac_(o,c)))out.push(c);
    return mixUp_(out,rand)});
  return {t,doors,at:0};
}

/* ---- G1 เส้นจำนวน: จุด 0–10 · lo = ค่าที่จุดแรก step = ช่องละเท่าไร (หน่วยเซนติ) ---- */
const cl_=(v,dp=2)=>(v/100).toFixed(dp);
function genLine_(r,rand){
  if(r===0){const lo=100*ri_(rand,1,9),ans=ri_(rand,1,9);return {lo,step:10,ans,start:null,text:`กระโดดไปที่ ${cl_(lo+ans*10,1)}`}}
  const lo=10*ri_(rand,11,97);
  if(r===1){let ans;do{ans=ri_(rand,1,9)}while(ans===5);return {lo,step:1,ans,start:null,text:`กระโดดไปที่ ${cl_(lo+ans)}`}}
  const start=ri_(rand,0,3),j=ri_(rand,2,3),b=ri_(rand,1,2);
  return {lo,step:1,ans:start+2*j-b,start,text:`เริ่มที่ ${cl_(lo+start)} กระโดดหน้า ${cl_(j)} สองครั้ง แล้วถอย ${cl_(b)}`};
}

/* ---- G2 ชั่งน้ำผึ้ง: ไห 6 ใบ (หน่วยเซนติกิโลกรัม) เป้า = ผลรวมของ 3 ใบ · at: 0 = บนพื้น 1 = ถืออยู่ 2 = บนตาชั่ง ---- */
function genHoney_(r,rand){
  for(;;){const w=[];while(w.length<6){const v=5*ri_(rand,3,17);if(!w.includes(v))w.push(v)}
    const target=mixUp_(w,rand).slice(0,3).reduce((a,b)=>a+b,0);if(target%100&&w.some(v=>v%10))return {w,target,at:[0,0,0,0,0,0]}}
}
const honeyOn_=q=>q.w.reduce((s,v,i)=>s+(q.at[i]===2?v:0),0);

/* ---- H1 ตะกร้าในงบ: เลือก 3 จาก 5 อย่างให้ราคาหลังลดรวมไม่เกินงบ · มีคำตอบเดียว ---- */
const netPrice_=g=>g.tag*(100-g.pct)/100;
function basketFits_(q){const out=[];for(let m=1;m<32;m++){const on=q.goods.map((g,i)=>!!(m>>i&1));if(on.filter(Boolean).length===3&&basketSum_(q,on)<=q.budget)out.push(on)}return out}
function basketSum_(q,on){return q.goods.reduce((s,g,i)=>s+(on[i]?netPrice_(g):0),0)}
function genBasket_(r,rand){
  for(;;){
    const goods=[0,1,2,3,4].map(()=>({tag:10*ri_(rand,4,24),pct:[10,20,25,30,40,50][ri_(rand,0,5)]})),net=goods.map(netPrice_);
    if(!net.every(Number.isInteger)||new Set(net).size<5)continue;
    const by=f=>goods.map((g,i)=>i).sort((a,b)=>f(a)-f(b)).slice(0,3).sort().join(),best=by(i=>net[i]);
    if(best===by(i=>goods[i].tag)||best===by(i=>-goods[i].pct))continue;     // เลือกจากป้ายถูกสุดหรือลดมากสุดอย่างเดียวไม่ผ่าน
    const s=net.slice().sort((a,b)=>a-b),gap=s[3]-s[2];if(gap<4)continue;
    return {goods,budget:s[0]+s[1]+s[2]+Math.floor(gap/2),on:[false,false,false,false,false]};
  }
}

/* ---- H2 จับขโมย: ป้ายไหนมีค่าเท่ากับร้อยละที่กำหนด ---- */
const PCT_SAME={10:["1/10","0.1"],20:["1/5","0.2"],25:["1/4","0.25"],30:["3/10","0.3"],40:["2/5","0.4"],50:["1/2","0.5"],60:["3/5","0.6"],70:["7/10","0.7"],75:["3/4","0.75"],80:["4/5","0.8"],90:["9/10","0.9"]};
function genChase_(r,rand){const ps=mixUp_(Object.keys(PCT_SAME).map(Number),rand).slice(0,3);return {pct:ps[0],tags:mixUp_(ps,rand).map(p=>({p,t:PCT_SAME[p][ri_(rand,0,1)]}))}}

/* ---- I1 โคมสองสี: 12 ดวง · cells 0 ดับ 1 แดง 2 น้ำเงิน · lock = สีที่จุดไว้แล้ว (แก้ไม่ได้) ---- */
function genLamps_(r,rand){
  for(;;){
    const a=ri_(rand,1,5),b=ri_(rand,1,5);if(a===b||hcf_(a,b)!==1)continue;
    if(r>=2){if(12%(a+b))continue;return {a,b,lock:0,cells:Array(12).fill(0),all:true}}
    const k=ri_(rand,2,4);if(k*(a+b)>12)continue;
    const lock=r?2:1,n=k*(r?b:a),cells=Array(12).fill(0);mixUp_(cells.map((_,i)=>i),rand).slice(0,n).forEach(i=>cells[i]=lock);
    return {a,b,lock,cells,all:false};
  }
}
function lampTap_(q,i){if(q.lock){if(q.cells[i]!==q.lock)q.cells[i]=q.cells[i]?0:3-q.lock}else q.cells[i]=(q.cells[i]+1)%3}
const lampCount_=(q,c)=>q.cells.filter(v=>v===c).length;
// "ok" | "off" (ยังมีดวงดับในรอบที่ต้องจุดครบ) | "ratio"
function lampCheck_(q){const r=lampCount_(q,1),b=lampCount_(q,2);if(q.all&&r+b<12)return "off";return r&&b&&r*q.b===b*q.a?"ok":"ratio"}

/* ---- I2 แผนที่มาตราส่วน: 1 ซม. แทน sc ก้าว · ไปตะวันออก ex ซม. ลงใต้ sy ซม. (รอบสุดท้ายมีครึ่งเซนติเมตร) ---- */
const DIG_W=14,DIG_H=9;                                              // ลานกว้างจากหินไปขวา/ลง (ช่อง)
function genDig_(r,rand){
  for(;;){
    const sc=r===0?2:r===1?3:[2,4][ri_(rand,0,1)],half=r>1?0.5:0,ex=ri_(rand,1,6)+half,sy=ri_(rand,1,4)+(half&&rand()<0.5?0.5:0),dx=ex*sc,dy=sy*sc;
    if(dx>=4&&dx<=DIG_W&&dy>=2&&dy<=DIG_H&&dx!==dy)return {sc,ex,sy,dx,dy,open:false};
  }
}

const ACT_GEN={F1:genPizza_,F2:genMaze_,G1:genLine_,G2:genHoney_,H1:genBasket_,H2:genChase_,I1:genLamps_,I2:genDig_};
const newAct_=(id,r=0,rand=Math.random)=>ACT_GEN[id](r,rand);

/* ---- เซฟ: เติมส่วนของภาคขยาย (เรียกจาก fillExplore_ ใน puzzle-core.js · เรียกซ้ำได้) ---- */
const SEEN_W=18,SEEN_H=12;                                           // แผนที่เปิดเผยทีละช่อง 8×8
function fillForest_(e,rand=Math.random){
  const f=e.forest,dflt=(o,k,v)=>{if(o[k]==null)o[k]=v};
  ["act","folk","fires","mini","full"].forEach(k=>dflt(f,k,{}));dflt(f,"rest","");
  if(typeof f.seen!=="string"||f.seen.length!==SEEN_W*SEEN_H)f.seen="0".repeat(SEEN_W*SEEN_H);
  ACT_IDS.forEach(id=>{const a=f.act[id];if(!a||!a.q||!(a.r<ACT_NEED[id]))f.act[id]={n:a&&a.n||0,r:0,miss:0,q:newAct_(id,0,rand)}});
}
function seenMark_(s,x,y,r=6){
  let o=s;for(let cy=Math.max(0,(y-r)>>3);cy<=Math.min(SEEN_H-1,(y+r)>>3);cy++)for(let cx=Math.max(0,(x-r)>>3);cx<=Math.min(SEEN_W-1,(x+r)>>3);cx++){const i=cy*SEEN_W+cx;if(o[i]!=="1")o=o.slice(0,i)+"1"+o.slice(i+1)}
  return o;
}
const seenAt_=(s,x,y)=>s[(y>>3)*SEEN_W+(x>>3)]==="1";

/* ---- ความคืบหน้า: 9 อย่างต่อโซน ---- */
function zoneTasks_(e,z){
  const f=e.forest,n=(a,ok)=>a.filter(ok).length;
  const t={seal:f.seals[z]?1:0,act:n([1,2],i=>(f.act[z+i]||{}).n>0),folk:n(["a","b"],i=>(f.folk[z+i]||{}).s===2),chest:n([1,2,3],i=>e.chests["f"+z+i]),mini:f.mini[z]?1:0};
  t.done=t.seal+t.act+t.folk+t.chest+t.mini;t.total=9;return t;
}
