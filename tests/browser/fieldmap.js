// ทุ่งหญ้าผืนใหญ่: หีบโจทย์ 5 ใบเปิดได้จริงด้วยการแตะแป้นเลข · เดินทางหลักจากทางเข้าถึงลานบอสโดยไม่โดนชน · เซฟเก่าเริ่มที่ทางเข้า (รันใน console หลังเข้าเกม)
(async () => {
  const bad = [], out = {}, ok = (n, c, v) => { if (!c) bad.push(n + (v === undefined ? "" : " " + JSON.stringify(v))); }, sleep = ms => new Promise(r => setTimeout(r, ms));
  const keep = JSON.stringify(save), ask0 = askTimed_, P0 = performance.now.bind(performance); let ans;
  const skip = async () => { let n = 0; while (!$("dialog").classList.contains("hidden") && n++ < 300) { advanceDialog(); advanceDialog(); await sleep(10); } };
  const until = async f => { for (let i = 0; i < 80 && !f(); i++) await sleep(50); return f(); }, tap = b => b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true }));
  try {
    askTimed_ = o => { ans = o.answer; return ask0(o); }; await skip(); save.explore.chests = {};
    for (const c of EXPLORE_MAPS.field.chests.filter(c => c.kind === "quiz")) {
      await loadMap_("field", c.x, c.y - 1, "down"); if (blocked_(c.x, c.y - 1)) await loadMap_("field", c.x - 1, c.y, "right"); X.running = false; X.busy = false; X.mons = []; X.nextAmbushAt = Infinity;
      const g = save.gold, h = save.items.time || 0; ans = null; interact_(); await until(() => !$("ex-menu").classList.contains("hidden")); $("ex-menu-body").querySelector("button").click(); await until(() => ans != null);
      const keys = [...$("pz-keys").querySelectorAll("button")]; if ($("pz-keys").classList.contains("choices")) tap(keys.find(b => b.textContent === String(ans))); else { for (const d of String(ans).replace("-", "−")) tap(keys.find(b => b.textContent === d)); $("pz-ok").click(); }
      ok("chest opens " + c.id, await until(() => save.explore.chests[c.id] === true) && tileAt_(c.x, c.y) === "C" && save.gold === g + 40 && save.items.time === h + 1, [save.gold - g]); await until(() => !$("dialog").classList.contains("hidden")); await skip();
      interact_(); await sleep(60); ok("opened chest stays quiet " + c.id, $("ex-menu").classList.contains("hidden")); await skip();
    }
    // เดินทางหลักทั้งเส้น (ประตูเปิดแล้ว)
    ["gA", "bridge", "gC", "gD", "gE"].forEach(g => save.explore.open[g] = true); await loadMap_("field", 1, 21, "right"); X.running = false; X.busy = false; X.nextAmbushAt = Infinity; X.invulnUntil = 0; let T = P0() + 1e5; performance.now = () => T;
    const prev = new Map([["1,21", null]]), q = [[1, 21]], path = []; let end = null; while (q.length && !end) { const [x, y] = q.shift(); if (x === 200) end = x + "," + y; for (const [a, b] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) { const k = (x + a) + "," + (y + b); if (!prev.has(k) && !blocked_(x + a, y + b) && [":", "="].includes(tileAt_(x + a, y + b))) { prev.set(k, x + "," + y); q.push([x + a, y + b]); } } }
    ok("main road is unbroken", !!end); for (let k = end; k; k = prev.get(k)) path.unshift(k.split(",").map(Number));
    let i = 1, secs = 0, hits = 0; while (i < path.length && secs < 90 && !X.busy) { const dx = path[i][0] - X.p.fx, dy = path[i][1] - X.p.fy, L = Math.hypot(dx, dy); if (L < 0.3) { i++; continue; } EX_STICK.x = dx / L; EX_STICK.y = dy / L; const hp = save.explore.hp; T += 16; secs += 0.016; updatePlayer_(T, 16); updateCombat_(T, 16); if (save.explore.hp < hp) hits++; }
    out.secs = +secs.toFixed(1); ok("walks to the king's gate untouched", i === path.length && !hits, [i, path.length, hits]);
    performance.now = P0; EX_STICK.x = EX_STICK.y = 0;
    // เซฟจากผืนเก่า
    const e = save.explore; Object.assign(e, { map: "field", x: 97, y: 5, px: 97.4, py: 5.2 }); delete e.fieldV; await enterExplore(); await sleep(300); X.running = false; ok("old save starts at the entrance with its progress", X.mapId === "field" && X.p.x === 1 && X.p.y === 21 && save.explore.open.gA && save.explore.chests.qA, [X.p.x, X.p.y]);
    ok("no error logged", !localStorage.getItem("mq2_last_error"));
  } catch (err) { bad.push("CRASH " + err.stack); } finally { performance.now = P0; askTimed_ = ask0; EX_STICK.x = EX_STICK.y = 0; Object.keys(save).forEach(k => delete save[k]); Object.assign(save, JSON.parse(keep)); await skip(); persist(); await loadMap_("village", 19, 12, "down"); X.busy = false; }
  return JSON.stringify({ pass: !bad.length, bad, out });
})()
