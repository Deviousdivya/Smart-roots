import assert from "node:assert/strict";
import { test } from "node:test";
import { PROGRAMS, TRAITS as API_TRAITS, buildReport, escapeHtml, parsePayload } from "../../api/index.ts";
import { PROGRAM_CATALOG } from "../data/programCatalog.ts";
import { TRAIT_IDS, TRAITS } from "../data/traits.ts";

const valid = {
  email: "parent@example.com",
  parentName: "Priya",
  childName: "Aarav",
  grade: "Grade 6",
  program: "Innovation & Design Lab",
  probability: 0.66,
  runnerUp: { program: "Elite Scholars Program", probability: 0.34 },
  traits: { math: 4, science: 4, language: 3, focus: 3, curiosity: 5, social: 3 },
};

test("accepts a well-formed payload", () => {
  const r = parsePayload(valid);
  assert.equal(r.ok, true);
});

test("rejects bad email, unknown program and out-of-range traits", () => {
  assert.equal(parsePayload({ ...valid, email: "nope" }).ok, false);
  assert.equal(parsePayload({ ...valid, program: "Free Money Program" }).ok, false);
  assert.equal(parsePayload({ ...valid, traits: { ...valid.traits, math: 9 } }).ok, false);
  assert.equal(parsePayload({ ...valid, childName: "A" }).ok, false);
  assert.equal(parsePayload(null).ok, false);
});

test("user text is escaped, so it cannot inject HTML into the email", () => {
  const evil = { ...valid, parentName: "<img src=x onerror=alert(1)>", childName: "Ana<script>" };
  const parsed = parsePayload(evil);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  const { html } = buildReport(parsed.value);
  assert.ok(!html.includes("<img src=x"));
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&lt;img src=x"));
});

test("report names the program and match strength", () => {
  const parsed = parsePayload(valid);
  if (!parsed.ok) throw new Error("unexpected");
  const { subject, html } = buildReport(parsed.value);
  assert.ok(subject.includes("Aarav") && subject.includes("The Little Inventor"));
  assert.ok(html.includes("Innovation &amp; Design Lab"));
  assert.ok(html.includes("66%"));
});

test("escapeHtml handles all five special characters", () => {
  assert.equal(escapeHtml(`<a href="x">'&'</a>`), "&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
});

test("the API's self-contained data copy matches src/data", () => {
  assert.deepEqual(
    PROGRAMS,
    PROGRAM_CATALOG.map((p) => ({ title: p.title, description: p.description, archetype: p.archetype, emoji: p.emoji, blurb: p.blurb, learnsBest: p.learnsBest })),
  );
  for (const id of TRAIT_IDS) {
    assert.deepEqual(API_TRAITS[id], { label: TRAITS[id].label, strength: TRAITS[id].strength, nurture: TRAITS[id].nurture });
  }
});
