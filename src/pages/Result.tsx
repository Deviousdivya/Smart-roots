import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { CheckCircle2, Download, LogIn, Mail, RotateCcw } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { ArchetypeCard } from "../components/ArchetypeCard";
import { Confetti } from "../components/Confetti";
import { PowerBars } from "../components/PowerBars";
import { TONE } from "../components/tones";
import { getProgram } from "../data/programCatalog";
import { TRAITS } from "../data/traits";
import {
  SAVED_FLAG,
  clearSession,
  computeResult,
  growthOf,
  isComplete,
  levelWord,
  loadSession,
  matchWords,
  strengthsOf,
  type AssessmentResult,
  type Session,
} from "../lib/assessment";
import { sendEmailReport } from "../lib/emailReport";
import { saveToRegistry } from "../lib/registry";
import { useSeo } from "../seo/useSeo";

export default function Result() {
  useSeo("/result", { noindex: true, title: "Your child's learning style | Smartroots" });
  const session = useMemo<Session | null>(() => {
    const s = loadSession();
    return s && isComplete(s.answers) && s.childName.trim().length >= 2 ? s : null;
  }, []);

  if (!session) return <Navigate to="/assessment" replace />;
  return <ResultView session={session} />;
}

const REVEALED = "smartroots:revealed";

function ResultView({ session }: { session: Session }) {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const { user, login, logout } = useAuth();
  const result: AssessmentResult = useMemo(() => computeResult(session), [session]);
  const { prediction, traits } = result;
  const program = getProgram(prediction.program);
  const strengths = strengthsOf(traits);
  const growth = growthOf(traits);
  const match = matchWords(prediction);
  const name = session.childName;

  // Confetti on the first reveal only, not on every refresh.
  const [burst] = useState(() => {
    try {
      if (sessionStorage.getItem(REVEALED) === "1") return false;
      sessionStorage.setItem(REVEALED, "1");
    } catch {
      /* ignore */
    }
    return true;
  });

  // Best-effort save for signed-in parents. It never blocks or hides the result.
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  useEffect(() => {
    if (!user) return;
    try {
      if (sessionStorage.getItem(SAVED_FLAG) === "1") {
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
          sessionStorage.setItem(SAVED_FLAG, "1");
        } catch {
          /* ignore */
        }
      })
      .catch(() => setSaveState("failed"));
  }, [user, session, result]);

  const [signInError, setSignInError] = useState<string | null>(null);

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

  const pop = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 28, scale: 0.97 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { delay, duration: 0.5, ease: [0.3, 1.4, 0.5, 1] as const } };

  return (
    <div className="dots">
      {burst && <Confetti />}
      <div className="container-page max-w-4xl py-10 sm:py-14">
        <motion.header {...pop(0)} className="text-center">
          <p className="eyebrow">{session.grade} · from your 6 answers</p>
          <h1 className="mt-2 text-4xl font-bold sm:text-5xl">
            Meet <span className="marker">{name}</span>! 🎉
          </h1>
        </motion.header>

        {/* The reveal */}
        <motion.div {...pop(reduce ? 0 : 0.25)} className="mt-8">
          <ArchetypeCard program={program} name={name} kicker={`${name}'s learning style is…`} size="lg">
            <div className="mt-6 rounded-2xl border-2 border-edge bg-surface p-4">
              <p className="font-display text-lg font-semibold">🌱 {name} learns best with</p>
              <p className="mt-1">{program.learnsBest}</p>
            </div>
          </ArchetypeCard>
        </motion.div>

        {/* Superpowers */}
        <motion.section {...pop(reduce ? 0 : 0.5)} aria-labelledby="powers" className="mt-12">
          <h2 id="powers" className="text-3xl font-bold sm:text-4xl">
            {strengths.relative ? `${name}'s brightest spark` : `${name}'s superpowers`} ✨
          </h2>
          <ul className="mt-5 grid gap-5 sm:grid-cols-2">
            {strengths.items.map((id) => {
              const t = TRAITS[id];
              return (
                <li key={id} className={`pop flex gap-4 p-5 ${TONE[t.tone].soft}`} style={{ boxShadow: "4px 4px 0 var(--edge)" }}>
                  <span className="grid h-16 w-16 flex-none place-items-center rounded-2xl border-[2.5px] border-edge bg-surface text-4xl" aria-hidden="true">
                    {t.emoji}
                  </span>
                  <div>
                    <h3 className="text-2xl font-semibold">
                      {t.label} <span className="text-base font-bold text-muted">· {levelWord(traits[id])}</span>
                    </h3>
                    <p className="mt-1 leading-relaxed">{t.strength}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </motion.section>

        {/* All six at a glance + grow next */}
        <section className="mt-12 grid gap-6 md:grid-cols-2" aria-label="Details">
          <div className="pop p-6" style={{ boxShadow: "4px 4px 0 var(--edge)" }}>
            <h2 className="text-2xl font-bold">All six at a glance</h2>
            <div className="mt-5">
              <PowerBars values={traits} />
            </div>
          </div>

          <div className="pop flex flex-col p-6" style={{ boxShadow: "4px 4px 0 var(--edge)" }}>
            <h2 className="text-2xl font-bold">🌱 Grow next</h2>
            {growth.length === 0 ? (
              <p className="mt-4 text-lg leading-relaxed">
                Nothing needs extra help right now. Keep offering new challenges so every strength keeps growing.
              </p>
            ) : (
              <ul className="mt-4 space-y-5">
                {growth.slice(0, 1).map((id) => {
                  const t = TRAITS[id];
                  return (
                    <li key={id}>
                      <p className="flex items-center gap-2 font-display text-xl font-semibold">
                        <span className={`grid h-10 w-10 place-items-center rounded-xl border-2 border-edge text-xl ${TONE[t.tone].soft}`} aria-hidden="true">{t.emoji}</span>
                        {t.label}
                      </p>
                      <p className="mt-2 leading-relaxed">{t.nurture}</p>
                      <p className="mt-3 rounded-2xl bg-sun-soft p-4 leading-relaxed">
                        <strong>Try this week:</strong> {t.tip}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
            {growth.length > 1 && (
              <p className="mt-4 text-muted">
                Later: {TRAITS[growth[1]].emoji} {TRAITS[growth[1]].label}. {TRAITS[growth[1]].nurture}
              </p>
            )}
          </div>
        </section>

        {/* Best learning path */}
        <section className="pop mt-12 p-6 sm:p-8" aria-labelledby="path" style={{ boxShadow: "4px 4px 0 var(--edge)" }}>
          <p className="eyebrow">Best learning path</p>
          <h2 id="path" className="mt-1 text-3xl font-bold">{program.title}</h2>
          <p className="mt-3 text-lg leading-relaxed">{program.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="chip !bg-sun !text-on-sun">{match.label}</span>
            <span className="font-semibold text-muted">{match.detail}</span>
          </div>
          {prediction.factors.length > 0 && (
            <p className="mt-4 font-semibold text-muted">
              Mostly because of:{" "}
              {prediction.factors.map((f) => f.label).join(", ")}
            </p>
          )}
          <ul className="mt-5 grid gap-2 sm:grid-cols-3">
            {program.activities.map((a) => (
              <li key={a} className="rounded-2xl border-2 border-line bg-paper p-3 text-[0.95rem] font-semibold">
                {a}
              </li>
            ))}
          </ul>
          <Link to="/programs" className="mt-6 inline-block font-bold text-brand underline underline-offset-4">
            Compare all learner types
          </Link>
        </section>

        {/* Take it with you */}
        <section className="no-print mt-12 grid gap-6 lg:grid-cols-[1.2fr_1fr]" aria-label="Save and share">
          <form onSubmit={submitMail} className="pop p-6 sm:p-8" style={{ boxShadow: "4px 4px 0 var(--edge)" }}>
            <h2 className="flex items-center gap-2 text-2xl font-bold">
              <Mail size={22} aria-hidden="true" /> Email me {name}'s result
            </h2>
            <p className="mt-2 text-muted">One email with this result. We use your address only to send it.</p>
            {mailState === "sent" ? (
              <p role="status" className="mt-5 flex items-center gap-2 rounded-2xl border-2 border-edge bg-brand-soft p-4 font-bold">
                <CheckCircle2 size={22} /> Sent! Check your inbox (and spam folder).
              </p>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="parentName" className="mb-1.5 block font-display text-base font-semibold">Your name</label>
                  <input id="parentName" className="field" required maxLength={100} autoComplete="name" value={mail.parentName} onChange={(e) => setMail({ ...mail, parentName: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="email" className="mb-1.5 block font-display text-base font-semibold">Email address</label>
                  <input id="email" type="email" className="field" required maxLength={200} autoComplete="email" value={mail.email} onChange={(e) => setMail({ ...mail, email: e.target.value })} />
                </div>
                {/* Honeypot: hidden from people, tempting to bots */}
                <div className="hidden" aria-hidden="true">
                  <label>Website<input tabIndex={-1} autoComplete="off" value={mail.website} onChange={(e) => setMail({ ...mail, website: e.target.value })} /></label>
                </div>
                <div className="sm:col-span-2">
                  <button type="submit" className="btn btn-primary" disabled={mailState === "sending"}>
                    {mailState === "sending" ? "Sending…" : "Send it"}
                  </button>
                  {mailState === "error" && <p role="alert" className="mt-3 font-bold text-clay">{mailError}</p>}
                </div>
              </div>
            )}
          </form>

          <div className="pop flex flex-col gap-3 p-6 sm:p-8" style={{ boxShadow: "4px 4px 0 var(--edge)" }}>
            <h2 className="text-2xl font-bold">More</h2>
            <button type="button" className="btn btn-ghost justify-start" onClick={() => window.print()}>
              <Download size={18} /> Save as PDF
            </button>
            <button
              type="button"
              className="btn btn-ghost justify-start"
              onClick={() => {
                clearSession();
                try {
                  sessionStorage.removeItem(REVEALED);
                } catch {
                  /* ignore */
                }
                navigate("/assessment");
              }}
            >
              <RotateCcw size={18} /> Try for another child
            </button>

            <div className="mt-1 border-t-2 border-line pt-4 text-[0.95rem]">
              {user ? (
                <>
                  <p className="text-muted" role="status">
                    Signed in as <strong className="text-ink">{user.email}</strong>.{" "}
                    {saveState === "saving" && "Saving to your registry…"}
                    {saveState === "saved" && "Saved to your registry."}
                    {saveState === "failed" && "We could not save to the registry just now. Your result above is unaffected."}
                  </p>
                  <button type="button" className="mt-2 font-bold text-brand underline" onClick={() => logout()}>Sign out</button>
                </>
              ) : (
                <>
                  <p className="text-muted">Optional: sign in with Google to keep this in your private registry.</p>
                  <button type="button" className="btn btn-ghost mt-3 !px-4 !py-2 !text-base" onClick={async () => setSignInError(await login())}>
                    <LogIn size={16} /> Sign in with Google
                  </button>
                  {signInError && <p role="alert" className="mt-2 font-bold text-clay">{signInError}</p>}
                </>
              )}
            </div>
          </div>
        </section>

        <p className="mt-10 text-center text-sm leading-relaxed text-muted">
          A friendly snapshot from six quick answers, not a diagnosis or an exam. The recommendation comes from a model trained on a synthetic
          dataset built from our program criteria.
        </p>
      </div>
    </div>
  );
}
