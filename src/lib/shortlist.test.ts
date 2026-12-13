import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { MAX_SHORTLIST, clearShortlist, loadShortlist, toggleShortlist } from "./shortlist";

const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
};
beforeEach(() => store.clear());

test("starts empty", () => assert.deepEqual(loadShortlist(), []));

test("toggle adds then removes", () => {
  assert.deepEqual(toggleShortlist("15-1252.00"), ["15-1252.00"]);
  assert.deepEqual(toggleShortlist("29-1141.00"), ["15-1252.00", "29-1141.00"]);
  assert.deepEqual(toggleShortlist("15-1252.00"), ["29-1141.00"]);
  assert.deepEqual(loadShortlist(), ["29-1141.00"]);
});

test("junk, duplicates and non-arrays are ignored on load", () => {
  store.set("smartroots.shortlist.v1", JSON.stringify(["15-1252.00", "15-1252.00", "<script>", 7, null]));
  assert.deepEqual(loadShortlist(), ["15-1252.00"]);
  store.set("smartroots.shortlist.v1", "{}");
  assert.deepEqual(loadShortlist(), []);
  store.set("smartroots.shortlist.v1", "not json");
  assert.deepEqual(loadShortlist(), []);
});

test("the list is capped and keeps the newest", () => {
  for (let i = 0; i < MAX_SHORTLIST + 3; i++) toggleShortlist(`11-${String(1000 + i)}.00`);
  const list = loadShortlist();
  assert.equal(list.length, MAX_SHORTLIST);
  assert.equal(list.at(-1), `11-${1000 + MAX_SHORTLIST + 2}.00`);
});

test("clear empties the list", () => {
  toggleShortlist("15-1252.00");
  clearShortlist();
  assert.deepEqual(loadShortlist(), []);
});
