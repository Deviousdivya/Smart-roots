import type { TraitId, TraitScores } from "./traits";

/** Pure data (no React). Titles must match the model's class names exactly. */
export interface ProgramCatalogItem {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  bestFor: string;
  activities: string[];
  favours: TraitId[];
  /** A typical child for this program, used for the radar on the programs page. */
  typical: TraitScores;
}

export const PROGRAM_CATALOG: ProgramCatalogItem[] = [
  {
    slug: "elite-scholars",
    title: "Elite Scholars Program",
    tagline: "Depth and pace for advanced learners",
    description:
      "An intensive track for advanced learners focusing on competitive mathematics and cutting-edge science research projects.",
    bestFor: "Children who are strong in maths and science, stay focused for long stretches and love a challenge.",
    activities: [
      "Competition-style maths problem solving",
      "Science research projects with real questions",
      "Independent study with mentor check-ins",
    ],
    favours: ["math", "science", "focus"],
    typical: { math: 5, science: 5, language: 4, focus: 5, curiosity: 5, social: 3 },
  },
  {
    slug: "innovation-design-lab",
    title: "Innovation & Design Lab",
    tagline: "Build, test and invent",
    description:
      "Perfect for creative explorers. Combines STEM education with hands-on robotics and digital design.",
    bestFor: "Curious children who learn by making, asking questions and trying their own ideas.",
    activities: [
      "Robotics and simple electronics",
      "Digital design and prototyping",
      "Open-ended build challenges",
    ],
    favours: ["curiosity", "science", "math"],
    typical: { math: 3, science: 4, language: 3, focus: 3, curiosity: 5, social: 3 },
  },
  {
    slug: "collaborative-leaders",
    title: "Collaborative Leaders Track",
    tagline: "Learn with and through people",
    description:
      "Focuses on soft skills alongside core academics. Develops emotional intelligence and team project management.",
    bestFor: "Children who shine in groups, express themselves well and naturally look out for others.",
    activities: [
      "Team projects with rotating roles",
      "Public speaking and storytelling",
      "Peer mentoring and conflict resolution",
    ],
    favours: ["social", "language", "curiosity"],
    typical: { math: 3, science: 3, language: 4, focus: 3, curiosity: 3, social: 5 },
  },
  {
    slug: "foundation-mastery",
    title: "Foundation Mastery Course",
    tagline: "Strong basics, growing confidence",
    description:
      "Strengthens core academic pillars while building confidence and study habits in a supportive environment.",
    bestFor: "Children who would benefit from extra support in core subjects and steadier study habits.",
    activities: [
      "Small-step practice in maths, science and language",
      "Study-skills and focus routines",
      "Frequent encouragement and progress check-ins",
    ],
    favours: ["focus", "math", "language"],
    typical: { math: 2, science: 2, language: 2, focus: 2, curiosity: 2, social: 3 },
  },
];

export function getProgram(title: string): ProgramCatalogItem {
  const found = PROGRAM_CATALOG.find((p) => p.title === title);
  if (!found) throw new Error(`Unknown program: ${title}`);
  return found;
}
