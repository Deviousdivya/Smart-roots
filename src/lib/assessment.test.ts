import assert from "node:assert/strict";
import { test } from "node:test";
import { PROGRAM_CATALOG } from "../data/programCatalog.ts";
import { QUESTIONS, SCALE } from "../data/questions.ts";
import { TRAIT_IDS } from "../data/traits.ts";
import { growthOf, isComplete, levelWord, matchWords, rankTraits, scoreTraits, strengthsOf, toProfile } from "./assessment.ts";
import { predict } from "../ml/predict.ts";

const all = (v: number) => Object.fromEntries(QUESTIONS.map((q) => [q.id, v]));

test("there is exactly one question per trait and a five-step scale", () => {
  assert.equal(QUESTIONS.length, 6);
  assert.deepEqual(QUESTIONS.map((q) => q.trait), [...TRAIT_IDS]);
  assert.deepEqual(SCALE.map((s) => s.value), [1, 2, 3, 4, 5]);
  assert.ok(QUESTIONS.every((q) => q.prompt("Aarav").includes("Aarav")));
});

test("isComplete needs all six answers between 1 and 5", () => {
  assert.equal(isComplete({}), false);
  assert.equal(isComplete(all(3)), true);
  assert.equal(isComplete({ ...all(3), math: 0 }), false);
  assert.equal(isComplete({ ...all(3), math: 6 }), false);
  assert.equal(isComplete({ ...all(3), math: 2.5 }), false);
});

test("answers are used directly as the model's ratings", () => {
  const traits = scoreTraits({ math: 5, science: 4, language: 3, focus: 2, curiosity: 1, social: 5 });
  assert.deepEqual(traits, { math: 5, science: 4, language: 3, focus: 2, curiosity: 1, social: 5 });
});

test("every program's typical profile is recommended that program", () => {
  for (const p of PROGRAM_CATALOG) {
    const prediction = predict(toProfile(p.typical, "Grade 6"));
    assert.equal(prediction.program, p.title, `${p.slug} typical profile -> ${prediction.program}`);
  }
});

test("each program has a learning-style name with a name placeholder", () => {
  assert.equal(new Set(PROGRAM_CATALOG.map((p) => p.archetype)).size, 4);
  assert.ok(PROGRAM_CATALOG.every((p) => p.blurb.includes("{name}") && p.archetype.length > 0));
});

test("strengths and growth areas never overlap", () => {
  const traits = scoreTraits({ math: 5, science: 2, language: 3, focus: 4, curiosity: 3, social: 2 });
  const s = strengthsOf(traits);
  const g = growthOf(traits);
  assert.deepEqual(s.items, ["math", "focus"]);
  assert.ok(s.items.every((t) => !g.includes(t)));
  assert.deepEqual(g, ["social", "science"]);
  assert.equal(rankTraits(traits)[0], "math");
});

test("a profile with no strong trait still names a relative strength", () => {
  const s = strengthsOf(scoreTraits(all(2)));
  assert.equal(s.relative, true);
  assert.equal(s.items.length, 1);
});

test("a child with everything strong has no growth area", () => {
  assert.deepEqual(growthOf(scoreTraits(all(5))), []);
});

test("level and match wording is defined for every value", () => {
  for (let v = 1; v <= 5; v++) assert.ok(levelWord(v).length > 0);
  const m = matchWords(predict(toProfile(scoreTraits(all(1)), "Grade 2")));
  assert.equal(m.label, "Strong match");
});
