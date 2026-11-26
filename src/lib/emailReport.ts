import type { AssessmentResult, Session } from "./assessment";

export interface EmailReportInput {
  parentName: string;
  email: string;
  /** Honeypot: real visitors leave this empty. */
  website: string;
}

/** Sends structured data; the server renders (and escapes) the email itself. */
export async function sendEmailReport(
  input: EmailReportInput,
  session: Session,
  result: AssessmentResult,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const runnerUp = result.prediction.ranking[1];
  try {
    const response = await fetch("/api/send-report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: input.email,
        parentName: input.parentName,
        website: input.website,
        childName: session.childName,
        grade: session.grade,
        program: result.prediction.program,
        probability: result.prediction.probability,
        runnerUp: runnerUp ? { program: runnerUp.program, probability: runnerUp.probability } : null,
        traits: result.traits,
      }),
    });
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    if (response.ok) return { ok: true };
    return { ok: false, message: body.error || "We could not send the email. Please try again in a moment." };
  } catch {
    return { ok: false, message: "Network error. Please check your connection and try again." };
  }
}
