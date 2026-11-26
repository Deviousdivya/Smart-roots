import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { CheckCircle2, Download, Lightbulb, LogIn, Mail, RotateCcw, Sprout, TrendingUp } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { RadarChart } from "../components/RadarChart";
import { PROGRAM_ICONS, TRAIT_ICONS } from "../components/icons";
import { getProgram } from "../data/programCatalog";
import { TRAIT_IDS, TRAITS } from "../data/traits";
import {
  clearSession,
  computeResult,
  growthOf,
  isComplete,
  levelWord,
  loadSession,
  strengthsOf,
  type AssessmentResult,
  type Session,
} from "../lib/assessment";
import { sendEmailReport } from "../lib/emailReport";
import { saveToRegistry } from "../lib/registry";
import { useSeo } from "../seo/useSeo";

function Meter({ value, label }: { value: number; label: string }) {
  const pct = Math.round(value * 100);
  const shown = pct === 0 && value > 0 ? "<1%" : `${pct}%`;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className="font-semibold tabular-nums">{shown}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-line" role="presentation">
        <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function Result() {
  useSeo("/result", { noindex: true, title: "Your child's strengths profile | Smartroots Discovery" });
  const session = useMemo<Session | null>(() => {
    const s = loadSession();
    return s && isComplete(s.answers) && s.childName.trim().length >= 2 ? s : null;
  }, []);

  if (!session) return <Navigate to="/assessment" replace />;
  return <ResultView session={session} />;
}

function ResultView({ session }: { session: Session }) {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const { user, login, logout } = useAuth();
  const result: AssessmentResult = useMemo(() => computeResult(session), [session]);
  const { prediction, traits } = result;
  const program = getProgram(prediction.program);
  const ProgramIcon = PROGRAM_ICONS[program.slug];
  const strengths = strengthsOf(traits);
  const growth = growthOf(traits);
  const runnerUp = prediction.ranking[1];
  const close = prediction.confidence !== "high";

  // Best-effort save for signed-in parents. It never blocks or hides the result.
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  useEffect(() => {
    if (!user) return;
    const flag = "smartroots:session:v1:saved";
    try {
      if (sessionStorage.getItem(flag) === "1") {
        setSaveState("saved");
        return;
      }
    } catch {
      /* ignore */
    }
    setSaveState("saving");
    saveToRegistry(user, session, result)
      .then(() => {
        setSaveState("saved");
        try {
          sessionStorage.setItem(flag, "1");
        } catch {
          /* ignore */
        }
      })
      .catch(() => setSaveState("failed"));
  }, [user, session, result]);

  const [signInError, setSignInError] = useState<string | null>(null);

  // Email report
  const [mail, setMail] = useState({ parentName: user?.displayName ?? "", email: user?.email ?? "", website: "" });
  const [mailState, setMailState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [mailError, setMailError] = useState("");
  const submitMail = async (e: FormEvent) => {
    e.preventDefault();
    setMailState("sending");
    const res = await sendEmailReport(mail, session, result);
    if (res.ok) setMailState("sent");
    else {
      setMailState("error");
      setMailError(res.message);
    }
  };

  const fade = (delay = 0) =>
    reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.5 } };

  return (
    <div className="container-page max-w-5xl py-10 sm:py-14">
      <motion.header {...fade()}>
        <p className="eyebrow">{session.grade} · Strengths profile</p>
        <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">{session.childName}'s smart root</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">
          Here is what {session.childName} is naturally good at, where to nurture growth, and the learning path that fits best.
        </p>
      </motion.header>

      {/* Recommendation */}
      <motion.section {...fade(0.08)} aria-labelledby="rec-title" className="card mt-8 overflow-hidden">
        <div className="grid gap-0 md:grid-cols-[1.25fr_1fr]">
          <div className="p-6 sm:p-9">
            <p className="eyebrow">Best-fit program</p>
            <h2 id="rec-title" className="mt-3 flex items-center gap-3 text-3xl font-semibold sm:text-4xl">
              <span className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-brand-soft text-brand">
                <ProgramIcon size={26} />
              </span>
              {prediction.program}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">{program.description}</p>
            <p className="mt-3 leading-relaxed">{program.bestFor}</p>

            <div className="mt-6 max-w-md">
              <Meter value={prediction.probability} label="Match strength" />
            </div>

            {prediction.factors.length > 0 && (
              <div className="mt-6">
                <p className="text-sm font-semibold">Why this match</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {prediction.factors.map((f) => (
                    <li key={f.feature} className="chip">{f.label}</li>
                  ))}
                </ul>
              </div>
            )}

            {close && runnerUp && (
              <p className="mt-6 rounded-xl bg-sun-soft p-4 text-sm leading-relaxed">
                <strong>A close call.</strong> {session.childName} also fits{" "}
                <strong>{runnerUp.program}</strong> ({Math.round(runnerUp.probability * 100)}%). More than one path could work well.
              </p>
            )}
          </div>

          <div className="flex flex-col items-center justify-center border-t border-line bg-paper p-6 md:border-l md:border-t-0">
            <RadarChart values={traits} size={300} />
            <table className="sr-only">
              <caption>{session.childName}'s trait ratings out of 5</caption>
              <tbody>
                {TRAIT_IDS.map((t) => (
                  <tr key={t}><th scope="row">{TRAITS[t].label}</th><td>{traits[t]}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.section>

      {/* Traits */}
      <motion.section {...fade(0.14)} aria-labelledby="traits-title" className="mt-10">
        <h2 id="traits-title" className="text-2xl font-semibold sm:text-3xl">Strengths and growth areas</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div className="card p-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold">
              <TrendingUp size={20} className="text-brand" aria-hidden="true" />
              {strengths.relative ? "Relative strength" : "Strengths"}
            </h3>
            <ul className="mt-4 space-y-4">
              {strengths.items.map((t) => {
                const T = TRAIT_ICONS[t];
                return (
                  <li key={t} className="flex gap-3">
                    <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-brand-soft text-brand"><T size={20} /></span>
                    <div>
                      <p className="font-semibold">{TRAITS[t].label} <span className="font-normal text-muted">· {levelWord(traits[t])}</span></p>
                      <p className="text-sm leading-relaxed text-muted">{TRAITS[t].strength}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="card p-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold">
              <Sprout size={20} className="text-clay" aria-hidden="true" /> Room to grow
            </h3>
            {growth.length === 0 ? (
              <p className="mt-4 leading-relaxed text-muted">
                No area stands out as needing extra support. Keep offering varied challenges so every strength keeps growing.
              </p>
            ) : (
              <ul className="mt-4 space-y-4">
                {growth.map((t) => {
                  const T = TRAIT_ICONS[t];
                  return (
                    <li key={t} className="flex gap-3">
                      <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-clay-soft text-clay"><T size={20} /></span>
                      <div>
                        <p className="font-semibold">{TRAITS[t].label} <span className="font-normal text-muted">· {levelWord(traits[t])}</span></p>
                        <p className="text-sm leading-relaxed text-muted">{TRAITS[t].nurture}</p>
                        <p className="mt-1 flex gap-1.5 text-sm leading-relaxed"><Lightbulb size={15} className="mt-0.5 flex-none text-sun" aria-hidden="true" />{TRAITS[t].tip}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </motion.section>

      {/* All programs */}
      <motion.section {...fade(0.2)} aria-labelledby="all-title" className="card mt-10 p-6 sm:p-8">
        <h2 id="all-title" className="text-2xl font-semibold">How every program compares</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2 md:gap-x-10">
          {prediction.ranking.map((r) => (
            <Meter key={r.program} value={r.probability} label={r.program} />
          ))}
        </div>
      </motion.section>

      {/* Actions */}
      <section className="no-print mt-10 grid gap-5 lg:grid-cols-[1.2fr_1fr]" aria-label="Save and share">
        <form onSubmit={submitMail} className="card p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-xl font-semibold"><Mail size={20} className="text-brand" aria-hidden="true" /> Email me this report</h2>
          <p className="mt-2 text-sm text-muted">We send one email with this result. We use your address only to send this report.</p>
          {mailState === "sent" ? (
            <p role="status" className="mt-5 flex items-center gap-2 rounded-xl bg-brand-soft p-4 font-medium text-brand">
              <CheckCircle2 size={20} /> Sent. Please check your inbox (and spam folder).
            </p>
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="parentName" className="mb-1.5 block text-sm font-semibold">Your name</label>
                <input id="parentName" className="field" required maxLength={100} autoComplete="name" value={mail.parentName} onChange={(e) => setMail({ ...mail, parentName: e.target.value })} />
              </div>
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">Email address</label>
                <input id="email" type="email" className="field" required maxLength={200} autoComplete="email" value={mail.email} onChange={(e) => setMail({ ...mail, email: e.target.value })} />
              </div>
              {/* Honeypot: hidden from people, tempting to bots */}
              <div className="hidden" aria-hidden="true">
                <label>Website<input tabIndex={-1} autoComplete="off" value={mail.website} onChange={(e) => setMail({ ...mail, website: e.target.value })} /></label>
              </div>
              <div className="sm:col-span-2">
                <button type="submit" className="btn btn-primary" disabled={mailState === "sending"}>
                  {mailState === "sending" ? "Sending…" : "Send the report"}
                </button>
                {mailState === "error" && <p role="alert" className="mt-3 text-sm font-medium text-clay">{mailError}</p>}
              </div>
            </div>
          )}
        </form>

        <div className="card flex flex-col gap-3 p-6 sm:p-8">
          <h2 className="text-xl font-semibold">More options</h2>
          <button type="button" className="btn btn-ghost justify-start" onClick={() => window.print()}>
            <Download size={18} /> Save as PDF
          </button>
          <button
            type="button"
            className="btn btn-ghost justify-start"
            onClick={() => {
              clearSession();
              navigate("/assessment");
            }}
          >
            <RotateCcw size={18} /> Retake for another child
          </button>
          <Link to="/programs" className="btn btn-ghost justify-start">Explore all programs</Link>

          <div className="mt-2 border-t border-line pt-4 text-sm">
            {user ? (
              <>
                <p className="text-muted" role="status">
                  Signed in as <strong className="text-ink">{user.email}</strong>.{" "}
                  {saveState === "saving" && "Saving to your registry…"}
                  {saveState === "saved" && "Saved to your registry."}
                  {saveState === "failed" && "We could not save to the registry just now. Your results above are unaffected."}
                </p>
                <button type="button" className="mt-2 font-medium text-brand underline" onClick={() => logout()}>Sign out</button>
              </>
            ) : (
              <>
                <p className="text-muted">Optional: sign in with Google to keep this result in your private registry.</p>
                <button
                  type="button"
                  className="btn btn-ghost mt-3 !py-2.5 !text-sm"
                  onClick={async () => setSignInError(await login())}
                >
                  <LogIn size={16} /> Sign in with Google
                </button>
                {signInError && <p role="alert" className="mt-2 text-sm font-medium text-clay">{signInError}</p>}
              </>
            )}
          </div>
        </div>
      </section>

      <p className="mt-10 text-sm leading-relaxed text-muted">
        This profile is guidance based on a parent's observations, not a diagnosis or an exam. The recommendation comes from a model
        trained on a synthetic dataset built from our program criteria.
      </p>
    </div>
  );
}
