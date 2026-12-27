/* Math Quest V2 — ท่าโจมตีปกติและสกิลคิดเลขของแต่ละอาชีพ (ข้อมูล + ฟังก์ชันล้วน ทดสอบใน tests/hero-kit.test.mjs)
   attack.type  melee = ฟันในกล่อง box (px เทียบจากเท้า ด้านหน้า = +x · วัดจากเฟรมฟันจริงใน heroes.png)
                shot  = ยิงกระสุน shot ไปทางที่หัน ปรับเล็งอัตโนมัติ (range = ช่อง, speed = ช่อง/วินาที)
   attack.every = เวลาระหว่างครั้ง (ms) · hitAt = จังหวะที่โดนจริง · mul = ความแรงเทียบดาบมาตรฐาน
   skill.range  = ระยะหาเป้าหมาย (ช่อง) · radius = รัศมีระเบิด (ช่อง) · mul = ตัวคูณของท่า (คูณกับระดับความยากอีกที) */

const melee_=(x1,every,mul)=>({type:"melee",box:{x0:-2,x1,y0:-30,y1:5},every,hitAt:Math.round(every*0.5),mul});
const shot_=(shot,range,speed,every,mul)=>({type:"shot",shot,range,speed,every,hitAt:Math.round(every*0.5),mul});
const HERO_KIT={
  student_m:{attack:{...melee_(22,320,0.85),name:"ฟาดไม้บรรทัด",desc:"ตีเร็ว โดนทุกตัวตรงหน้า"},
    skill:{type:"circle",name:"วงเวียนวิเศษ",icon:"📐",range:3.2,radius:3.2,mul:1,desc:"วงเวียนยักษ์หมุนรอบตัว โดนทุกตัวที่อยู่ใกล้"}},
  warrior:{attack:{...melee_(26,380,1),name:"ฟันกว้าง",desc:"ฟันแรง โดนทุกตัวตรงหน้า"},
    skill:{type:"wave",name:"คลื่นดาบสมการ",icon:"🌊",range:6,radius:1,mul:1,desc:"คลื่นดาบพุ่งไปหาศัตรู ทะลุทุกตัวในแนว"}},
  warrior_r:{attack:{...melee_(27,400,1.05),name:"ฟันดาบเพลิง",desc:"ฟันแรง โดนทุกตัวตรงหน้า"},
    skill:{type:"inferno",name:"ระเบิดเพลิง",icon:"🔥",range:5,radius:2,mul:0.8,burn:0.4,desc:"ระเบิดไฟใส่ศัตรู แล้วเผาต่ออีก 2 วินาที"}},
  mage:{attack:{...shot_("orb",6,9,560,1.3),name:"ยิงลูกพลัง",desc:"โจมตีไกล ไม่ต้องเข้าใกล้"},
    skill:{type:"meteor",name:"ดาวตก",icon:"☄️",range:7,radius:2.4,mul:1,desc:"เรียกดาวตกใส่ศัตรูที่อยู่เป็นกลุ่ม"}},
  mage_b:{attack:{...shot_("water",6,9,520,1.2),name:"ยิงลูกน้ำ",desc:"โจมตีไกล ไม่ต้องเข้าใกล้"},
    skill:{type:"freeze",name:"คลื่นน้ำแข็ง",icon:"❄️",range:6,radius:2.6,mul:0.8,freezeMs:3000,desc:"แช่แข็งศัตรู 3 วินาที ขยับและทำร้ายเราไม่ได้"}},
  ninja:{attack:{...melee_(19,240,0.65),name:"แทงสายฟ้า",desc:"ระยะสั้น แต่เร็วที่สุด"},
    skill:{type:"dash",name:"พุ่งเงา",icon:"💨",range:5,radius:1,mul:1.1,desc:"พุ่งทะลุศัตรู ฟันทุกตัวที่ผ่าน และไม่โดนตีระหว่างพุ่ง"}},
  archer:{attack:{...shot_("arrow",8,14,480,1.1),hitAt:320,name:"ยิงธนู",desc:"ยิงไกลและเร็ว"},
    skill:{type:"triple",name:"ศรสามดอก",icon:"🏹",range:8,radius:1,mul:0.6,desc:"ยิงธนู 3 ดอกแผ่ออก ยิงตัวใหญ่ใกล้ ๆ โดนครบทุกดอก"}},
  archer_b:{attack:{...shot_("bolt",8,16,700,1.7),name:"ยิงหน้าไม้",desc:"ยิงช้า แต่แรงมาก"},
    skill:{type:"pierce",name:"ลูกดอกเจาะเกราะ",icon:"🎯",range:9,radius:1,mul:1.1,extraArmor:1,desc:"ลูกดอกทะลุทุกตัวในแนว ทำลายเกราะเพิ่มอีก 1 ชั้น"}},
  princess:{attack:{...shot_("star",4.5,9,460,1),name:"ดาวจากคทา",desc:"โจมตีระยะกลาง"},
    skill:{type:"light",name:"แสงแห่งความหวัง",icon:"💖",range:3.2,radius:3.2,mul:0.7,heal:0.15,desc:"แสงโจมตีรอบตัว พร้อมฟื้น HP 15%"}},
  prince:{attack:{...melee_(26,400,1),name:"ฟันดาบราชวงศ์",desc:"ดาบยาว โดนทุกตัวตรงหน้า"},
    skill:{type:"guard",name:"เกียรติแห่งราชา",icon:"🛡️",range:2.8,radius:2.8,mul:0.9,desc:"ฟันรอบตัว แล้วได้โล่กันการโจมตี 1 ครั้ง"}}
};
HERO_KIT.student_f=HERO_KIT.student_m;HERO_KIT.ninja_r=HERO_KIT.ninja;
const heroKit_=k=>HERO_KIT[k]||HERO_KIT.student_m;

/* ---- ระดับความยากของสกิล: เลือกก่อนตอบ ยิ่งยากยิ่งแรง ---- */
const SKILL_LEVELS=[
  {id:"easy",name:"ง่าย",mul:3,armor:1,seconds:12,color:"#84cc16"},
  {id:"mid",name:"กลาง",mul:5,armor:1,seconds:18,color:"#fbbf24"},
  {id:"hard",name:"ยาก",mul:8,armor:2,seconds:30,color:"#ef4444"}];
// ขั้นย่อยของโจทย์: เลขโตขึ้นทุก 2 ขั้น (ดู makeQuestion) · บวก/ลบ ระดับยากใช้เลขใหญ่กว่าคูณ/หาร · ปราบครบ 3 ตัวหรือปีศาจกลางคืน ยากขึ้น 1 ขั้น
function skillSubFor_(level,stage,kills,night){
  const base=level===0?1:level===1?3:"AB".includes(stage)?7:5;
  return base+((kills||0)>=3||night?1:0);
}
// สุ่มโจทย์มา 2 ข้อ: ระดับง่ายใช้ข้อที่เลขน้อยกว่า ระดับยากใช้ข้อที่เลขมากกว่า (กันได้ข้อยากเป็น 10 + 2)
const questionSize_=q=>(String(q.text).match(/\d+/g)||[]).reduce((s,n)=>s+Number(n),0);
function pickForLevel_(level,make){
  const a=make();if(level===1)return a;
  const b=make(),big=questionSize_(a)>=questionSize_(b)?a:b;return level===2?big:big===a?b:a;
}

/* ---- เรขาคณิตของท่า ---- */
// ดาบโดนตัวมอนไหม: อยู่ในกล่อง และอยู่ในวงที่แสงดาบกวาดจริง (มุมกล่องที่แสงไปไม่ถึงไม่นับ) · bw,bh = ครึ่งกว้าง/สูงของตัวมอน
const SLASH_CX=3,SLASH_CY=-8;   // จุดหมุนของแสงดาบ เทียบจากเท้า (drawSlash_ ใน js/motion.js ใช้ค่าเดียวกัน)
function meleeHits_(box,ox,oy,face,mx,my,bw,bh){
  const s=face==="left"?-1:1,dx=(mx-ox)*s,dy=my-oy;
  if(!(dx+bw>box.x0&&dx-bw<box.x1&&dy>box.y0&&dy-bh<box.y1))return false;
  const nx=Math.max(dx-bw,Math.min(SLASH_CX,dx+bw))-SLASH_CX,ny=Math.max(dy-bh,Math.min(SLASH_CY,dy))-SLASH_CY;
  return Math.hypot(nx,ny)<=box.x1-SLASH_CX+1;
}
// วงบนพื้น (ระเบิด/วงเวท) โดนมอนไหม: วงแบนตามที่วาด (BLAST_Y) เผื่อความกว้างตัวมอน · dx,dy = เท้ามอนเทียบจุดกลางวง
const BLAST_Y=0.72,SELF_SKILL=new Set(["circle","light","guard"]),LINE_SKILL=new Set(["wave","triple","pierce"]);
function inBlast_(dx,dy,rPx,bw){return (dx/(rPx+bw*0.7))**2+(dy/(rPx*BLAST_Y+5))**2<=1}
// ยิงถึงไหม: อยู่ในระยะและไม่ได้อยู่ข้างหลัง (ตรงหัว/ตรงเท้าพอดียังยิงได้)
const AIM_BACK=4;
function aimHit_(ox,oy,face,rangePx,t){const dx=(t.x-ox)*(face==="left"?-1:1);return dx>=-AIM_BACK&&Math.hypot(t.x-ox,t.y-oy)<=rangePx}
// ทิศยิง: เป้าใกล้สุดด้านที่หัน · ไม่มีเป้า → ยิงตรง · targets=[{x,y}]
function aimDir_(ox,oy,face,rangePx,targets){
  let best=null,bd=Infinity;
  targets.forEach(t=>{const d=Math.hypot(t.x-ox,t.y-oy);if(!d||d>=bd||!aimHit_(ox,oy,face,rangePx,t))return;bd=d;best=[(t.x-ox)/d,(t.y-oy)/d]});
  return best||[face==="left"?-1:1,0];
}
// ระยะจากจุดถึงเส้น (ใช้กับท่าพุ่ง)
function segDist_(px,py,ax,ay,bx,by){
  const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/L)):0;
  return Math.hypot(px-ax-dx*t,py-ay-dy*t);
}
// เส้น a→b แตะกล่องไหม
function segRect_(ax,ay,bx,by,x0,y0,x1,y1){
  let t0=0,t1=1;
  for(const [p,d,lo,hi] of[[ax,bx-ax,x0,x1],[ay,by-ay,y0,y1]]){
    if(!d){if(p<=lo||p>=hi)return false;continue}
    const u=(lo-p)/d,v=(hi-p)/d;t0=Math.max(t0,Math.min(u,v));t1=Math.min(t1,Math.max(u,v));if(t0>=t1)return false;
  }
  return true;
}
// กระสุนที่บินจาก a มา b โดนตัวมอนไหม (mx,my = เท้ามอน) · คลื่นดาบ = จุดเรียงตามขอบหน้าของพระจันทร์เสี้ยวที่วาด [เยื้องข้าง, ถอยหลัง]
const WAVE_EDGE=[[-14,-7],[-10,-3],[-5,0],[0,1],[5,0],[10,-3],[14,-7]];
function shotHits_(kind,ax,ay,bx,by,dx,dy,r,mx,my,bw,bh){
  const at=(ox,oy,q)=>segRect_(ax+ox,ay+oy,bx+ox,by+oy,mx-bw-q,my-bh-q,mx+bw+q,my+q);
  return kind==="wave"?WAVE_EDGE.some(([o,b])=>at(dx*b-dy*o,dy*b+dx*o,1)):at(0,0,r);
}
// พุ่งจาก a ไป b: ตัวเรา (กว้าง 16 สูง 20 px) กวาดทับตัวมอนไหม
function dashHits_(ax,ay,bx,by,mx,my,bw,bh){return segRect_(ax,ay,bx,by,mx-bw-8,my-Math.min(bh,14),mx+bw+8,my+14)}
function rotate_([x,y],deg){const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return [x*c-y*s,x*s+y*c]}
// ช่องที่กระสุนผ่านไม่ได้ (น้ำ รั้ว พืช ก้อนหิน ยิงข้ามได้)
const SHOT_STOP=new Set(["T","#","G","R","H","W","D","q"]);
function shotStops_(ch){return SHOT_STOP.has(ch)}

/* ---- ความเสียหายตามท่า ---- */
function attackDmg_(kit,atk){return Math.max(1,Math.round(swordDmg_(atk)*kit.attack.mul))}
function kitSkillDmg_(kit,level,atk,streak){return Math.max(1,Math.round(skillDmg_(atk,streak,SKILL_LEVELS[level].mul)*kit.skill.mul))}
