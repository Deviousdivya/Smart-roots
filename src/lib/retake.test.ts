import test from "node:test";
import assert from "node:assert/strict";
import { RETAKE_AFTER_DAYS, retakeReminder } from "./retake";
import type { HistoryEntry } from "./history";

const NOW = new Date("2026-12-16T12:00:00Z");
const at = (daysAgo: number): HistoryEntry => ({ at: new Date(NOW.getTime() - daysAgo * 86_400_000).toISOString(), interestCode: "IAS", fields: [{ field: "tech", percent: 60 }] });

test("no history means no reminder", () => assert.equal(retakeReminder([], NOW), null));

test("a recent result needs no reminder", () => {
  assert.equal(retakeReminder([at(10)], NOW), null);
  assert.equal(retakeReminder([at(RETAKE_AFTER_DAYS - 1)], NOW), null);
});

test("an old result triggers a reminder with the number of months", () => {
  assert.match(retakeReminder([at(RETAKE_AFTER_DAYS)], NOW)!, /about 6 months/);
  assert.match(retakeReminder([at(400)], NOW)!, /about 13 months/);
});

test("only the latest result counts", () => {
  assert.equal(retakeReminder([at(900), at(5)], NOW), null);
});

test("a bad or future date gives no reminder", () => {
  assert.equal(retakeReminder([{ ...at(1), at: "nonsense" }], NOW), null);
  assert.equal(retakeReminder([at(-30)], NOW), null);
});
