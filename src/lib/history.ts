import type { Analysis } from "./analysis";

/** A short record of one finished quiz, kept in this browser so a student can see how their results change. */
export interface HistoryEntry {
  at: string;
  interestCode: string;
  /** top three fields with their match percent */
  fields: { field: string; percent: number }[];
}

const KEY = "smartroots.history.v1";
export const MAX_HISTORY = 5;

export function entryFrom(analysis: Analysis, now: Date = new Date()): HistoryEntry {
  return {
    at: now.toISOString(),
    interestCode: analysis.strengths.interestCode,
    fields: analysis.fields.slice(0, 3).map((f) => ({ field: f.field, percent: Math.round(f.probability * 100) })),
  };
}

const valid = (e: unknown): e is HistoryEntry => {
  const x = e as HistoryEntry;
  return !!x && typeof x.at === "string" && !Number.isNaN(Date.parse(x.at)) && typeof x.interestCode === "string" && x.interestCode.length <= 3 &&
    Array.isArray(x.fields) && x.fields.length <= 3 && x.fields.every((f) => typeof f?.field === "string" && Number.isFinite(f.percent));
};

/** Oldest first. */
export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(valid).slice(-MAX_HISTORY) : [];
  } catch {
    return [];
  }
}

/**
 * Adds an entry unless the latest saved one has the same fields in the same order (so reloading the results page
 * does not fill the history with copies). Keeps the newest MAX_HISTORY. Returns the new list.
 */
export function recordResult(entry: HistoryEntry): HistoryEntry[] {
  const list = loadHistory();
  const last = list.at(-1);
  const same = last && last.fields.map((f) => f.field).join() === entry.fields.map((f) => f.field).join() && last.interestCode === entry.interestCode;
  const next = same ? list : [...list, entry].slice(-MAX_HISTORY);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage blocked: the page still works */
  }
  return next;
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

/** Plain-language change between the two most recent results, or null if there is only one. */
export function describeChange(list: HistoryEntry[]): string | null {
  if (list.length < 2) return null;
  const prev = list.at(-2)!, cur = list.at(-1)!;
  if (prev.fields[0].field === cur.fields[0].field) return "Your top field is the same as last time.";
  return "Your top field has changed since your last quiz. Interests grow, so that is normal.";
}
