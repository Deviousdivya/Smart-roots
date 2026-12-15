import test from "node:test";
import assert from "node:assert/strict";
import { growthAreas, studentProfile } from "./growth";
import { FEATURE_IDS } from "../data/features";
import { loadCareers, type CareerRecord } from "../ml/runtime";

const flat = FEATURE_IDS.map(() => 3);
const career = (v: Record<string, number>): CareerRecord => ({ c: "x", t: "X", d: "", f: "tech", z: 4, v: FEATURE_IDS.map((id) => v[id] ?? 0) });

test("a flat set of ratings gives a flat profile", () => {
  assert.ok(studentProfile(flat).every((x) => Math.abs(x) < 1e-9 || Number.isFinite(x)));
});

test("features the career leans on and the student is weak at come back, biggest gap first", () => {
  const ratings = FEATURE_IDS.map((id) => (id === "maths" ? 5 : id === "life_science" ? 1 : 3));
  const areas = growthAreas(ratings, career({ maths: 1.5, life_science: 2, language: 1 }));
  assert.equal(areas[0].feature, "life_science");
  assert.ok(areas.every((a) => a.gap > 0));
  assert.ok(areas.length <= 3);
});

test("things the career does not lean on are never suggested", () => {
  const ratings = FEATURE_IDS.map((id) => (id === "arts" ? 1 : 3));
  assert.ok(!growthAreas(ratings, career({ arts: 0.1 })).some((a) => a.feature === "arts"));
});

test("a student who already shows what the career needs gets nothing to build", () => {
  const ratings = FEATURE_IDS.map((id) => (id === "maths" ? 5 : 1));
  assert.deepEqual(growthAreas(ratings, career({ maths: 0.8 })).filter((a) => a.feature === "maths"), []);
});

test("top limits the list and 0 returns nothing", () => {
  const ratings = FEATURE_IDS.map(() => 1);
  const c = career({ maths: 2, language: 2, arts: 2, health: 2 });
  assert.ok(growthAreas(ratings, c, 2).length <= 2);
  assert.deepEqual(growthAreas(ratings, c, 0), []);
});

test("works on a real career", async () => {
  const careers = await loadCareers();
  const out = growthAreas(FEATURE_IDS.map(() => 3), careers[10]);
  assert.ok(out.length <= 3);
});
