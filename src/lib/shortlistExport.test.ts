import test from "node:test";
import assert from "node:assert/strict";
import { shortlistCsv, shortlistText } from "./shortlistExport";
import type { CareerRecord } from "../ml/runtime";

const mk = (c: string, t: string, f: CareerRecord["f"], z: number): CareerRecord => ({ c, t, d: "", f, z, v: [] });

test("an empty shortlist says so", () => {
  assert.equal(shortlistText([]), "My career shortlist is empty.");
  assert.equal(shortlistCsv([]), "code,title,field,education\n");
});

test("the text list is numbered with field and education and ends with a reminder", () => {
  const out = shortlistText([mk("15-1252.00", "Software Developers", "tech", 4), mk("29-1141.00", "Registered Nurses", "health", 4)]);
  const lines = out.split("\n");
  assert.match(lines[2], /^1\. Software Developers - .+, A bachelor's degree$/);
  assert.match(lines[3], /^2\. Registered Nurses/);
  assert.match(lines.at(-1)!, /official websites/);
});

test("csv has a header and quotes titles with commas", () => {
  const csv = shortlistCsv([mk("11-1011.00", "Chief Executives, Public", "biz", 5)]).trim().split("\n");
  assert.equal(csv[0], "code,title,field,education");
  assert.match(csv[1], /^11-1011\.00,"Chief Executives, Public",/);
});

test("titles that look like formulas are neutralised", () => {
  const csv = shortlistCsv([mk("x", "=SUM(A1)", "tech", 4)]);
  assert.ok(csv.includes("'=SUM(A1)"));
});

test("an unknown job zone does not break either format", () => {
  assert.match(shortlistText([mk("x", "Odd", "tech", 9)]), /training varies/);
  assert.ok(shortlistCsv([mk("x", "Odd", "tech", 9)]).trim().endsWith(","));
});
