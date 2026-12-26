// ทดสอบในเบราว์เซอร์: กิจกรรมเสริม 8 อย่างของป่า ชาวป่า หีบ กองไฟ แผนที่ (ใช้เซฟล่าสุด · เซฟเดิมถูกคืนหลังจบ)
// - แต่ละกิจกรรมเล่นด้วยปุ่มจริงจนครบรอบ · ผิดแล้วไม่เสีย HP · รางวัลครั้งแรก 60 ครั้งต่อไป 12
// - ชาวป่า 4 แบบ (เก็บของ ปราบมอน ส่งจดหมาย ตอบคำถาม) · หีบ 3 แบบ · ครบ 9 อย่าง = +100 ครั้งเดียว · กองไฟเป็นจุดฟื้นและเดินทางได้
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), dlgOpen = () => !$("dialog").classList.contains("hidden"), menuOpen = () => !$("ex-menu").classList.contains("hidden");
  const skipDlg = async () => { let n = 0; while (dlgOpen() && n < 200) { advanceDialog(); advanceDialog(); await sleep(15); n++; } };
  const settle = async (ms = 4000) => { const t = Date.now(); await sleep(30); while (Date.now() - t < ms && (X.busy || dlgOpen()) && !menuOpen()) { await skipDlg(); await sleep(15); } return !X.busy; };
  const until = async (f, ms = 3000) => { const t = Date.now(); while (!f() && Date.now() - t < ms) await sleep(20); return !!f(); };
  let T; const step = n => { for (let i = 0; i < n && X; i++) { T += 16; updatePlayer_(T, 16); updateCombat_(T, 16); } };
  const go = (x, y, d) => { loadMap_("forest", x, y, d); X.busy = false; X.mons = X.mons.filter(m => m.mini); X.nextAmbushAt = Infinity; X.invulnUntil = 1e15; T = performance.now(); };
  const btn = async a => { await until(menuOpen, 1500); $("ex-menu-body").querySelector(`[data-a='${a}'],[data-i='${a}']`).click(); await sleep(20); };
  const obj = (k, f) => FOREST_OBJS.find(o => o.k === k && (!f || f(o)));
  const use = async (o, d = "up") => { const [dx, dy] = { up: [0, 1], down: [0, -1], right: [-1, 0] }[d]; go(o.x + dx, o.y + dy, d); interact_(); await sleep(20); };
  const oTimed = askTimed_, oNum = askNumber; let okNow = true, asked = 0; window.askTimed_ = async () => (asked++, { ok: okNow }); window.askNumber = async q => { asked++; return Number.isInteger(q.answer) && !!q.hint; };
  if (!save) { continueLast(); await sleep(600); await skipDlg(); }
  const backup = JSON.stringify(save); await enterExplore(); await sleep(400); await skipDlg();
  const e = save.explore, F = e.forest, r = {}; Object.assign(F, { visited: true, news: true, act: {}, folk: {}, fires: {}, mini: {}, full: {}, rest: "", seen: "" }); Object.keys(e.chests).filter(k => /^f[FGHI]/.test(k)).forEach(k => delete e.chests[k]); fillExplore_(e); e.hp = 50; save.gold = 0;
  const A = F.act, won = id => A[id].n === 1 && A[id].r === 0;
  // F1
  for (let i = 0; i < 3; i++) { const q = A.F1.q; await use(obj("pizza")); if (!i) { await btn("go"); await settle(); r.pizzaWrong = A.F1.miss === 1 && A.F1.r === 0; await use(obj("pizza")); } for (let k = 1; k < q.m; k++) await btn("c+"); for (let k = 1; k < q.n; k++) await btn("g+"); await btn("go"); await settle(); }
  r.F1 = won("F1") && save.gold === 60;
  // F2: ผิด → ทางเข้า เลขใหม่ · ถูก 3 ด่าน → ถ้วย · ประตูเปิดค้าง เดินออกได้
  const door = (s, ok) => { const q = A.F2.q; return obj("mdoor", o => o.s === s && sameFrac_(q.doors[s][o.i], q.t) === ok); };
  let old = JSON.stringify(A.F2.q); await use(door(0, false), "right"); await settle(); r.mazeBack = X.p.x === 35 && X.p.y === 16 && JSON.stringify(A.F2.q) !== old;
  for (const s of [0, 1, 2]) { const d = door(s, true); r["shut" + s] = blocked_(d.x, d.y); await use(d, "right"); r["open" + s] = !blocked_(d.x, d.y); } await use(obj("statue")); await settle(); r.F2 = won("F2") && !blocked_(door(2, true).x, door(2, true).y);
  await use(obj("act", o => o.id === "F2")); await btn(0); await settle(); r.mazeAgain = A.F2.q.at === 0 && blocked_(obj("mdoor").x, obj("mdoor").y);
  // G1
  await use(obj("npad", o => o.i === (A.G1.q.ans + 1) % 11)); await settle(); r.frogWrong = A.G1.miss === 1; for (let i = 0; i < 3; i++) { await use(obj("npad", o => o.i === A.G1.q.ans)); await settle(); } r.G1 = won("G1");
  // G2: เลือก 3 ไหที่ถูก
  { const q = A.G2.q; let best; for (let m = 1; m < 64; m++) { const s = [0, 1, 2, 3, 4, 5].filter(i => m >> i & 1); if (s.length <= 3 && s.reduce((a, i) => a + q.w[i], 0) === q.target) best = s; } for (const i of best) await use(obj("hpot", o => o.i === i)); r.carry = q.at.filter(v => v === 1).length === best.length; await use(obj("scale")); for (const i of best) await btn("p" + i); await btn("go"); await settle(); r.G2 = won("G2"); }
  // H1
  for (let k = 0; k < 2; k++) { const fit = basketFits_(A.H1.q)[0]; for (let i = 0; i < 5; i++) if (fit[i]) await use(obj("goods", o => o.i === i)); await use(obj("till")); await btn(0); await settle(); } r.H1 = won("H1");
  // H2: จับผิดเสียเวลา · จับถูก 3 · จิ้งจอกไม่หลุดลาน
  await use(obj("act", o => o.id === "H2")); await btn(0); const C = X.chase; r.chase = !!C && C.foxes.length === 3;
  X.p.fx = 121; X.p.fy = 22; step(240); r.foxIn = X.chase.foxes.every(f => f.fx >= CHASE_AREA.x0 - 0.6 && f.fx <= CHASE_AREA.x1 + 0.6 && f.fy >= CHASE_AREA.y0 - 0.6 && f.fy <= CHASE_AREA.y1 + 0.6);
  const grab = ok => { const f = X.chase.foxes.find(f => (f.p === A.H2.q.pct) === ok); X.p.fx = f.fx; X.p.fy = f.fy; step(1); }; const l0 = X.chase.left; grab(false); r.foxWrong = X.chase.left < l0 - 4900 && A.H2.r === 0; for (let i = 0; i < 3; i++) grab(true); await settle(); r.H2 = won("H2") && !X.chase;
  await use(obj("act", o => o.id === "H2")); await btn(0); X.chase.left = 5; step(2); await settle(); r.timeUp = !X.chase && A.H2.n === 1 && A.H2.r === 0;
  // I1
  for (let k = 0; k < 3; k++) { const q = A.I1.q, tap = async (i, c) => { while (q.cells[i] !== c) await use(obj("duo", o => o.i === i)); }; const free = q.cells.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (q.lock) { const h = lampCount_(q, q.lock), n = q.lock === 1 ? h * q.b / q.a : h * q.a / q.b; for (const i of free.slice(0, n)) await tap(i, 3 - q.lock); } else { const n = 12 * q.a / (q.a + q.b); for (const i of free) await tap(i, i < n ? 1 : 2); } await use(obj("act", o => o.id === "I1")); await btn(0); await settle(); } r.I1 = won("I1");
  // I2: ยังไม่ดูแผนที่ → ขุดไม่ได้ · ขุดผิด/ถูก
  go(125, 85, "down"); interact_(); r.noMapNoDig = !X.busy && A.I2.miss === 0; await use(obj("act", o => o.id === "I2")); await btn("go"); const Q = A.I2.q, wx = Q.dx === 1 ? 2 : 1; go(DIG0.x + wx, DIG0.y + 1, "down"); interact_(); await settle(); r.digWrong = A.I2.miss === 1;
  for (let k = 0; k < 3; k++) { const q = A.I2.q; if (!q.open) { await use(obj("act", o => o.id === "I2")); await btn("go"); } go(DIG0.x + q.dx, DIG0.y + q.dy, "down"); interact_(); await settle(); } r.I2 = won("I2");
  r.noHpLoss = e.hp === 50; r.gold = save.gold === 480; { const q = A.F1.q, g = save.gold; A.F1.r = 2; await use(obj("pizza")); for (let k = 1; k < q.m; k++) await btn("c+"); for (let k = 1; k < q.n; k++) await btn("g+"); await btn("go"); await settle(); r.repeat = save.gold === g + 12; }
  // ชาวป่า
  const folk = id => obj("folk", o => o.q.id === id), talk = async id => { await use(folk(id)); await settle(); };
  for (const q of FOLK) { await talk(q.id); if (q.kind === "quiz") { for (let i = 0; i < q.n; i++) { await btn(0); await settle(); } } if (q.kind === "fetch") { r["early" + q.id] = F.folk[q.id].s === 1; for (const [x, y] of q.at) { go(x, y + 1, "up"); X.p.fy = y; X.p.y = y; playerTileChanged_(); } await talk(q.id); } if (q.kind === "hunt") { for (let i = 0; i < q.n; i++) folkKill_({ tiny: "fm" + q.z + "2" }); folkKill_({ tiny: "fm" + q.z }); r["hunt" + q.id] = F.folk[q.id].n === q.n; await talk(q.id); } if (q.kind === "letter") { await talk(q.id); r.letterWaits = F.folk[q.id].s === 1; await talk(q.to); } r["folk" + q.id] = F.folk[q.id].s === 2; }
  // หีบ + ครบโซน
  const chest = async c => { const f = [[0, 1, "up"], [0, -1, "down"], [-1, 0, "right"], [1, 0, "left"]].find(([dx, dy]) => { loadMap_("forest", 72, 55, "up"); return !blocked_(c.x + dx, c.y + dy); }); go(c.x + f[0], c.y + f[1], f[2]); interact_(); if (c.kind === "quiz") { await btn(0); } await settle(); };
  const cs = EXPLORE_MAPS.forest.chests; okNow = false; await chest(cs.find(c => c.id === "fF3")); r.chestWrong = !e.chests.fF3; okNow = true; await chest(cs.find(c => c.id === "fF2")); r.denLocked = !e.chests.fF2;
  FOREST_ZONES.forEach(z => { F.mini[z] = true; F.seals[z] = true; }); const g1 = save.gold; for (const c of cs) await chest(c); r.chests = cs.every(c => e.chests[c.id]); r.full = FOREST_ZONES.every(z => F.full[z] && zoneTasks_(e, z).done === 9); r.fullGold = save.gold === g1 + 4 * 80 + 7 * 40 + 50 + 4 * 100;
  // กองไฟ
  e.hp = 10; await use(obj("fire", o => o.f.id === "F")); await settle(); r.fire = e.hp === effMaxHp() && F.rest === "F" && homeSpawn_("forest").x === 27; await use(obj("fire", o => o.f.id === "I")); await btn(0); r.travel = await until(() => X.p.x === 27 && X.p.y === 30 && !X.busy); playerDownOnMap_(); await sleep(500); await settle(); r.respawn = X.mapId === "forest" && X.p.x === 27 && !blocked_(27, 30);
  openForestMap_(); r.map = $("ex-menu-body").textContent.includes("9/9") && !!$("fmap"); closeExMenu(); r.seen = seenAt_(F.seen, 27, 30) && seenAt_(F.seen, 120, 70);
  window.askTimed_ = oTimed; window.askNumber = oNum; save = JSON.parse(backup); persist(); loadMap_(save.explore.map, save.explore.x, save.explore.y, "down"); miniMapShow_();
  const fail = Object.keys(r).filter(k => !r[k]), result = { fail, pass: !fail.length, checks: Object.keys(r).length, err: localStorage.getItem("mq2_last_error") }; console.log("activities", JSON.stringify(result)); return result;
})();
