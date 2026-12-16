import test from "node:test";
import assert from "node:assert/strict";
import { buildStudyPlan, totalMinutes } from "./studyPlan";

const SUBJECTS = ["Maths", "Physics", "Chemistry", "Computer Science"];

test("the minutes always add up to the weekly hours", () => {
  for (const hours of [1, 2.5, 3, 5, 8, 13, 40]) for (const days of [1, 3, 5, 7]) {
    assert.equal(totalMinutes(buildStudyPlan(SUBJECTS, hours, days)), hours * 60, `${hours}h over ${days} days`);
  }
});

test("every subject gets at least one block", () => {
  const seen = new Set(buildStudyPlan(SUBJECTS, 5).flatMap((d) => d.blocks.map((b) => b.subject)));
  assert.deepEqual([...seen].sort(), [...SUBJECTS].sort());
});

test("blocks are a sensible length", () => {
  for (const d of buildStudyPlan(SUBJECTS, 6)) for (const b of d.blocks) assert.ok(b.minutes >= 20 && b.minutes <= 60, `${b.minutes} min`);
});

test("no more days than asked for, in calendar order", () => {
  const plan = buildStudyPlan(SUBJECTS, 5, 3);
  assert.ok(plan.length <= 3);
  assert.deepEqual(plan.map((d) => d.day), ["Monday", "Tuesday", "Wednesday"].slice(0, plan.length));
});

test("empty input, zero hours and junk values are handled", () => {
  assert.deepEqual(buildStudyPlan([], 5), []);
  assert.deepEqual(buildStudyPlan(["  "], 5), []);
  assert.deepEqual(buildStudyPlan(SUBJECTS, 0), []);
  assert.deepEqual(buildStudyPlan(SUBJECTS, -3), []);
  assert.equal(totalMinutes(buildStudyPlan(SUBJECTS, 999)), 40 * 60);
  assert.ok(buildStudyPlan(SUBJECTS, 5, 99).length <= 7);
  assert.ok(buildStudyPlan(SUBJECTS, 5, 0).length === 1);
});
