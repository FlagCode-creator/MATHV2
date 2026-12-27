// กระเป๋า อัญมณี ของดรอป คราฟต์
import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "./load.mjs";
const c = load("js/items-core.js", "tests/items-exports.js"), F = c.fx, plain = v => JSON.parse(JSON.stringify(v));

test("old or broken saves get a clean bag", () => {
  assert.deepEqual(plain(c.fillBag_(undefined)), { mats: {}, gems: {}, slots: [null, null], fresh: false });
  assert.deepEqual(plain(c.fillBag_({ mats: { jelly: "3", nope: 5, wing: -1 }, gems: { red1: 2, red9: 1 }, slots: ["blue2", "zzz", "red1"] })), { mats: { jelly: 3 }, gems: { red1: 2 }, slots: ["blue2", null], fresh: false });
});
test("every monster has its own material and every material is used by a recipe", () => {
  assert.equal(new Set(F.MAT_IDS.map(k => F.MATS[k].from)).size, 14); assert.equal(new Set(F.MAT_IDS.map(k => F.MATS[k].i)).size, 14);
  const used = new Set(F.RECIPES.flatMap(r => Object.keys(r.need))); F.MAT_IDS.forEach(k => assert.ok(used.has(k), k));
  assert.equal(c.matOfMon_({ mini: true, stage: "C", tiny: "mbC" }), "fluff"); assert.equal(c.matOfMon_({ night: "demon" }), "night"); assert.equal(c.matOfMon_({ tiny: "fmG2" }), "shell");
});
test("gems: equip, swap, remove and merge never create or lose a gem", () => {
  const b = c.fillBag_({ gems: { red1: 4, blue2: 1 } }), count = () => [...b.slots.filter(Boolean), ...Object.entries(b.gems).flatMap(([k, n]) => Array(n).fill(k))].sort().join();
  const all = count(); assert.ok(c.equipGem_(b, 0, "red1")); assert.ok(c.equipGem_(b, 1, "red1")); assert.equal(count(), all); assert.equal(c.gemStat_(b, "atk"), 30);
  assert.ok(c.equipGem_(b, 0, "blue2")); assert.equal(count(), all); assert.equal(c.gemStat_(b, "atk"), 15); assert.equal(c.gemStat_(b, "time"), 4);
  assert.equal(c.equipGem_(b, 1, "green1"), false); assert.equal(c.equipGem_(b, 5, "red1"), false); assert.ok(c.equipGem_(b, 1, null)); assert.equal(count(), all);
  assert.equal(c.mergeGem_(b, "red1"), "red2"); assert.equal(b.gems.red1, 1); assert.equal(b.gems.red2, 1); assert.equal(c.mergeGem_(b, "red1"), null);
  b.gems.red3 = 9; assert.equal(c.mergeGem_(b, "red3"), null);
});
test("drops: armored and mini-bosses always give materials, gems stay rare on normal monsters", () => {
  const N = 20000, run = o => { let mats = 0, gems = 0, none = 0; for (let i = 0; i < N; i++) { const d = c.rollDrops_(o); if (!d.some(q => q.mat)) none++; d.forEach(q => { if (q.gem) { gems++; assert.ok(c.gemInfo_(q.gem)); } else mats += q.n; }); } return { mats: mats / N, gems: gems / N, none }; };
  const n = run({ mat: "jelly" }), a = run({ mat: "wing", armored: true }), m = run({ mat: "claw", mini: true }), s = run({ mat: "jelly", minion: true });
  assert.ok(Math.abs(n.mats - 0.8) < 0.03 && n.gems < 0.05); assert.ok(a.none === 0 && a.mats > 1.4); assert.ok(m.none === 0 && m.mats === 3 && m.gems > 0.35); assert.ok(s.gems === 0 && s.mats < 0.4);
});
test("craft questions are always correct for the recipe and the bag", () => {
  for (const r of F.RECIPES) for (let i = 0; i < 400; i++) {
    const b = c.fillBag_({ mats: Object.fromEntries(Object.keys(r.need).map(k => [k, r.need[k] * (1 + i % 5) + i % 7])) }), max = c.craftMax_(b, r), n = 1 + i % max; assert.ok(max >= 1);
    const q = c.craftQuestion_(b, r, n, "ของ"), nums = q.text.match(/\d+/g).map(Number); assert.ok(Number.isInteger(q.answer) && q.answer >= 0, q.text);
    if (q.text.includes("เหลือ")) assert.equal(q.answer, nums[0] - nums[1] * nums[2], q.text);
    else if (q.text.includes("มากที่สุด")) assert.equal(q.answer, Math.floor(nums[0] / nums[2]), q.text);
    else if (q.text.includes("รวมทุกอย่าง")) assert.equal(q.answer, nums.slice(1, -1).reduce((s, v) => s + v, 0) * nums.at(-1), q.text);
    else { assert.equal(q.answer, nums[1] * nums[2], q.text); assert.ok(n > 1); }
  }
});
test("crafting takes exactly the recipe and refuses when materials are short", () => {
  const s = { items: { potion: 2 }, bag: c.fillBag_({ mats: { jelly: 7, night: 8 } }) }, P = F.RECIPES[0], star = F.RECIPES.at(-1);
  assert.equal(c.craftMax_(s.bag, P), 2); assert.equal(c.craftDo_(s, P, 3), null); assert.equal(s.bag.mats.jelly, 7);
  assert.deepEqual(plain(c.craftDo_(s, P, 2)), [{ item: "potion", n: 2 }]); assert.equal(s.items.potion, 4); assert.equal(s.bag.mats.jelly, 1);
  const got = c.craftDo_(s, star, 2); assert.equal(got.length, 2); got.forEach(g => assert.equal(c.gemInfo_(g.gem).tier, 2)); assert.equal(s.bag.mats.night, undefined);
});
