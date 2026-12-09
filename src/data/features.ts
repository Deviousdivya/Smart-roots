/**
 * The 21 things the quiz measures. The ORDER matters: it is the order of the model's inputs and of every career profile
 * (ml/build_careers.py). Pure data, no React, so tests and the serverless mentor can reuse it.
 */
export const FEATURE_IDS = [
  // interests (Holland-style career interest types)
  "realistic", "investigative", "artistic", "social", "enterprising", "conventional",
  // school strengths
  "maths", "physical_science", "life_science", "computing", "engineering", "language", "people", "business", "arts", "law_public", "health",
  // how you like to work
  "innovation", "leadership", "teamwork", "detail",
] as const;
export type FeatureId = (typeof FEATURE_IDS)[number];

export type FeatureGroup = "interest" | "strength" | "style";

export interface FeatureInfo {
  id: FeatureId;
  group: FeatureGroup;
  /** Short name used on charts and chips. */
  label: string;
  /** One line a student understands. */
  blurb: string;
  /** Letter in the interest code (interests only). */
  letter?: string;
}

export const FEATURES: Record<FeatureId, FeatureInfo> = {
  realistic: { id: "realistic", group: "interest", label: "Hands-on", letter: "R", blurb: "You like building, fixing and working with tools, machines or the outdoors." },
  investigative: { id: "investigative", group: "interest", label: "Investigating", letter: "I", blurb: "You like working out how and why things happen, and solving hard problems." },
  artistic: { id: "artistic", group: "interest", label: "Creating", letter: "A", blurb: "You like making original things: art, writing, music, design or video." },
  social: { id: "social", group: "interest", label: "Helping", letter: "S", blurb: "You like teaching, caring for and working with people." },
  enterprising: { id: "enterprising", group: "interest", label: "Leading", letter: "E", blurb: "You like leading, persuading and starting new things." },
  conventional: { id: "conventional", group: "interest", label: "Organising", letter: "C", blurb: "You like order, accuracy, clear steps and working with numbers and records." },

  maths: { id: "maths", group: "strength", label: "Maths", blurb: "Numbers, patterns and logic." },
  physical_science: { id: "physical_science", group: "strength", label: "Physics & Chemistry", blurb: "How matter, energy and materials behave." },
  life_science: { id: "life_science", group: "strength", label: "Biology", blurb: "Living things, nature and the body." },
  computing: { id: "computing", group: "strength", label: "Computers & coding", blurb: "Software, electronics and how technology works." },
  engineering: { id: "engineering", group: "strength", label: "Making & machines", blurb: "How things are designed, built and kept running." },
  language: { id: "language", group: "strength", label: "English & communication", blurb: "Writing, speaking and telling stories." },
  people: { id: "people", group: "strength", label: "Understanding people", blurb: "Psychology, society and teaching." },
  business: { id: "business", group: "strength", label: "Money & business", blurb: "Economics, selling and managing." },
  arts: { id: "arts", group: "strength", label: "Art & design", blurb: "Visual design and fine arts." },
  law_public: { id: "law_public", group: "strength", label: "Law & public affairs", blurb: "Rules, rights, government and safety." },
  health: { id: "health", group: "strength", label: "Health & medicine", blurb: "The human body and keeping people well." },

  innovation: { id: "innovation", group: "style", label: "Trying new ways", blurb: "You like new approaches more than the usual way." },
  leadership: { id: "leadership", group: "style", label: "Taking the lead", blurb: "You are comfortable deciding for a group." },
  teamwork: { id: "teamwork", group: "style", label: "Working with others", blurb: "You do your best work around other people." },
  detail: { id: "detail", group: "style", label: "Attention to detail", blurb: "You notice small things and double-check your work." },
};

export const featureLabel = (id: string): string => FEATURES[id as FeatureId]?.label ?? id;

export const GROUP_SLICES: Record<FeatureGroup, [number, number]> = {
  interest: [0, 6],
  strength: [6, 17],
  style: [17, 21],
};
