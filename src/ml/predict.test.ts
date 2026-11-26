import assert from "node:assert/strict";
import { test } from "node:test";
import { gradeToNumber, predict, predictProba, type ChildProfile } from "./predict.ts";

const base: ChildProfile = {
  mathLevel: 3,
  scienceLevel: 3,
  languageLevel: 3,
  focusAbility: 3,
  curiosity: 3,
  socialSkills: 3,
  gradeNumber: 5,
};

test("probabilities form a distribution", () => {
  for (let m = 1; m <= 5; m++) {
    for (let c = 1; c <= 5; c++) {
      const p = predictProba({ ...base, mathLevel: m, curiosity: c });
      assert.equal(p.length, 4);
      assert.ok(p.every((v) => v >= 0 && v <= 1));
      assert.ok(Math.abs(p.reduce((a, b) => a + b, 0) - 1) < 1e-9);
    }
  }
});

test("recognises the four archetypes", () => {
  const cases: [string, ChildProfile][] = [
    ["Elite Scholars Program", { ...base, mathLevel: 5, scienceLevel: 5, focusAbility: 5, curiosity: 5, languageLevel: 4, gradeNumber: 8 }],
    ["Innovation & Design Lab", { ...base, curiosity: 5, scienceLevel: 4, socialSkills: 2 }],
    ["Collaborative Leaders Track", { ...base, socialSkills: 5, languageLevel: 4, curiosity: 2 }],
    ["Foundation Mastery Course", { ...base, mathLevel: 2, scienceLevel: 2, languageLevel: 2, focusAbility: 2, curiosity: 2, gradeNumber: 2 }],
  ];
  for (const [expected, profile] of cases) {
    assert.equal(predict(profile).program, expected);
  }
});

test("stronger maths and focus never lowers the Elite probability", () => {
  const elite = (p: ChildProfile) => predictProba(p)[0];
  assert.ok(elite({ ...base, mathLevel: 5 }) >= elite({ ...base, mathLevel: 3 }));
  assert.ok(elite({ ...base, focusAbility: 5 }) >= elite({ ...base, focusAbility: 3 }));
});

test("ranking is sorted and confidence reflects the margin", () => {
  const result = predict({ ...base, mathLevel: 5, scienceLevel: 5, focusAbility: 5, curiosity: 5, gradeNumber: 8 });
  const probs = result.ranking.map((r) => r.probability);
  assert.deepEqual(probs, [...probs].sort((a, b) => b - a));
  assert.equal(result.program, result.ranking[0].program);
  const strong = predict({ ...base, mathLevel: 1, scienceLevel: 1, languageLevel: 1, focusAbility: 1, curiosity: 1, gradeNumber: 2 });
  assert.equal(strong.confidence, "high");
});

test("gradeToNumber parses labels and clamps", () => {
  assert.equal(gradeToNumber("Grade 7"), 7);
  assert.equal(gradeToNumber("Grade 10"), 10);
  assert.equal(gradeToNumber("nonsense"), 5);
  assert.equal(gradeToNumber("Grade 99"), 10);
});
