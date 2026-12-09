import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MODEL, ipsatize, predictFields } from "./runtime";

const fixtures = JSON.parse(readFileSync(new URL("../../ml/reports/parity_fixtures.json", import.meta.url), "utf8")) as {
  inputs: number[][];
  probabilities: number[][];
};

test("the TypeScript runtime matches scikit-learn on every fixture", () => {
  fixtures.inputs.forEach((input, i) => {
    const got = predictFields(input);
    got.forEach((p, k) => assert.ok(Math.abs(p - fixtures.probabilities[i][k]) < 1e-4, `fixture ${i}, class ${k}: ${p} vs ${fixtures.probabilities[i][k]}`));
  });
});

test("probabilities are a valid distribution over the ten career fields", () => {
  const p = predictFields(fixtures.inputs[0]);
  assert.equal(p.length, 10);
  assert.equal(MODEL.classes.length, 10);
  assert.ok(Math.abs(p.reduce((a, b) => a + b, 0) - 1) < 1e-9);
  assert.ok(p.every((x) => x >= 0 && x <= 1));
});

test("a bad input is rejected instead of guessed at", () => {
  assert.throws(() => predictFields([1, 2, 3]));
  assert.throws(() => predictFields(Array(21).fill(NaN)));
});

test("centring removes generosity: a student who rates everything 2 notches higher looks the same", () => {
  const base = Array.from({ length: 21 }, (_, i) => 2 + (i % 3));
  const generous = base.map((x) => x + 1);
  ipsatize(base).forEach((x, i) => assert.ok(Math.abs(x - ipsatize(generous)[i]) < 1e-9));
});

test("the model ships honest metrics", () => {
  assert.equal(MODEL.metrics.dataSource.includes("O*NET"), true);
  assert.ok(MODEL.metrics.occupations > 400);
  assert.ok(MODEL.metrics.evaluation[MODEL.metrics.chosen].top3 > 0.8);
});
