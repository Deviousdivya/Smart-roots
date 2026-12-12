import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { ALL_QUESTIONS } from "../data/questions";
import { EMPTY_SESSION, clearSession, isComplete, loadSession, saveSession } from "./session";

const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
};

beforeEach(() => store.clear());

test("nothing saved means no session", () => {
  assert.equal(loadSession(), null);
});

test("a saved session loads back unchanged", () => {
  const first = ALL_QUESTIONS[0].id;
  saveSession({ profile: { name: "Asha", grade: "Class 11", stream: "Commerce", dream: "Run a bakery" }, answers: { [first]: 4 }, done: false });
  const s = loadSession();
  assert.equal(s?.profile.name, "Asha");
  assert.equal(s?.answers[first], 4);
  assert.equal(s?.done, false);
});

test("corrupted JSON is ignored instead of throwing", () => {
  store.set("smartroots.session.v2", "{not json");
  assert.equal(loadSession(), null);
});

test("an unknown grade or stream invalidates the session", () => {
  store.set("smartroots.session.v2", JSON.stringify({ profile: { name: "A", grade: "Class 99", stream: "Commerce", dream: "" }, answers: {}, done: false }));
  assert.equal(loadSession(), null);
});

test("out-of-range and non-integer answers are dropped, unknown question ids ignored", () => {
  const [a, b, c] = ALL_QUESTIONS;
  store.set("smartroots.session.v2", JSON.stringify({
    profile: { name: "A", grade: "Class 10", stream: "Commerce", dream: "" },
    answers: { [a.id]: 9, [b.id]: 2.5, [c.id]: 3, nope: 5 },
    done: true,
  }));
  const s = loadSession()!;
  assert.deepEqual(s.answers, { [c.id]: 3 });
});

test("long names and dreams are truncated", () => {
  saveSession({ profile: { name: "x".repeat(100), grade: "Class 10", stream: "Commerce", dream: "y".repeat(500) }, answers: {}, done: false });
  const s = loadSession()!;
  assert.equal(s.profile.name.length, 40);
  assert.equal(s.profile.dream.length, 240);
});

test("clearSession removes the saved quiz", () => {
  saveSession(EMPTY_SESSION);
  clearSession();
  assert.equal(loadSession(), null);
});

test("isComplete needs an answer for every question", () => {
  const all = Object.fromEntries(ALL_QUESTIONS.map((q) => [q.id, 3]));
  assert.equal(isComplete(all), true);
  assert.equal(isComplete({}), false);
  const { [ALL_QUESTIONS[0].id]: _drop, ...rest } = all;
  assert.equal(isComplete(rest), false);
});
