// กติกาทางเดินปลอดภัย + ท่าหันหน้า/หันหลัง (รันใน console หลังเข้าเกม)
(async () => {
  const bad = [], ok = (n, c, v) => { if (!c) bad.push(n + (v === undefined ? "" : " " + JSON.stringify(v))); }, real = performance.now.bind(performance), backup = JSON.stringify(save); let T = real() + 1e5;
  const step = n => { for (let i = 0; i < n; i++) { T += 16; updateCombat_(T, 16); } };
  try {
    X.running = false; await new Promise(r => setTimeout(r, 60)); performance.now = () => T;
    const go = (x, y, mx, my) => { loadMap_("field", x, y, "down"); X.running = false; X.busy = false; X.nextAmbushAt = Infinity; save.explore.hp = effMaxHp(); step(1); const m = X.mons.find(m => m.zone.id === "A" && !m.mini && !m.night); X.mons = [m]; m.fx = m.x = m.hx = mx; m.fy = m.y = m.hy = my; m.armor = 0; m.state = "wander"; m.pauseUntil = 0; X.invulnUntil = 0; return m; };
    let m = go(12, 21, 12, 19); step(300); ok("no chase while on the path", m.state !== "chase" && save.explore.hp === effMaxHp(), m.state); ok("monster stays off the path", !onRoad_(m.x, m.y), [m.x, m.y]);
    hitMon_(m, 1, X.p.fx, X.p.fy, T); step(1); ok("a hit monster chases onto the path", m.state === "chase"); const y0 = m.fy; step(60); ok("and comes closer", m.fy > y0 - 1);
    m = go(18, 14, 20, 14); step(3); ok("notices off the path", m.state === "chase"); ok("waits a moment first", m.pauseUntil - T > 300, m.pauseUntil - T); const x0 = m.fx; step(15); ok("still waiting", Math.abs(m.fx - x0) < 0.05);
    step(200); ok("touches the hero once", save.explore.hp < effMaxHp()); const hp = save.explore.hp; X.invulnUntil = 0; step(60); ok("backs off after touching", save.explore.hp === hp && m.state !== "chase", m.state); step(400); ok("comes back later", save.explore.hp < hp || m.state === "chase", m.state);
    // ภาพตัวละคร: เดินลง = หันหน้า · เดินขึ้น = หันหลัง · ฟัน = หันข้างเสมอ
    const c = document.createElement("canvas").getContext("2d"), used = [], keep = heroRow_; heroRow_ = (a, o, v = 0) => { used.push(v); return keep(a, o, v); };
    const see = (dir, ent) => { used.length = 0; ok("draws " + dir, drawHeroSprite_(c, dir, 5, 5, 0, 0, Object.assign({ moving: true }, ent), T)); return used[0]; };
    try { ok("down front", see("down") === 1); ok("up back", see("up") === 2); ok("side", see("left") === 0 && see("right") === 0); ok("swing side", see("up", { swingAt: T - 50, swingUntil: T + 200, swingHit: 100, swingFace: "left" }) === 0); }
    finally { heroRow_ = keep; }
    for (const a of AVATARS) for (const o of [null, "gold"]) for (const v of [1, 2]) { const r = heroRow_(a, o, v), d = r.getContext("2d").getImageData(0, 0, 25 * 64, 48).data; for (let k = 0; k < 25; k++) { if (k > 13 && k < 24) continue; let n = 0; for (let y = 0; y < 48; y++) for (let x = 0; x < 64; x++) if (d[(y * 1600 + k * 64 + x) * 4 + 3]) n++; if (n < 150) bad.push("empty frame " + a + " " + v + " " + k); } }
  } catch (e) { bad.push("CRASH " + e.stack); } finally { performance.now = real; save = JSON.parse(backup); persist(); loadMap_("village", 10, 12, "down"); showExplore_(); }
  return JSON.stringify({ pass: !bad.length, bad });
})()
