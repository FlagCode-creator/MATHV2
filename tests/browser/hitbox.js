// ทดสอบในเบราว์เซอร์: ระยะโดนตรงกับภาพ · สกิลที่กดได้ต้องโดน · มอนไม่ซ้อนกัน/ไม่ทับผู้เล่น · หันระหว่างฟัน · กระเด็นข้ามช่อง
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), fail = [], ok = (n, v, i) => { if (!v) fail.push(n + (i === undefined ? "" : " " + JSON.stringify(i))); };
  if (!save) { continueLast(); await sleep(600); }
  enterExplore(); await sleep(800);
  const oldSave = JSON.stringify(save), real = performance.now.bind(performance); let T = real() + 50, checks = 0;
  const persist0 = window.persist; window.persist = () => {};
  X.running = false; await sleep(50); loadMap_("field", 16, 12, "right"); performance.now = () => T;
  const step = (n, f) => { for (let i = 0; i < n; i++) { T += 16; if (f) f(i); updatePlayer_(T, 16); updateCombat_(T, 16); } };
  const reset = (k = "warrior") => { save.avatar = k; save.explore.hp = 9999; EX_KEYS.clear(); Object.assign(X, { mons: [], coins: [], shots: [], foeShots: [], later: [], rings: [], stopUntil: 0, nextAmbushAt: Infinity, invulnUntil: 1e15, busy: false }); Object.assign(X.p, { fx: 16, fy: 12, x: 16, y: 12, vx: 0, vy: 0, dir: "right", _face: "right", swingUntil: 0, nextSwing: 0, pendingHit: null }); };
  const put = (dx, dy) => { const m = spawnTestMon_(1); m.fx = 16 + dx; m.fy = 12 + dy; m.x = m.hx = Math.round(m.fx); m.y = m.hy = Math.round(m.fy); m.hp = m.maxHp = 9e5; m.pauseUntil = 1e15; return m; };
  const hurt = m => m.hp < m.maxHp, ck = (n, v, i) => { checks++; ok(n, v, i); };
  try {
    for (const k of HERO_KEYS) {   // เป้าที่สกิลเลือกได้ ต้องโดนเสมอ
      const kit = heroKit_(k); for (let a = 0; a < 360; a += 45) for (let r = 0.5; r <= kit.skill.range + 1; r += 0.5) {
        reset(k); const m = put(Math.cos(a * Math.PI / 180) * r, Math.sin(a * Math.PI / 180) * r * 0.8); if (!skillTarget_(kit.skill)) continue; castSkill_(kit, 1, m, T); step(90); ck(`${k} skill lands`, hurt(m), [a, r]); } }
    reset(); let m = put(-1.1, -0.4); X.p.dir = "up"; swing_(T); step(30); ck("turns to a monster beside the hero", hurt(m) && X.p._face === "left");
    reset(); m = put(-1.3, 0); EX_KEYS.add("right"); step(1); X.p.fx = 16; swing_(T); ck("keeps facing while a direction is held", X.p.swingFace === "right");
    reset("archer"); m = put(0, -3); X.p.dir = "up"; swing_(T); step(60); ck("arrow reaches straight up", hurt(m));
    reset(); const box = heroKit_("warrior").attack.box, b = () => monBody_(m)[0]; m = put(0, 0); m.fx = 16 + (box.x1 + b() - 2) / 16; swing_(T); step(30); ck("blade tip hits", hurt(m));
    reset(); m = put(0, 0); m.fx = 16 + (box.x1 + b() + 3) / 16; swing_(T); step(30); ck("just past the tip misses", !hurt(m));
    reset(); const ms = [put(3, 0), put(3.4, 0.3), put(3, -0.5), put(4, 0)]; ms.forEach(q => { q.pauseUntil = 0; q.state = "chase"; q.angryUntil = 1e15; }); step(300);
    let near = 1e9; ms.forEach(p => ms.forEach(q => { if (p !== q) near = Math.min(near, Math.hypot(p.fx - q.fx, p.fy - q.fy) * 16); })); ck("monsters do not stack", near > 6, near);
    ck("monsters stop at the hero", ms.every(q => Math.hypot(q.fx - X.p.fx, q.fy - X.p.fy) * 16 > 5), ms.map(q => Math.hypot(q.fx - X.p.fx, q.fy - X.p.fy) * 16));
    X.invulnUntil = 0; X.defShield = false; const hp = save.explore.hp; step(12); ck("touching monster still hurts", save.explore.hp < hp);
    reset(); m = put(1.2, 0); m.pauseUntil = 0; m.state = "return"; swing_(T); step(20); ck("hitting a leaving monster brings it back", m.state === "chase", m.state);
    reset(); m = put(4, 0); castSkill_(heroKit_("warrior"), 1, m, T); let front = 0; for (let i = 0; i < 90 && !hurt(m); i++) { if (X.shots[0]) front = X.shots[0].x + 1; step(1); } const gap = m.fx * 16 + 8 - b() - front; ck("sword wave touches before it hits", hurt(m) && gap < 5, gap);
    let through = 0, dashes = 0; for (let y = 3; y < 21; y += 2) for (let x = 9; x < 100; x += 4) { if (blocked_(x, y)) continue; for (let a = 0; a < 360; a += 45) {   // พุ่งเงาต้องไปถึงตัวจริง ไม่ตีข้ามกำแพง
      const tx = Math.round(x + Math.cos(a * Math.PI / 180) * 4), ty = Math.round(y + Math.sin(a * Math.PI / 180) * 4), z = X.m.zones.find(q => inZone_(q, x, y)); if (!z || !inZone_(z, tx, ty) || blocked_(tx, ty)) continue;
      reset("ninja"); Object.assign(X.p, { fx: x, fy: y, x, y }); m = put(tx - 16, ty - 12); m.zone = z; if (!skillTarget_(heroKit_("ninja").skill)) continue; castSkill_(heroKit_("ninja"), 1, m, T); dashes++; if (!hurt(m) || Math.hypot(m.fx - X.p.fx, m.fy - X.p.fy) * 16 > b() + 28) through++; } }
    ck("dash reaches everything it hits", dashes > 200 && !through, [dashes, through]);
    reset(); m = put(3, 0); m.zone = X.m.zones[1]; ck("skills ignore other fields", !skillTarget_({ type: "meteor", range: 7 }));
    reset(); X.p.fx = 16.4; step(1); hurtPlayer_(0, X.p.fx - 1, X.p.fy, T); step(2); ck("knockback updates the saved tile", X.p.x === 17 && save.explore.x === 17, [X.p.x, save.explore.x]);
  } catch (e) { fail.push("ERR " + e.message); }
  performance.now = real; window.persist = persist0; save = JSON.parse(oldSave); persist(); EX_KEYS.clear(); X.mons = []; loadMap_("village", 19, 12, "down"); X.last = performance.now(); if (!X.running) { X.running = true; requestAnimationFrame(exLoop_); }
  const result = { pass: !fail.length, fail: fail.slice(0, 10), checks }; console.log("hitbox", JSON.stringify(result)); return result;
})();
