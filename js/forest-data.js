/* Math Quest V2 — ข้อมูลดินแดนที่ 2: ป่าเศษส่วน (144×96 ช่อง) + ห้องลับ + ของซ่อน
   แผนที่ระหว่าง FOREST…END สร้างจาก tools/make_forest.py — แก้ที่สคริปต์แล้วรันใหม่
   ตัวอักษรเพิ่มจาก explore-data.js:  t=ต้นไม้ที่เดินลอดได้
   วัตถุปริศนา (เห็ด คันโยก ร้าน หม้อยา) และของซ่อนวาดแยกจากพื้น จึงไม่อยู่ในตัวอักษรแผนที่ */

EXPLORE_MAPS.forest={
  name:"ป่าเศษส่วน",
  rows:[/*FOREST*/
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTT,,TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTtTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTtTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTT.TT..v,.......v.v.,.,.TTTTqqqqqqqqqqqqqqqqqqqTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTTTTTT.TT..,v..v......T...v.TTTTTTTTTTT.TTTT.TTTTTTT",
"TTTTTTTT....,........v.....,..TTTTq....q.v.vq.,..q.cqTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTTTTT.............,....,,...TTTTTTTTTT.,.......TTTTT",
"TTTTTTTT....v.......v....v....TTTTq.qq...qq...qq....qTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTTTTTTTTTT....,........v.........TTTTTTTTT......v.c.TTTTT",
"TTTTTTT...,..v.....,..v.....v.TTTTq....q....q....q..qTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTTTTTTTTTT...........,...........TTTTTTTT...........TTTTT",
"TTTTTTTv...,......v..v.,.,vv..vTTTqvqq.q.qq.qvqq.q..qTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTTTTTTTTTT........................vvvv,........,....TTTTT",
"TTTTTT.....,..........,.........TTq.qv....q..vq.....qTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTTTTTTTTTv..........................v.v..............TTTT",
"TTTTTT.................,.....v..TTq.qq.q.qq,q,qqvq.vqTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTTTT.....................v......,...v..........,TTTT",
"TTTTTTT....v..........,v,.v.v..TTTqv...q....q....q..qTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTTTT...,..v.:::...........v..TTTTTT.....v.......TTTT",
"TTTTTTT..,....vv,,............vTTTq.qq.vvqq.v.qq....qTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTTTTT.......:::...........v..TTTTTT............TTTTT",
"TTTTTTTT,vT.....,.vv..v,.,.v.v....q,v..q.,..qv,..q..qTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTTTT.......:::.....v......,TTTTTTTv,.........v.TTTT",
"TTTTTTTTTTTTTv.....T..,:::.....vv,qvqqqqqqqqqqqqqqqqqTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTTTTT..,...::.v..v.......v.TTTTTTT.....v...vv.TTTTT",
"TTTTTTTTTTTTTTTTTTTT..v::::v..vv.v,.,....v..,.,.TTTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTTTTTTTT..v::.......TT....TTTTTTTTT.........v.TTTTT",
"TTTTTTTTTTTTTTTTTTTv.v.::::::......v.......,.vc.TTTTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTT.....T..::.,T...TTTTTTTTTTTTTTTTTTT.TTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTT.vv.,.:::::v..,...v,.v.....v.TTTTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTT.........::v.......TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTT..,...v..:::::,....,.....v,....TTTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTT..v..........::..v.....TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTT.TTTTT...v.v.....:::::v...~~~~~...v.vTTTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTT.c...........::.........TTTTTTT..TTT...,.TTTTTTTTTTTT",
"TTTTTT...Tv....TTT............::::::.~~~~~~~.....TTTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTT............:::.v......vTTTTTT......v......v...TTTTTT",
"TTTTTTvc...v....TT............v.:::::.~~~~~..,.v,TTTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTv....v.....::::..,.,....TTTTT...,...,..........TTTTTT",
"TTTTT...........,TT.,.qv...v.,...::::::..,.......TTTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTT..........:::::....,.....TTT......v.......v...v.TTTTT",
"TTTTT.....,.v....TT..v,v.v,.,......:::::..,.,....TTTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTT.......v.::::.,..........TTT..v.......,.........TTTTT",
"TTTTT.v.....vv...T.............vv..v.:::::..v..v.TTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTT.o,,.v.:::::......v..v.v.TTT....................TTTTT",
"TTTTT,.....v...vv.v..,v..v.v.v..v.....v:::::.,..vTTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTT.v....::::...,.......v.........,v.v....,........tt,TT",
"TTTTT..v.....,............v...q..v,,....v:::::.,,.TTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTT,...:::::....................,.v................TT,TT",
"TTTTT.,...v...v......v..,qv...vv....,.....::::::....TTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTT...:::::....................v.................v.TTTTT",
"TTTTT.....vv,.....T.,.........,.............:::::..v..TTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTT,v.:::::.....v.....vv...,TTTT.v........,,.v......TTTTT",
"TTTTTv..vv..,.....T,v.........v.......vq.....::::::,....TTTTTTTTT,,,TT~~~~TTTTTTTTTTTTTT....::::v~~~...v...........TTTT,..............,...vTTTTT",
"TTTTTT..v...,...TTT.,.........,..,...v..v....~~~:::::v.v..TTTTTTT,,,TT~~~~TTTTTTTTTTTTTv..:::::~~~~~~~.......qv,v..TTTTv..,..,....v.,v.v.c.TTTTT",
"TTTTTTTTTT.,.vvTTTT,..,....,..v,....v.....,v,..~..:::::....vTTTTT,,,TT~~~TTTTTTTTTTTT....::::....~~~........v.....TTTTTTT..v...........,...TTTTT",
"TTTTTTTTTTT.v.TTTTTTTTTTT.....TTT.....v.,..vTTT...,.::::::...TTTTTtTTT~~~TTTTTTTTTTT..v:::::..vT...TTTT....TTTTTTTTTTTTTTTT.TTT....TTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT.v.,.:::::...TTTTtTTT~~~TTTTTTTTTT.,.:::::...TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT....:::::..v,TTtTTTTTTTTTTTTTT.,..:::::...TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT....::::...vTtTTTTTTTTTTTTT....::::....TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTv..:::::.v.tTT..TTTTT......:::::.,,TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT...:::::..v,vv..,........:::::...TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT....::::,..............::::....TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTv.s.:::::.v...v,....:::::.s..TTTTTTTTTTTTTTTTTTTTTTTTTT...,,...,..v...........TTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTv,..::::...ppppp,,v::::..vvTTTTTTTTTTTTTTTTTTTTTTTTT.............q............TTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT.,...:::lpppppppppl:::.....TTTTTTTTTTTTTTTTTTTTTTTT..................v.....,..TTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT.v,..,.vppppppppppppp....v..TTTTTTTTTTTTTTTTTTTTTTT.,....,...___________,.v..v..TTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT....,.vppppppppppppppp.,..v..TTTTTTTTTTTTTTTTTTTTTT,......._______________.....vTTTTTT",
".,.......................v,,...v..............v..,.v....v.....,.ppppppppppppppppp.,......,.,,....TTTTTTT....,.,v.,.._________________..v...TTTTT",
"...,..s..,................,,.,,...v,..v.v.........,...........,.pppppp~~~~~pppppp.............,s.TTTTTTT...,,......._________________...o,.TTTTT",
"::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::..pppppp~~~~~pppppp..:::::::::::::::::G:::::::::::...___________________v....TTTTT",
"::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::..pppppp~~~~~pppppp..:::::::::::::::::G:::::::::::...___________________..,,.TTTTT",
"...v........,................v....,,v...,......,,....v...,......pppppp~~~~~pppppp.,.,.....,.,...,TTTTTTT,..........q_________________.,,,,,TTTTT",
"..,...,.v....v,..,.......,.....,....,...........,,,.........,..vppppppppppppppppp,..v.......,.,..TTTTTTT......,....._________________.,...vTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT..,.,..ppppppppppppppp....v..TTTTTTTTTTTTTTTTTTTTT..,......_______________......TTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT........ppppppppppppp.....,..TTTTTTTTTTTTTTTTTTTTTT,.....v...___________..v,q...TTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT...,.,:::lpppppppppl:::.,...TTTTTTTTTTTTTTTTTTTTTTTT...,v......q.v..v.....v....TTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT.,..v:::...ppppp...::::..v.TTTTTTTTTTTTTTTTTTTTTTTTT.....,...vv.........q.,v,TTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT.s.:::::...........:::::vs..TTTTTTTTTTTTTTTTTTTTTTTTTT....Tv......v...v....TTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT...::::...............::::....TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT...::::,......,.,.,....,:::::...TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT...::::..........T.v......:::::v..TTTTTTTTTTTTTTT,,,TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT,..::::..vTTTTTTTTTTTTTTT.,..::::.v.,TTTTTTTTTTTTT,,,TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT....::::...TTTTTTTTTTTTTTTTT....:::::...TTTTTTTTTTTTTtTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT...,:::::vv.TTTTTTTTTTTTTTTTTTTT...:::::..,TTTTTTTTTTTTtTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTT.T.Tv...TTTTTTT.,..v.T,v,.,.....v..,.,,.T,,v,.::::....TTTTTTTTT~~~TTTTTTTTTT...:::::v..TTT...vT.,..TTTTTTTTT...vv.TTTTTTTTTTTTTTTTTTTTTT",
"TTTTTT,v.,,.....TTTTTTT.o.....,,,.,v...,....,..,,..,::::::...TTTTTTTTTT~~~TTTTTTTTTTT,...::::........v.,..,vTTTTTTT.v....vTv.TTTTTT..v.v....TTTT",
"TTTTTT.c....,.,.TTTTTT,,.,...,,,~~~~~,v,...v,.,...c::::....TTTTTTTTTTTT~~~TTTTTTTTTTTTT,..:::::...............TTTTT,v.v.......TTTT........cvTTTT",
"TTTTTT,.,....,...TTTT.,....,.v,~~~~~~~v.,.,.....:::::,....TTTTTTTTTTTTT~~~~TTTTTTTTTTTTT....::::....v....o......T...,....v....TTT........v..TTTT",
"TTTTTT,...v.,....TTT,.....,....,~~~~~,.,..v,v::::::.....TTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTT..v:::::v.v..v.............v.v,....v.TT...v.v.....TTTT",
"TTTTT.,vv....v....TT,....,,..,..v..,v..,v.,::::::.,...TTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTv..::::v.........,........,v......v...v..v...v..v.TTT",
"TTTTTT..,...,.,.......,.,,,...,.......,,::::::::,..,.TTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTT,.v::::..v..q......v.v,.....v...........v..vv,..TTTT",
"TTTTTT.....,v....,.,...,..,.,,...,...:::::::......v.,TTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTT....:::..........,,.....v....v...,.......v.......TTT",
"TTTTTT,......,,..,.v,...,,..,.,v.::::::::....,....,.TTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTv.v...:::,.vvv~~~...TTT.,....,...v.TT.............TTT",
"TTTTT.,.,....,...,TTT,q,,..,....::::::.,v...,.,.,,,.TTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTT.v....:::...,~~~~~...TTv......v....TTv............TTT",
"TTTTT..,,........,TT.,,.,.,,...:::::,,,..v...,.o.,,..TTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTT....v..:::v.~~~~~~~..TT......v...vvTTT....v....,.TTTT",
"TTTTTT..,.,....,,TTT......,...::::v,,,..,,,,,,,.,o,..TTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTT....v..::::v.~~~~~..vTTT..v......v.TTTT.....v...TTTTT",
"TTTTTTT,.....,,,,TTT.,..,...:::::...,..,..v....v.v...TTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTT.....,.:::...~~~v..TTTTT.v...TTTTTTTTTTvv...v.TTTTTT",
"TTTTTTTT,.....v.TTTTT.,....:::::...,.q,,..v.v....o..TTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTT..vv,..:::v......o.TTTTTTTTTTTTTTTTTTTTT...vTTTTTTTT",
"TTTTTTTTTT.TTTTTTTTTTTT.v,::::....,,.v,..,.,.,,.,.vTTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTT....v,.::..........TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTT.:::::v.,.,.v....v.,..v.,.,TTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTT.,....v::....v....TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTT,::::.,..,..vv.....v,....vTTTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTT...::.,T.v,..TTTTTTT...TTT..TTT.v...TTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTT.:::.,.TTTTTTTTTTTT....TTTTTTTTTTTTTTTTTTTTTTTT~~~~~TTTTTTTTTTTTTTTTTTTTTTv.::.,TTTTTTTTTTT..,......v....v.v.......TTTTTT",
"TTTTTTTTTTT,.TTT..TTTT.,,,,..TTTTTTTT.,........,TT.TTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTTTv..::,.....TTTTTT...,...v...v.v,.v.........TTTTT",
"TTTTTTTTT,,,,vv.,v......,,,,TTTTTTTT..,.,.,,,,,v....TTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTT.v.....::...v..TTTTTT.v.v....................,.TTTTT",
"TTTTTTTT...,.,,..v..v.,.,..,....TTTvv.v,,,.,..v..,..TTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTT.v...v.:::v......TTTTT..v.......................TTTTT",
"TTTTTTT,.,,................v.,..TTT.,.,v...,......v.TTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTT......:::vvv.v..TTTTT...v.............v......v.TTTTT",
"TTTTTTT........,..,,..,...v,....TTT....,.,,.,.,,....TTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTT..v..v:::.........v...v...........v..,.........TTTTT",
"TTTTTTT.v,..,,,..v.....,.....v..TT..,..,.,....v.,.,,,TTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTTTT,...,..............v......v...............v..v...TTTT",
"TTTTTTT,,......,.v,...,,..,..,v,T.v..........,...,,.,TTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTT.,....v.........v..v...v..v............v.........TTTT",
"TTTTTTT........v...,..v....,.,.,TT...,...,.,....,.,..TTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTT..................TTTT...,......................TTTTT",
"TTTTTTTv.............,,.....,vv.TT.,.,,.,,....v.,.v.TTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTv...,.....v.vv..TTTTTT,.......,.........,.......TTTT",
"TTTTTTTT,,.,...,,...,.......,vc.TTT.v.vv...,...,,..TTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTTTTv.v............vTTTTTT........................c.TTTT",
"TTTTTTTTT,,.,...,,..v..,.v..T.,,TTTT,,......vv..Tv.TTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTTTT.c.............TTTTTTT...,...v.......v....v...v.TTTT",
"TTTTTTTTTTT..TtTT.TTTT.,..TTTTTTTTTTT,...,,.,..TTT.TTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTT...T..v...v...TTTTTTTT.,...T.......,.v......v.TTTTTT",
"TTTTTTTTTTTTT,,,TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT~~~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"/*END*/],
  spawn:{x:3,y:47},
  warps:[{x:0,y:47,to:"field",tx:209,ty:21,dir:"left"},{x:0,y:48,to:"field",tx:209,ty:22,dir:"left"},
    {x:66,y:31,to:"hollow",tx:5,ty:7,dir:"up"},{x:106,y:58,to:"seqroom",tx:5,ty:7,dir:"up",need:"fib"}],
  npcs:[],
  // monsters: [x,y] = ชนิดหลักของโซน · [x,y,2] = ชนิดที่ 2 (ท่าโจมตีพิเศษ ดู js/foes.js) · den = รังมินิบอส
  zones:[
    {id:"F",x0:5,x1:52,y0:5,y1:33,stage:"F",monsters:[[24,20],[29,24],[34,28],[42,18],[45,28],[24,30],[31,20,2],[34,32,2],[45,23,2]],den:{x0:5,x1:17,y0:20,y1:33,x:10,y:27}},
    {id:"G",x0:5,x1:52,y0:62,y1:91,stage:"G",monsters:[[25,71],[31,69],[42,64],[48,67],[37,76],[46,76],[23,66,2],[46,71,2],[32,74,2]],den:{x0:5,x1:17,y0:62,y1:76,x:10,y:69}},
    {id:"H",x0:91,x1:139,y0:5,y1:33,stage:"H",monsters:[[93,28],[96,22],[101,19],[109,18],[104,29],[109,29],[99,18,2],[107,31,2],[93,31,2]],den:{x0:126,x1:139,y0:5,y1:17,x:132,y:11}},
    {id:"I",x0:91,x1:140,y0:62,y1:91,stage:"I",monsters:[[94,66],[102,65],[108,66],[95,73],[103,77],[110,74],[93,70,2],[107,63,2],[98,75,2]],den:{x0:128,x1:140,y0:62,y1:75,x:134,y:69}}
  ],
  // เขตสงบ: ลานปริศนา/กิจกรรม มอนสเตอร์ธรรมดาเข้าไม่ได้และไม่ไล่ตาม
  quiet:[[5,5,31,14],[32,5,52,17],[5,20,17,33],[36,23,43,29],[5,80,32,91],[33,80,52,91],[5,62,17,76],[38,72,45,75],
    [96,5,121,16],[126,5,139,17],[105,20,115,26],[117,20,139,33],[91,80,111,91],[112,62,126,74],[128,62,140,75],[112,78,139,91]],
  bossArea:{x0:107,x1:139,y0:40,y1:55},
  gates:{gW2:{cells:[[100,47],[100,48]]}},
  boss:{x:124,y:47,sprite:"boss_w2",name:"ต้นไม้ยักษ์พันส่วน",line:"กร๊อบ... กร๊อบ... ข้าถูกแบ่งเป็นพันส่วน แต่รากยังหยั่งลึกทั้งป่า! เจ้ากล้าดีอย่างไรมาปลุกข้า?!"},
  signs:[
    {x:6,y:46,travel:"village"},
    {x:60,y:40,text:"↖ ดงเห็ดเศษส่วน — ทางเห็ด โต๊ะพิซซ่าของภูต เขาวงกต และรังราชาเห็ด"},
    {x:60,y:55,text:"↙ ทุ่งผึ้งทศนิยม — คันโยกน้ำผึ้ง เส้นจำนวน ตาชั่ง และรังนางพญาผึ้ง"},
    {x:84,y:40,text:"↗ ตลาดจิ้งจอกร้อยละ — ร้านโคมไฟ ตะกร้าในงบ ลานจับขโมย และรังจิ้งจอกเก้าหาง"},
    {x:84,y:55,text:"↘ ป่าหมอกอัตราส่วน — หม้อยา ลานโคมสองสี ลานขุดสมบัติ และรังนกฮูกจันทรา"},
    {x:95,y:46,text:"→ ลานต้นไม้ยักษ์ ประตูจะเปิดเมื่อเสาผนึกทั้ง 4 ต้นที่ลานกลางป่าสว่างครบ"}
  ],
  chests:[
    {id:"fF1",z:"F",x:51,y:6,kind:"free"},{id:"fF2",z:"F",x:7,y:22,kind:"den"},{id:"fF3",z:"F",x:46,y:17,kind:"quiz"},
    {id:"fG1",z:"G",x:50,y:64,kind:"quiz"},{id:"fG2",z:"G",x:30,y:89,kind:"quiz"},{id:"fG3",z:"G",x:7,y:64,kind:"den"},
    {id:"fH1",z:"H",x:137,y:7,kind:"den"},{id:"fH2",z:"H",x:137,y:31,kind:"quiz"},{id:"fH3",z:"H",x:92,y:20,kind:"quiz"},
    {id:"fI1",z:"I",x:138,y:64,kind:"den"},{id:"fI2",z:"I",x:93,y:90,kind:"quiz"},{id:"fI3",z:"I",x:138,y:89,kind:"quiz"}
  ]
};
// ห้องลับ (ถ้ำเล็ก 11×9)
const CAVE_ROWS=["###########","###########","#_________#","#_________#","#_________#","#_________#","#_________#","#_________#","#####:#####"];
const caveRows_=(cx,cy)=>CAVE_ROWS.map((r,y)=>y===cy?r.slice(0,cx)+"c"+r.slice(cx+1):r);
EXPLORE_MAPS.hollow={name:"โพรงเห็ดเรืองแสง",cave:"mush",rows:caveRows_(8,3),spawn:{x:5,y:7},npcs:[],
  warps:[{x:5,y:8,to:"forest",tx:66,ty:32,dir:"down"}],chests:[{id:"hollow",x:8,y:3,kind:"streak"}]};
EXPLORE_MAPS.seqroom={name:"ห้องลำดับ",cave:"stone",rows:caveRows_(5,3),spawn:{x:5,y:7},npcs:[],
  warps:[{x:5,y:8,to:"forest",tx:106,ty:59,dir:"down"}],chests:[{id:"seq",x:5,y:3,kind:"gift"}]};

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
  {id:"F",x0:0,x1:56,y0:0,y1:36},{id:"G",x0:0,x1:56,y0:59,y1:95},
  {id:"H",x0:87,x1:143,y0:0,y1:36},{id:"I",x0:87,x1:143,y0:59,y1:95},{id:"boss",x0:104,x1:143,y0:37,y1:58}
];
function themeAt_(mapId,x,y){if(mapId!=="forest")return "";const t=FOREST_THEMES.find(t=>x>=t.x0&&x<=t.x1&&y>=t.y0&&y<=t.y1);return t?t.id:"hub"}

/* ---- วัตถุปริศนาและเสาผนึก · solid = เดินผ่านไม่ได้ ---- */
const FOREST_OBJS=[
  ...[[12,10],[16,8],[20,10],[24,8],[28,10]].map(([x,y],i)=>({k:"mush",z:"F",i,x,y})),
  {k:"note",z:"F",x:18,y:13,solid:true},
  ...[[11,85],[14,85],[17,85],[20,85],[23,85]].map(([x,y],i)=>({k:"lever",z:"G",i,x,y,solid:true})),
  {k:"tank",z:"G",x:27,y:85,w:2,solid:true},{k:"note",z:"G",x:17,y:82,solid:true},
  ...[[101,9],[108,9],[115,9]].map(([x,y],i)=>({k:"stall",z:"H",i,x,y,w:2,solid:true})),
  {k:"note",z:"H",x:111,y:12,solid:true},
  {k:"barrel",z:"I",i:0,x:95,y:87,solid:true},{k:"pot",z:"I",x:100,y:87,solid:true},{k:"barrel",z:"I",i:1,x:105,y:87,solid:true},{k:"note",z:"I",x:97,y:84,solid:true},
  {k:"pillar",z:"F",x:66,y:44,solid:true},{k:"pillar",z:"G",x:66,y:51,solid:true},{k:"pillar",z:"H",x:78,y:44,solid:true},{k:"pillar",z:"I",x:78,y:51,solid:true},
  {k:"hole",x:66,y:31},{k:"fib",x:106,y:58}
];

/* ---- ของซ่อน: เมล็ดทอง 15 เม็ด · how: tree=หลังต้นไม้ · bush=พุ่ม · dig=จุดขุด · rock=หินร้าว ---- */
const SEEDS=[
  {id:"v1",map:"village",x:20,y:21,how:"dig",hint:"ใต้ลานน้ำพุในหมู่บ้านเรา มีอะไรวาบ ๆ อยู่บนพื้นหญ้านะ"},
  {id:"v2",map:"village",x:36,y:8,how:"bush",hint:"พุ่มไม้ข้างบ้านหนูสั่นเองได้ด้วย ลองฟันดูสิ"},
  {id:"v3",map:"village",x:39,y:20,how:"tree",hint:"ขอบป่าทางตะวันออกของหมู่บ้าน มีต้นไม้ที่ใบร่วงไม่หยุดเลย"},
  {id:"f1",map:"field",x:16,y:35,how:"dig",hint:"ทุ่งบวกด้านล่าง ใกล้ ๆ รั้ว มีประกายวาบบนพื้น"},
  {id:"f2",map:"field",x:45,y:5,how:"bush",hint:"มุมบนซ้ายของทุ่งลบ มีพุ่มไม้ที่ขยับเอง"},
  {id:"f3",map:"field",x:125,y:12,how:"rock",hint:"แถวบ่อปลาในทุ่งหาร มีหินก้อนหนึ่งมีรอยแตกสีทอง"},
  {id:"f4",map:"field",x:186,y:0,how:"tree",hint:"ทุ่งผสม ขอบป่าด้านบน ใบไม้ร่วงผิดปกติอยู่ต้นหนึ่ง"},
  {id:"s1",map:"forest",x:20,y:2,how:"tree",hint:"เหนือดงเห็ด มีต้นไม้ที่เดินลอดเข้าไปได้"},
  {id:"s2",map:"forest",x:16,y:50,how:"dig",hint:"ทางเข้าป่า เดินชิดขอบล่างไว้ แล้วมองพื้นดี ๆ"},
  {id:"s3",map:"forest",x:49,y:71,how:"bush",hint:"ทุ่งผึ้งฝั่งขวา มีพุ่มไม้ขี้ตกใจ"},
  {id:"s4",map:"forest",x:14,y:92,how:"tree",hint:"ใต้สุดของทุ่งผึ้ง ลองเดินชนต้นไม้ที่ใบร่วงดูสิ"},
  {id:"s5",map:"forest",x:57,y:59,how:"bush",hint:"ระหว่างลานกลางป่ากับทุ่งผึ้ง พุ่มริมทางสั่นอยู่"},
  {id:"s6",map:"forest",x:141,y:26,how:"tree",hint:"ตลาดจิ้งจอกฝั่งขวาสุด หลังต้นไม้สีส้มมีที่ว่าง"},
  {id:"s7",map:"forest",x:136,y:87,how:"dig",hint:"มุมล่างขวาของป่าหมอก มีประกายลอดหมอกออกมา"},
  {id:"s8",map:"forest",x:134,y:45,how:"rock",hint:"หลังต้นไม้ยักษ์พันส่วน มีหินที่ร้าวเป็นสีทอง"}
];
// รุ่นของแผนที่ป่า: เซฟที่บันทึกตำแหน่งไว้ในป่าผืนเก่า (96×64) จะถูกย้ายไปหน้าป่า 1 ครั้ง
const FOREST_MAP_V=2;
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
  put("field",186,1,"t");put("field",186,0,",");
  [21,22].forEach(y=>{put("field",210,y,"G");put("field",211,y,":");f.warps.push({x:211,y,to:"forest",tx:1,ty:y+26,dir:"right"})});
  f.gates.gForest={cells:[[210,21],[210,22]],byBoss:true};      // เปิดเองเมื่อปราบราชาสไลม์
  f.boss.name="ราชาสไลม์ตัวเลข";f.boss.line="บึ๋ง บึ๋ง! ข้าคือราชาแห่งทุ่งหญ้าจำนวน! ใครกล้ามาท้าทายข้า?!";
})();
