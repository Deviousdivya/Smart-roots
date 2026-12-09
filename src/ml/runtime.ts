import model from "./careerModel.json";
import type { FeatureId } from "../data/features";
import type { FieldId } from "../data/fields";

/**
 * Runs the trained career-field model in the browser: no ML library, just a few matrix multiplies on a 24 KB JSON file.
 * ml/train.py exports it; src/ml/career.test.ts proves this code gives the same answers as scikit-learn.
 */
export interface Layer {
  weights: number[][];
  bias: number[];
}

export const MODEL = model as unknown as {
  version: number;
  kind: "mlp" | "linear";
  features: FeatureId[];
  classes: FieldId[];
  ratingCenter: number;
  ratingSpread: number;
  groups: [number, number][];
  scaler: { mean: number[]; scale: number[] };
  layers: Layer[];
  metrics: ModelMetrics;
};

export interface ModelMetrics {
  chosen: string;
  occupations: number;
  heldOutOccupations: number;
  trainStudents: number;
  reference: { gradient_boosting_top1: number; gradient_boosting_top3: number; noise_free_answers_top1: number; noise_free_answers_top3: number };
  evaluation: Record<string, { top1: number; top3: number; macro_f1: number; log_loss?: number }>;
  chosenPerFieldTop1: Record<string, number>;
  dataSource: string;
}

const softmax = (v: number[]): number[] => {
  const max = Math.max(...v);
  const e = v.map((x) => Math.exp(x - max));
  const sum = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / sum);
};

/** People rate themselves more or less generously. Each answer group is centred per person so only RELATIVE strengths remain. */
export function ipsatize(ratings: number[]): number[] {
  const out = [...ratings];
  for (const [a, b] of MODEL.groups) {
    const mean = ratings.slice(a, b).reduce((s, x) => s + x, 0) / (b - a);
    for (let i = a; i < b; i++) out[i] = ratings[i] - mean + MODEL.ratingCenter;
  }
  return out;
}

/** Probability of each career field for a model input (already centred with ipsatize). Throws if the result is not usable. */
export function predictFields(input: number[]): number[] {
  if (input.length !== MODEL.features.length || input.some((x) => !Number.isFinite(x))) throw new Error("bad model input");
  let a = input.map((x, i) => (x - MODEL.scaler.mean[i]) / MODEL.scaler.scale[i]);
  MODEL.layers.forEach((layer, index) => {
    const out = layer.weights.map((row, r) => row.reduce((sum, w, c) => sum + w * a[c], layer.bias[r]));
    a = index === MODEL.layers.length - 1 ? out : out.map((v) => Math.max(0, v));
  });
  const p = softmax(a);
  if (p.length !== MODEL.classes.length || p.some((x) => !Number.isFinite(x)) || Math.abs(p.reduce((s, x) => s + x, 0) - 1) > 1e-6) {
    throw new Error("model produced an invalid result");
  }
  return p;
}

export interface CareerRecord {
  /** O*NET-SOC code */
  c: string;
  /** title */
  t: string;
  /** one-sentence description */
  d: string;
  /** career field */
  f: FieldId;
  /** job zone, 3 to 5 */
  z: number;
  /** relative profile over the 21 features (z-scores, centred per group) */
  v: number[];
}

let careersPromise: Promise<CareerRecord[]> | null = null;

/** The 532-occupation table, loaded only when a result is shown. */
export function loadCareers(): Promise<CareerRecord[]> {
  careersPromise ??= import("./careers.json").then((m) => (m as unknown as { careers: CareerRecord[] }).careers);
  return careersPromise;
}
