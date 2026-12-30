// แผนที่ทุ่งหญ้า: ทุกจุดสำคัญไปถึงได้ด้วยทางดิน (ปลอดภัยจากมอน) · ประตูกั้นจริง · ปริศนานับตรงคำตอบ
import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "./load.mjs";

const F = load("js/explore-data.js", "js/puzzle-core.js", "js/activity-core.js", "js/forest-data.js", "js/forest-extra.js", "tests/forest-exports.js").fx;
const m = F.EXPLORE_MAPS.field, W = m.rows[0].length, H = m.rows.length, key = (x, y) => x + "," + y, at = (x, y) => m.rows[y]?.[x];
const inBox = (b, x, y) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1;
const flags = new Set(m.zones.flatMap(z => z.den.flags.map(([x, y]) => key(x, y))));
const hidden = new Set(F.SEEDS.filter(s => s.map === "field" && /bush|rock/.test(s.how)).map(s => key(s.x, s.y)));
const gates = ["gA", "bridge", "gC", "gD", "gE"];
function reach(open, ok = () => true) {
  const cells = new Set(open.flatMap(g => m.gates[g].cells.map(([x, y]) => key(x, y)))), seen = new Set(["1,21"]), q = [[1, 21]];
  while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = key(X, Y), t = at(X, Y);
    if (!t || seen.has(k) || flags.has(k) || hidden.has(k) || !(cells.has(k) || !F.TILE_BLOCK.has(t) && ok(t, X, Y))) continue; seen.add(k); q.push([X, Y]); } }
  return seen;
}
const beside = (s, x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => s.has(key(x + a, y + b)));
const road = reach(gates, t => t === ":"), all = reach(gates);

test("field is one wide map of known tiles", () => {
  assert.equal(W, 212); assert.equal(H, 44); m.rows.forEach(r => assert.equal(r.length, W));
  assert.match(m.rows.join(""), /^[T.,v:~bosqtG_ckfnu#RHWDx]+$/);
  for (const z of m.zones) assert.ok(z.x1 - z.x0 >= 36 && z.y1 - z.y0 >= 39, z.id);
});

test("counting puzzles still match their answers: 42 carrots, 40 floor stones", () => {
  const carrots = m.rows.map(r => r.split("n").length - 1).filter(Boolean); assert.equal(carrots.length, 6); assert.ok(carrots.every(n => n === 7));
  let floor = 0; m.rows.forEach((r, y) => [...r].forEach((t, x) => { if (t === "_" && !inBox(m.bossArea, x, y)) floor++; })); assert.equal(floor, 40);
});

test("the dirt road alone reaches every chest, tablet, sign, person, den and gate", () => {
  for (const [name, list, tile] of [["chest", m.chests, "c"], ["tablet", m.tablets, "k"], ["sign", m.signs, "s"]]) for (const o of list) { assert.equal(at(o.x, o.y), tile, `${name} ${o.x},${o.y}`); assert.ok(beside(road, o.x, o.y), `${name} ${o.x},${o.y} is off the road`); }
  for (const n of m.npcs) { assert.ok(!F.TILE_BLOCK.has(at(n.x, n.y)) && at(n.x, n.y) !== ":", n.id); assert.ok(beside(road, n.x, n.y), n.id); }
  for (const d of m.doors) { assert.equal(at(d.x, d.y), "D"); assert.ok(beside(road, d.x, d.y), "house door"); }
  for (const z of m.zones) { let touch = false; for (let y = z.den.y0; y <= z.den.y1; y++) for (let x = z.den.x0; x <= z.den.x1; x++) if (beside(road, x, y)) touch = true; assert.ok(touch, "den " + z.id); assert.ok(all.has(key(z.den.x, z.den.y))); }
  assert.ok(road.has("200,21"));
});

test("each gate really holds the player, and opening it shows the whole next zone", () => {
  m.zones.forEach((z, i) => { const s = reach(gates.slice(0, i)), next = m.zones[i + 1];
    for (const [x, y] of z.monsters) assert.ok(s.has(key(x, y)), `${z.id} ${x},${y}`);
    for (const list of [m.chests, m.tablets]) for (const o of list.filter(o => inBox(z, o.x, o.y))) assert.ok(beside(s, o.x, o.y), `${z.id} ${o.x},${o.y}`);
    if (next) assert.ok(!next.monsters.some(([x, y]) => s.has(key(x, y))), z.id + " leaks"); });
  assert.ok(!reach(gates.slice(0, 4)).has(key(m.boss.x, m.boss.y))); assert.ok(all.has(key(m.boss.x, m.boss.y))); assert.ok(!all.has("211,21"));
});

test("dens are clear corners away from the main road; monsters start clear of roads and dens", () => {
  const quiet = (x, y) => m.quiet.some(q => x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3]) || m.zones.some(z => inBox(z.den, x, y));
  for (const z of m.zones) {
    const d = z.den; assert.ok(d.y0 >= 27 || d.y1 <= 15, "den " + z.id); for (let y = d.y0; y <= d.y1; y++) for (let x = d.x0; x <= d.x1; x++) assert.ok(!F.TILE_BLOCK.has(at(x, y)) && !hidden.has(key(x, y)), `den ${z.id} ${x},${y}`);
    for (const [x, y] of z.monsters) { assert.ok(inBox(z, x, y) && !quiet(x, y), `${z.id} ${x},${y}`); for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) assert.notEqual(at(x + a, y + b), ":", `${z.id} ${x},${y} starts beside a road`); }
  }
});

test("no walkable islands inside a zone", () => {
  for (const z of m.zones) for (let y = z.y0; y <= z.y1; y++) for (let x = z.x0; x <= z.x1; x++) if (!F.TILE_BLOCK.has(at(x, y)) && !flags.has(key(x, y)) && !hidden.has(key(x, y))) assert.ok(all.has(key(x, y)), `${z.id} ${x},${y}`);
});

test("a save from the old field keeps its progress and starts at the entrance once", () => {
  const e = F.newExploreState_(); Object.assign(e, { map: "field", x: 97, y: 5, px: 97.4, py: 5.2, chests: { cB: true }, mini: { A: true } }); e.open.gA = e.open.gC = true;
  F.fillExplore_(e); assert.deepEqual([e.x, e.y, e.px, e.py], [1, 21, null, null]); assert.ok(e.open.gA && e.open.gC && e.chests.cB && e.mini.A);
  e.x = 60; e.y = 20; F.fillExplore_(e); assert.equal(e.x, 60);
  const v = F.newExploreState_(); F.fillExplore_(v); assert.deepEqual([v.map, v.x, v.y], ["village", 19, 12]);
});
