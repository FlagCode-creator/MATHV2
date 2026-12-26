import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "./load.mjs";

const c = load("js/explore-data.js", "js/puzzle-core.js", "js/activity-core.js", "js/forest-data.js", "js/forest-extra.js", "tests/forest-exports.js"), F = c.fx, N = 2000;
const plain = v => JSON.parse(JSON.stringify(v));

test("fractions: 5 distinct values, denominators 2-8, not pre-sorted, one valid order", () => {
  for (let i = 0; i < N; i++) {
    const s = c.genFractions_(); assert.equal(s.length, 5);
    assert.ok(s.every(f => f.d >= 2 && f.d <= 8 && f.n > 0 && f.n < f.d)); assert.equal(new Set(s.map(f => (f.n / f.d).toFixed(6))).size, 5);
    const o = c.fracOrder_(s), v = o.map(k => s[k].n / s[k].d); assert.ok(v.every((x, k) => !k || x > v[k - 1])); assert.notDeepEqual([...o], [0, 1, 2, 3, 4]);
    o.forEach((k, step) => { assert.equal(c.fracStep_(s, step, k), step === 4 ? "win" : "ok"); for (let j = step + 1; j < 5; j++) assert.equal(c.fracStep_(s, step, o[j]), "bad"); for (let j = 0; j < step; j++) assert.equal(c.fracStep_(s, step, o[j]), "done"); });
  }
});

test("levers: exactly one combination reaches the target", () => {
  for (let i = 0; i < N; i++) { const p = c.genLevers_(); assert.equal(new Set(p.vals).size, 5); assert.equal(c.leverSolutions_(p.vals, p.target), 1); assert.ok(p.vals.every(v => v >= 15 && v <= 140)); }
  assert.equal(F.liters_(35), "0.35"); assert.equal(F.liters_(110), "1.10"); assert.equal(c.leverSum_([10, 20, 30, 40, 50], [true, false, true, false, false]), 40);
});

test("shops: the cheapest is neither the biggest discount nor the lowest tag", () => {
  const pos = new Set();
  for (let i = 0; i < N; i++) {
    const s = c.genShops_(), b = c.shopBest_(s), net = s.map(F.shopPrice_); pos.add(b);
    assert.ok(net.every((x, k) => Number.isInteger(x) && (k === b || x > net[b])));
    assert.ok(s[b].pct < Math.max(...s.map(q => q.pct)) && s[b].tag > Math.min(...s.map(q => q.tag)));
  }
  assert.equal(pos.size, 3);
});

test("potion: exactly one cup count works", () => {
  for (let i = 0; i < N; i++) {
    const p = c.genPotion_(); assert.ok(p.total <= 12 && p.a !== p.b); let ok = 0;
    for (let r = 0; r <= 12; r++) for (let b = 0; r + b <= 12; b++) if (c.potionCheck_(p, r, b) === "ok") { ok++; assert.ok(r > p.a); }
    assert.equal(ok, 1);
  }
  const p = { a: 2, b: 3, total: 10 };
  assert.deepEqual([[0, 0], [2, 3], [6, 6], [5, 5], [4, 6]].map(([r, b]) => c.potionCheck_(p, r, b)), ["empty", "less", "more", "ratio", "ok"]);
});

test("help: hint after 2 misses, teacher at every 4th", () => assert.deepEqual([0, 1, 2, 3, 4, 5, 8].map(n => c.missHelp_(n)), ["none", "none", "hint", "hint", "teach", "hint", "teach"]));

test("old saves gain the missing fields and keep every old value", () => {
  const fresh = plain(c.newExploreState_()); delete fresh.forest; delete fresh.secrets;
  const mid = { ...plain(fresh), kills: { A: 7, B: 3, C: 0, D: 0, E: 0 }, open: { gA: true, bridge: true, gC: false, gD: false, gE: false }, farm: { "28,8": { crop: "straw", g: 1, w: 5 } }, flags: { houseNote: true } };
  const done = { ...plain(fresh), bossDone: true, reported: true, armorKills: { A: 0, B: 2, C: 2, D: 5, E: 1 }, chests: { cC: true } };
  const covers = (before, after, path = "") => { for (const [k, v] of Object.entries(before)) if (v && typeof v === "object") covers(v, after[k], path + k + "."); else assert.deepEqual(after[k], v, path + k); };
  for (const old of [fresh, mid, done]) {
    const e = c.fillExplore_(plain(old)), once = plain(e); covers(old, once);
    for (const z of "FGHI") { assert.equal(e.kills[z], 0); assert.equal(e.armorKills[z], 0); assert.ok(e.forest.puz[z]); }
    assert.equal(e.forest.bossDone, false); assert.deepEqual(plain(e.secrets.seeds), {});
    assert.deepEqual(plain(c.fillExplore_(e)), once, "second fill changes nothing");
  }
  assert.ok(plain(c.fillExplore_({})).forest.puz.I.total > 0, "an empty state fills up too");
});

test("broken or half-saved puzzles are replaced, solved ones survive, and 4 seals always leave the gate open", () => {
  const e = c.fillExplore_({ forest: { puz: { F: { set: [] }, G: null }, seals: { F: true, G: true, H: true, I: true } } });
  assert.equal(e.forest.puz.F.set.length, 5); assert.equal(e.forest.puz.G.vals.length, 5); assert.equal(e.open.gW2, true);
  assert.ok(!c.fillExplore_({ forest: { seals: { F: true, G: true, H: true } } }).open.gW2);
});

test("seals open the gate in all 24 zone orders and never before the 4th", () => {
  const perm = a => a.length ? a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])) : [[]], orders = perm(["F", "G", "H", "I"]);
  assert.equal(orders.length, 24);
  for (const o of orders) { const s = {}; o.forEach((z, i) => { s[z] = true; assert.equal(F.allSeals_(s), i === 3); }); }
});

test("seed rewards and chicken counter", () => {
  assert.deepEqual([4, 5, 9, 10, 14, 15].map(n => c.secretTitle_(n)), ["", "นักสำรวจ", "นักสำรวจ", "นักล่าสมบัติ", "นักล่าสมบัติ", "ตำนานแห่งป่า"]);
  assert.equal(F.seedCount_({ a: true, b: false }), 1);
  let h = [], r; for (let i = 0; i < 9; i++) { r = c.chickenHits_(h, i * 100); h = r.hits; assert.ok(!r.rage); } assert.ok(c.chickenHits_(h, 1000).rage);
  assert.ok(!c.chickenHits_(h, 30000).rage, "slow hits do not count");
});
