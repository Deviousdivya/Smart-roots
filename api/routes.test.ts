import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";

// The routes read the key per request, so make sure none is set for these tests.
delete process.env.GEMINI_API_KEY;
const { default: app } = await import("./index");

let server: Server;
let base = "";
before(async () => {
  server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => new Promise((r) => server.close(r)));

const post = (path: string, body: string) => fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json" }, body });

test("health reports the mentor as off when no key is set", async () => {
  const res = await fetch(base + "/api/health");
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, mentor: false });
});

test("a malformed JSON body gets a 400, not a stack trace", async () => {
  const res = await post("/api/mentor", "{broken");
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { error: "The request could not be read." });
});

test("an invalid profile is rejected with 400", async () => {
  const res = await post("/api/mentor", JSON.stringify({ grade: "Class 99" }));
  assert.equal(res.status, 400);
});

test("a valid profile without a key gets 503 so the app shows the built-in roadmap", async () => {
  const res = await post("/api/mentor", JSON.stringify({
    grade: "Class 10", stream: "Not chosen yet", dream: "build apps", interestCode: "IAS",
    strengths: ["Maths"], workStyle: ["Attention to detail"],
    fields: [{ name: "Technology & Data", band: "strong", because: ["Maths"] }],
    careers: [{ title: "Software Developers", fit: 0.8 }],
  }));
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: "unavailable" });
});

test("mentor responses are never cached", async () => {
  const res = await post("/api/mentor", "{}");
  assert.equal(res.headers.get("cache-control"), "no-store");
});

test("career search returns ranked matches without the model vectors", async () => {
  const body = await (await fetch(base + "/api/careers?q=nurse&limit=5")).json();
  assert.ok(body.count > 0 && body.count <= 5);
  assert.ok(body.careers[0].title.toLowerCase().includes("nurs"));
  assert.deepEqual(Object.keys(body.careers[0]).sort(), ["code", "description", "field", "jobZone", "title"]);
});

test("career search filters by field and zone and ignores bad values", async () => {
  const health = await (await fetch(base + "/api/careers?q=nurse&field=health")).json();
  assert.ok(health.careers.every((c: { field: string }) => c.field === "health"));
  const bad = await (await fetch(base + "/api/careers?q=nurse&field=__proto__&zone=99&limit=-3")).json();
  assert.ok(bad.count >= 1 && bad.count <= 24);
});

test("a short or missing query returns an empty list, not an error", async () => {
  assert.deepEqual(await (await fetch(base + "/api/careers")).json(), { count: 0, careers: [] });
  assert.equal((await fetch(base + "/api/careers?q=a")).status, 200);
});

test("the fields endpoint lists all ten fields with their guidance", async () => {
  const body = await (await fetch(base + "/api/fields")).json();
  assert.equal(body.count, 10);
  assert.ok(body.fields.every((f: { id: string; exams: string[]; subjects: string[] }) => f.id && f.exams.length && f.subjects.length));
});

test("one field can be fetched; unknown ids and prototype names are 404", async () => {
  const ok = await fetch(base + "/api/fields/health");
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).id, "health");
  for (const id of ["nope", "constructor", "__proto__"]) assert.equal((await fetch(base + "/api/fields/" + id)).status, 404);
});
