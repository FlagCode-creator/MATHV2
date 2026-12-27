import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "./load.mjs";

const c = load("js/combat-core.js", "js/hero-kit.js", "tests/hero-kit-exports.js");
const { HERO_KIT, SKILL_LEVELS } = c.kit;
const KEYS = ["student_m", "student_f", "warrior", "warrior_r", "mage", "mage_b", "ninja", "ninja_r", "archer", "archer_b", "princess", "prince"];

test("every class has an attack and a skill", () => {
  for (const k of KEYS) {
    const kit = HERO_KIT[k];
    assert.ok(kit && kit.attack.name && kit.skill.name && kit.skill.desc, k);
    assert.ok(kit.attack.hitAt < kit.attack.every, k);
  }
});

test("the 10 class skills are different moves", () => {
  assert.equal(new Set(KEYS.map(k => HERO_KIT[k].skill.type)).size, 10);
});

test("meleeHits_ follows the drawn blade", () => {
  const box = HERO_KIT.warrior.attack.box, ox = 200, oy = 200, hit = (f, dx, dy, w = 7) => c.meleeHits_(box, ox, oy, f, ox + dx, oy + dy, w, 18);
  assert.equal(hit("right", 28, 0), true);
  assert.equal(hit("right", 45, 0), false);
  assert.equal(hit("right", -20, 0), false);
  assert.equal(hit("left", -28, 0), true);
  assert.equal(hit("right", 12, 30), false);
  assert.equal(hit("right", 12, -45), false);
  assert.equal(hit("right", 36, 0, 14), true);   // wide crab reaches into the blade
});

test("meleeHits_ ignores box corners the slash never reaches", () => {
  const box = HERO_KIT.warrior.attack.box;
  assert.equal(c.meleeHits_(box, 0, 0, "right", 30, -28, 7, 18), false);
  assert.equal(c.meleeHits_(box, 0, 0, "right", 4, -26, 7, 18), true);
});

test("inBlast_ matches the flattened ring", () => {
  assert.equal(c.inBlast_(48, 0, 48, 10), true);
  assert.equal(c.inBlast_(58, 0, 48, 10), false);
  assert.equal(c.inBlast_(0, 38, 48, 10), true);
  assert.equal(c.inBlast_(0, 46, 48, 10), false);
});

test("skills cast around the hero never reach further than their ring", () => {
  for (const k of Object.keys(HERO_KIT)) { const s = HERO_KIT[k].skill; if (["circle", "light", "guard"].includes(s.type)) assert.ok(s.range <= s.radius, k); }
});

test("sword wave hits when its drawn edge touches, not before", () => {
  const w = (bx, by, dx, dy, mx, my) => c.shotHits_("wave", bx - dx * 3, by - dy * 3, bx, by, dx, dy, 13, mx, my, 7, 18);
  assert.equal(w(0, 0, 1, 0, 18, 8), false);    // 11 px gap
  assert.equal(w(10, 0, 1, 0, 18, 8), true);
  assert.equal(w(0, 0, 1, 0, 0, 40), false);    // beside the crescent
  assert.equal(w(0, 6, 0, 1, 14, 18), true);    // flying down: wide sideways
  assert.equal(w(0, 0, 0, 1, 14, 18), false);   // the crescent's curved side is still 2 px short
  assert.equal(w(0, 0, 0, 1, 26, 18), false);
});

test("fast shots do not skip over a monster between two frames", () => {
  assert.equal(c.shotHits_("bolt", 0, 0, 40, 0, 1, 0, 3, 20, 8, 7, 18), true);
  assert.equal(c.shotHits_("bolt", 0, 0, 5, 0, 1, 0, 3, 20, 8, 7, 18), false);
});

test("dashHits_ needs the hero's body to sweep over the monster", () => {
  assert.equal(c.dashHits_(0, 0, 60, 0, 40, 0, 10, 15), true);
  assert.equal(c.dashHits_(0, 0, 60, 0, 90, 0, 10, 15), false);   // stopped by a wall before it
  assert.equal(c.dashHits_(0, 0, 60, 0, 40, -30, 25, 43), false); // far above the path
});

test("aimDir_ picks the nearest target in front and never shoots backwards", () => {
  assert.deepEqual([...c.aimDir_(0, 0, "right", 100, [])], [1, 0]);
  assert.deepEqual([...c.aimDir_(0, 0, "left", 100, [{ x: 50, y: 0 }])], [-1, 0]);      // behind
  const [x, y] = c.aimDir_(0, 0, "right", 100, [{ x: 60, y: 30 }, { x: 90, y: 0 }]);
  assert.ok(x > 0.8 && y > 0.4);
  assert.deepEqual([...c.aimDir_(0, 0, "right", 100, [{ x: 0, y: 60 }])], [0, 1]);      // straight below is still reachable
  assert.deepEqual([...c.aimDir_(0, 0, "right", 40, [{ x: 60, y: 30 }])], [1, 0]);      // out of range
});

test("shots stop at trees, walls and gates but fly over water and fences", () => {
  for (const t of "T#GRHWD") assert.equal(c.shotStops_(t), true, t);
  for (const t of ".~f:=no") assert.equal(c.shotStops_(t), false, t);
});

test("segDist_ measures distance to the dash line", () => {
  assert.equal(c.segDist_(5, 3, 0, 0, 10, 0), 3);
  assert.equal(c.segDist_(13, 4, 0, 0, 10, 0), 5);
  assert.equal(c.segDist_(3, 4, 0, 0, 0, 0), 5);
});

test("harder levels hit harder and break more armor", () => {
  assert.deepEqual([...SKILL_LEVELS].map(l => [l.mul, l.armor]), [[3, 1], [5, 1], [8, 2]]);
  const d = [0, 1, 2].map(l => c.kitSkillDmg_(HERO_KIT.warrior, l, 22, 0));
  assert.deepEqual(d, [15, 25, 40]);
});

test("skill question level rises with difficulty, kills and night", () => {
  for (const s of "ABCDE") assert.ok(c.skillSubFor_(0, s, 0) < c.skillSubFor_(1, s, 0) && c.skillSubFor_(1, s, 0) < c.skillSubFor_(2, s, 0));
  assert.equal(c.skillSubFor_(2, "A", 0), 7);
  assert.equal(c.skillSubFor_(2, "C", 3), 6);
  assert.equal(c.skillSubFor_(0, "C", 0, true), 2);
});

test("pickForLevel_ takes the smaller numbers when easy and the bigger when hard", () => {
  const mk = () => { const q = [{ text: "10 + 2 = ?" }, { text: "38 + 41 = ?" }]; return () => q.shift(); };
  assert.equal(c.pickForLevel_(0, mk()).text, "10 + 2 = ?");
  assert.equal(c.pickForLevel_(2, mk()).text, "38 + 41 = ?");
  assert.equal(c.pickForLevel_(1, mk()).text, "10 + 2 = ?");
});
