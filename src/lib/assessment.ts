import { QUESTIONS } from "../data/questions";
import { TRAIT_IDS, TRAITS, type TraitId, type TraitScores } from "../data/traits";
import { gradeToNumber, predict, type ChildProfile, type Prediction } from "../ml/predict";

export interface Session {
  childName: string;
  grade: string;
  /** Chosen option index for each answered question id. */
  answers: Record<string, number>;
}

export interface AssessmentResult {
  traits: TraitScores;
  profile: ChildProfile;
  prediction: Prediction;
}

export function isComplete(answers: Record<string, number>): boolean {
  return QUESTIONS.every((q) => Number.isInteger(answers[q.id]) && answers[q.id] >= 0 && answers[q.id] < q.options.length);
}

/** Average each trait's answers into the model's 1-5 rating (halves round up). */
export function scoreTraits(answers: Record<string, number>): TraitScores {
  const out = {} as TraitScores;
  for (const trait of TRAIT_IDS) {
    const scores = QUESTIONS.filter((q) => q.trait === trait).map((q) => q.options[answers[q.id]].score);
    const average = scores.reduce((a, b) => a + b, 0) / scores.length;
    out[trait] = Math.min(5, Math.max(1, Math.floor(average + 0.5)));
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

export function growthOf(traits: TraitScores): TraitId[] {
  const strong = new Set(strengthsOf(traits).items);
  return [...rankTraits(traits)]
    .reverse()
    .filter((t) => traits[t] <= 3 && !strong.has(t))
    .slice(0, 2);
}

export function levelWord(score: number): string {
  return ["", "Emerging", "Developing", "Capable", "Strong", "Exceptional"][score] ?? "";
}

export function traitLabel(id: TraitId): string {
  return TRAITS[id].label;
}

// ---------- Session persistence (kept per tab so a refresh never loses progress) ----------
const KEY = "smartroots:session:v1";

export function loadSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    if (typeof parsed.childName !== "string" || typeof parsed.grade !== "string" || typeof parsed.answers !== "object") return null;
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
