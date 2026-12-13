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
