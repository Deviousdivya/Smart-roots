import type { FeatureId } from "./features";

/**
 * The questionnaire: 27 quick statements in three short parts. Every answer is a rating from 1 to 5.
 * Interests are measured by two statements each (their average is used); the other 15 features by one each.
 */
export interface Question {
  id: string;
  feature: FeatureId;
  text: string;
}

export interface Section {
  id: "interests" | "strengths" | "style";
  title: string;
  intro: string;
  /** Labels for the five steps of the answer scale in this section. */
  scale: [string, string, string, string, string];
  questions: Question[];
}

export const SECTIONS: Section[] = [
  {
    id: "interests",
    title: "What you enjoy",
    intro: "Go with your gut. How much is each of these like you?",
    scale: ["Not me", "A little", "Sometimes", "Mostly", "Very me"],
    questions: [
      { id: "r1", feature: "realistic", text: "I like building, fixing or making things with my hands." },
      { id: "r2", feature: "realistic", text: "I enjoy being outdoors, or working with tools, machines or plants." },
      { id: "i1", feature: "investigative", text: "I enjoy working out how and why things happen." },
      { id: "i2", feature: "investigative", text: "I like solving tricky problems, puzzles or experiments." },
      { id: "a1", feature: "artistic", text: "I like creating things: drawing, writing, music, design or video." },
      { id: "a2", feature: "artistic", text: "I enjoy coming up with original ideas and expressing myself." },
      { id: "s1", feature: "social", text: "I enjoy helping, teaching or looking after other people." },
      { id: "s2", feature: "social", text: "People often come to me to talk things through or for advice." },
      { id: "e1", feature: "enterprising", text: "I like leading a group or starting something new." },
      { id: "e2", feature: "enterprising", text: "I enjoy persuading people, competing or taking charge." },
      { id: "c1", feature: "conventional", text: "I like keeping things organised, accurate and on schedule." },
      { id: "c2", feature: "conventional", text: "I am happy following clear steps and working with numbers or records." },
    ],
  },
  {
    id: "strengths",
    title: "Your school strengths",
    intro: "How strong are you, or how much do you enjoy each of these? Be honest, nobody is good at everything.",
    scale: ["Not for me", "Okay", "Good", "Strong", "A real strength"],
    questions: [
      { id: "m", feature: "maths", text: "Maths: numbers, algebra, logic and patterns." },
      { id: "ps", feature: "physical_science", text: "Physics and Chemistry: how matter, energy and materials behave." },
      { id: "ls", feature: "life_science", text: "Biology: living things, nature and the human body." },
      { id: "cp", feature: "computing", text: "Computers: coding, electronics and how technology works." },
      { id: "en", feature: "engineering", text: "Making things: how machines, buildings and gadgets are designed and built." },
      { id: "la", feature: "language", text: "English and communication: writing, speaking and telling stories." },
      { id: "pe", feature: "people", text: "Understanding people: why they behave as they do, and helping them learn." },
      { id: "bu", feature: "business", text: "Money and business: economics, selling, saving and managing." },
      { id: "ar", feature: "arts", text: "Art and design: drawing, colour, layout and visual ideas." },
      { id: "lw", feature: "law_public", text: "Rules and society: law, government, current affairs and fairness." },
      { id: "he", feature: "health", text: "Health: how the body works and how to keep people well." },
    ],
  },
  {
    id: "style",
    title: "How you like to work",
    intro: "Last part. Think about how you work best on a project or at school.",
    scale: ["Not me", "A little", "Sometimes", "Mostly", "Very me"],
    questions: [
      { id: "w1", feature: "innovation", text: "I like trying a new way of doing something rather than the usual way." },
      { id: "w2", feature: "leadership", text: "I am comfortable taking the lead and making decisions for a group." },
      { id: "w3", feature: "teamwork", text: "I do my best work with other people around, not alone." },
      { id: "w4", feature: "detail", text: "I notice small details and double-check my work." },
    ],
  },
];

export const ALL_QUESTIONS: Question[] = SECTIONS.flatMap((s) => s.questions);
export const QUESTION_COUNT = ALL_QUESTIONS.length;

export const GRADES = ["Class 8", "Class 9", "Class 10", "Class 11", "Class 12", "Already finished school"] as const;
export type Grade = (typeof GRADES)[number];

export const STREAMS = ["Science with Maths (PCM)", "Science with Biology (PCB)", "Commerce", "Humanities / Arts", "Not chosen yet"] as const;
export type Stream = (typeof STREAMS)[number];
