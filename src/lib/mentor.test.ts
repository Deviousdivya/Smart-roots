import { test } from "node:test";
import assert from "node:assert/strict";
import { ALL_QUESTIONS } from "../data/questions";
import { analyze } from "./analysis";
import { MentorUnavailable, askMentor, bandFor, builtInAdvice, buildMentorRequest, type Profile } from "./mentor";

const profile: Profile = { name: "Asha", grade: "Class 11", stream: "Science with Maths (PCM)", dream: "robots" };
const answers = Object.fromEntries(ALL_QUESTIONS.map((q) => [q.id, ["investigative", "maths", "computing", "engineering"].includes(q.feature) ? 5 : 2]));

test("the AI request carries no name and no raw answers", async () => {
  const req = buildMentorRequest(await analyze(answers), profile);
  const json = JSON.stringify(req);
  assert.ok(!json.includes("Asha"));
  assert.ok(!("name" in req) && !("answers" in req));
  assert.equal(req.fields.length, 3);
  assert.ok(req.careers.length <= 6);
});

test("bands", () => {
  assert.equal(bandFor(0.8), "strong");
  assert.equal(bandFor(0.3), "good");
  assert.equal(bandFor(0.05), "explore");
});

test("the built-in roadmap works with no network and is complete", async () => {
  const a = builtInAdvice(await analyze(answers), profile);
  assert.ok(a.headline.includes("Asha"));
  assert.equal(a.roadmap.length, 3);
  assert.ok(a.roadmap.every((r) => r.steps.length >= 2));
  assert.ok(a.questionsToExplore.length >= 3 && a.realityCheck.length > 20);
});

test("it speaks to the student's stage: exploring a stream versus preparing for exams", async () => {
  const an = await analyze(answers);
  assert.ok(builtInAdvice(an, { ...profile, grade: "Class 9" }).roadmap[2].steps.join(" ").includes("stream"));
  assert.ok(builtInAdvice(an, { ...profile, grade: "Class 12" }).roadmap[2].steps.join(" ").includes("Entrance exams"));
});

const fakeFetch = (status: number, body: unknown): typeof fetch => (async () => ({ ok: status < 300, status, json: async () => body })) as unknown as typeof fetch;

test("mentor ladder: a 503 (no key) becomes 'unavailable' so the built-in roadmap is shown", async () => {
  const req = buildMentorRequest(await analyze(answers), profile);
  await assert.rejects(askMentor(req, fakeFetch(503, { error: "unavailable" })), (e: MentorUnavailable) => e.kind === "unavailable");
  await assert.rejects(askMentor(req, fakeFetch(502, {})), (e: MentorUnavailable) => e.kind === "upstream");
  await assert.rejects(askMentor(req, fakeFetch(429, {})), (e: MentorUnavailable) => e.kind === "rate_limited");
  await assert.rejects(askMentor(req, fakeFetch(200, { advice: { headline: 1 } })), (e: MentorUnavailable) => e.kind === "bad_response");
  await assert.rejects(askMentor(req, (async () => { throw new Error("offline"); }) as unknown as typeof fetch), (e: MentorUnavailable) => e.kind === "network");
});
