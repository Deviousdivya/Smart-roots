import { QUESTIONS } from "../data/questions";
import { TRAIT_IDS, type TraitId, type TraitScores } from "../data/traits";
import { gradeToNumber, predict, type ChildProfile, type Prediction } from "../ml/predict";

export interface Session {
  childName: string;
  grade: string;
  /** The 1-5 answer for each question, keyed by question id (the trait id). */
  answers: Record<string, number>;
}

export interface AssessmentResult {
  traits: TraitScores;
  profile: ChildProfile;
  prediction: Prediction;
}

const validAnswer = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 5;

export function isComplete(answers: Record<string, number>): boolean {
  return QUESTIONS.every((q) => validAnswer(answers[q.id]));
}

/** Each answer is already the 1-5 rating the model was trained on. */
export function scoreTraits(answers: Record<string, number>): TraitScores {
  const out = {} as TraitScores;
  for (const trait of TRAIT_IDS) {
    const v = answers[trait];
    out[trait] = validAnswer(v) ? v : 3;
  }
  return out;
}

export function toProfile(traits: TraitScores, grade: string): ChildProfile {
  return {
    mathLevel: traits.math,
    scienceLevel: traits.science,
    languageLevel: traits.language,
    focusAbility: traits.focus,
    curiosity: traits.curiosity,
    socialSkills: traits.social,
    gradeNumber: gradeToNumber(grade),
  };
}

export function computeResult(session: Session): AssessmentResult {
  const traits = scoreTraits(session.answers);
  const profile = toProfile(traits, session.grade);
  return { traits, profile, prediction: predict(profile) };
}

/** Traits ordered strongest first; ties keep the canonical trait order. */
export function rankTraits(traits: TraitScores): TraitId[] {
  return [...TRAIT_IDS].sort((a, b) => traits[b] - traits[a] || TRAIT_IDS.indexOf(a) - TRAIT_IDS.indexOf(b));
}

export function strengthsOf(traits: TraitScores): { items: TraitId[]; relative: boolean } {
  const ranked = rankTraits(traits);
  const strong = ranked.filter((t) => traits[t] >= 4).slice(0, 2);
  return strong.length > 0 ? { items: strong, relative: false } : { items: ranked.slice(0, 1), relative: true };
}

/** The one or two traits most worth nurturing (rated 3 or below, and not a strength). */
export function growthOf(traits: TraitScores): TraitId[] {
  const strong = new Set(strengthsOf(traits).items);
  return [...rankTraits(traits)]
    .reverse()
    .filter((t) => traits[t] <= 3 && !strong.has(t))
    .slice(0, 2);
}

export function levelWord(score: number): string {
  return ["", "Emerging", "Developing", "Proficient", "Advanced", "Exceptional"][score] ?? "";
}

/** Plain-language description of how clear the match is. */
export function matchWords(prediction: Prediction): { label: string; detail: string } {
  const second = prediction.ranking[1];
  if (prediction.confidence === "high") return { label: "Strong match", detail: "The answers point clearly in one direction." };
  if (prediction.confidence === "moderate") return { label: "Good match", detail: `${second.program} is a close second.` };
  return { label: "A close call", detail: `Also fits ${second.program}. More than one path could work well.` };
}

// ---------- Session persistence (kept per tab so a refresh never loses progress) ----------
const KEY = "smartroots:session:v2";

export function loadSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    if (typeof parsed.childName !== "string" || typeof parsed.grade !== "string" || typeof parsed.answers !== "object" || parsed.answers === null) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(session: Session): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(session));
  } catch {
    /* storage unavailable: the flow still works for this page view */
  }
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(KEY);
    sessionStorage.removeItem(`${KEY}:saved`);
  } catch {
    /* ignore */
  }
}

export const SAVED_FLAG = `${KEY}:saved`;
