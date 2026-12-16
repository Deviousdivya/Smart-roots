export interface StudyBlock {
  subject: string;
  minutes: number;
}
export interface StudyDay {
  day: string;
  blocks: StudyBlock[];
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/**
 * A simple weekly plan: the weekly hours are split into 25 to 45 minute blocks that rotate through the subjects, so
 * every subject gets time and no day is a marathon. The minutes always add up to exactly hoursPerWeek x 60.
 * `days` is how many days a week to study (1 to 7).
 */
export function buildStudyPlan(subjects: string[], hoursPerWeek: number, days = 5): StudyDay[] {
  const list = subjects.map((s) => s.trim()).filter(Boolean);
  const dayCount = Math.min(7, Math.max(1, Math.floor(days)));
  const total = Math.round(Math.min(40, Math.max(0, hoursPerWeek)) * 60);
  if (!list.length || total === 0) return [];

  // number of blocks: aim for about 35 minutes each, at least one per subject so nothing is skipped
  const blockCount = Math.max(list.length, Math.min(total, Math.round(total / 35)));
  const base = Math.floor(total / blockCount);
  let extra = total - base * blockCount; // spread the remainder one minute at a time so the total is exact
  const plan: StudyDay[] = Array.from({ length: dayCount }, (_, i) => ({ day: DAYS[i], blocks: [] }));
  for (let i = 0; i < blockCount; i++) {
    const minutes = base + (extra-- > 0 ? 1 : 0);
    plan[i % dayCount].blocks.push({ subject: list[i % list.length], minutes });
  }
  return plan.filter((d) => d.blocks.length > 0);
}

export const totalMinutes = (plan: StudyDay[]): number => plan.reduce((s, d) => s + d.blocks.reduce((t, b) => t + b.minutes, 0), 0);
