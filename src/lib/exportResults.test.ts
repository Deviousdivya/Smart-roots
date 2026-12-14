import test from "node:test";
import assert from "node:assert/strict";
import { analyze } from "./analysis";
import { buildExport, exportFileName } from "./exportResults";
import { ALL_QUESTIONS } from "../data/questions";

const profile = { name: "Asha Rao", grade: "Class 10", stream: "Not chosen yet", dream: "Build apps" } as const;
const NOW = new Date("2026-12-13T10:00:00Z");

test("export mirrors the analysis and carries no raw answers", async () => {
  const answers = Object.fromEntries(ALL_QUESTIONS.map((q, i) => [q.id, (i % 5) + 1]));
  const analysis = await analyze(answers);
  const out = buildExport(analysis, { ...profile }, NOW);
  assert.equal(out.exportedAt, "2026-12-13T10:00:00.000Z");
  assert.equal(out.fields.length, analysis.fields.length);
  assert.equal(out.fields[0].field, analysis.fields[0].field);
  assert.ok(out.fields.every((f) => f.matchPercent >= 0 && f.matchPercent <= 100));
  assert.equal(out.careers.length, analysis.careers.length);
  assert.equal(out.interestCode, analysis.strengths.interestCode);
  assert.ok(!("answers" in out));
  assert.doesNotThrow(() => JSON.parse(JSON.stringify(out)));
});

test("file names are slugged and dated", () => {
  assert.equal(exportFileName({ ...profile }, NOW), "smartroots-asha-rao-2026-12-13.json");
  assert.equal(exportFileName({ ...profile, name: "  " }, NOW), "smartroots-2026-12-13.json");
  assert.equal(exportFileName({ ...profile, name: "../../Evil<script>" }, NOW), "smartroots-evil-script-2026-12-13.json");
});

import { summaryText } from "./exportResults";

test("the text summary lists fields, careers and the disclaimer, and omits an empty name", async () => {
  const answers = Object.fromEntries(ALL_QUESTIONS.map((q, i) => [q.id, (i % 5) + 1]));
  const analysis = await analyze(answers);
  const named = summaryText(buildExport(analysis, { ...profile }, NOW));
  assert.match(named, /^My Smartroots results \(Asha Rao\)/);
  assert.match(named, /Fields that fit:/);
  assert.match(named, /Careers to look at:/);
  assert.match(named, /guidance, not a test/);
  assert.equal(named.split("\n").filter((l) => l.startsWith("- ")).length, 3 + 5);
  const anon = summaryText(buildExport(analysis, { ...profile, name: "" }, NOW));
  assert.match(anon, /^My Smartroots results\n/);
});
