/* Math Quest V2 — ข้อมูลดินแดนที่ 2: ป่าเศษส่วน (96×64 ช่อง) + ห้องลับ + ของซ่อน
   แผนที่ระหว่าง FOREST…END สร้างจาก tools/make_forest.py — แก้ที่สคริปต์แล้วรันใหม่
   ตัวอักษรเพิ่มจาก explore-data.js:  t=ต้นไม้ที่เดินลอดได้
   วัตถุปริศนา (เห็ด คันโยก ร้าน หม้อยา) และของซ่อนวาดแยกจากพื้น จึงไม่อยู่ในตัวอักษรแผนที่ */

EXPLORE_MAPS.forest={
  name:"ป่าเศษส่วน",
  rows:[/*FOREST*/
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTT,,TTTTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTtTTTTTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTtTTTTTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTT..T..,...........v.v...TTTTTTTTT",
"TTTTTTT.,,..,..v.v..v.,v......TTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTT,..............,.......v.TTTTTTTT",
"TTTTTTTv.,...,.v.....v..v..,...TTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTT.,,....,..................TTTTTTT",
"TTTTTTT.v....v..q.,....,.,.v...TTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTT....,,v...............v.v...TTTTT",
"TTTTTTT.v...vv..,...,.......v...TTTTTTTTTTTTT~~~~TTTTTTTTTTTTTT.....,......vv...,...........TTTT",
"TTTTTT.....v.,..........v..v.....TTTTTTTTTTTT~~~~~TTTTTTTTTTTT..........,........,....v,q...TTTT",
"TTTTTT.................v,v,,,.v...TTTTTTTTTTTT~~~~TTTTTTTTTTTT...,.........v..........,.....TTTT",
"TTTTT.....v......v.....v..v.......TTTTTTTTTTTT~~~~TTTTTTTTTTTT................v.v...........TTTT",
"TTTTTT....................,.....v.TTTTTTTTTTTT~~~~~TTTTTTTTTTTT....vv......:::.............tt,TT",
"TTTTTT.....v.v....,...,..........TTTTTTTTTTTTTT~~~~TTTTTTTTTTT,.........::::::......vo..v...T,TT",
"TTTTTTv.....,v...v.:::,..v.......TTTTTTTT,,,TTT~~~~TTTTTTTTTTT,....,::::::::::..........v...TTTT",
"TTTTT....,v........::::::.....vv.TTTTTTTT,,,TTTT~~~TTTTTTTTTT...::::::::::.......q..v...v...TTTT",
"TTTTT..v.,....,...v:::::::::......TTTTTTT,,,TTT~~~~TTTTTTTT....:::::::...........,.........,TTTT",
"TTTTTv...,......,v...,v:::::::::,..TTTTTTTtTTTT~~~~TTTTTTT....:::::..v......v.......q,......TTTT",
"TTTTT...,.v.......,.....vv:::::::,v.TTTTTTtTTTT~~~~TTTTTT.,.:::::...v..v.......v......v...vTTTTT",
"TTTTTT,...vv..vv.v,.,....v..,:::::.,..TTTTtTTTT~~~TTTTTT.,.:::::...................v.......TTTTT",
"TTTTTTT....v.......,.v.........:::::.,..TTtTTTT~~~TTTTT..:::::....v.q.....,..........v....TTTTTT",
"TTTTTTT.vvv,.v.........v.....v...:::::v,.TtTTTT~~~TTT,...::::,.....,..,.........,.......TTTTTTTT",
"TTTTTTT....qv.....v.o...v.v.......:::::...tTTTTTTTTTTv..::::...TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTT...vv..v.v.,....v.T.....T...:::::.............v.:::...vTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT...v::::...,......,..:::...TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT.v.s::::.....v...::::s..TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT..v::::..ppppp..:::....TTTTTTTTTTTTTTT........TTv..TTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT..,:::pppplpppp:::..,TTTTTTTTTTTTT,....v...___....,.TTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT,....ppppppppppp...,.TTTTTTTTTTTTT..,..._________....TTTTTT",
"...............,.,...v...v.,.....,........ppppppppppp.v......TTTTTT.....,.._____________...TTTTT",
"......s,.......,...,......,.v......v,v.v,ppppp~~~ppppp.,....sTTTTTT...,.,.._____________...TTTTT",
"::::::::::::::::::::::::::::::::::::::::.pppp~~~~~ppppv:::::::::G:::::::.._______________..,TTTT",
"::::::::::::::::::::::::::::::::::::::::.pppp~~~~~pppp.:::::::::G:::::::,._______________v..TTTT",
".........v.......,v......v........vv.....ppppp~~~ppppp.......TTTTTT.....v.._____________v...TTTT",
".v..v..vv..v...........,v...v....,...,,...ppppppppppp........TTTTTT........_____________,..TTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTv,...ppppppppppp.....TTTTTTTTTTTT,,....._________v...TTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT..:::pppplpppp:::...TTTTTTTTTTTTTT..,.....___....,.TTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT.v..:::..pppppv.:::...vTTTTTTTTTTTTTTT......,TTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT..s::::........,::::s,.TTTTTTTTTTTTTTTTTTTTTTTTTT,,,TTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT...:::v.v,.......v.:::...TTTTTTTTTTTTTTTTTTTTTTTTT,,,TTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT....:::v,,....v.,,.,..:::....TTTTTTTTTTTTTTTTTTTTTTTTtTTTTTTTTT",
"TTTTTTTTTT,...TTTT.,TTT,...TTTTT,..::::..vTTTTTTTTTTT.,.::::,..TTTTTTTTTTTTTTTTTTTTTTTtTTTTTTTTT",
"TTTTTTTTTT...,....vv.....,...TT,..::::....TTTT~~~TTTT....::::...,TTTTTTTTTTTTTTTTTTTTTtTTTTTTTTT",
"TTTTTTT,..,.,.,vv.,,..,,qv..,,...:::::..TTTTTT~~~TTTTTT..:::::v.............vv.v.....v....TTTTTT",
"TTTTTT,,..,,..v..,,,......,....:::::...TTTTTTT~~~~TTTTTT..,:::::...............v..,v......TTTTTT",
"TTTTT,.....,,q..,..,,.,..,,,,:::::....TTTTTTTT~~~~TTTTTTT...:::::.....v....vv....vv.....v.TTTTTT",
"TTTTT....ov.,,...,...,v...:::::::...TTTTTTTTTT~~~~TTTTTTTT.v.v:::::.v...........,....v....TTTTTT",
"TTTTT,,.v,,...,..,...,,:::::::::...TTTTTTTTTTTT~~~~TTTTTTTT,...::::::......,..,...v..v....vTTTTT",
"TTTTT.,..,.,..q..,.:::::::::,,,..,TTTTTTTTTTTTT~~~~TTTTTTTTTTv.,::::::::..,....v.,v.v....,.vTTTT",
"TTTTT,,..,...v,vv,,::::::....,....TTTTTTTTTTTTT~~~~TTTTTTTTTTT.vvv.::::::::.......v..o..v.ovTTTT",
"TTTTT...,........,v:::v.,..,.v.,,.TTTTTTTTTTTTT~~~~TTTTTTTTTTT..v.v...::::::::...v........v.TTTT",
"TTTTT,.,,v,.o...,.vv........,,,...TTTTTTTTTTTTT~~~~TTTTTTTTTTT........vvv:::::...o........v.TTTT",
"TTTTT.,.,.,...,,.v.....,.,.....,..TTTTTTTTTTTT~~~~~TTTTTTTTTTTT.....vv.....:::.v.v......v,.TTTTT",
"TTTTT,,...v,.,v....,,,..,.,...v,..TTTTTTTTTTTT~~~~TTTTTTTTTTTTT,ov,...........vv...,..v....TTTTT",
"TTTTT......,,,.....,,,v.,,.,.,..v.TTTTTTTTTTTT~~~~TTTTTTTTTTTT.....v...............v........TTTT",
"TTTTT...,.....v....,...,....,,...,TTTTTTTTTTT~~~~~TTTTTTTTTTTTv..v.v....v...,....,...,.v..v.TTTT",
"TTTTT..v..,.,.,.v,..,..,....v,.,.,TTTTTTTTTTT~~~~TTTTTTTTTTTTTTv.......................v,,.TTTTT",
"TTTTTT..,......,..v....,..,,,....TTTTTTTTTTTT~~~~TTTTTTTTTTTTTTv.....v..,......v.vv.......TTTTTT",
"TTTTTTTTT.,.,,.,..v.,....,,...TTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTT..v....v...........vv.,,..TTTTTT",
"TTTTTTTTTTT.,TtT,.,,TTTT.,..TTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTT.......v...........,.....TTTTTT",
"TTTTTTTTTTTTT,,,TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTTT.........v.....,v...T.TTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"/*END*/],
  spawn:{x:3,y:31},
  warps:[{x:0,y:31,to:"field",tx:109,ty:11,dir:"left"},{x:0,y:32,to:"field",tx:109,ty:12,dir:"left"},
    {x:42,y:14,to:"hollow",tx:5,ty:7,dir:"up"},{x:86,y:38,to:"seqroom",tx:5,ty:7,dir:"up",need:"fib"}],
  npcs:[],
  zones:[
    {id:"F",x0:5,x1:33,y0:5,y1:23,stage:"F",monsters:[[9,18],[14,20],[25,14],[29,11],[22,21]]},
    {id:"G",x0:5,x1:33,y0:41,y1:59,stage:"G",monsters:[[10,46],[14,45],[27,50],[31,50],[22,44]]},
    {id:"H",x0:62,x1:91,y0:4,y1:21,stage:"H",monsters:[[67,14],[72,18],[80,17],[86,14],[84,19]]},
    {id:"I",x0:62,x1:91,y0:43,y1:60,stage:"I",monsters:[[67,51],[72,45],[80,46],[86,49],[84,52]]}
  ],
  bossArea:{x0:68,x1:92,y0:26,y1:37},
  gates:{gW2:{cells:[[64,31],[64,32]]}},
  boss:{x:81,y:31,sprite:"boss_w2",name:"ต้นไม้ยักษ์พันส่วน",line:"กร๊อบ... กร๊อบ... ข้าถูกแบ่งเป็นพันส่วน แต่รากยังหยั่งลึกทั้งป่า! เจ้ากล้าดีอย่างไรมาปลุกข้า?!"},
  signs:[
    {x:6,y:30,travel:"village"},
    {x:38,y:25,text:"↖ ดงเห็ดเศษส่วน — เหยียบเห็ดเรียงจากน้อยไปมาก"},
    {x:38,y:38,text:"↙ ทุ่งผึ้งทศนิยม — โยกคันโยกให้น้ำผึ้งครบพอดี"},
    {x:56,y:25,text:"↗ ตลาดจิ้งจอก — ป้ายลดเยอะ ไม่ได้แปลว่าถูกที่สุดนะ"},
    {x:56,y:38,text:"↘ ป่าหมอก — ปรุงยาให้ตรงอัตราส่วน"},
    {x:60,y:30,text:"→ ลานต้นไม้ยักษ์ ประตูจะเปิดเมื่อเสาผนึกทั้ง 4 ต้นที่ลานกลางป่าสว่างครบ"}
  ]
};
// ห้องลับ (ถ้ำเล็ก 11×9)
const CAVE_ROWS=["###########","###########","#_________#","#_________#","#_________#","#_________#","#_________#","#_________#","#####:#####"];
const caveRows_=(cx,cy)=>CAVE_ROWS.map((r,y)=>y===cy?r.slice(0,cx)+"c"+r.slice(cx+1):r);
EXPLORE_MAPS.hollow={name:"โพรงเห็ดเรืองแสง",cave:"mush",rows:caveRows_(8,3),spawn:{x:5,y:7},npcs:[],
  warps:[{x:5,y:8,to:"forest",tx:42,ty:15,dir:"down"}],chests:[{id:"hollow",x:8,y:3,kind:"streak"}]};
EXPLORE_MAPS.seqroom={name:"ห้องลำดับ",cave:"stone",rows:caveRows_(5,3),spawn:{x:5,y:7},npcs:[],
  warps:[{x:5,y:8,to:"forest",tx:86,ty:39,dir:"down"}],chests:[{id:"seq",x:5,y:3,kind:"gift"}]};

Object.assign(ZONE_NAMES,{F:"ดงเห็ดเศษส่วน",G:"ทุ่งผึ้งทศนิยม",H:"ตลาดจิ้งจอกร้อยละ",I:"ป่าหมอกอัตราส่วน"});

/* ---- ดินแดนในโหมดผจญภัย: แผนที่ไหนอยู่ดินแดนไหน ใช้หัวข้ออะไร ---- */
const REGIONS=[
  {id:"w1",wi:0,map:"field",zones:["A","B","C","D","E"],home:"village"},
  {id:"w2",wi:1,map:"forest",zones:["F","G","H","I"],home:"forest",maps:["forest","hollow","seqroom"]}
];
const regionOf_=mapId=>REGIONS.find(r=>r.map===mapId||(r.maps||[]).includes(mapId))||REGIONS[0];
// ส่วนของเซฟที่เก็บ bossDone / reported ของดินแดนนั้น
const regionState_=(e,mapId)=>regionOf_(mapId).id==="w2"?e.forest:e;

/* ---- บรรยากาศแต่ละโซน: โทนหญ้า/ใบไม้ (ใช้ตอนวาดพื้นและต้นไม้) ---- */
const FOREST_THEMES=[
  {id:"F",x0:0,x1:38,y0:0,y1:27},{id:"G",x0:0,x1:38,y0:36,y1:63},
  {id:"H",x0:57,x1:95,y0:0,y1:25},{id:"I",x0:57,x1:95,y0:38,y1:63},{id:"boss",x0:65,x1:95,y0:26,y1:37}
];
function themeAt_(mapId,x,y){if(mapId!=="forest")return "";const t=FOREST_THEMES.find(t=>x>=t.x0&&x<=t.x1&&y>=t.y0&&y<=t.y1);return t?t.id:"hub"}

/* ---- วัตถุปริศนาและเสาผนึก · solid = เดินผ่านไม่ได้ ---- */
const FOREST_OBJS=[
  ...[[12,10],[16,8],[20,10],[24,8],[28,10]].map(([x,y],i)=>({k:"mush",z:"F",i,x,y})),
  {k:"note",z:"F",x:18,y:13,solid:true},
  ...[[11,54],[14,54],[17,54],[20,54],[23,54]].map(([x,y],i)=>({k:"lever",z:"G",i,x,y,solid:true})),
  {k:"tank",z:"G",x:27,y:54,w:2,solid:true},{k:"note",z:"G",x:17,y:51,solid:true},
  ...[[69,7],[76,7],[83,7]].map(([x,y],i)=>({k:"stall",z:"H",i,x,y,w:2,solid:true})),
  {k:"note",z:"H",x:73,y:10,solid:true},
  {k:"barrel",z:"I",i:0,x:71,y:56,solid:true},{k:"pot",z:"I",x:76,y:56,solid:true},{k:"barrel",z:"I",i:1,x:81,y:56,solid:true},{k:"note",z:"I",x:73,y:53,solid:true},
  {k:"pillar",z:"F",x:43,y:28,solid:true},{k:"pillar",z:"G",x:43,y:35,solid:true},{k:"pillar",z:"H",x:51,y:28,solid:true},{k:"pillar",z:"I",x:51,y:35,solid:true},
  {k:"hole",x:42,y:14},{k:"fib",x:86,y:38}
];

/* ---- ของซ่อน: เมล็ดทอง 15 เม็ด · how: tree=หลังต้นไม้ · bush=พุ่ม · dig=จุดขุด · rock=หินร้าว ---- */
const SEEDS=[
  {id:"v1",map:"village",x:20,y:21,how:"dig",hint:"ใต้ลานน้ำพุในหมู่บ้านเรา มีอะไรวาบ ๆ อยู่บนพื้นหญ้านะ"},
  {id:"v2",map:"village",x:36,y:8,how:"bush",hint:"พุ่มไม้ข้างบ้านหนูสั่นเองได้ด้วย ลองฟันดูสิ"},
  {id:"v3",map:"village",x:39,y:20,how:"tree",hint:"ขอบป่าทางตะวันออกของหมู่บ้าน มีต้นไม้ที่ใบร่วงไม่หยุดเลย"},
  {id:"f1",map:"field",x:9,y:20,how:"dig",hint:"ทุ่งบวกด้านล่าง ใกล้ ๆ รั้ว มีประกายวาบบนพื้น"},
  {id:"f2",map:"field",x:24,y:3,how:"bush",hint:"มุมบนซ้ายของทุ่งลบ มีพุ่มไม้ที่ขยับเอง"},
  {id:"f3",map:"field",x:74,y:20,how:"rock",hint:"แถวบ่อปลาในทุ่งหาร มีหินก้อนหนึ่งมีรอยแตกสีทอง"},
  {id:"f4",map:"field",x:95,y:0,how:"tree",hint:"ทุ่งผสม ขอบป่าด้านบน ใบไม้ร่วงผิดปกติอยู่ต้นหนึ่ง"},
  {id:"s1",map:"forest",x:20,y:2,how:"tree",hint:"เหนือดงเห็ด มีต้นไม้ที่เดินลอดเข้าไปได้"},
  {id:"s2",map:"forest",x:12,y:34,how:"dig",hint:"ทางเข้าป่า เดินชิดขอบล่างไว้ แล้วมองพื้นดี ๆ"},
  {id:"s3",map:"forest",x:31,y:53,how:"bush",hint:"ทุ่งผึ้งฝั่งขวา มีพุ่มไม้ขี้ตกใจ"},
  {id:"s4",map:"forest",x:14,y:60,how:"tree",hint:"ใต้สุดของทุ่งผึ้ง ลองเดินชนต้นไม้ที่ใบร่วงดูสิ"},
  {id:"s5",map:"forest",x:35,y:39,how:"bush",hint:"ระหว่างลานกลางป่ากับทุ่งผึ้ง พุ่มริมทางสั่นอยู่"},
  {id:"s6",map:"forest",x:93,y:12,how:"tree",hint:"ตลาดจิ้งจอกฝั่งขวาสุด หลังต้นไม้สีส้มมีที่ว่าง"},
  {id:"s7",map:"forest",x:88,y:58,how:"dig",hint:"มุมล่างขวาของป่าหมอก มีประกายลอดหมอกออกมา"},
  {id:"s8",map:"forest",x:90,y:29,how:"rock",hint:"หลังต้นไม้ยักษ์พันส่วน มีหินที่ร้าวเป็นสีทอง"}
];
const EGGS=[
  {id:"chicken",name:"ฝูงไก่เอาคืน",desc:"ไก่ก็มีหัวใจนะ อย่าแกล้งบ่อย"},
  {id:"well",name:"บ่อน้ำเลขเจ็ด",desc:"เหรียญที่ 7 เรียกปลาทองขึ้นมา"},
  {id:"dance",name:"ครูแฟล็กแอบเต้น",desc:"ครูบอกว่าไม่ได้เต้น แต่เราเห็น"},
  {id:"fib",name:"ลำดับฟีโบนัชชี",desc:"เลขถัดไป = สองตัวก่อนหน้าบวกกัน"},
  {id:"arcade",name:"ตู้เกมเก่า",desc:"โลกทั้งใบกลายเป็นสีเขียว"}
];

/* ---- แก้แผนที่เดิม: ทางเข้าป่า ป้ายเดินทาง บ่อน้ำ และแนวต้นไม้ที่ลอดได้ ---- */
(function(){
  const put=(m,x,y,ch)=>{const r=EXPLORE_MAPS[m].rows;r[y]=r[y].slice(0,x)+ch+r[y].slice(x+1)};
  const v=EXPLORE_MAPS.village,f=EXPLORE_MAPS.field;
  put("village",36,10,"s");v.signs.push({x:36,y:10,travel:"forest"});
  put("village",10,9,"w");
  put("village",38,20,"t");put("village",39,20,",");
  put("field",95,1,"t");put("field",95,0,",");
  [11,12].forEach(y=>{put("field",110,y,"G");put("field",111,y,":");f.warps.push({x:111,y,to:"forest",tx:1,ty:y+20,dir:"right"})});
  f.gates.gForest={cells:[[110,11],[110,12]],byBoss:true};      // เปิดเองเมื่อปราบราชาสไลม์
  f.boss.name="ราชาสไลม์ตัวเลข";f.boss.line="บึ๋ง บึ๋ง! ข้าคือราชาแห่งทุ่งหญ้าจำนวน! ใครกล้ามาท้าทายข้า?!";
})();
