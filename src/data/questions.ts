import type { TraitId } from "./traits";

export interface QuestionOption {
  label: string;
  /** Contribution to the trait score, on the model's 1-5 scale. */
  score: number;
}

export interface Question {
  id: string;
  trait: TraitId;
  prompt: string;
  options: QuestionOption[];
}

/**
 * Twelve everyday-situation questions, two per trait. Parents describe what
 * they see, rather than rating abstract qualities, which is easier to answer
 * honestly. Each trait's two answers are averaged into the 1-5 rating the
 * model was trained on. Option scores 1/2/4/5 let two answers average to any
 * rating from 1 to 5.
 */
export const QUESTIONS: Question[] = [
  {
    id: "math-1",
    trait: "math",
    prompt: "When your child meets a new number puzzle or word problem, they usually…",
    options: [
      { label: "Avoid it or ask for help straight away", score: 1 },
      { label: "Try, but get stuck quickly", score: 2 },
      { label: "Work it out with a hint or two", score: 4 },
      { label: "Enjoy it and often find shortcuts", score: 5 },
    ],
  },
  {
    id: "math-2",
    trait: "math",
    prompt: "Compared with classmates, how comfortable is your child with numbers, patterns and measuring?",
    options: [
      { label: "It is often hard for them", score: 1 },
      { label: "They need extra practice", score: 2 },
      { label: "They are comfortable", score: 4 },
      { label: "They are noticeably ahead", score: 5 },
    ],
  },
  {
    id: "science-1",
    trait: "science",
    prompt: "When something unusual happens (a plant wilts, ice melts), your child…",
    options: [
      { label: "Does not really notice", score: 1 },
      { label: "Notices if someone points it out", score: 2 },
      { label: "Asks why it happened", score: 4 },
      { label: "Tries their own small test to find out", score: 5 },
    ],
  },
  {
    id: "science-2",
    trait: "science",
    prompt: "How do they get on with science topics and hands-on experiments?",
    options: [
      { label: "They find them confusing or dull", score: 1 },
      { label: "They manage but show little interest", score: 2 },
      { label: "They enjoy them and do well", score: 4 },
      { label: "They love them and want to go further", score: 5 },
    ],
  },
  {
    id: "language-1",
    trait: "language",
    prompt: "When telling a story or explaining something, your child…",
    options: [
      { label: "Uses a few words and needs prompting", score: 1 },
      { label: "Gets the main point across", score: 2 },
      { label: "Explains clearly with good detail", score: 4 },
      { label: "Tells vivid, well-organised stories", score: 5 },
    ],
  },
  {
    id: "language-2",
    trait: "language",
    prompt: "Reading and writing at their grade level feel…",
    options: [
      { label: "Challenging", score: 1 },
      { label: "Still developing", score: 2 },
      { label: "Comfortable", score: 4 },
      { label: "Easy, they read beyond their grade", score: 5 },
    ],
  },
  {
    id: "focus-1",
    trait: "focus",
    prompt: "How long can your child stay on a task they did not choose, like homework or a puzzle?",
    options: [
      { label: "A few minutes", score: 1 },
      { label: "10 to 15 minutes with reminders", score: 2 },
      { label: "20 to 30 minutes, mostly on their own", score: 4 },
      { label: "45 minutes or more, deeply absorbed", score: 5 },
    ],
  },
  {
    id: "focus-2",
    trait: "focus",
    prompt: "When a task gets tricky, your child…",
    options: [
      { label: "Gives up or switches to something else", score: 1 },
      { label: "Needs encouragement to continue", score: 2 },
      { label: "Keeps going after a short break", score: 4 },
      { label: "Sticks with it until it is finished", score: 5 },
    ],
  },
  {
    id: "curiosity-1",
    trait: "curiosity",
    prompt: "How often does your child ask “why” or “how”?",
    options: [
      { label: "Rarely", score: 1 },
      { label: "Sometimes", score: 2 },
      { label: "Often", score: 4 },
      { label: "Constantly, and they follow up", score: 5 },
    ],
  },
  {
    id: "curiosity-2",
    trait: "curiosity",
    prompt: "Given free time and materials (blocks, art supplies, a gadget), they…",
    options: [
      { label: "Wait to be told what to do", score: 1 },
      { label: "Copy something they have seen", score: 2 },
      { label: "Build or try something of their own", score: 4 },
      { label: "Invent new things and keep improving them", score: 5 },
    ],
  },
  {
    id: "social-1",
    trait: "social",
    prompt: "In a group activity, your child usually…",
    options: [
      { label: "Prefers to stay on the side", score: 1 },
      { label: "Joins in when invited", score: 2 },
      { label: "Cooperates and shares ideas", score: 4 },
      { label: "Naturally organises and encourages others", score: 5 },
    ],
  },
  {
    id: "social-2",
    trait: "social",
    prompt: "When a friend is upset or there is a disagreement, your child…",
    options: [
      { label: "Withdraws or gets upset too", score: 1 },
      { label: "Waits for an adult to help", score: 2 },
      { label: "Tries to help or find a fair solution", score: 4 },
      { label: "Often steps in as the peacemaker", score: 5 },
    ],
  },
];

export const GRADES = Array.from({ length: 10 }, (_, i) => `Grade ${i + 1}`);
