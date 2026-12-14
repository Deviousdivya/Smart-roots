import test from "node:test";
import assert from "node:assert/strict";
import { profileSimilarity, similarCareers } from "./similar";
import { loadCareers, type CareerRecord } from "../ml/runtime";

const mk = (c: string, t: string, v: number[]): CareerRecord => ({ c, t, d: "", f: "tech", z: 4, v });
const SAMPLE = [mk("a", "A", [1, 0, 0]), mk("b", "B", [0.9, 0.1, 0]), mk("c", "C", [0, 1, 0]), mk("d", "D", [-1, 0, 0]), mk("z", "Flat", [0, 0, 0])];

test("identical profiles score 1 and opposite profiles -1", () => {
  assert.ok(Math.abs(profileSimilarity(SAMPLE[0], SAMPLE[0]) - 1) < 1e-9);
  assert.ok(Math.abs(profileSimilarity(SAMPLE[0], SAMPLE[3]) + 1) < 1e-9);
});

test("a flat profile has no similarity to anything", () => {
  assert.equal(profileSimilarity(SAMPLE[0], SAMPLE[4]), 0);
});

test("results are ordered best first and exclude the career itself", () => {
  assert.deepEqual(similarCareers(SAMPLE, "a", 3).map((c) => c.c), ["b", "c", "z"]);
});

test("unknown codes and zero counts give nothing", () => {
  assert.deepEqual(similarCareers(SAMPLE, "nope"), []);
  assert.deepEqual(similarCareers(SAMPLE, "a", 0), []);
});

test("on the real table, a nursing role is closest to other care roles", async () => {
  const careers = await loadCareers();
  const nurse = careers.find((c) => /Registered Nurses/.test(c.t));
  assert.ok(nurse);
  const near = similarCareers(careers, nurse!.c, 5);
  assert.equal(near.length, 5);
  assert.ok(near.some((c) => c.f === "health"), "expected at least one health career");
});
