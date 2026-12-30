// ของดรอป กระเป๋า คราฟต์ อัญมณี (รันใน console หลังเข้าเกม)
(async () => {
  const R = {}, bad = [], sleep = ms => new Promise(r => setTimeout(r, ms)), ok = (n, c, v) => { R[n] = c ? 1 : v === undefined ? 0 : v; if (!c) bad.push(n); };
  const keep = JSON.stringify(save), T0 = performance.now.bind(performance); let T = T0(); performance.now = () => T;
  const step = n => { for (let i = 0; i < n; i++) { T += 16; updatePlayer_(T, 16); updateCombat_(T, 16); } };
  const fill = v => { $("pz-keys").querySelectorAll("button").forEach(b => 0); [...String(v)].forEach(ch => [...$("pz-keys").children].find(b => b.textContent === (ch === "-" ? "−" : ch)).dispatchEvent(new PointerEvent("pointerdown"))); $("pz-ok").click(); };
  try {
    save.bag = fillBag_(null); await loadMap_("field", 22, 14, "right"); X.mons = []; X.coins = []; X.nextAmbushAt = Infinity; X.invulnUntil = 1e15; X.busy = false;
    // ดรอปจากการปราบจริง + เดินไปเก็บ
    const m = spawnTestMon_(3); m.tiny = "fmA"; m.stage = "A"; m.armor = 0; m.armorMax = 1; m.hp = 1; hitMon_(m, 99, X.p.fx * 16, X.p.fy * 16, T); step(2);
    ok("armored kill drops materials", X.coins.filter(c => c.it && c.it.mat === "jelly").length >= 1, X.coins.length);
    const n = X.coins.filter(c => c.it && c.it.mat).length; X.coins.forEach(c => { c.wx = X.p.fx * 16 + 12; c.wy = X.p.fy * 16 + 14; c.vx = c.vy = 0; }); step(90);
    ok("walking near picks everything up", !X.coins.length && save.bag.mats.jelly === n, [X.coins.length, save.bag.mats.jelly, n]);
    // เปลี่ยนแผนที่ตอนของยังตก → เข้ากระเป๋า ไม่หาย
    X.coins.push({ it: { gem: "red1" }, wx: 9999, wy: 9999, vx: 0, vy: 0, t0: T }, { gold: 7, wx: 9999, wy: 9999, vx: 0, vy: 0, t0: T }); const g0 = save.gold;
    const p = loadMap_("village", 20, 14, "down"); await p; ok("leaving the map keeps the loot", save.bag.gems.red1 === 1 && save.gold === g0 + 7, [save.bag.gems, save.gold - g0]); ok("new gem lights the bag button", $("ex-bag-btn").classList.contains("notify"));
    // กระเป๋า: เปิด/ปิด แท็บ และใช้ของ
    const kb = () => document.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyB", key: "b", bubbles: true })); X.busy = false; kb(); ok("B opens the bag", !!document.querySelector(".bag-body") && !$("ex-menu").classList.contains("hidden")); kb(); ok("B closes the bag", $("ex-menu").classList.contains("hidden") && !X.busy);
    save.items.potion = 1; save.explore.hp = 10; openBag_("use"); bagUseItem_("potion"); ok("potion heals", save.explore.hp > 10 && save.items.potion === 0); bagUseItem_("potion"); ok("no free potion", save.items.potion === 0);
    save.items.shield = 2; bagUseItem_("shield"); bagUseItem_("shield"); ok("only one shield at a time", X.defShield === true && save.items.shield === 1, save.items.shield);
    save.items.tonic = 1; bagUseItem_("tonic"); ok("tonic doubles attack for 20 s", X.powerUntil - T >= 19999); closeExMenu();
    await loadMap_("field", 22, 14, "right"); X.mons = []; X.invulnUntil = 1e15; ok("shield and tonic survive a map change", X.defShield === true && X.powerUntil > T); X.powerUntil = 0; X.defShield = false;
    // คราฟต์: ผิด → ของอยู่ครบ · ยกเลิก → ของอยู่ครบ · ถูก → ได้ของ
    save.bag.mats = { jelly: 7 }; save.items.potion = 0; openBag_("mat"); craftQty_("potion", 1); const cq = craftQuestion_; let q; craftQuestion_ = (...a) => q = cq(...a);
    craftStart_("potion"); await sleep(30); ok("craft asks a question", !$("puzzle-modal").classList.contains("hidden")); fill(q.answer + 1); await sleep(30); ok("wrong answer keeps materials", save.bag.mats.jelly === 7 && save.items.potion === 0); $("pz-cancel").click(); await sleep(60); ok("cancel keeps materials", save.bag.mats.jelly === 7 && !!document.querySelector(".bag-body"));
    craftStart_("potion"); await sleep(30); fill(q.answer); await sleep(60); ok("right answer crafts 2 potions", save.items.potion === 2 && save.bag.mats.jelly === 1, [save.items.potion, save.bag.mats]); craftQuestion_ = cq;
    // อัญมณีมีผลจริง
    save.bag.gems = { red2: 1, green1: 1 }; const hp0 = effMaxHp(), kit = heroKit_(heroKey(save.avatar)), d0 = dmgOut_(attackDmg_(kit, effAtk())), t0 = bonusTime(); openBag_("gem"); gemPut_("red2"); gemPut_("green1");
    ok("red gem raises damage", Math.abs(dmgOut_(attackDmg_(kit, effAtk())) - d0 * 1.3) <= 1); ok("green gem raises HP", Math.abs(effMaxHp() - hp0 * 1.1) <= 1);
    save.explore.hp = effMaxHp(); save.bag.gems.blue1 = 1; gemPut_("blue1"); gemPut_("blue1"); ok("swap keeps every gem", save.bag.slots.filter(Boolean).length + Object.values(save.bag.gems).reduce((a, b) => a + b, 0) === 3, [save.bag.slots, save.bag.gems]); ok("blue gem adds time", bonusTime() === t0 + 2); ok("HP never exceeds max", save.explore.hp <= effMaxHp());
    closeExMenu(); ok("game continues", !X.busy);
    // เซฟเก่าที่ไม่มีกระเป๋า
    const old = JSON.parse(keep); delete old.bag; ok("old save gets a bag", JSON.stringify(fillBag_(old.bag)) === JSON.stringify(fillBag_(null)));
    ok("no error logged", !localStorage.getItem("mq2_last_error"), localStorage.getItem("mq2_last_error"));
  } catch (e) { bad.push("CRASH " + e.stack) } finally { performance.now = T0; Object.keys(save).forEach(k => delete save[k]); Object.assign(save, JSON.parse(keep)); persist(); X.coins = []; await loadMap_("field", 22, 14, "right"); }
  return JSON.stringify({ pass: Object.keys(R).length - bad.length, bad, R: bad.length ? R : undefined });
})()
