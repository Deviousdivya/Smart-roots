import type { Tone, TraitId, TraitScores } from "./traits";

/** Pure data (no React). `title` must match the model's class names exactly. */
export interface ProgramCatalogItem {
  slug: string;
  /** Model class name, also the real program name. */
  title: string;
  /** Friendly learner type shown on the result. */
  archetype: string;
  emoji: string;
  tone: Tone;
  /** One warm sentence about the child. `{name}` is replaced when shown. */
  blurb: string;
  /** How this kind of learner does best. */
  learnsBest: string;
  tagline: string;
  description: string;
  bestFor: string;
  activities: string[];
  favours: TraitId[];
  /** A typical child for this program, used for the bars on the programs page. */
  typical: TraitScores;
}

export const PROGRAM_CATALOG: ProgramCatalogItem[] = [
  {
    slug: "elite-scholars",
    title: "Elite Scholars Program",
    archetype: "The Deep Thinker",
    emoji: "🧠",
    tone: "lilac",
    blurb: "{name} loves a big challenge and can stay locked in on it. Numbers and science puzzles light them up.",
    learnsBest: "Tough problems, projects to dig into and room to go deep.",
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
    archetype: "The Little Inventor",
    emoji: "🔧",
    tone: "sun",
    blurb: "{name} is endlessly curious and learns by making, testing and tinkering with their own ideas.",
    learnsBest: "Hands-on projects, open-ended challenges and plenty of “what if?”",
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
    archetype: "The Team Captain",
    emoji: "🤝",
    tone: "pink",
    blurb: "{name} shines with other people: sharing ideas, leading games and cheering friends on.",
    learnsBest: "Group projects, talking ideas through and helping others learn.",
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
    archetype: "The Steady Builder",
    emoji: "🧱",
    tone: "brand",
    blurb: "{name} grows best one step at a time. With the right pace and lots of encouragement, confidence builds fast.",
    learnsBest: "Small steps, clear routines and plenty of praise for progress.",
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
