// ทดสอบในเบราว์เซอร์: ปริศนา 4 โซนของป่าเศษส่วน (ใช้เซฟล่าสุด · เซฟเดิมถูกคืนหลังจบ)
// - ปราบไม่ครบ 3 ตัว → ปริศนายังเล่นไม่ได้ · ผิดแล้วไม่เสีย HP · ผิดครั้งที่ 2 ได้คำใบ้ · ครั้งที่ 4 ครูสอนและเปลี่ยนเลข
// - เหยียบเห็ดผิด → เด้งออกจากเห็ด เลขชุดใหม่ นับ 0 · แก้ครบ 4 โซน (ลำดับ H I G F) → ประตูบอสเปิด เกมไม่ค้าง
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const dlgOpen = () => !$("dialog").classList.contains("hidden");
  let said = ""; const pd = playDialog; window.playDialog = function (l) { said += l.map(q => q.text).join("|") + "|"; return pd.apply(this, arguments); };
  const skipDlg = async () => { let n = 0; while (dlgOpen() && n < 200) { advanceDialog(); advanceDialog(); await sleep(30); n++; } };
  const settle = async (ms = 9000) => { const t = Date.now(); await sleep(60); while (Date.now() - t < ms && (X.busy || dlgOpen())) { await skipDlg(); await sleep(30); } return !X.busy; };
  let T;
  const step = n => { for (let i = 0; i < n && X; i++) { T += 16; updatePlayer_(T, 16); } };
  const go = (x, y, d) => { loadMap_("forest", x, y, d); X.busy = false; X.mons = []; X.nextAmbushAt = Infinity; X.invulnUntil = 1e15; T = performance.now(); };
  const pick = async i => { await sleep(60); $("ex-menu-body").querySelector(`[data-i='${i}']`).click(); };
  if (!save) { continueLast(); await sleep(600); await skipDlg(); }
  const backup = JSON.stringify(save); await enterExplore(); await sleep(500); await skipDlg();
  const e = save.explore, r = {}, P = z => e.forest.puz[z];
  Object.assign(e.forest, { visited: true, news: true, seals: {}, bossDone: false, full: {}, act: {}, folk: {}, mini: {} }); e.open.gW2 = false; fillExplore_(e); e.open.gW2 = false; FOREST_ZONES.forEach(z => { e.forest.puz[z] = newForestPuzzle_(z); e.kills[z] = 0; }); e.hp = 50; const gold0 = save.gold;
  // เดินเหยียบเห็ดดอก i จากด้านล่าง
  const tread = async i => { const o = FOREST_OBJS.find(o => o.k === "mush" && o.i === i); go(o.x, o.y + 2, "up"); EX_STICK.y = -1; for (let k = 0; k < 60 && !(X.p.x === o.x && X.p.y === o.y); k++) step(1); EX_STICK.y = 0; await sleep(20); };
  await tread(0); r.asleep = P("F").done === 0 && P("F").miss === 0;
  FOREST_ZONES.forEach(z => e.kills[z] = 3);
  // ร้าน: ผิด 1 → ถูก 2 รอบ
  const stall = i => { const o = FOREST_OBJS.find(o => o.k === "stall" && o.i === i); go(o.x, o.y + 1, "up"); interact_(); };
  let old = JSON.stringify(P("H").shops); stall((shopBest_(P("H").shops) + 1) % 3); await pick(0); await settle(); r.shopWrong = P("H").miss === 1 && P("H").streak === 0 && JSON.stringify(P("H").shops) !== old;
  stall(shopBest_(P("H").shops)); await pick(0); await settle(); r.shopOne = P("H").streak === 1 && !e.forest.seals.H; stall(shopBest_(P("H").shops)); await pick(0); r.shopWin = await settle() && e.forest.seals.H === true;
  // หม้อยา: คนผิด 4 ครั้ง → คำใบ้ → สอน + เลขใหม่
  const at = (k, i) => { const o = FOREST_OBJS.find(o => o.k === k && o.z === "I" && (i == null || o.i === i)); go(o.x, o.y + 1, "up"); interact_(); };
  P("I").total = 9; P("I").a = 1; P("I").b = 2; at("barrel", 0); r.cup = P("I").red === 1;
  said = ""; at("pot"); await pick(0); await settle(); const h1 = said.includes("คำใบ้"); at("pot"); await pick(0); await settle(); r.hint = !h1 && said.includes("คำใบ้");
  at("pot"); await pick(0); await settle(); at("pot"); await pick(0); await settle(); r.teach = said.includes("1 ส่วนคือ 3 ถ้วย") && P("I").miss === 4 && P("I").red === 0 && !(P("I").total === 9 && P("I").a === 1 && P("I").b === 2);
  const u = P("I").total / (P("I").a + P("I").b); for (let i = 0; i < u * P("I").a; i++) at("barrel", 0); for (let i = 0; i < u * P("I").b; i++) at("barrel", 1);
  const mid = JSON.parse(JSON.stringify(loadSave_(save.id || save.pid || localStorage.getItem(LAST_PLAYER_KEY)).explore.forest.puz.I)); r.savedMid = mid.red === P("I").red && mid.blue === P("I").blue;
  at("pot"); await pick(0); r.potWin = await settle() && e.forest.seals.I === true;
  // คันโยก: ขาด/เกินบอกหลังเปิดก๊อก
  const lever = i => { const o = FOREST_OBJS.find(o => o.k === "lever" && o.i === i); go(o.x, o.y + 1, "up"); interact_(); }, tank = () => { go(27, 86, "up"); interact_(); };
  let m = 1; while (P("G").vals.reduce((s, v, i) => s + (m >> i & 1 ? v : 0), 0) !== P("G").target) m++;
  lever(m & 1 ? 1 : 0); said = ""; if (P("G").vals[m & 1 ? 1 : 0] !== P("G").target) { tank(); await pick(0); await settle(); } r.tankSays = /ขาดไป|ล้นไป/.test(said) && P("G").miss === 1; P("G").on = [false, false, false, false, false];
  for (let i = 0; i < 5; i++) if (m >> i & 1) lever(i); tank(); await pick(0); r.tankWin = await settle() && e.forest.seals.G === true; r.notYet = !gateOpen_("gW2") && blocked_(100, 47);
  // เห็ด: ผิดแล้วเด้ง → ถูกครบ
  await tread(fracOrder_(P("F").set)[0]); r.mushOk = P("F").done === 1; old = JSON.stringify(P("F").set); await tread(fracOrder_(P("F").set)[3]); await settle();
  r.mushBad = P("F").done === 0 && P("F").miss === 1 && JSON.stringify(P("F").set) !== old && X.objAt[X.p.x + "," + X.p.y] === undefined;
  for (let i = 0; i < 5; i++) await tread(fracOrder_(P("F").set)[i]); r.mushWin = await settle() && e.forest.seals.F === true;
  r.gate = gateOpen_("gW2") && !blocked_(100, 47) && !X.look && !X.gateAnim; r.noHpLoss = e.hp === 50; r.gold = save.gold === gold0 + 160;
  window.playDialog = pd; save = JSON.parse(backup); persist(); loadMap_(save.explore.map, save.explore.x, save.explore.y, "down");
  const fail = Object.keys(r).filter(k => !r[k]), result = { fail, pass: !fail.length };
  console.log("puzzles", JSON.stringify(result)); return result;
})();
