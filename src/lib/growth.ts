import { FEATURES, FEATURE_IDS, type FeatureId } from "../data/features";
import { MODEL, ipsatize, type CareerRecord } from "../ml/runtime";

export interface GrowthArea {
  feature: FeatureId;
  label: string;
  /** how far the career leans on this beyond where the student is now (z-score units) */
  gap: number;
}

/** The student's ratings on the same relative scale as a career profile (same maths as the matching step). */
export function studentProfile(ratings: number[]): number[] {
  return ipsatize(ratings).map((x) => (x - MODEL.ratingCenter) / MODEL.ratingSpread);
}

const LEANS_ON = 0.3; // the career must clearly lean on a feature for it to count as something to build

/**
 * What a student could build to move toward a career: features the career leans on more than the student currently
 * shows, biggest gap first. Empty when the student already covers everything the career leans on.
 */
export function growthAreas(ratings: number[], career: CareerRecord, top = 3): GrowthArea[] {
  const me = studentProfile(ratings);
  return FEATURE_IDS.map((id, i) => ({ feature: id, label: FEATURES[id].label, gap: career.v[i] - me[i], leans: career.v[i] }))
    .filter((g) => g.leans > LEANS_ON && g.gap > 0.1)
    .sort((a, b) => b.gap - a.gap)
    .slice(0, Math.max(0, top))
    .map(({ feature, label, gap }) => ({ feature, label, gap: Math.round(gap * 100) / 100 }));
}
