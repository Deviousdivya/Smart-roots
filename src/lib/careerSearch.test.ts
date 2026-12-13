import test from "node:test";
import assert from "node:assert/strict";
import { searchCareers } from "./careerSearch";
import { loadCareers, type CareerRecord } from "../ml/runtime";

const mk = (t: string, d: string, f: CareerRecord["f"], z: number): CareerRecord => ({ c: t, t, d, f, z, v: [] });
const SAMPLE = [
  mk("Medical Assistants", "Support nurses and doctors.", "health", 3),
  mk("Registered Nurses", "Provide patient care.", "health", 4),
  mk("Nursing Instructors", "Teach nursing.", "edu", 5),
  mk("Pilots", "Fly aircraft.", "tech", 4),
];

test("short queries return nothing", () => {
  assert.deepEqual(searchCareers(SAMPLE, "n"), []);
  assert.deepEqual(searchCareers(SAMPLE, "   "), []);
});

test("title matches rank before description matches", () => {
  const titles = searchCareers(SAMPLE, "nurs").map((c) => c.t);
  assert.deepEqual(titles, ["Nursing Instructors", "Registered Nurses", "Medical Assistants"]);
});

test("search is case-insensitive and trims", () => {
  assert.equal(searchCareers(SAMPLE, "  PILOT ")[0].t, "Pilots");
});

test("field and zone filters narrow the results", () => {
  assert.deepEqual(searchCareers(SAMPLE, "nurs", { field: "health" }).map((c) => c.t), ["Registered Nurses", "Medical Assistants"]);
  assert.deepEqual(searchCareers(SAMPLE, "nurs", { zone: 5 }).map((c) => c.t), ["Nursing Instructors"]);
});

test("limit caps the number of results", () => {
  assert.equal(searchCareers(SAMPLE, "nurs", { limit: 1 }).length, 1);
});

test("works on the real 532-career table", async () => {
  const careers = await loadCareers();
  const hits = searchCareers(careers, "nurse");
  assert.ok(hits.length > 0);
  assert.ok(hits[0].t.toLowerCase().includes("nurs"));
});
