import type { CareerRecord } from "../ml/runtime";

const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
const norm = (a: number[]) => Math.sqrt(dot(a, a));

/** Cosine similarity of two career profiles, from -1 to 1 (0 if either profile is flat). */
export function profileSimilarity(a: CareerRecord, b: CareerRecord): number {
  const d = norm(a.v) * norm(b.v);
  return d === 0 ? 0 : dot(a.v, b.v) / d;
}

/**
 * Careers whose strengths-and-interests profile is closest to the given one, best first.
 * Handy for "if you like this, also look at…". The career itself is never included.
 */
export function similarCareers(careers: CareerRecord[], code: string, count = 5): CareerRecord[] {
  const base = careers.find((c) => c.c === code);
  if (!base) return [];
  return careers
    .filter((c) => c.c !== code)
    .map((c) => ({ c, s: profileSimilarity(base, c) }))
    .sort((a, b) => b.s - a.s || a.c.t.localeCompare(b.c.t))
    .slice(0, Math.max(0, count))
    .map((x) => x.c);
}
