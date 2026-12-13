/** Careers a student has starred to come back to. Stored in this browser only, like the quiz session. */
const KEY = "smartroots.shortlist.v1";
export const MAX_SHORTLIST = 30;

export function loadShortlist(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // keep only plausible O*NET-SOC codes such as "15-1252.00", once each
    const codes = parsed.filter((c): c is string => typeof c === "string" && /^\d{2}-\d{4}\.\d{2}$/.test(c));
    return [...new Set(codes)].slice(0, MAX_SHORTLIST);
  } catch {
    return [];
  }
}

function save(codes: string[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(codes));
  } catch {
    /* storage may be blocked; the list still works for this visit */
  }
}

/** Adds the career if it is missing, removes it if present. Returns the new list. */
export function toggleShortlist(code: string): string[] {
  const current = loadShortlist();
  const next = current.includes(code) ? current.filter((c) => c !== code) : [...current, code].slice(-MAX_SHORTLIST);
  save(next);
  return next;
}

export function clearShortlist(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
