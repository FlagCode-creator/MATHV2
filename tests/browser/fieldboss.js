// มินิบอสทุ่ง 5 ตัว + ราชาสไลม์บนแผนที่ (รันใน console หลังเข้าเกม · เซฟเดิมถูกคืนหลังจบ)
(async () => {
  const R = {}, bad = [], sleep = ms => new Promise(r => setTimeout(r, ms)), ok = (n, c, v) => { R[n] = c ? 1 : v === undefined ? 0 : v; if (!c) bad.push(n + (v === undefined ? "" : " " + JSON.stringify(v))); };
  const keep = JSON.stringify(save), P0 = performance.now.bind(performance); let T = P0(); performance.now = () => T;
  const step = (n, f) => { for (let i = 0; i < n && X; i++) { T += 16; if (f) f(i); updatePlayer_(T, 16); updateCombat_(T, 16); } };
  const skip = async () => { let n = 0; while (!$("dialog").classList.contains("hidden") && n < 300) { advanceDialog(); advanceDialog(); await sleep(10); n++; } };
  const put = (x, y) => { X.p.fx = x; X.p.fy = y;[X.p.x, X.p.y] = footTile_(x, y); };
  const go = async (x, y) => { await loadMap_("field", x, y, "right"); X.running = false; X.busy = false; X.nextAmbushAt = Infinity; X.invulnUntil = 1e15; X.defShield = false; save.explore.hp = effMaxHp(); };
  const e = () => save.explore, zone = z => EXPLORE_MAPS.field.zones.find(q => q.id === z);
  try {
    Object.assign(e(), { mini: {}, bossDone: false }); save.bag = fillBag_(null); save.avatar = "warrior"; "ABCDE".split("").forEach(z => e().open[zone(z).gate] = true); delete save.bosses.w1;
    // แผนที่: ลานต้องว่าง เดินถึงกันหมด เสาธงไม่ทับอะไร
    await go(22, 14); for (const z of "ABCDE") { const d = zone(z).den; let block = 0; for (let y = d.y0; y <= d.y1; y++)for (let x = d.x0; x <= d.x1; x++)if (blocked_(x, y)) block++; ok("den mostly open " + z, block <= 6, block); ok("boss spot free " + z, !blocked_(d.x, d.y)); }
    ok("banners stand on free tiles", FIELD_OBJS.every(o => ".,v".includes(X.m.rows[o.y][o.x])), FIELD_OBJS.filter(o => !".,v".includes(X.m.rows[o.y][o.x]))); ok("normal monsters start outside dens", X.mons.filter(m => !m.mini).every(m => !quietAt_(m.x, m.y)));
    X.p.fx = 3; X.p.fy = 22; let inside = 0; step(900, () => X.mons.forEach(m => { if (!m.mini && quietAt_(m.x, m.y)) inside++; })); ok("normal monsters never enter dens", !inside, inside);
    // มินิบอสทีละตัว
    for (const z of "ABCDE") {
      const d = zone(z).den, K = FOE["mb" + z], near = async () => { await go(d.x - 3, d.y); X.mons = X.mons.filter(m => m.mini && m.stage === z); step(3); return X.mons[0]; };
      let b = await near(); ok("wakes " + z, b && b.state === "chase"); const seen = new Set(); let out = 0; step(1500, () => { if (b.act) seen.add(b.act.id); if (!inZone_(b.zone, b.x, b.y)) out++; }); ok("uses every move " + z, K.acts.every(a => seen.has(a)), [...seen]); ok("stays in den " + z, !out, out);
      for (const id of new Set(K.acts)) {   // ยืนเฉย ๆ โดน และมีเวลาเตือนก่อนโดนอย่างน้อย 0.45 วิ
        b = await near(); b.turn = K.acts.indexOf(id) - 1 + K.acts.length; b.cool = 0; b.fx = X.p.fx + 1.9; b.fy = X.p.fy; const hp = e().hp; let since = null, warn = null;
        for (let i = 0; i < 260 && e().hp === hp; i++) { X.invulnUntil = b.act && b.act.id === id && b.act.ms > K.wind - 20 || (X.foeShots || []).length || (X.foeWaves || []).length ? 0 : 1e15; if (b.act && since == null) since = T; step(1); } if (e().hp < hp) warn = T - since; ok(`standing still is hit ${z} ${id}`, warn != null); ok(`warned ${z} ${id}`, warn >= 450, warn);
      }
      b = await near(); b.fx = X.p.fx + 2; hitMon_(b, Math.ceil(b.maxHp * 0.4), 0, 0, T, 0); step(1); ok("armour at 2/3 " + z, b.armor === 2 && b.phase === 1); const h = b.hp; put(d.x, z === "B" ? d.y1 + 5 : d.y0 - 5); step(60); ok("short trip out keeps the fight " + z, b.hp === h && b.armor === 2); step(140); ok("resets when left " + z, b.hp === b.maxHp && !b.armor, [b.hp / b.maxHp, b.armor]);
      // ยืนคร่อมขอบลาน: บอสต้องสู้ต่อ ไม่หันหลังเดินหนี และเลือดไม่ฟื้น
      { b = await near(); hitMon_(b, 5, 0, 0, T, 0); const y = z === "B" ? d.y1 : d.y0, out = z === "B" ? 1 : -1, hh = b.hp; let away = 0; step(420, i => { put(d.x, y + (i % 60 < 30 ? 0 : out * 1.4)); if (b.state !== "chase") away++; }); ok("keeps fighting at the edge " + z, !away && b.hp === hh, [away, hh - b.hp]); }
      // รางวัล
      for (const first of [true, false]) { b = await near(); save.bag.gems = {}; const g = save.gold, k = e().kills[z]; b.armor = 0; b.phase = 2; b.hp = 1; hitMon_(b, 99, 0, 0, T, 0); const dg = save.gold - g; ok(`${first ? "first" : "repeat"} reward ${z}`, dg === (first ? 80 : 30) && (first ? save.bag.gems[K.gem] === 1 : true) && e().mini[z] === true && e().kills[z] === k + 1, [dg, save.bag.gems]); ok("drops 3 materials " + z, X.coins.filter(c => c.it && c.it.mat).length === 3); X.coins = []; const real = performance.now; await sleep(950); await skip(); }
    }
    // หลบได้จริง: กระโดดทับเดินออกข้าง · ลอยอยู่ตีไม่โดน
    { const d = zone("A").den; await go(d.x + 3, d.y); X.mons = X.mons.filter(m => m.mini && m.stage === "A"); const b = X.mons[0]; step(2); b.turn = 0; b.cool = 0; step(1); const lock = b.act && b.act.id === "leap"; X.invulnUntil = 0; EX_STICK.x = 1; EX_STICK.y = 0; let air = 0, hitAir = 0; const hp = e().hp, bh = b.hp; step(110, () => { if (airborne_(b)) { air++; X.p.pendingHit = { at: 0, until: T + 80, face: "right", hit: new Set() }; if (targetable_(b)) hitAir++; } }); EX_STICK.x = EX_STICK.y = 0; ok("leap can be dodged by walking", lock && e().hp === hp, [lock, hp - e().hp]); ok("cannot be hit in the air", air > 20 && !hitAir, [air, hitAir]); }
    // ราชาสไลม์
    const king = async (awake = true) => { await go(203, 23); const k = king_(); if (awake && k) { k.awake = true; k.state = "chase"; k.cool = 1e9; k.index = 0; step(1); } return k; };
    let k = await king(false); step(1); ok("king wakes with a line", k.awake && !$("dialog").classList.contains("hidden") && X.busy); await skip(); await sleep(1700); await skip(); ok("fight starts after the banner", !X.busy && BGM.want === "boss", [X.busy, BGM.want]); step(2); ok("boss bar replaces the quest box", !$("ex-king").classList.contains("hidden") && getComputedStyle($("ex-quest")).display === "none");
    ok("king HP is 70 hits", k.maxHp === swordDmg_(foeAtk_()) * 70); k.cool = 1e9;
    for (let p = 1; p <= 3; p++) { X.mons = X.mons.filter(m => !m.minion); k.armor = 0; hitMon_(k, Math.ceil(k.maxHp * 0.251), 0, 0, T, 0); step(1); ok("armour + split " + p, k.phase === p && k.armor === 2 && X.mons.filter(m => m.minion).length === 3, [k.phase, k.armor, X.mons.length]); const h = k.hp; hitMon_(k, 50, 0, 0, T, 0); ok("sword bounces off armour " + p, k.hp === h); }
    { const kA = e().kills.A, n = (X.respawns || []).length; hitMon_(X.mons.find(m => m.minion), 9999, 0, 0, T, 0); ok("minions do not count or respawn", e().kills.A === kA && (X.respawns || []).length === n); }
    ok("skill aims at the armoured king first", skillTarget_({ type: "freeze", range: 6, radius: 2 }) === k); put(198, 22); step(60); ok("king waits a moment", k.awake); step(140); ok("leaving resets the king", !k.awake && k.hp === k.maxHp && !k.armor && !X.mons.some(m => m.minion && !m.dead) && $("ex-king").classList.contains("hidden") && BGM.want === "field", [k.awake, k.hp / k.maxHp, BGM.want]);
    // เดินเข้าจากทางซ้ายแล้วยืนตีตรงขอบลาน: ราชาไม่สลับไปมา · ออกไปแล้วกลับมา ไม่เปิดตัวซ้ำ
    { step(1); put(203, 22); step(2); ok("king wakes again without the intro", k.awake && !X.busy && $("dialog").classList.contains("hidden")); k = await king(); k.cool = 0; let away = 0, fired = 0, last = null; step(900, i => { put(i % 40 < 20 ? 201.6 : 200.6, 21); if (k.state !== "chase") away++; if (k.act !== last) { last = k.act; if (last) fired++; } }); ok("king keeps fighting at the entrance", !away && fired >= 3, [away, fired]); }
    // คลื่น: ช่องเขียวปลอดภัย นอกช่องโดน
    for (const safe of [true, false]) { k = await king(); k.turn = 3; k.cool = 0; k.fx = 206; k.fy = 21; put(206, 24); step(1); const A = k.act; ok("wave starts", A && A.id === "wave"); const a = A.gap + (safe ? 0 : Math.PI / 2), [kx, ky] = footPx_(k.fx, k.fy); let hx = kx + Math.cos(a) * 44, hy = ky + Math.sin(a) * 44 * EL_Y; X.invulnUntil = 1e15; let hit = false; step(170, () => { k.cool = 1e9; if ((X.foeWaves || []).some(w => w.hit)) hit = true; X.invulnUntil = !hit && X.foeWaves && X.foeWaves.length ? 0 : 1e15; put((hx - 8) / 16, (hy - FOOT_DY) / 16); }); ok(safe ? "green gap is safe" : "red part hits", safe ? !hit && e().hp === effMaxHp() : hit && e().hp < effMaxHp(), effMaxHp() - e().hp); }
    // ท่าทั้งหมด + อยู่ในลาน
    k = await king(); k.cool = 0; const acts = new Set(); let out = 0; step(2200, () => { if (k.act) acts.add(k.act.id); if (!inZone_(k.zone, k.x, k.y)) out++; }); ok("king uses every move inside the arena", ["wave", "leap", "shots"].every(a => acts.has(a)) && !out, [[...acts], out]);
    // แพ้ → กลับหมู่บ้าน · สู้ใหม่ได้
    k = await king(); X.invulnUntil = 0; e().hp = 1; foeHit_(k, 1.9, 0, 0, T); await sleep(500); await skip(); ok("losing sends you home and the king stays", X.mapId === "village" && !e().bossDone && e().hp === effMaxHp());
    // ชนะครั้งแรก
    k = await king(); save.bag.gems = {}; const bk = save.stats.bossKills; e().hp = effMaxHp(); k.phase = 3; k.armor = 0; k.hp = 1; const kE = e().kills.E; hitMon_(k, 99, 0, 0, T, 0); ok("win is recorded like the old boss", e().bossDone && save.bosses.w1.clears === 1 && save.bosses.w1.stars === 3 && save.stats.bossKills === bk + 1 && e().kills.E === kE, save.bosses.w1);
    ok("forest gate opens", tileAt_(210, 21) === ":" && !blocked_(210, 22)); ok("tier 2 gem", GEM_COLORS.some(c => save.bag.gems[c + "2"] === 1), save.bag.gems); ok("king pays the old gold", Math.abs(X.coins.filter(c => c.gold).reduce((s, c) => s + c.gold, 0) - 80 * rewardMul() * gemGoldMul_()) <= 1, X.coins.filter(c => c.gold).map(c => c.gold)); await sleep(1700); await skip(); ok("bar is gone after winning", (step(1), $("ex-king").classList.contains("hidden")));
    await go(203, 23); ok("king does not return", !king_()); ok("no error logged", !localStorage.getItem("mq2_last_error"), localStorage.getItem("mq2_last_error"));
  } catch (err) { bad.push("CRASH " + err.stack); } finally { performance.now = P0; EX_STICK.x = EX_STICK.y = 0; Object.keys(save).forEach(q => delete save[q]); Object.assign(save, JSON.parse(keep)); X.coins = []; await skip(); persist(); await loadMap_("field", 22, 14, "right"); X.busy = false; }
  return JSON.stringify({ pass: Object.keys(R).length - bad.length, bad });
})()
