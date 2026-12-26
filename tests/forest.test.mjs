// แผนที่ป่า: เดินถึงทุกจุดที่ต้องไป · ของซ่อนซ่อนจริง · วัตถุไม่ทับกัน
import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "./load.mjs";

const c = load("js/explore-data.js", "js/puzzle-core.js", "js/forest-data.js", "tests/forest-exports.js"), F = c.fx;
const key = (x, y) => x + "," + y;
// ช่องที่วัตถุแข็งตั้งอยู่ (w = กว้างกี่ช่อง)
const solids = new Set(F.FOREST_OBJS.filter(o => o.solid).flatMap(o => Array.from({ length: o.w || 1 }, (_, i) => key(o.x + i, o.y))));
function reach(mapId, from, { open = [], shut = "", rocks = true } = {}) {
  const m = F.EXPLORE_MAPS[mapId], W = m.rows[0].length, H = m.rows.length, seen = new Set([key(...from)]), q = [from];
  const gate = (x, y) => Object.entries(m.gates || {}).find(([, g]) => g.cells.some(([a, b]) => a === x && b === y))?.[0];
  const hard = new Set([...(mapId === "forest" ? solids : []), ...(rocks ? F.SEEDS.filter(s => s.map === mapId && /bush|rock/.test(s.how)).map(s => key(s.x, s.y)) : [])]);
  const walk = (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    const t = m.rows[y][x]; if (shut.includes(t) || hard.has(key(x, y))) return false;
    if (t === "G" || t === "b") return open.includes(gate(x, y));
    return !F.TILE_BLOCK.has(t);
  };
  while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, k = key(X, Y); if (!seen.has(k) && walk(X, Y)) { seen.add(k); q.push([X, Y]); } } }
  return seen;
}
const near = (seen, x, y, w = 1) => { for (let i = -1; i <= w; i++) for (const dy of [-1, 0, 1]) if (seen.has(key(x + i, y + dy)) && (dy === 0 || (i >= 0 && i < w))) return true; return false; };

test("forest is 96x64 and only uses known tiles", () => {
  const rows = F.EXPLORE_MAPS.forest.rows; assert.equal(rows.length, 64); rows.forEach(r => assert.equal(r.length, 96));
  assert.match(rows.join(""), /^[T.,v:p~osqltG_]+$/);
  for (const m of Object.values(F.EXPLORE_MAPS)) m.rows.forEach(r => assert.equal(r.length, m.rows[0].length, m.name));
});

test("every zone, puzzle, sign and monster is reachable from the entrance with the boss gate shut", () => {
  const m = F.EXPLORE_MAPS.forest, seen = reach("forest", [1, 31]);
  for (const z of m.zones) for (const [x, y] of z.monsters) assert.ok(seen.has(key(x, y)), `monster ${z.id} ${x},${y}`);
  for (const o of F.FOREST_OBJS) assert.ok(o.solid ? near(seen, o.x, o.y, o.w) : seen.has(key(o.x, o.y)), `${o.k} ${o.x},${o.y}`);
  for (const s of m.signs) { assert.equal(m.rows[s.y][s.x], "s"); assert.ok(near(seen, s.x, s.y), `sign ${s.x},${s.y}`); }
  assert.ok(!seen.has(key(m.boss.x, m.boss.y)), "boss gate must hold");
  assert.ok(reach("forest", [1, 31], { open: ["gW2"] }).has(key(m.boss.x, m.boss.y)), "boss reachable once open");
  for (const w of m.warps) assert.ok(seen.has(key(w.x, w.y)), `warp ${w.x},${w.y}`);
});

test("zones have no walkable islands a monster could respawn on", () => {
  const m = F.EXPLORE_MAPS.forest, seen = reach("forest", [1, 31]);
  for (const z of m.zones) for (let y = z.y0; y <= z.y1; y++) for (let x = z.x0; x <= z.x1; x++)
    if (!F.TILE_BLOCK.has(m.rows[y][x]) && !solids.has(key(x, y)) && !F.SEEDS.some(s => s.map === "forest" && s.x === x && s.y === y)) assert.ok(seen.has(key(x, y)), `${z.id} island ${x},${y}`);
});

test("15 seeds: all reachable, tree seeds only through the passage, none on an object or path", () => {
  assert.equal(F.SEEDS.length, 15); assert.equal(new Set(F.SEEDS.map(s => s.id)).size, 15);
  assert.deepEqual(["forest", "field", "village"].map(m => F.SEEDS.filter(s => s.map === m).length), [8, 4, 3]);
  const start = { village: [19, 12], field: [1, 11], forest: [1, 31] }, all = { field: ["gA", "bridge", "gC", "gD", "gE"], forest: ["gW2"] };
  for (const s of F.SEEDS) {
    const m = F.EXPLORE_MAPS[s.map], t = m.rows[s.y][s.x], seen = reach(s.map, start[s.map], { open: all[s.map] }), noTree = reach(s.map, start[s.map], { open: all[s.map], shut: "t" });
    assert.ok(".,v".includes(t), `${s.id} sits on '${t}'`);
    assert.ok(/bush|rock/.test(s.how) ? near(seen, s.x, s.y) : seen.has(key(s.x, s.y)), `${s.id} unreachable`);
    assert.equal(noTree.has(key(s.x, s.y)) || near(noTree, s.x, s.y), s.how !== "tree", `${s.id} hiding`);
    assert.ok(!(m.signs || []).some(q => q.x === s.x && q.y === s.y) && !(m.npcs || []).some(q => q.x === s.x && q.y === s.y), s.id);
    if (s.map === "forest") assert.ok(!solids.has(key(s.x, s.y)), s.id);
    assert.ok(s.hint, s.id);
  }
});

test("secret rooms are only found through the tree passages, and warps land on open ground", () => {
  const seen = reach("forest", [1, 31], { shut: "t", open: ["gW2"] });
  assert.ok(!seen.has("42,14")); assert.ok(!seen.has("86,38"));
  for (const [id, m] of Object.entries(F.EXPLORE_MAPS)) for (const w of m.warps || []) {
    const t = F.EXPLORE_MAPS[w.to].rows[w.ty][w.tx]; assert.ok(!F.TILE_BLOCK.has(t), `${id} → ${w.to} ${w.tx},${w.ty} '${t}'`);
    assert.ok(!(F.EXPLORE_MAPS[w.to].warps || []).some(q => q.x === w.tx && q.y === w.ty), `${id} warp lands on a warp`);
  }
  for (const id of ["hollow", "seqroom"]) { const s = reach(id, [5, 7]), ch = F.EXPLORE_MAPS[id].chests[0]; assert.equal(F.EXPLORE_MAPS[id].rows[ch.y][ch.x], "c"); assert.ok(near(s, ch.x, ch.y), id); assert.ok(s.has("5,8")); }
});

test("the field exit to the forest needs the boss gate", () => {
  const five = ["gA", "bridge", "gC", "gD", "gE"];
  assert.ok(!reach("field", [1, 11], { open: five }).has("111,11")); assert.ok(reach("field", [1, 11], { open: [...five, "gForest"] }).has("111,11"));
});

test("regions map every adventure map to its zones", () => {
  assert.equal(F.regionOf_("village").id, "w1"); assert.equal(F.regionOf_("hollow").id, "w2"); assert.equal(F.regionOf_("nowhere").id, "w1");
  for (const r of F.REGIONS) assert.deepEqual([...r.zones], [...F.EXPLORE_MAPS[r.map].zones.map(z => z.id)]);
  assert.equal(F.themeAt_("forest", 20, 10), "F"); assert.equal(F.themeAt_("forest", 47, 31), "hub"); assert.equal(F.themeAt_("village", 20, 10), "");
});
