import type { HistoryEntry } from "./history";

export const RETAKE_AFTER_DAYS = 180;

/**
 * Interests grow, so a result is worth repeating about twice a year. Returns a gentle reminder once the latest saved
 * result is at least RETAKE_AFTER_DAYS old, otherwise null (also null for an unreadable date or one in the future).
 */
export function retakeReminder(history: HistoryEntry[], now: Date = new Date()): string | null {
  const last = history.at(-1);
  if (!last) return null;
  const then = Date.parse(last.at);
  if (Number.isNaN(then)) return null;
  const days = Math.floor((now.getTime() - then) / 86_400_000);
  if (days < RETAKE_AFTER_DAYS) return null;
  const months = Math.round(days / 30);
  return `It has been about ${months} months since your last quiz. Interests grow, so it may be worth taking it again.`;
}
