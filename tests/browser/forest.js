// ทดสอบในเบราว์เซอร์: ทางเข้าป่า ป้ายเดินทาง และบอสป่า (ใช้เซฟล่าสุด · เซฟเดิมถูกคืนหลังจบ)
// - ประตูตะวันออกของทุ่งปิดจนกว่าจะปราบราชาสไลม์ · เดินผ่านแล้วถึงป่า ครูแนะนำครั้งเดียว
// - ป้ายเดินทางใช้ได้หลังเข้าป่าครั้งแรก · แพ้บอสป่า → หน้าป่า HP เต็ม · ชนะ → bossDone ของป่าเท่านั้น · รายงานครูได้รางวัลครั้งเดียว
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const dlgOpen = () => !$("dialog").classList.contains("hidden");
  const skipDlg = async () => { let n = 0; while (dlgOpen() && n < 200) { advanceDialog(); advanceDialog(); await sleep(40); n++; } };
  const until = async (f, ms = 4000) => { const t = Date.now(); while (!f() && Date.now() - t < ms) await sleep(40); return !!f(); };
  let T = performance.now();
  const step = n => { for (let i = 0; i < n && X; i++) { T += 16; updatePlayer_(T, 16); updateCombat_(T, 16); updateNpcs_(T); } };
  const go = (m, x, y, d) => { loadMap_(m, x, y, d); X.busy = false; X.mons = []; X.nextAmbushAt = Infinity; X.invulnUntil = 1e15; T = performance.now(); };
  if (!save) { continueLast(); await sleep(600); await skipDlg(); }
  const backup = JSON.stringify(save); await enterExplore(); await sleep(600); await skipDlg();
  const e = save.explore, r = {}; Object.assign(e, { talkedFlag: true, bossDone: false, reported: false }); Object.assign(e.forest, { visited: false, bossDone: false, reported: false, seals: {}, rest: "" }); e.open.gW2 = false;
  go("field", 208, 21, "right"); EX_STICK.x = 1; step(80); EX_STICK.x = 0; await sleep(300); await skipDlg();
  r.gateShut = X.mapId === "field" && X.p.x === 209;
  e.bossDone = true; e.reported = true; go("field", 208, 21, "right"); EX_STICK.x = 1; for (let i = 0; i < 120 && !X.busy; i++) step(1); EX_STICK.x = 0;
  r.entered = await until(() => X.mapId === "forest" && dlgOpen()); await skipDlg(); r.visited = e.forest.visited && e.forest.news && !X.busy && !blocked_(X.p.x, X.p.y);
  T = performance.now(); r.notBackYet = X.mapId === "forest"; EX_STICK.x = -1; for (let i = 0; i < 80 && !X.busy; i++) step(1); EX_STICK.x = 0; r.backToField = await until(() => X.mapId === "field"); await sleep(400);
  // ป้ายเดินทาง
  e.forest.visited = false; openTravel_("forest"); await sleep(80); r.signFaint = dlgOpen() && $("ex-menu").classList.contains("hidden"); await skipDlg();
  e.forest.visited = true; openTravel_("forest"); await sleep(80); $("ex-menu-body").querySelector("[data-i='0']").click(); r.travel = await until(() => X.mapId === "forest" && !X.busy); r.noRepeat = !dlgOpen();
  // ประตูบอสปิด/เปิด
  r.sealShut = blocked_(100, 47); e.open.gW2 = true; r.sealOpen = !blocked_(100, 47);
  // แพ้ → หน้าป่า
  go("forest", 121, 47, "right"); startBossBattle_(); await sleep(150); await skipDlg(); r.bossScene = await until(() => typeof B !== "undefined" && B && B.kind === "boss" && $("screen-battle").classList.contains("active"), 6000); await sleep(600); await skipDlg();
  r.bossWorld = B.ref === 1; exploreBattleEnded(false, 0); r.lost = e.map === "forest" && e.x === 3 && e.y === 47 && e.hp === effMaxHp() && !e.forest.bossDone;
  B = null; await resumeExploreForTest(); r.lostText = X.mapId === "forest" && X.p.x === 3;
  // ชนะ → เฉพาะป่า
  go("forest", 121, 47, "right"); X.pending = { boss: true }; exploreBattleEnded(true, 50); r.won = e.forest.bossDone && !bossAt_(124, 47); X.pending = null;
  const g0 = save.gold; go("village", 20, 14, "down"); const f = X.npcs.find(n => n.id === "flag"); r.due = reportDue_(); talkNpc_(f); await sleep(80); await skipDlg(); await sleep(200); r.reward = save.gold === g0 + 300 && e.forest.reported && !reportDue_();
  talkNpc_(f); await sleep(80); await skipDlg(); await sleep(150); r.once = save.gold === g0 + 300;
  async function resumeExploreForTest() { const p = resumeExplore(); await sleep(300); await skipDlg(); await p; }
  save = JSON.parse(backup); persist(); go(save.explore.map, save.explore.x, save.explore.y, "down");
  const fail = Object.keys(r).filter(k => !r[k]), result = { fail, pass: !fail.length };
  console.log("forest", JSON.stringify(result)); return result;
})();
