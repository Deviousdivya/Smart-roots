import { ALL_QUESTIONS, GRADES, STREAMS } from "../data/questions";
import type { Answers } from "./analysis";
import type { Profile } from "./mentor";

/** The quiz in progress (and the last finished one). It lives in this browser only. */
export interface Session {
  profile: Profile;
  answers: Answers;
  /** true once the student has pressed "See my results" */
  done: boolean;
}

const KEY = "smartroots.session.v2";

export const EMPTY_SESSION: Session = {
  profile: { name: "", grade: "Class 10", stream: "Not chosen yet", dream: "" },
  answers: {},
  done: false,
};

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    const ok =
      s && typeof s.profile?.name === "string" && (GRADES as readonly string[]).includes(s.profile.grade) && (STREAMS as readonly string[]).includes(s.profile.stream) &&
      typeof s.profile.dream === "string" && s.answers && typeof s.answers === "object";
    if (!ok) return null;
    const answers: Answers = {};
    for (const q of ALL_QUESTIONS) {
      const v = s.answers[q.id];
      if (typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 5) answers[q.id] = v;
    }
    return { profile: { ...s.profile, name: s.profile.name.slice(0, 40), dream: s.profile.dream.slice(0, 240) }, answers, done: Boolean(s.done) };
  } catch {
    return null; // private mode or corrupted data: start fresh
  }
}

export function saveSession(s: Session): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage may be blocked; the quiz still works for this visit */
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

export const isComplete = (answers: Answers): boolean => ALL_QUESTIONS.every((q) => answers[q.id] !== undefined);
