import type { ChildProfile } from "../ml/predict";

/** Pure data (no React) so the serverless email function and the prerenderer can reuse it. */
export const TRAIT_IDS = ["math", "science", "language", "focus", "curiosity", "social"] as const;
export type TraitId = (typeof TRAIT_IDS)[number];
export type Tone = "sky" | "brand" | "lilac" | "sun" | "clay" | "pink";

export interface TraitInfo {
  id: TraitId;
  label: string;
  emoji: string;
  tone: Tone;
  /** Field of the ML model's input this trait feeds. */
  modelKey: keyof ChildProfile;
  blurb: string;
  strength: string;
  nurture: string;
  tip: string;
}

export const TRAITS: Record<TraitId, TraitInfo> = {
  math: {
    id: "math",
    label: "Maths",
    emoji: "🔢",
    tone: "sky",
    modelKey: "mathLevel",
    blurb: "Numbers, patterns and puzzles.",
    strength: "Spots patterns quickly and enjoys working with numbers.",
    nurture: "Build number confidence through short, playful daily practice.",
    tip: "Try cooking with measurements, board games with scoring, or one 10-minute puzzle a day.",
  },
  science: {
    id: "science",
    label: "Science",
    emoji: "🔬",
    tone: "brand",
    modelKey: "scienceLevel",
    blurb: "How the world works.",
    strength: "Asks why things happen and likes to test ideas for themselves.",
    nurture: "Make science concrete with hands-on, low-stakes experiments.",
    tip: "Kitchen science, nature walks and “what if” questions at home go a long way.",
  },
  language: {
    id: "language",
    label: "Language",
    emoji: "📚",
    tone: "lilac",
    modelKey: "languageLevel",
    blurb: "Stories, words and talking.",
    strength: "Expresses ideas clearly and enjoys stories and conversation.",
    nurture: "Grow vocabulary and confidence by reading together and retelling.",
    tip: "Read aloud together, then ask them to retell the story in their own words.",
  },
  focus: {
    id: "focus",
    label: "Focus",
    emoji: "🎯",
    tone: "sun",
    modelKey: "focusAbility",
    blurb: "Sticking with things until they are done.",
    strength: "Stays with a task and finishes what they start.",
    nurture: "Build stamina gradually with short, structured work blocks.",
    tip: "Use 10-minute focus blocks with a visible timer and a small break after each.",
  },
  curiosity: {
    id: "curiosity",
    label: "Curiosity",
    emoji: "💡",
    tone: "clay",
    modelKey: "curiosity",
    blurb: "Asking why and trying new ideas.",
    strength: "Explores, questions and invents on their own.",
    nurture: "Invite questions and offer open-ended materials to explore.",
    tip: "Keep a “questions jar” and look up one answer together each week.",
  },
  social: {
    id: "social",
    label: "Teamwork",
    emoji: "🤝",
    tone: "pink",
    modelKey: "socialSkills",
    blurb: "Friends, sharing and working together.",
    strength: "Collaborates easily and supports other children.",
    nurture: "Practise teamwork in small, low-pressure group activities.",
    tip: "Pair them with one friend on a shared project before moving to larger groups.",
  },
};

export type TraitScores = Record<TraitId, number>;
