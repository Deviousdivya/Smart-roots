import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { MAX_HISTORY, clearHistory, describeChange, loadHistory, recordResult, type HistoryEntry } from "./history";

const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
};
beforeEach(() => store.clear());

const entry = (top: string, code = "IAS", at = "2026-12-14T10:00:00.000Z"): HistoryEntry => ({ at, interestCode: code, fields: [{ field: top, percent: 60 }, { field: "sci", percent: 20 }] });

test("starts empty and records a result", () => {
  assert.deepEqual(loadHistory(), []);
  assert.equal(recordResult(entry("tech")).length, 1);
  assert.equal(loadHistory()[0].fields[0].field, "tech");
});

test("an identical result is not saved twice (page reloads)", () => {
  recordResult(entry("tech"));
  assert.equal(recordResult(entry("tech")).length, 1);
});

test("a different result is appended and the list is capped at the newest five", () => {
  for (let i = 0; i < MAX_HISTORY + 2; i++) recordResult(entry(`f${i}`));
  const list = loadHistory();
  assert.equal(list.length, MAX_HISTORY);
  assert.equal(list.at(-1)!.fields[0].field, `f${MAX_HISTORY + 1}`);
});

test("corrupt or malformed storage is ignored", () => {
  store.set("smartroots.history.v1", "nope");
  assert.deepEqual(loadHistory(), []);
  store.set("smartroots.history.v1", JSON.stringify([{ at: "x" }, entry("tech"), 5, null]));
  assert.equal(loadHistory().length, 1);
});

test("describeChange needs two results and reports same or changed top field", () => {
  assert.equal(describeChange([entry("tech")]), null);
  assert.match(describeChange([entry("tech"), entry("tech", "ISA")])!, /same/);
  assert.match(describeChange([entry("tech"), entry("health")])!, /changed/);
});

test("clearHistory empties it", () => {
  recordResult(entry("tech"));
  clearHistory();
  assert.deepEqual(loadHistory(), []);
});
