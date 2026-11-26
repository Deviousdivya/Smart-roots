import assert from "node:assert/strict";
import { test } from "node:test";
import { PROGRAM_CATALOG } from "../data/programCatalog.ts";
import { QUESTIONS } from "../data/questions.ts";
import { TRAIT_IDS } from "../data/traits.ts";
import { growthOf, isComplete, rankTraits, scoreTraits, strengthsOf, toProfile } from "./assessment.ts";
import { predict } from "../ml/predict.ts";

const pickAll = (optionIndex: number) => Object.fromEntries(QUESTIONS.map((q) => [q.id, optionIndex]));

test("every trait has exactly two questions with four options", () => {
  for (const trait of TRAIT_IDS) {
    assert.equal(QUESTIONS.filter((q) => q.trait === trait).length, 2);
  }
  assert.ok(QUESTIONS.every((q) => q.options.length === 4));
  assert.equal(new Set(QUESTIONS.map((q) => q.id)).size, QUESTIONS.length);
});

test("isComplete needs every question answered with a valid option", () => {
  assert.equal(isComplete({}), false);
  assert.equal(isComplete(pickAll(0)), true);
  assert.equal(isComplete({ ...pickAll(0), "math-1": 9 }), false);
});

test("lowest and highest answers map to 1 and 5", () => {
  assert.ok(Object.values(scoreTraits(pickAll(0))).every((v) => v === 1));
  assert.ok(Object.values(scoreTraits(pickAll(3))).every((v) => v === 5));
});

test("two answers average to a 1-5 rating, halves rounding up", () => {
  const mixed = { ...pickAll(0), "math-1": 1, "math-2": 2 }; // scores 2 and 4 -> 3
  assert.equal(scoreTraits(mixed).math, 3);
  const half = { ...pickAll(0), "science-1": 2, "science-2": 3 }; // 4 and 5 -> 4.5 -> 5
  assert.equal(scoreTraits(half).science, 5);
});

test("every program's typical profile is recommended that program", () => {
  for (const p of PROGRAM_CATALOG) {
    const prediction = predict(toProfile(p.typical, "Grade 6"));
    assert.equal(prediction.program, p.title, `${p.slug} typical profile -> ${prediction.program}`);
  }
});

test("strengths and growth areas never overlap", () => {
  const traits = scoreTraits({ ...pickAll(1), "math-1": 3, "math-2": 3 });
  const s = strengthsOf(traits);
  const g = growthOf(traits);
  assert.ok(s.items.every((t) => !g.includes(t)));
  assert.equal(rankTraits(traits)[0], "math");
});

test("a profile with no strong trait still names a relative strength", () => {
  const s = strengthsOf(scoreTraits(pickAll(0)));
  assert.equal(s.relative, true);
  assert.equal(s.items.length, 1);
});
