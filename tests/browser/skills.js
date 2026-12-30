// ทดสอบในเบราว์เซอร์: โจมตีปกติและสกิลของทั้ง 12 ตัว + จุดเสี่ยง (ประตู/กำแพง/หยุดเวลา/เกราะ)
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const skipDlg = async () => { let n = 0; while (!$("dialog").classList.contains("hidden") && n < 200) { advanceDialog(); advanceDialog(); await sleep(40); n++; } };
  let T; const R = {}, fails = [], ok = (n, v, info) => { if (!v) fails.push(n + (info === undefined ? "" : " " + JSON.stringify(info))); };
  const step = n => { for (let i = 0; i < n && X; i++) { T += 16; updatePlayer_(T, 16); updateCombat_(T, 16); updateNpcs_(T); } };
  if (!save) { continueLast(); await sleep(600); await skipDlg(); }
  enterExplore(); await sleep(800); await skipDlg();
  const old = { avatar: save.avatar, open: { ...save.explore.open }, kills: { ...save.explore.kills } };
  X.running = false; await sleep(50);                                    // หยุดลูปจริง เดินเฟรมเองทั้งหมด
  const reset = (x = 18, y = 15) => { loadMap_("field", x, y, "right"); X.busy = false; X.mons = []; X.nextAmbushAt = Infinity; X.invulnUntil = 1e15; X.p._face = "right"; T = performance.now(); step(1); };
  const put = (dx, dy, tier = 1, armor = 0) => { const m = spawnTestMon_(tier); m.fx = X.p.fx + dx; m.fy = X.p.fy + dy; m.pauseUntil = 1e15; m.armor = m.armorMax = armor; m.hp = m.maxHp = 100000; return m; };
  const lost = m => m.maxHp - m.hp;

  for (const k of HERO_KEYS) {
    save.avatar = k; const kit = heroKit_(k), shot = kit.attack.type === "shot";
    reset(); const m = put(shot ? 3 : 1.4, 0), back = put(-1.4, 0);
    swing_(T); step(1); const early = lost(m); step(shot ? 60 : 30);
    R[k] = { hit: lost(m) }; ok(k + " attack hits front", lost(m) === attackDmg_(kit, effAtk()), lost(m)); ok(k + " not before the strike frame", early === 0); ok(k + " not behind", lost(back) === 0);
    // สกิล: ทำลายเกราะตามระดับ และแรงตามระดับ
    for (const lv of [0, 2]) {
      reset(); const a = put(2, 0, 1, 2); castSkill_(kit, lv, a, T); step(80);
      const want = Math.max(0, 2 - SKILL_LEVELS[lv].armor - (kit.skill.extraArmor || 0));
      ok(`${k} skill lv${lv} armor`, a.armor === want, { got: a.armor, want }); ok(`${k} skill lv${lv} damage`, lost(a) > 0 || a.armor > 0, lost(a)); R[k]["s" + lv] = lost(a);
    }
  }
  // ลูกธนูไม่ทะลุประตูหินที่ยังปิด และไม่โดนมอนในทุ่งถัดไป
  save.avatar = "archer"; save.explore.open.gA = false; reset(39, 22);
  let far = put(4, 0); far.zone = X.m.zones[1]; swing_(T); step(80); ok("arrow stops at closed gate", lost(far) === 0 && !X.shots.length);
  // นินจาพุ่งไม่ทะลุประตู
  save.avatar = "ninja"; reset(39, 22); far = put(3, 0); castSkill_(heroKit_("ninja"), 0, far, T); ok("dash stops at closed gate", X.p.fx < 41, X.p.fx);
  // แช่แข็ง: ขยับไม่ได้ ชนไม่เจ็บ แล้วหายเอง · หยุดเวลาเมื่อเปิดหน้าต่าง
  save.avatar = "mage_b"; reset(); let m = put(2, 0); m.pauseUntil = 0; castSkill_(heroKit_("mage_b"), 0, m, T); const fx0 = m.fx; step(60);
  ok("frozen does not move", Math.abs(m.fx - fx0) < 0.01); const left0 = m.frozenUntil - T; X.busy = true; step(300); X.busy = false; step(1); ok("freeze pauses with modal", Math.abs(m.frozenUntil - T - left0) < 60, [left0, m.frozenUntil - T]);
  X.invulnUntil = 0; m.fx = X.p.fx; m.fy = X.p.fy; const hp0 = save.explore.hp; step(2); ok("frozen does not hurt", save.explore.hp === hp0); X.invulnUntil = 1e15; step(250); ok("thaws", !(m.frozenUntil > T));
  // ดาวตกไม่ตกระหว่างเปิดหน้าต่าง
  save.avatar = "mage"; reset(); m = put(3, 0); castSkill_(heroKit_("mage"), 0, m, T); step(2); X.busy = true; step(100); ok("meteor waits for modal", lost(m) === 0); X.busy = false; step(40); ok("meteor lands", lost(m) > 0);
  // ไฟเผาต่อเนื่อง 4 ครั้ง
  save.avatar = "warrior_r"; reset(); m = put(2, 0); castSkill_(heroKit_("warrior_r"), 1, m, T); const h1 = lost(m); step(150); ok("burn ticks", lost(m) > h1 * 1.2, [h1, lost(m)]);
  // เจ้าหญิงฟื้น HP · เจ้าชายได้โล่
  save.avatar = "princess"; reset(); save.explore.hp = 10; castSkill_(heroKit_("princess"), 0, put(1, 0), T); ok("princess heals", save.explore.hp > 10); save.explore.hp = effMaxHp();
  save.avatar = "prince"; reset(); X.defShield = false; castSkill_(heroKit_("prince"), 0, put(1, 0), T); ok("prince shield", X.defShield === true);
  // เหรียญจากมอนที่ตายเพราะสกิล (หลังปิดโจทย์) ต้องเก็บได้ทันที ไม่รอเท่าเวลาทำโจทย์
  save.avatar = "warrior"; reset(); m = put(1, 0); m.hp = 1; X.busy = true; step(600); X.busy = false; const t0 = T; X.busyAt = X.busyAt || T; killMon_(m, T + 1); T += 1; step(1); ok("coins from skill kills are fresh", X.coins.every(c => c.t0 <= T), X.coins.map(c => c.t0 - t0));
  // ระดับความยาก + ชุดที่ซื้อ
  save.avatar = "prince"; ok("outfit recolors", heroRow_("prince", "green") !== heroRow_("prince", null) && heroRow_("prince", "green").getContext("2d").getImageData(0, 0, 64, 48).data.join() !== heroRow_("prince", null).getContext("2d").getImageData(0, 0, 64, 48).data.join());
  await skipDlg();
  save.avatar = old.avatar; save.explore.open = old.open; save.explore.kills = old.kills; save.explore.hp = effMaxHp(); persist(); X.mons = []; X.invulnUntil = 0; loadMap_("village", 19, 12, "down"); X.last = performance.now(); if (!X.running) { X.running = true; requestAnimationFrame(exLoop_); }
  const result = { pass: !fails.length, fails, R }; console.log("skills", JSON.stringify(result)); return result;
})();
