import model from "./model.json";

/** Parent ratings (1-5) plus the numeric grade (1-10) the model was trained on. */
export interface ChildProfile {
  mathLevel: number;
  scienceLevel: number;
  languageLevel: number;
  focusAbility: number;
  curiosity: number;
  socialSkills: number;
  gradeNumber: number;
}

export interface ProgramScore {
  program: string;
  probability: number;
}

export interface Factor {
  feature: keyof ChildProfile;
  label: string;
  /** Change in the top program's probability if this feature were average. */
  impact: number;
}

export interface Prediction {
  program: string;
  probability: number;
  ranking: ProgramScore[];
  confidence: "high" | "moderate" | "low";
  factors: Factor[];
}

interface Layer {
  weights: number[][];
  bias: number[];
}

const FEATURES = model.features as (keyof ChildProfile)[];
const CLASSES = model.classes as string[];
const LAYERS = model.layers as Layer[];
const MEAN = model.scaler.mean;
const SCALE = model.scaler.scale;

const FEATURE_LABELS: Record<keyof ChildProfile, string> = {
  mathLevel: "Mathematics",
  scienceLevel: "Science",
  languageLevel: "Language",
  focusAbility: "Focus",
  curiosity: "Curiosity",
  socialSkills: "Social skills",
  gradeNumber: "Grade level",
};

export function gradeToNumber(grade: string): number {
  const n = parseInt(grade.replace(/\D/g, ""), 10);
  return Number.isFinite(n) ? Math.min(10, Math.max(1, n)) : 5;
}

function softmax(logits: number[]): number[] {
  const max = Math.max(...logits);
  const exps = logits.map((v) => Math.exp(v - max));
  const total = exps.reduce((a, b) => a + b, 0);
  return exps.map((v) => v / total);
}

/** Full class-probability vector for a profile. Pure and deterministic. */
export function predictProba(profile: ChildProfile): number[] {
  let activations = FEATURES.map((f, i) => (profile[f] - MEAN[i]) / SCALE[i]);

  LAYERS.forEach((layer, index) => {
    const out = layer.weights.map(
      (row, r) => row.reduce((sum, w, c) => sum + w * activations[c], layer.bias[r]),
    );
    const isLast = index === LAYERS.length - 1;
    activations = isLast ? out : out.map((v) => Math.max(0, v));
  });

  return softmax(activations);
}

function confidenceBand(p: number, runnerUp: number): Prediction["confidence"] {
  if (p >= 0.7 && p - runnerUp >= 0.3) return "high";
  if (p >= 0.5) return "moderate";
  return "low";
}

/**
 * Predict the best program, with a ranked list and the features that moved the
 * answer most. Impact is measured by resetting one feature at a time to the
 * training average and seeing how much the winning probability falls.
 */
export function predict(profile: ChildProfile): Prediction {
  const proba = predictProba(profile);
  const ranking = proba
    .map((probability, i) => ({ program: CLASSES[i], probability }))
    .sort((a, b) => b.probability - a.probability);

  const topIndex = CLASSES.indexOf(ranking[0].program);

  const factors = FEATURES.map((feature, i) => {
    const neutral = { ...profile, [feature]: MEAN[i] };
    const impact = proba[topIndex] - predictProba(neutral)[topIndex];
    return { feature, label: FEATURE_LABELS[feature], impact };
  })
    .filter((f) => f.impact > 0.002)
    .sort((a, b) => b.impact - a.impact)
    .slice(0, 3);

  return {
    program: ranking[0].program,
    probability: ranking[0].probability,
    ranking,
    confidence: confidenceBand(ranking[0].probability, ranking[1].probability),
    factors,
  };
}

export const modelInfo = model.metrics as {
  chosen: string;
  testAccuracy: number;
  trainRows: number;
  dataIsSynthetic: boolean;
};
