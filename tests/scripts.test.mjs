// ทุกไฟล์ใช้ขอบเขตชื่อเดียวกัน (script ธรรมดา): ชื่อ const/let/function ซ้ำข้ามไฟล์ = เกมพังตอนโหลดหรือทับกันเงียบ ๆ
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Script } from "node:vm";

const root = new URL("../", import.meta.url), html = readFileSync(new URL("index.html", root), "utf8");
const files = [...html.matchAll(/<script src="(js\/[^"?]+)\?v=\d+"/g)].map(m => m[1]);

test("scripts share one scope without name clashes", () => {
  assert.ok(files.length > 20); const src = files.map(f => readFileSync(new URL(f, root), "utf8"));
  new Script(src.join("\n;\n"));
  const seen = {}; files.forEach((f, i) => { for (const m of src[i].matchAll(/^(?:async )?function (\w+)/gm)) { assert.ok(!seen[m[1]], `${m[1]} in ${seen[m[1]]} and ${f}`); seen[m[1]] = f; } });
});
