// ทดสอบในเบราว์เซอร์: มอนชนิดที่ 2 และมินิบอสของป่า (ใช้เซฟล่าสุด · เซฟเดิมถูกคืนหลังจบ)
// - ทุกท่ามีช่วงง้าง ยืนเฉย ๆ โดน เดินหลบแล้วไม่โดน · โล่กันได้ · เปิดหน้าต่างแล้วหยุดเวลา
// - มินิบอสกางเกราะที่ 2/3 และ 1/3 · ออกจากรังแล้วฟื้นเต็ม · ชนะครั้งแรก 120 ครั้งต่อไป 30 · มอนธรรมดาไม่เข้าเขตสงบ
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), dlgOpen = () => !$("dialog").classList.contains("hidden");
  const skipDlg = async () => { let n = 0; while (dlgOpen() && n < 200) { advanceDialog(); advanceDialog(); await sleep(15); n++; } };
  let T; const step = n => { for (let i = 0; i < n && X; i++) { T += 16; updatePlayer_(T, 16); updateCombat_(T, 16); } };
  const go = (x, y) => { loadMap_("forest", x, y, "down"); X.busy = false; X.nextAmbushAt = Infinity; T = performance.now(); X.invulnUntil = 0; X.defShield = false; };
  if (!save) { continueLast(); await sleep(600); await skipDlg(); }
  const backup = JSON.stringify(save); await enterExplore(); await sleep(400); await skipDlg();
  const e = save.explore, r = {}; Object.assign(e.forest, { visited: true, news: true, mini: {}, folk: {}, seals: { F: 1, G: 1, H: 1, I: 1 }, rest: "" }); FOREST_ZONES.forEach(z => e.kills[z] = 9); Object.keys(FOREST_ZONES).length;
  const loop = document.getElementById("screen-explore"); X.running = false; await sleep(80);
  const AT = { F: [30, 23], G: [30, 70], H: [100, 28], I: [100, 74] };
  const alone = (z, k) => { go(...AT[z]); X.running = false; const m = X.mons.find(m => m.tiny === "fm" + z + k); X.mons = [m]; m.fx = X.p.fx + 1.7; m.fy = X.p.fy; m.x = Math.round(m.fx); m.y = X.p.y; m.hx = m.x; m.hy = m.y; initMon_(m, 0); m.armor = 0; m.state = "chase"; m.angryUntil = 1e15; m.pauseUntil = 0; return m; };
  for (const z of FOREST_ZONES) {
    e.hp = effMaxHp(); let m = alone(z, 2); m.cool = 0; let warn = 0, hitAt = 0; const h0 = e.hp; for (let i = 0; i < 160 && e.hp === h0; i++) { step(1); if (m.act && !m.act.fired) { warn++; X.invulnUntil = m.act.ms < FOE[m.tiny].wind - 20 ? 1e15 : 0; } }
    r["hit" + z] = e.hp < h0; r["warn" + z] = warn * 16 >= 550;
    // หลบ: เริ่มง้างแล้วเดินออกข้าง
    m = alone(z, 2); m.cool = 0; X.invulnUntil = 0; e.hp = effMaxHp(); step(1); const lock = !!m.act; if (z === "F") EX_STICK.x = -1; else EX_STICK.y = 1; let g = 0; while (m.act && g++ < 200) { step(1); } EX_STICK.x = EX_STICK.y = 0; r["dodge" + z] = lock && e.hp === effMaxHp();
    m = alone(z, 2); m.cool = 0; step(4); const ms = m.act && m.act.ms; X.busy = true; T += 5000; for (let i = 0; i < 20; i++) { T += 16; updateCombat_(T, 16); } r["pause" + z] = m.act && m.act.ms === ms; X.busy = false;
  }
  { const m = alone("H", 2); X.defShield = true; e.hp = effMaxHp(); X.foeShots = [{ m, mul: 1, kind: "tag", x: X.p.fx * 16 + 8, y: X.p.fy * 16 + 12, dx: 1, dy: 0, left: 50 }]; m.cool = 1e9; m.pauseUntil = 1e15; m.fx += 5; updateFoeShots_(T, 0.016); r.shield = e.hp === effMaxHp() && !X.defShield && !X.foeShots.length; }
  // เขตสงบ
  { const m = alone("G", ""); X.p.fx = 40; X.p.fy = 73.5; X.p.x = 40; X.p.y = 73; m.fx = 40; m.fy = 70; m.x = 40; m.y = 70; m.hx = 40; m.hy = 70; let bad = false; X.invulnUntil = 1e15; for (let i = 0; i < 300; i++) { step(1); if (quietAt_(m.x, m.y)) bad = true; } r.quiet = !bad && m.state !== "chase"; }
  // มินิบอส
  for (const z of FOREST_ZONES) {
    const d = EXPLORE_MAPS.forest.zones.find(q => q.id === z).den, near = () => { go(d.x - 3, d.y); X.running = false; X.mons = X.mons.filter(m => m.mini && m.stage === z); X.invulnUntil = 1e15; step(3); return X.mons[0]; };
    let b = near(); r["mini" + z] = !!b && b.state === "chase" && b.maxHp === swordDmg_(foeAtk_()) * 30;
    hitMon_(b, Math.ceil(b.maxHp * 0.34), X.p.fx, X.p.fy, T, 0); step(1); const a1 = b.armor === 2, h = b.hp; hitMon_(b, 10, X.p.fx, X.p.fy, T, 0); const held = b.hp === h; hitMon_(b, 1, X.p.fx, X.p.fy, T, 2); hitMon_(b, Math.ceil(b.maxHp * 0.34), X.p.fx, X.p.fy, T, 0); step(1); r["armor" + z] = a1 && held && b.armor === 2;
    let acts = new Set(); X.invulnUntil = 1e15; for (let i = 0; i < 900; i++) { step(1); if (b.act) acts.add(b.act.id); } r["acts" + z] = FOE["mb" + z].acts.every(a => acts.has(a)); r["inDen" + z] = inZone_(b.zone, b.x, b.y);
    X.p.fx = 72; X.p.fy = 55; X.p.x = 72; X.p.y = 55; step(400); r["heal" + z] = b.hp === b.maxHp && b.armor === 0;
    b = near(); let g = save.gold; b.armor = 0; hitMon_(b, 1e9, X.p.fx, X.p.fy, T, 9); r["win" + z] = e.forest.mini[z] === true && save.gold === g + 120; await sleep(950); await skipDlg(); await sleep(60); await skipDlg();
    b = near(); g = save.gold; b.armor = 0; hitMon_(b, 1e9, X.p.fx, X.p.fy, T, 9); r["again" + z] = save.gold === g + 30 && !(X.respawns || []).length; await sleep(950); await skipDlg(); await sleep(60); await skipDlg();
  }
  const book = Object.keys(save.book || {}); r.book = FOREST_ZONES.every(z => book.includes(FOE["mb" + z].name)); openBook_(true); r.bookUi = $("ex-menu-body").textContent.includes("ราชาเห็ดหมวกใหญ่"); closeExMenu();
  save = JSON.parse(backup); persist(); loadMap_(save.explore.map, save.explore.x, save.explore.y, "down"); showExplore_();
  const fail = Object.keys(r).filter(k => !r[k]), result = { fail, pass: !fail.length, checks: Object.keys(r).length, err: localStorage.getItem("mq2_last_error") }; console.log("foes", JSON.stringify(result)); return result;
})();
