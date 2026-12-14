import test from "node:test";
import assert from "node:assert/strict";
import { compareCareers } from "./compare";
import { FEATURE_IDS } from "../data/features";
import { loadCareers, type CareerRecord } from "../ml/runtime";

const vec = (o: Record<number, number>) => FEATURE_IDS.map((_, i) => o[i] ?? 0);
const mk = (c: string, v: number[]): CareerRecord => ({ c, t: c, d: "", f: "tech", z: 4, v });

test("shared features are those where both careers are clearly above average", () => {
  const r = compareCareers(mk("a", vec({ 0: 1, 1: 1, 2: -1 })), mk("b", vec({ 0: 0.8, 1: 0.1, 2: 1 })));
  assert.deepEqual(r.shared.map((g) => g.feature), [FEATURE_IDS[0]]);
});

test("differences are ordered by the size of the gap, with the sign kept", () => {
  const r = compareCareers(mk("a", vec({ 3: 2, 4: -1 })), mk("b", vec({ 3: -1, 4: 0.5 })), 2);
  assert.equal(r.differences[0].feature, FEATURE_IDS[3]);
  assert.equal(r.differences[0].diff, 3);
  assert.equal(r.differences[1].feature, FEATURE_IDS[4]);
  assert.equal(r.differences[1].diff, -1.5);
});

test("comparing a career with itself has no differences", () => {
  const v = vec({ 0: 1, 5: -2 });
  const r = compareCareers(mk("a", v), mk("a", v));
  assert.ok(r.differences.every((g) => g.diff === 0));
});

test("the top count is respected", () => {
  const r = compareCareers(mk("a", vec({ 0: 1, 1: 1, 2: 1 })), mk("b", vec({ 0: 1, 1: 1, 2: 1 })), 2);
  assert.equal(r.shared.length, 2);
  assert.equal(r.differences.length, 2);
});

test("works on real careers", async () => {
  const careers = await loadCareers();
  const r = compareCareers(careers[0], careers[1]);
  assert.equal(r.differences.length, 4);
});
