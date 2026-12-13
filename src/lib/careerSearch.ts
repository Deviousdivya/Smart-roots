import type { FieldId } from "../data/fields";
import type { CareerRecord } from "../ml/runtime";

export interface SearchOptions {
  /** only careers in this field */
  field?: FieldId | null;
  /** only careers at this job zone (3 vocational, 4 bachelor's, 5 master's or higher) */
  zone?: number | null;
  limit?: number;
}

/** Lower is better: 0 title starts with the query, 1 a word starts with it, 2 appears inside the title, 3 only the description. */
function rank(career: CareerRecord, q: string): number {
  const title = career.t.toLowerCase();
  if (title.startsWith(q)) return 0;
  if (title.split(/[^a-z0-9]+/).some((w) => w.startsWith(q))) return 1;
  if (title.includes(q)) return 2;
  if (career.d.toLowerCase().includes(q)) return 3;
  return -1;
}

/**
 * Ranked career search. Matches on the title first and the description second, so "nurse" lists "Registered Nurses"
 * before an occupation that merely mentions nursing. A query shorter than two letters returns nothing.
 */
export function searchCareers(careers: CareerRecord[], query: string, { field = null, zone = null, limit = 24 }: SearchOptions = {}): CareerRecord[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const hits: { career: CareerRecord; score: number }[] = [];
  for (const career of careers) {
    if (field && career.f !== field) continue;
    if (zone && career.z !== zone) continue;
    const score = rank(career, q);
    if (score >= 0) hits.push({ career, score });
  }
  hits.sort((a, b) => a.score - b.score || a.career.t.localeCompare(b.career.t));
  return hits.slice(0, limit).map((h) => h.career);
}
