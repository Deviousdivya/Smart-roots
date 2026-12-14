import type { Analysis } from "./analysis";
import type { Profile } from "./mentor";
import { bandFor } from "./mentor";
import { FIELDS } from "../data/fields";

export interface ResultsExport {
  app: "Smartroots Discovery";
  version: 1;
  exportedAt: string;
  profile: Profile;
  method: Analysis["tier"];
  interestCode: string;
  fields: { field: string; name: string; matchPercent: number; band: string; because: string[] }[];
  careers: { code: string; title: string; field: string; matchPercent: number }[];
  strengths: { topInterests: string[]; topSubjects: string[]; workStyle: string[] };
}

const pct = (x: number) => Math.round(x * 100);

/** A plain, shareable snapshot of a result. It holds what the student saw and nothing else (no raw answers). */
export function buildExport(analysis: Analysis, profile: Profile, now: Date = new Date()): ResultsExport {
  return {
    app: "Smartroots Discovery",
    version: 1,
    exportedAt: now.toISOString(),
    profile: { ...profile },
    method: analysis.tier,
    interestCode: analysis.strengths.interestCode,
    fields: analysis.fields.map((f) => ({ field: f.field, name: FIELDS[f.field].name, matchPercent: pct(f.probability), band: bandFor(f.probability), because: f.because })),
    careers: analysis.careers.map((c) => ({ code: c.code, title: c.title, field: c.field, matchPercent: pct(c.fit) })),
    strengths: {
      topInterests: analysis.strengths.topInterests.map((m) => m.label),
      topSubjects: analysis.strengths.topSubjects.map((m) => m.label),
      workStyle: analysis.strengths.workStyle.map((m) => m.label),
    },
  };
}

/** File name such as "smartroots-asha-2026-12-13.json". */
export function exportFileName(profile: Profile, now: Date = new Date()): string {
  const slug = profile.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30);
  return `smartroots-${slug ? slug + "-" : ""}${now.toISOString().slice(0, 10)}.json`;
}

/** A short plain-text summary a student can paste into a message or note. */
export function summaryText(out: ResultsExport): string {
  const lines = [`My Smartroots results${out.profile.name ? ` (${out.profile.name})` : ""}`, `Interest code: ${out.interestCode}`, "", "Fields that fit:"];
  for (const f of out.fields.slice(0, 3)) lines.push(`- ${f.name}: ${f.matchPercent}% (${f.band})`);
  lines.push("", "Careers to look at:");
  for (const c of out.careers.slice(0, 5)) lines.push(`- ${c.title} (${c.matchPercent}% match)`);
  if (out.strengths.topSubjects.length) lines.push("", `Strongest subjects: ${out.strengths.topSubjects.join(", ")}`);
  lines.push("", "This is guidance, not a test. Talk it over with a teacher, parent or counsellor.");
  return lines.join("\n");
}
