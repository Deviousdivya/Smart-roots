import { FEATURES, FEATURE_IDS, featureLabel, type FeatureId } from "../data/features";
import { FIELDS, FIELD_IDS, type FieldId } from "../data/fields";
import { ALL_QUESTIONS } from "../data/questions";
import { MODEL, ipsatize, loadCareers, predictFields, type CareerRecord } from "../ml/runtime";

/** Answers are ratings from 1 to 5, keyed by question id. */
export type Answers = Record<string, number>;

export interface FieldScore {
  field: FieldId;
  probability: number;
  /** The quiz results that pushed the student toward this field. */
  because: string[];
}

export interface CareerMatch {
  code: string;
  title: string;
  description: string;
  field: FieldId;
  jobZone: number;
  /** 0 to 1: how closely the career's profile matches the student's (cosine similarity, never below 0). */
  fit: number;
  because: string[];
}

export interface Measure {
  id: FeatureId;
  label: string;
  /** 1 to 5, averaged from the student's answers */
  value: number;
}

export interface Strengths {
  interests: Measure[];
  subjects: Measure[];
  styles: Measure[];
  /** Holland-style code from the three strongest relative interests, e.g. "IAS". */
  interestCode: string;
  topInterests: Measure[];
  topSubjects: Measure[];
  workStyle: Measure[];
}

/**
 * Which method produced the field result.
 *  - "model": the trained neural network (the normal path)
 *  - "rules": the no-learning fallback, which compares the student with the average profile of each field
 */
export type Tier = "model" | "rules";

export interface Analysis {
  tier: Tier;
  fields: FieldScore[];
  careers: CareerMatch[];
  strengths: Strengths;
  notes: string[];
}

const GROUP = { interest: [0, 6], strength: [6, 17], style: [17, 21] } as const;
const spread = MODEL.ratingSpread;

/** One rating per feature: the average of its answers; a missing answer counts as the middle (3). */
export function featureRatings(answers: Answers): number[] {
  const sums: Record<string, { total: number; n: number }> = {};
  for (const q of ALL_QUESTIONS) {
    const v = answers[q.id];
    if (typeof v === "number" && v >= 1 && v <= 5) {
      const s = (sums[q.feature] ??= { total: 0, n: 0 });
      s.total += v;
      s.n += 1;
    }
  }
  return FEATURE_IDS.map((id) => (sums[id] ? sums[id].total / sums[id].n : 3));
}

const measures = (ratings: number[], [a, b]: readonly [number, number]): Measure[] =>
  FEATURE_IDS.slice(a, b).map((id, i) => ({ id, label: FEATURES[id].label, value: Math.round(ratings[a + i] * 10) / 10 }));

export function strengthsFrom(ratings: number[]): Strengths {
  const centred = ipsatize(ratings);
  const interests = measures(ratings, GROUP.interest);
  const subjects = measures(ratings, GROUP.strength);
  const styles = measures(ratings, GROUP.style);
  const relative = (m: Measure) => centred[FEATURE_IDS.indexOf(m.id)];
  const topInterests = [...interests].sort((x, y) => relative(y) - relative(x) || y.value - x.value).slice(0, 3);
  return {
    interests,
    subjects,
    styles,
    interestCode: topInterests.map((m) => FEATURES[m.id].letter).join(""),
    topInterests,
    topSubjects: [...subjects].sort((x, y) => y.value - x.value || relative(y) - relative(x)).slice(0, 3),
    workStyle: styles.filter((m) => m.value >= 4),
  };
}

/** The student's relative profile, in the same units as the career profiles. */
function studentVector(ratings: number[]): number[] {
  return ipsatize(ratings).map((x) => (x - MODEL.ratingCenter) / spread);
}

const cosine = (a: number[], b: number[]): number => {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
};

/** The features that line up most between the student and a profile, in plain words. */
function because(s: number[], profile: number[], max = 3): string[] {
  return profile
    .map((v, i) => ({ i, score: s[i] * v }))
    .filter((x) => x.score > 0.15 && s[x.i] > 0.2)
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map((x) => featureLabel(FEATURE_IDS[x.i]));
}

/** Fallback (tier "rules"): compare the student with the average profile of every field. No learning involved. */
export function rulesFieldProbabilities(s: number[], careers: CareerRecord[]): number[] {
  const sims = MODEL.classes.map((f) => {
    const rows = careers.filter((c) => c.f === f);
    if (!rows.length) return 0;
    const mean = FEATURE_IDS.map((_, i) => rows.reduce((t, r) => t + r.v[i], 0) / rows.length);
    return cosine(s, mean);
  });
  const max = Math.max(...sims);
  const e = sims.map((x) => Math.exp((x - max) * 6));
  const sum = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / sum);
}

export interface Engine {
  predict: (input: number[]) => number[];
  loadCareers: () => Promise<CareerRecord[]>;
}

export const defaultEngine: Engine = { predict: predictFields, loadCareers };

/**
 * The fallback ladder for the analysis that always runs on the student's own device:
 *   1. trained model -> field probabilities
 *   2. if it fails or returns something unusable -> compare with each field's average profile (rules)
 *   3. if the career table cannot be loaded -> fields only, with the curated example careers of each field
 * The AI mentor (Gemini) is a separate, optional layer on top: see src/lib/mentor.ts.
 */
export async function analyze(answers: Answers, engine: Engine = defaultEngine): Promise<Analysis> {
  const ratings = featureRatings(answers);
  const strengths = strengthsFrom(ratings);
  const s = studentVector(ratings);
  const notes: string[] = [];

  let careers: CareerRecord[] = [];
  try {
    careers = await engine.loadCareers();
  } catch {
    notes.push("The detailed career list could not be loaded, so only the career fields are shown.");
  }

  let tier: Tier = "model";
  let probs: number[];
  try {
    probs = engine.predict(ipsatize(ratings));
  } catch {
    tier = "rules";
    probs = careers.length ? rulesFieldProbabilities(s, careers) : MODEL.classes.map(() => 1 / MODEL.classes.length);
    notes.push("The trained model was not available, so a simpler rule-based comparison was used instead.");
  }

  const fieldMeans = (f: FieldId) => {
    const rows = careers.filter((c) => c.f === f);
    return rows.length ? FEATURE_IDS.map((_, i) => rows.reduce((t, r) => t + r.v[i], 0) / rows.length) : null;
  };

  const fields: FieldScore[] = MODEL.classes
    .map((field, i) => ({ field, probability: probs[i], because: because(s, fieldMeans(field) ?? []) }))
    .sort((a, b) => b.probability - a.probability);
  const pField = Object.fromEntries(fields.map((f) => [f.field, f.probability])) as Record<FieldId, number>;

  const ranked = careers
    .map((c) => {
      const cos = cosine(s, c.v);
      return { c, cos, score: 0.65 * cos + 0.35 * pField[c.f] };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map<CareerMatch>(({ c, cos }) => ({
      code: c.c,
      title: c.t,
      description: c.d,
      field: c.f,
      jobZone: c.z,
      fit: Math.max(0, cos),
      because: because(s, c.v),
    }));

  return { tier, fields, careers: ranked, strengths, notes };
}

export { FIELD_IDS, FIELDS };
