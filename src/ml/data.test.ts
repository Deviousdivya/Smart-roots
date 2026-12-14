import test from "node:test";
import assert from "node:assert/strict";
import { FEATURE_IDS } from "../data/features";
import { FIELD_IDS, FIELDS } from "../data/fields";
import { ALL_QUESTIONS } from "../data/questions";
import { loadCareers, MODEL } from "./runtime";

test("every career record is complete and well-formed", async () => {
  const careers = await loadCareers();
  assert.ok(careers.length >= 500);
  for (const c of careers) {
    assert.match(c.c, /^\d{2}-\d{4}\.\d{2}$/, `bad code ${c.c}`);
    assert.ok(c.t.trim().length > 1, `empty title for ${c.c}`);
    assert.ok(c.d.trim().length > 10, `empty description for ${c.c}`);
    assert.ok((FIELD_IDS as readonly string[]).includes(c.f), `unknown field ${c.f} for ${c.c}`);
    assert.ok([3, 4, 5].includes(c.z), `bad job zone ${c.z} for ${c.c}`);
    assert.equal(c.v.length, FEATURE_IDS.length, `bad vector length for ${c.c}`);
    assert.ok(c.v.every(Number.isFinite), `non-finite value in ${c.c}`);
  }
});

test("career codes are unique", async () => {
  const codes = (await loadCareers()).map((c) => c.c);
  assert.equal(new Set(codes).size, codes.length);
});

test("every field has careers in the table", async () => {
  const careers = await loadCareers();
  for (const id of FIELD_IDS) assert.ok(careers.some((c) => c.f === id), `no careers for ${id}`);
});

test("every field has the guidance the results page shows", () => {
  for (const id of FIELD_IDS) {
    const f = FIELDS[id];
    assert.ok(f.name && f.tagline && f.about, `${id} text`);
    assert.ok(f.subjects.length && f.afterSchool.length && f.exams.length && f.examples.length, `${id} lists`);
  }
});

test("every question maps to a known feature and every feature has questions", () => {
  const known = new Set<string>(FEATURE_IDS);
  for (const q of ALL_QUESTIONS) assert.ok(known.has(q.feature), `question ${q.id} -> ${q.feature}`);
  for (const id of FEATURE_IDS) assert.ok(ALL_QUESTIONS.some((q) => q.feature === id), `no question for ${id}`);
});

test("question ids are unique", () => {
  const ids = ALL_QUESTIONS.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("the model's features and classes match the app, in the same order", () => {
  assert.deepEqual(MODEL.features, [...FEATURE_IDS]);
  assert.deepEqual(MODEL.classes, [...FIELD_IDS]);
  assert.equal(MODEL.layers.at(-1)!.bias.length, FIELD_IDS.length);
  assert.equal(MODEL.scaler.mean.length, FEATURE_IDS.length);
});
