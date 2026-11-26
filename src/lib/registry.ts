import type { User } from "firebase/auth";
import type { AssessmentResult, Session } from "./assessment";

/**
 * Saves a result to the private Firestore registry. The document shape matches
 * firestore.rules exactly (12 keys). This is best-effort: callers must never
 * block the result screen on it.
 */
export async function saveToRegistry(user: User, session: Session, result: AssessmentResult): Promise<void> {
  const [{ db }, { addDoc, collection, serverTimestamp }] = await Promise.all([
    import("./firebase"),
    import("firebase/firestore"),
  ]);
  const p = result.profile;
  await addDoc(collection(db, "responses"), {
    parentName: (user.displayName || "Parent").slice(0, 100).padEnd(2, " "),
    email: (user.email || "").slice(0, 100),
    childName: session.childName.slice(0, 100),
    grade: session.grade,
    mathLevel: p.mathLevel,
    scienceLevel: p.scienceLevel,
    languageLevel: p.languageLevel,
    focusAbility: p.focusAbility,
    curiosity: p.curiosity,
    socialSkills: p.socialSkills,
    recommendation: result.prediction.program,
    createdAt: serverTimestamp(),
  });
}
