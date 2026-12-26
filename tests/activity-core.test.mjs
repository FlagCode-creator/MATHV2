// กิจกรรมเสริม 8 อย่าง: ทุกโจทย์ที่สุ่มได้ต้องแก้ได้ และทางลัดที่คิดผิดต้องไม่ผ่าน
import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "./load.mjs";
const c = load("js/explore-data.js", "js/puzzle-core.js", "js/activity-core.js", "js/forest-data.js", "js/forest-extra.js", "tests/forest-exports.js"), F = c.fx, N = 600;
const plain = v => JSON.parse(JSON.stringify(v)), each = (id, f) => { for (let r = 0; r < Math.max(3, F.ACT_NEED[id]); r++) for (let i = 0; i < N; i++) f(F.newAct_(id, r), r); };

test("pizza: solvable with the +/- limits, and never with uncut pizzas", () => each("F1", q => {
  assert.ok(q.n < q.m); let ok = 0; for (let cut = 1; cut <= 8; cut++) for (let g = 1; g <= 8; g++) if (F.pizzaLeft_(q, cut, g) === 0) { ok++; assert.ok(cut > 1); assert.equal(g / cut, q.n / q.m); } assert.ok(ok > 0);
}));
test("maze: exactly one equal door in every stage", () => each("F2", q => q.doors.forEach(d => { assert.equal(d.length, 3); assert.equal(d.filter(f => F.sameFrac_(f, q.t)).length, 1); assert.ok(d.every(f => f.n > 0 && f.n < f.d)); })));
test("number line: the answer is a pad, not a labelled end, and matches the text", () => each("G1", (q, r) => {
  assert.ok(Number.isInteger(q.ans) && q.ans >= 1 && q.ans <= 9); const nums = q.text.match(/\d+\.\d+/g).map(Number), v = (q.lo + q.ans * q.step) / 100;
  assert.ok(Math.abs((r === 2 ? nums[0] + 2 * nums[1] - nums[2] : nums[0]) - v) < 1e-9, q.text);
}));
test("honey: the target is reachable with 3 pots", () => each("G2", q => { let ok = false; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let d = b + 1; d < 6; d++) if (q.w[a] + q.w[b] + q.w[d] === q.target) ok = true; assert.ok(ok); assert.equal(new Set(q.w).size, 6); }));
test("basket: exactly one set of 3 fits the budget; cheapest tags or biggest discounts alone fail", () => each("H1", q => {
  const fits = c.basketFits_(q); assert.equal(fits.length, 1); const pick = f => { const o = [0, 1, 2, 3, 4].sort((a, b) => f(a) - f(b)).slice(0, 3); return [0, 1, 2, 3, 4].map(i => o.includes(i)); };
  assert.ok(c.basketSum_(q, pick(i => q.goods[i].tag)) > q.budget); assert.ok(c.basketSum_(q, pick(i => -q.goods[i].pct)) > q.budget);
}));
test("chase: one tag equals the percentage", () => each("H2", q => { const val = t => t.includes("/") ? t.split("/")[0] / t.split("/")[1] : Number(t); assert.equal(q.tags.filter(t => Math.abs(val(t.t) * 100 - q.pct) < 1e-9).length, 1); assert.equal(q.tags.length, 3); }));
test("lamps: solvable by tapping, and locked lamps never change", () => each("I1", (q, r) => {
  assert.notEqual(c.lampCheck_(q), "ok"); const free = q.cells.map((v, i) => v ? -1 : i).filter(i => i >= 0), before = plain(q.cells);
  if (r < 2) { const have = F.lampCount_(q, q.lock), need = q.lock === 1 ? have * q.b / q.a : have * q.a / q.b; assert.ok(Number.isInteger(need) && need <= free.length); free.slice(0, need).forEach(i => c.lampTap_(q, i)); before.forEach((v, i) => { if (v) { c.lampTap_(q, i); assert.equal(q.cells[i], v); } }); }
  else { const red = 12 * q.a / (q.a + q.b); free.forEach((i, n) => { c.lampTap_(q, i); if (n >= red) c.lampTap_(q, i); }); }
  assert.equal(c.lampCheck_(q), "ok");
}));
test("dig: whole steps inside the field, and swapping directions is wrong", () => each("I2", q => { assert.ok(Number.isInteger(q.dx) && Number.isInteger(q.dy)); assert.ok(q.dx <= F.DIG_W && q.dy <= F.DIG_H && q.dx !== q.dy); assert.equal(q.ex * q.sc, q.dx); }));

test("folk questions have whole or one-decimal answers", () => { for (const f of F.FOLK) if (f.ask) for (let i = 0; i < N; i++) { const q = f.ask(Math.random); assert.ok(q.answer > 0 && Number.isInteger(q.answer), `${f.id} ${q.text} = ${q.answer}`); assert.ok(q.hint); } });

test("old forest saves keep progress, move to the entrance once, and gain the new parts", () => {
  const old = plain(c.newExploreState_()); delete old.forest;
  Object.assign(old, { map: "forest", x: 82, y: 17, px: 82.2, py: 17, chests: { hollow: true }, forest: { visited: true, seals: { F: true }, bossDone: false }, secrets: { seeds: { s3: true }, eggs: { fib: true }, well: 3 } });
  const e = c.fillExplore_(old); assert.deepEqual([e.x, e.y, e.px], [3, 47, null]); assert.ok(e.forest.seals.F && e.secrets.seeds.s3 && e.secrets.eggs.fib && e.chests.hollow);
  for (const id of F.ACT_IDS) assert.ok(e.forest.act[id].q, id);
  e.x = 50; e.y = 30; const once = plain(e); assert.deepEqual(plain(c.fillExplore_(e)), once, "second load changes nothing");
  const t = c.zoneTasks_(e, "F"); assert.equal(t.done, 1); assert.equal(t.total, 9);
  Object.assign(e.forest, { act: { F1: { n: 1 }, F2: { n: 2 } }, folk: { Fa: { s: 2 }, Fb: { s: 2 } }, mini: { F: true } }); Object.assign(e.chests, { fF1: true, fF2: true, fF3: true }); assert.equal(c.zoneTasks_(e, "F").done, 9);
});
test("the map reveals around the player and stays in range at the edges", () => {
  let s = "0".repeat(216); s = c.seenMark_(s, 3, 47); assert.equal(s.length, 216); assert.ok(F.seenAt_(s, 3, 47) && !F.seenAt_(s, 60, 47)); s = c.seenMark_(s, 143, 95); assert.equal(s.length, 216); assert.ok(F.seenAt_(s, 143, 95));
});
