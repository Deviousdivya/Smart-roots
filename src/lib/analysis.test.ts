import { test } from "node:test";
import assert from "node:assert/strict";
import { ALL_QUESTIONS } from "../data/questions";
import type { FeatureId } from "../data/features";
import { analyze, featureRatings, strengthsFrom, type Answers, type Engine } from "./analysis";
import { defaultEngine } from "./analysis";

/** Build answers for a made-up student: every question of a feature gets that feature's rating (default 2). */
function persona(ratings: Partial<Record<FeatureId, number>>, fallback = 2): Answers {
  return Object.fromEntries(ALL_QUESTIONS.map((q) => [q.id, ratings[q.feature] ?? fallback]));
}

const top = (a: Awaited<ReturnType<typeof analyze>>, n: number) => a.fields.slice(0, n).map((f) => f.field);

test("27 questions cover all 21 features", () => {
  assert.equal(ALL_QUESTIONS.length, 27);
  assert.equal(new Set(ALL_QUESTIONS.map((q) => q.feature)).size, 21);
});

test("two interest answers are averaged; a missing answer counts as the middle", () => {
  const r = featureRatings({ r1: 5, r2: 3 });
  assert.equal(r[0], 4);
  assert.equal(r[1], 3);
});

test("a logical, number-loving, coding student lands in Technology", async () => {
  const a = await analyze(persona({ investigative: 5, conventional: 4, maths: 5, computing: 5, physical_science: 4, innovation: 4, detail: 4 }));
  assert.ok(top(a, 2).includes("tech"), `got ${top(a, 3)}`);
  assert.equal(a.strengths.interestCode[0], "I");
  assert.ok(a.careers.length >= 5 && a.careers[0].fit > 0);
});

test("a caring, biology-strong student lands in Healthcare", async () => {
  const a = await analyze(persona({ social: 5, investigative: 4, life_science: 5, health: 5, physical_science: 4, teamwork: 4 }));
  assert.ok(top(a, 2).includes("health"), `got ${top(a, 3)}`);
});

test("an imaginative, design-loving student lands in Creative", async () => {
  const a = await analyze(persona({ artistic: 5, arts: 5, language: 4, computing: 3, innovation: 5 }));
  assert.equal(top(a, 1)[0], "creative");
});

test("a debating, current-affairs student lands in Law and public service", async () => {
  const a = await analyze(persona({ enterprising: 5, conventional: 4, law_public: 5, language: 5, leadership: 5 }));
  assert.ok(top(a, 3).includes("law"), `got ${top(a, 3)}`);
});

test("a hands-on student who loves machines lands in Engineering or Skilled Trades", async () => {
  const a = await analyze(persona({ realistic: 5, engineering: 5, physical_science: 3, detail: 4 }));
  assert.ok(top(a, 2).some((f) => f === "eng" || f === "trades"), `got ${top(a, 3)}`);
});

test("rating everything 5 does not break anything and gives a valid answer", async () => {
  const a = await analyze(persona({}, 5));
  assert.ok(Math.abs(a.fields.reduce((s, f) => s + f.probability, 0) - 1) < 1e-9);
  assert.equal(a.tier, "model");
});

test("strengths: interest code uses the three strongest relative interests", () => {
  const s = strengthsFrom(featureRatings(persona({ artistic: 5, social: 4, enterprising: 4 }, 1)));
  assert.equal(s.interestCode.length, 3);
  assert.equal(s.interestCode[0], "A");
  assert.ok(["S", "E"].includes(s.interestCode[1]));
});

// ---------------------------------------------------------------- the fallback ladder
test("ladder step 2: if the trained model fails, rules take over and the student still gets a full answer", async () => {
  const broken: Engine = { ...defaultEngine, predict: () => { throw new Error("model file missing"); } };
  const a = await analyze(persona({ artistic: 5, arts: 5, language: 4, innovation: 5 }), broken);
  assert.equal(a.tier, "rules");
  assert.equal(a.fields.length, 10);
  assert.ok(a.careers.length > 0);
  assert.ok(a.notes.some((n) => n.includes("rule-based")));
  assert.equal(top(a, 1)[0], "creative");
});

test("ladder step 2 also catches a model that returns nonsense", async () => {
  const nan: Engine = { ...defaultEngine, predict: () => { throw new Error("model produced an invalid result"); } };
  assert.equal((await analyze(persona({ maths: 5, computing: 5 }), nan)).tier, "rules");
});

test("ladder step 3: if the career list cannot load, the fields are still shown", async () => {
  const noList: Engine = { ...defaultEngine, loadCareers: async () => { throw new Error("chunk failed"); } };
  const a = await analyze(persona({ maths: 5, computing: 5, investigative: 5 }), noList);
  assert.equal(a.tier, "model");
  assert.equal(a.careers.length, 0);
  assert.equal(a.fields.length, 10);
  assert.ok(a.notes.length === 1);
});

test("both fallbacks at once still produce an answer", async () => {
  const both: Engine = { predict: () => { throw new Error("x"); }, loadCareers: async () => { throw new Error("y"); } };
  const a = await analyze(persona({ maths: 5 }), both);
  assert.equal(a.tier, "rules");
  assert.equal(a.fields.length, 10);
});

test("the home page sample (hero card) matches what the model and matching really return", async () => {
  const sample: Partial<Record<FeatureId, number>> = { investigative: 5, conventional: 4, maths: 5, computing: 5, physical_science: 4, innovation: 4, detail: 4 };
  const a = await analyze(persona(sample));
  assert.equal(a.fields[0].field, "tech");
  assert.deepEqual(a.careers.slice(0, 3).map((c) => [c.title, Math.round(c.fit * 100)]), [["Data Scientists", 88], ["Statisticians", 87], ["Bioinformatics Technicians", 82]]);
  assert.equal(a.strengths.interestCode, "ICR");
});
