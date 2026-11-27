import type { TraitId } from "./traits";

/**
 * Six one-line questions, one per trait, answered on a single five-step scale.
 * A parent can finish in about a minute. Each answer (1 to 5) is used directly
 * as the rating the model was trained on.
 */
export interface Question {
  /** Same as the trait it measures. */
  id: TraitId;
  trait: TraitId;
  prompt: (name: string) => string;
  /** A few concrete examples so the parent knows what we mean. */
  hint: string;
}

export const QUESTIONS: Question[] = [
  {
    id: "math",
    trait: "math",
    prompt: (n) => `Does ${n} enjoy numbers and puzzles?`,
    hint: "Counting games, sums, patterns, building with blocks.",
  },
  {
    id: "science",
    trait: "science",
    prompt: (n) => `Does ${n} love finding out how things work?`,
    hint: "Experiments, bugs, nature, taking things apart.",
  },
  {
    id: "language",
    trait: "language",
    prompt: (n) => `Does ${n} love stories, words and talking?`,
    hint: "Reading, telling stories, explaining things, writing.",
  },
  {
    id: "focus",
    trait: "focus",
    prompt: (n) => `Can ${n} stick with something until it is done?`,
    hint: "Homework, puzzles, drawing, long games.",
  },
  {
    id: "curiosity",
    trait: "curiosity",
    prompt: (n) => `Does ${n} ask “why?” and try new ideas?`,
    hint: "Inventing, asking questions, “what if we…?”",
  },
  {
    id: "social",
    trait: "social",
    prompt: (n) => `Does ${n} make friends and work well in a team?`,
    hint: "Sharing, group games, helping others.",
  },
];

export interface ScaleStep {
  value: number;
  emoji: string;
  label: string;
}

/** The one answer scale used for every question. */
export const SCALE: ScaleStep[] = [
  { value: 1, emoji: "🌰", label: "Not yet" },
  { value: 2, emoji: "🌱", label: "A little" },
  { value: 3, emoji: "🌿", label: "Sometimes" },
  { value: 4, emoji: "🌳", label: "Often" },
  { value: 5, emoji: "🌟", label: "Always" },
];

export const GRADES = Array.from({ length: 10 }, (_, i) => `Grade ${i + 1}`);
