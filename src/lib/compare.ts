import { FEATURES, FEATURE_IDS, type FeatureId } from "../data/features";
import type { CareerRecord } from "../ml/runtime";

export interface FeatureGap {
  feature: FeatureId;
  label: string;
  /** values from the two careers' relative profiles */
  a: number;
  b: number;
  /** a - b: positive means the first career leans on this more */
  diff: number;
}

export interface Comparison {
  /** what both careers lean on (both clearly above average), strongest first */
  shared: FeatureGap[];
  /** where the careers differ most, biggest gap first */
  differences: FeatureGap[];
}

const LEAN = 0.3; // a z-score above this counts as "leans on this"

/** Side-by-side comparison of two careers over the 21 measured interests, strengths and work styles. */
export function compareCareers(a: CareerRecord, b: CareerRecord, top = 4): Comparison {
  const gaps: FeatureGap[] = FEATURE_IDS.map((id, i) => ({ feature: id, label: FEATURES[id].label, a: a.v[i], b: b.v[i], diff: a.v[i] - b.v[i] }));
  const shared = gaps.filter((g) => g.a > LEAN && g.b > LEAN).sort((x, y) => Math.min(y.a, y.b) - Math.min(x.a, x.b)).slice(0, top);
  const differences = [...gaps].sort((x, y) => Math.abs(y.diff) - Math.abs(x.diff)).slice(0, top);
  return { shared, differences };
}
