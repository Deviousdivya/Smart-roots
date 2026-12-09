import { FIELDS, type FieldId } from "../data/fields";
import type { Grade, Stream } from "../data/questions";
import type { Analysis } from "./analysis";

/** What the student told us on the first screen. Kept in the browser; only grade, stream and the optional note can leave it. */
export interface Profile {
  name: string;
  grade: Grade;
  stream: Stream;
  dream: string;
}

export interface MentorAdvice {
  headline: string;
  story: string;
  strengthsInsight: string[];
  roadmap: { horizon: string; steps: string[] }[];
  questionsToExplore: string[];
  realityCheck: string;
}

/** Where the advice on screen came from: Gemini (the AI mentor) or the built-in roadmap. */
export type AdviceSource = "gemini" | "built-in";

export type Band = "strong" | "good" | "explore";
export const bandFor = (p: number): Band => (p >= 0.5 ? "strong" : p >= 0.2 ? "good" : "explore");
export const BAND_LABEL: Record<Band, string> = { strong: "Strong match", good: "Good match", explore: "Worth exploring" };

/**
 * Exactly what is sent to the AI mentor, and nothing else: no name, no email, no raw answers.
 * (Shown to the student before they press the button, see Result.tsx.)
 */
export function buildMentorRequest(analysis: Analysis, profile: Profile) {
  return {
    grade: profile.grade,
    stream: profile.stream,
    dream: profile.dream.trim(),
    interestCode: analysis.strengths.interestCode,
    strengths: analysis.strengths.topSubjects.map((m) => m.label),
    workStyle: analysis.strengths.workStyle.map((m) => m.label),
    fields: analysis.fields.slice(0, 3).map((f) => ({ name: FIELDS[f.field].name, band: bandFor(f.probability), because: f.because })),
    careers: analysis.careers.slice(0, 6).map((c) => ({ title: c.title, fit: Math.round(c.fit * 100) / 100 })),
  };
}

export type MentorFailure = "unavailable" | "upstream" | "bad_response" | "rate_limited" | "network";

export class MentorUnavailable extends Error {
  constructor(public kind: MentorFailure) {
    super(kind);
  }
}

const isAdvice = (a: unknown): a is MentorAdvice => {
  const x = a as MentorAdvice;
  return !!x && typeof x.headline === "string" && typeof x.story === "string" && Array.isArray(x.strengthsInsight) && Array.isArray(x.roadmap) &&
    x.roadmap.every((r) => typeof r?.horizon === "string" && Array.isArray(r.steps)) && Array.isArray(x.questionsToExplore) && typeof x.realityCheck === "string";
};

/** Step 1 of the mentor ladder: ask Gemini through our server. Any failure throws MentorUnavailable. */
export async function askMentor(
  request: ReturnType<typeof buildMentorRequest>,
  fetchImpl: typeof fetch = fetch,
  timeoutMs = 28000,
): Promise<MentorAdvice> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl("/api/mentor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request), signal: controller.signal });
    if (!res.ok) {
      const kind = res.status === 503 ? "unavailable" : res.status === 429 ? "rate_limited" : "upstream";
      throw new MentorUnavailable(kind);
    }
    const body = (await res.json()) as { advice?: unknown };
    if (!isAdvice(body.advice)) throw new MentorUnavailable("bad_response");
    return body.advice;
  } catch (err) {
    if (err instanceof MentorUnavailable) throw err;
    throw new MentorUnavailable("network");
  } finally {
    clearTimeout(timer);
  }
}

const list = (items: string[]): string => (items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);

/** Step 2 of the mentor ladder: a roadmap written from the pathway notes in src/data/fields.ts. Needs no network. */
export function builtInAdvice(analysis: Analysis, profile: Profile): MentorAdvice {
  const best = FIELDS[analysis.fields[0].field];
  const second = FIELDS[analysis.fields[1].field];
  const s = analysis.strengths;
  const exploring = ["Class 8", "Class 9", "Class 10"].includes(profile.grade);
  const first = profile.name.trim() ? `${profile.name.trim()}, ` : "";

  const horizon3 = exploring
    ? [`Before choosing a stream after Class 10, read about ${best.name} and ${second.name}.`, best.streams, `Talk to two people who work in ${best.name.toLowerCase()} and ask what a normal day looks like.`]
    : [`Compare these routes after school: ${list(best.afterSchool.slice(0, 3))}.`, `Entrance exams to look into: ${list(best.exams.slice(0, 3))}. Always confirm dates and rules on the official website.`, `Keep ${second.name} as your second option, so you have a plan B you actually like.`];

  return {
    headline: `${first}your strongest direction right now is ${best.name}`,
    story:
      `Your answers point most strongly toward ${best.name}, with ${second.name} close behind. Your interest code is ${s.interestCode}, which means you are drawn to ${list(s.topInterests.map((m) => m.label.toLowerCase()))}. ` +
      `${best.about} This is a starting point for exploring, not a verdict: interests grow and change, and many careers sit between fields.`,
    strengthsInsight: [
      `Your top school strengths are ${list(s.topSubjects.map((m) => m.label))}. Keep building them, because they open the most doors.`,
      s.workStyle.length ? `You work best when you are ${list(s.workStyle.map((m) => m.label.toLowerCase()))}. Look for projects and teams that let you do that.` : "You are flexible in how you work, which means you can adapt to many kinds of teams.",
      `Matching careers include ${list(analysis.careers.slice(0, 3).map((c) => c.title))}. Read what each one really involves day to day.`,
    ],
    roadmap: [
      { horizon: "Next 30 days", steps: best.startNow },
      { horizon: "This school year", steps: [`Put extra effort into ${list(best.subjects.slice(0, 3))}.`, `Try one small project connected to ${best.name.toLowerCase()} and keep what you make.`, `Ask a teacher or senior student what they would do in your place.`] },
      { horizon: "After school", steps: horizon3 },
    ],
    questionsToExplore: [
      `What would a normal week look like for someone working in ${best.name.toLowerCase()}?`,
      `Which part of ${best.name.toLowerCase()} could I try for free this month?`,
      `What would I enjoy about ${second.name.toLowerCase()} that I would miss in ${best.name.toLowerCase()}?`,
    ],
    realityCheck:
      "This result comes from your answers and from data about real jobs, so it is only as good as the answers. Check courses, exams and fees on official websites, and talk to a teacher, parent or counsellor before any big decision.",
  };
}

export const fieldOf = (id: FieldId) => FIELDS[id];
