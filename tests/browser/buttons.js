// ปุ่มโจมตีกับปุ่มแอคชันต้องแยกกัน + แตะกล่องชื่อเปลี่ยนตัวละครได้ (รันใน console หลังเข้าเกม)
(async () => {
  const bad = [], ok = (n, c, v) => { if (!c) bad.push(n + (v === undefined ? "" : " " + JSON.stringify(v))); }, sleep = ms => new Promise(r => setTimeout(r, ms)), keep = save.avatar;
  const skip = async () => { let n = 0; while (!$("dialog").classList.contains("hidden") && n < 300) { advanceDialog(); advanceDialog(); await sleep(10); n++; } };
  const tap = id => $(id).dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true })), up = id => $(id).dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
  const key = c => { document.dispatchEvent(new KeyboardEvent("keydown", { code: c, key: c, bubbles: true })); document.dispatchEvent(new KeyboardEvent("keyup", { code: c, key: c, bubbles: true })); };
  const at = async (x, y, d) => { await loadMap_("field", x, y, d); X.busy = false; X.mons = []; X.p.pendingHit = null; X.p.nextSwing = 0; X.nextAmbushAt = Infinity; };
  await skip();   // เซฟใหม่มีบทพูดต้อนรับเปิดค้างอยู่
  try {
    const M = EXPLORE_MAPS.field, spots = [], add = (x, y, n) => { if (!["R", "G", "T"].includes(tileOf(x, y + 1)) ) spots.push([x, y, n]); }, tileOf = (x, y) => (M.rows[y] || "")[x];
    M.signs.slice(0, 3).forEach(s => add(s.x, s.y, "sign")); FIELD_OBJS.slice(0, 2).forEach(o => add(o.x, o.y, "banner")); ok("found things to press", spots.length >= 3, spots);
    for (const [x, y, n] of spots) {
      await at(x, y + 1, "up"); if (blocked_(x, y + 1)) continue; X.actAt = 0; updateActButton_(performance.now()); ok(n + " lights the action button", $("ex-act").classList.contains("on"), [x, y]);
      tap("ex-a"); await sleep(20); ok(n + " sword button only attacks", $("dialog").classList.contains("hidden") && !!X.p.pendingHit && X.attackHeld, [x, y]); up("ex-a"); ok("sword button releases", !X.attackHeld);
      X.p.pendingHit = null; X.p.nextSwing = 0; key("Space"); await sleep(20); ok(n + " Space only attacks", $("dialog").classList.contains("hidden") && !!X.p.pendingHit, [x, y]);
      X.p.pendingHit = null; tap("ex-act"); await sleep(20); ok(n + " action button reads", !$("dialog").classList.contains("hidden") && !X.p.pendingHit, [x, y]); await skip(); await sleep(30);
      key("KeyE"); await sleep(20); ok(n + " E reads", !$("dialog").classList.contains("hidden")); await skip(); await sleep(30);
    }
    await at(22, 14, "down"); X.actAt = 0; updateActButton_(performance.now()); ok("action button dim in the open", !$("ex-act").classList.contains("on"));
    // กล่องชื่อ → การ์ดตัวละคร
    save.avatar = "warrior"; updateExHud_(); const hp = save.explore.hp, pos = [X.p.fx, X.p.fy], map = X; $("ex-name").click(); const open = !$("ex-menu").classList.contains("hidden"); ok("card opens and pauses", open && X.busy && $("card-avatars").children.length === AVATARS.length);
    const i = AVATARS.indexOf("mage"); $("card-avatars").children[i].click(); ok("hero changed in place", save.avatar === "mage" && $("card-avatars").children[i].className === "sel" && X === map && save.explore.hp === hp, save.avatar); closeExMenu(); updateSkillButton_(performance.now()); ok("game goes on with the new skill", !X.busy && $("ex-skill").dataset.icon === heroKit_("mage").skill.icon && X.p.fx === pos[0]);
    X.busy = true; $("ex-name").click(); ok("no card during a dialog", $("ex-menu").classList.contains("hidden")); X.busy = false;
  } catch (e) { bad.push("CRASH " + e.stack); } finally { save.avatar = keep; persist(); updateExHud_(); }
  return JSON.stringify({ pass: !bad.length, bad });
})()
