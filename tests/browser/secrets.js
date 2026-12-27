// ทดสอบในเบราว์เซอร์: ของลับทั้งหมด (ใช้เซฟล่าสุด · เซฟเดิมถูกคืนหลังจบ)
// - เก็บเมล็ดทองครบ 15 เม็ดด้วยวิธีจริง (เดินลอดต้นไม้ / ฟันพุ่ม / ขุด / ตอบโจทย์หินร้าว) · เก็บซ้ำไม่ได้ · รางวัลที่ 5/10/15
// - ไก่เอาคืนไม่ทำให้ HP ต่ำกว่า 1 และหายเมื่อเปลี่ยนแผนที่ · บ่อน้ำเหรียญที่ 7 · หินฟีโบนัชชี · ห้องลับ · ตู้เกม · ครูเต้น
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const dlgOpen = () => !$("dialog").classList.contains("hidden");
  const skipDlg = async () => { let n = 0; while (dlgOpen() && n < 200) { advanceDialog(); advanceDialog(); await sleep(25); n++; } };
  const settle = async (ms = 5000) => { const t = Date.now(); await sleep(50); while (Date.now() - t < ms && (X.busy || dlgOpen())) { await skipDlg(); await sleep(25); } return !X.busy; };
  const until = async (f, ms = 4000) => { const t = Date.now(); while (!f() && Date.now() - t < ms) await sleep(40); return !!f(); };
  let T; const step = n => { for (let i = 0; i < n && X; i++) { T += 16; updatePlayer_(T, 16); } };
  const go = (m, x, y, d) => { loadMap_(m, x, y, d); X.busy = false; X.mons = []; X.nextAmbushAt = Infinity; X.invulnUntil = 1e15; T = performance.now(); };
  const pick = async i => { await until(() => !$("ex-menu").classList.contains("hidden") && $("ex-menu-body").querySelector(`[data-i='${i}']`), 1500); $("ex-menu-body").querySelector(`[data-i='${i}']`).click(); await sleep(30); };
  const oTimed = askTimed_, oNum = askNumber; let answerOk = true; window.askTimed_ = async () => ({ ok: answerOk }); window.askNumber = async q => q.answer === 8;
  if (!save) { continueLast(); await sleep(600); await skipDlg(); }
  const backup = JSON.stringify(save); await enterExplore(); await sleep(500); await skipDlg();
  const e = save.explore, r = {}; e.secrets = null; e.forest.visited = e.forest.news = true; e.talkedFlag = true; e.reported = e.bossDone; fillExplore_(e); const S = e.secrets, avatar0 = save.avatar;
  const DIR4 = [[0, 1, "up"], [-1, 0, "right"], [1, 0, "left"], [0, -1, "down"]];
  const free = (s, far) => DIR4.map(([dx, dy, d]) => [s.x + dx, s.y + dy, d]).find(([x, y]) => x >= 0 && y >= 0 && x < X.W && y < X.H && !blocked_(x, y));
  const melee = AVATARS.find(a => heroKit_(heroKey(a)).attack.type === "melee"), shot = AVATARS.find(a => heroKit_(heroKey(a)).attack.type === "shot");
  let n = 0; const bad = [], titles = [];
  for (const s of SEEDS) {
    go(s.map, 5, 5, "down"); const f = free(s); if (!f) { bad.push(s.id + ":free"); continue; } save.avatar = n % 2 ? shot : melee;
    go(s.map, f[0], f[1], f[2]);
    if (s.how === "tree") { EX_STICK.x = s.x - f[0]; EX_STICK.y = s.y - f[1]; for (let i = 0; i < 40 && !S.seeds[s.id]; i++) step(1); EX_STICK.x = EX_STICK.y = 0; }
    else if (s.how === "bush") { const wasBlocked = blocked_(s.x, s.y); X.p.pendingHit = null; X.p.nextSwing = 0; swing_(performance.now()); resolveSwing_(performance.now() + 5000); await sleep(20); if (!wasBlocked || blocked_(s.x, s.y)) bad.push(s.id + ":solid"); }
    else if (s.how === "dig") { go(s.map, s.x, s.y, "down"); interact_(); }
    else { answerOk = false; interact_(); await pick(0); await settle(); if (S.seeds[s.id]) bad.push(s.id + ":wrong"); answerOk = true; interact_(); await pick(0); }
    await settle(); n++; if (seedCount_(S.seeds) !== n || !S.seeds[s.id]) bad.push(s.id);
    if ([5, 10, 15].includes(n)) titles.push(secretTitle_(n)); if (n === 4) { save.outfit = null; wearSecret_("firefly"); r.lockedOutfit = save.outfit == null; closeExMenu(); }
    go(s.map, 5, 5, "down"); if (X.objs.some(o => o.s && o.s.id === s.id)) bad.push(s.id + ":again");
  }
  r.seeds = !bad.length; r.titles = titles.join() === SEED_REWARDS.map(q => q.title).join(); wearSecret_("galaxy"); r.outfit = save.outfit === "galaxy" && $("ex-menu-body").textContent.includes("ถอดชุดนี้"); closeExMenu(); save.avatar = avatar0;
  // คำใบ้หมดแล้ว → พูดเรื่องปกติ · ลบ 1 เม็ด → ใบ้เม็ดนั้น
  r.noHint = seedHint_() === ""; delete S.seeds.s5; r.hint = seedHint_() === SEEDS.find(s => s.id === "s5").hint; S.seeds.s5 = true;
  // ไก่
  go("village", 30, 18, "right"); crittersInit_(); const hen = X.critters.find(isChicken_), t0 = performance.now(); for (let i = 0; i < 9; i++) pokeChicken_(hen, t0 + i); const calm = !X.rage; pokeChicken_(hen, t0 + 10);
  r.rage = calm && !!X.rage && S.eggs.chicken === true; e.hp = 2; X.invulnUntil = 0; for (let i = 0; i < 6; i++) { hen.x = X.p.fx * 16 + 8; hen.y = X.p.fy * 16 + 14; X.invulnUntil = 0; updateRage_(performance.now()); } r.hpFloor = e.hp === 1 && !X.busy;
  updateRage_(X.rage.until + 1); r.calmDown = !X.rage && !X.critters.some(a => a.temp); X.rage = { until: performance.now() + 9e3 }; go("village", 12, 10, "left"); r.rageGone = !X.rage; e.hp = effMaxHp();
  // บ่อน้ำ
  save.gold = 100; for (let i = 0; i < 7; i++) { openWell_(); await pick(0); await settle(); } r.well = save.gold === 100 - 7 + 77 && S.eggs.well; const g = save.gold; openWell_(); await settle(); r.wellOnce = save.gold === g;
  // ครูเต้น (บังคับให้เป็นกลางคืน)
  const day0 = DAY0_; for (let k = 0; k < 40 && !isNight_(performance.now()); k++) DAY0_ -= DAY_MS / 40; go("village", 18, 21, "up"); X.p.fx = 18; X.p.fy = 21; updateDance_(performance.now()); const f = X.npcs.find(q => q.id === "flag"); r.dance = f.dance === true; X.p.fy = 16; updateDance_(performance.now()); await sleep(50); r.danceStop = !f.dance && S.eggs.dance === true && dlgOpen(); await settle(); DAY0_ = day0;
  // ห้องลับ: โพรงเห็ด + ตู้เกม + หีบ 3 ข้อ · หินฟีโบนัชชี
  go("forest", 66, 32, "up"); EX_STICK.y = -1; for (let i = 0; i < 40 && !X.busy; i++) step(1); EX_STICK.y = 0; r.hollow = await until(() => X.mapId === "hollow" && !X.busy);
  go("hollow", 3, 4, "up"); interact_(); await pick(0); await settle(); r.retro = S.retro && S.eggs.arcade && $("ex-canvas").classList.contains("retro"); toggleRetro_(); closeExMenu(); r.retroOff = !$("ex-canvas").classList.contains("retro");
  delete e.chests.hollow; delete e.chests.seq; go("hollow", 8, 4, "up"); let g1 = save.gold; answerOk = false; interact_(); await pick(0); await settle(); const no = !e.chests.hollow; answerOk = true; interact_(); await pick(0); await settle(); r.streak = no && e.chests.hollow && save.gold === g1 + 150; interact_(); await sleep(60); r.streakOnce = save.gold === g1 + 150;
  go("forest", 106, 59, "up"); r.fibShut = blocked_(106, 58); interact_(); await settle(); r.fibOpen = S.eggs.fib && !blocked_(106, 58); EX_STICK.y = -1; for (let i = 0; i < 40 && !X.busy; i++) step(1); EX_STICK.y = 0; r.seqroom = await until(() => X.mapId === "seqroom" && !X.busy);
  go("seqroom", 5, 4, "up"); g1 = save.gold; const pot = save.items.potion || 0; interact_(); await settle(); r.gift = save.gold === g1 + 150 && save.items.potion === pot + 2;
  go("seqroom", 5, 7, "down"); EX_STICK.y = 1; for (let i = 0; i < 40 && !X.busy; i++) step(1); EX_STICK.y = 0; r.out = await until(() => X.mapId === "forest" && !X.busy) && X.p.y === 59;
  openSecrets_(); r.book = $("ex-menu-body").textContent.includes("เมล็ดทอง 15/15") && $("ex-menu-body").textContent.includes("อีสเตอร์เอ้ก 5/5"); closeExMenu();
  window.askTimed_ = oTimed; window.askNumber = oNum; save = JSON.parse(backup); persist(); loadMap_(save.explore.map, save.explore.x, save.explore.y, "down"); applyRetro_();
  const fail = Object.keys(r).filter(k => !r[k]), result = { fail, bad, pass: !fail.length };
  console.log("secrets", JSON.stringify(result)); return result;
})();
