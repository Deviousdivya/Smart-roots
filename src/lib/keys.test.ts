import test from "node:test";
import assert from "node:assert/strict";
import { keyToRating } from "./keys";

test("digits 1 to 5 map to ratings", () => {
  for (const n of [1, 2, 3, 4, 5]) assert.equal(keyToRating(String(n)), n);
});

test("other keys do not", () => {
  for (const k of ["0", "6", "9", "a", "Enter", " ", "10", "", "ArrowRight"]) assert.equal(keyToRating(k), null);
});

test("shortcuts with a modifier are left to the browser", () => {
  assert.equal(keyToRating("1", { ctrlKey: true }), null);
  assert.equal(keyToRating("2", { metaKey: true }), null);
  assert.equal(keyToRating("3", { altKey: true }), null);
  assert.equal(keyToRating("4", { ctrlKey: false }), 4);
});
