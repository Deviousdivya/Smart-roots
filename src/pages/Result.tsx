import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, CheckCircle2, Check, Download, Lightbulb, LogIn, Mail, RotateCcw } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { PROGRAM_ICONS, TRAIT_ICONS } from "../components/icons";
import { PowerBars } from "../components/PowerBars";
import { Reveal } from "../components/Reveal";
import { Ring } from "../components/Ring";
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
  useSeo("/result", { noindex: true, title: "Your child's learning profile | Smartroots" });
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
  const match = matchWords(prediction);
  const name = session.childName;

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

  const item = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <div className="relative">
      <div className="container-page max-w-5xl py-10 sm:py-14">
        {/* Reveal */}
        <motion.section
          {...item(0)}
          aria-label={`${name}'s learning style`}
          className="print-dark relative overflow-hidden rounded-[2rem] bg-[#0b1020] p-8 text-white shadow-[var(--shadow-lg)] sm:p-12"
        >
          <div className="aurora opacity-80" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <p className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-indigo-200">
                {name} · {session.grade} · Learning style
              </p>
              <div className="mt-5 flex items-center gap-4">
                <span className="grid h-14 w-14 flex-none place-items-center rounded-2xl bg-white/10 text-white ring-1 ring-white/20 backdrop-blur sm:h-16 sm:w-16">
                  <ProgramIcon size={30} strokeWidth={1.8} />
                </span>
                <h1 className="bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-4xl font-extrabold leading-[1.05] text-transparent sm:text-6xl">
                  {program.archetype}
                </h1>
              </div>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80 sm:text-xl">{program.blurb.replace("{name}", name)}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {strengths.items.map((id) => {
                  const Icon = TRAIT_ICONS[id];
                  return (
                    <span key={id} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-semibold ring-1 ring-white/15">
                      <Icon size={15} /> {TRAITS[id].label}
                    </span>
                  );
                })}
              </div>
            </div>
            <div className="justify-self-start md:justify-self-end">
              <Ring value={prediction.probability} size={150} label="Match strength" onDark />
              <p className="mt-3 text-center text-sm font-semibold text-white/80">{match.label}</p>
            </div>
          </div>
        </motion.section>

        {/* Learns best */}
        <Reveal className="mt-6">
          <div className="card flex items-start gap-4 p-6">
            <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-brand-soft text-brand">
              <Lightbulb size={20} />
            </span>
            <p className="leading-relaxed">
              <strong className="font-display">{name} learns best with</strong>
              <span className="text-muted"> {program.learnsBest.charAt(0).toLowerCase() + program.learnsBest.slice(1)}</span>
            </p>
          </div>
        </Reveal>

        {/* Strengths */}
        <section aria-labelledby="strengths" className="mt-14">
          <Reveal>
            <h2 id="strengths" className="text-2xl font-extrabold sm:text-3xl">{strengths.relative ? `${name}'s brightest area` : `${name}'s key strengths`}</h2>
          </Reveal>
          <ul className="mt-5 grid gap-5 sm:grid-cols-2">
            {strengths.items.map((id, i) => {
              const t = TRAITS[id];
              const Icon = TRAIT_ICONS[id];
              return (
                <li key={id}>
                  <Reveal delay={i * 0.1} className="h-full">
                    <div className="card h-full p-6">
                      <div className="flex items-center gap-3">
                        <span className={`grid h-12 w-12 place-items-center rounded-2xl ${TONE[t.tone].soft} ${TONE[t.tone].text}`}>
                          <Icon size={24} strokeWidth={2} />
                        </span>
                        <div>
                          <h3 className="text-xl font-bold leading-tight">{t.label}</h3>
                          <p className="text-sm font-semibold text-muted">{levelWord(traits[id])}</p>
                        </div>
                      </div>
                      <p className="mt-4 leading-relaxed text-muted">{t.strength}</p>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Profile + focus */}
        <section className="mt-6 grid gap-5 md:grid-cols-2" aria-label="Details">
          <Reveal className="h-full">
            <div className="card h-full p-6 sm:p-7">
              <h2 className="text-xl font-extrabold">Profile at a glance</h2>
              <div className="mt-5">
                <PowerBars values={traits} />
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="h-full">
            <div className="card h-full p-6 sm:p-7">
              <h2 className="text-xl font-extrabold">Focus area</h2>
              {growth.length === 0 ? (
                <p className="mt-4 leading-relaxed text-muted">
                  Nothing needs extra attention right now. Keep offering new challenges so every strength keeps growing.
                </p>
              ) : (
                (() => {
                  const id = growth[0];
                  const t = TRAITS[id];
                  const Icon = TRAIT_ICONS[id];
                  return (
                    <div className="mt-4">
                      <p className="flex items-center gap-3 font-display text-lg font-bold">
                        <span className={`grid h-10 w-10 place-items-center rounded-xl ${TONE[t.tone].soft} ${TONE[t.tone].text}`}>
                          <Icon size={20} />
                        </span>
                        {t.label}
                      </p>
                      <p className="mt-3 leading-relaxed text-muted">{t.nurture}</p>
                      <p className="mt-4 rounded-xl bg-brand-soft p-4 leading-relaxed">
                        <strong className="font-display">Try this week:</strong> {t.tip}
                      </p>
                      {growth.length > 1 && (
                        <p className="mt-4 text-sm text-muted">
                          Next up: <strong className="text-ink">{TRAITS[growth[1]].label}</strong>. {TRAITS[growth[1]].nurture}
                        </p>
                      )}
                    </div>
                  );
                })()
              )}
            </div>
          </Reveal>
        </section>

        {/* Recommended path */}
        <Reveal className="mt-14">
          <section className="card p-6 sm:p-9" aria-labelledby="path">
            <p className="eyebrow">Recommended learning path</p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
              <h2 id="path" className="text-3xl font-extrabold">{program.title}</h2>
              <span className="chip">{match.label}</span>
            </div>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">{program.description}</p>
            <p className="mt-2 text-muted">{match.detail}</p>
            {prediction.factors.length > 0 && (
              <p className="mt-4 text-sm font-semibold text-muted">
                Mostly because of: <span className="text-ink">{prediction.factors.map((f) => f.label).join(", ")}</span>
              </p>
            )}
            <ul className="mt-6 grid gap-3 sm:grid-cols-3">
              {program.activities.map((a) => (
                <li key={a} className="flex gap-2.5 rounded-xl border border-line bg-paper p-4 text-[0.95rem] font-medium">
                  <Check size={18} className="mt-0.5 flex-none text-brand" aria-hidden="true" /> {a}
                </li>
              ))}
            </ul>
            <Link to="/programs" className="mt-6 inline-flex items-center gap-1.5 font-display font-semibold text-brand hover:underline">
              Compare all learning styles <ArrowRight size={16} />
            </Link>
          </section>
        </Reveal>

        {/* Take it with you */}
        <section className="no-print mt-6 grid gap-5 lg:grid-cols-[1.2fr_1fr]" aria-label="Save and share">
          <Reveal className="h-full">
            <form onSubmit={submitMail} className="card h-full p-6 sm:p-8">
              <h2 className="flex items-center gap-2.5 text-xl font-extrabold">
                <Mail size={20} aria-hidden="true" /> Email me {name}'s result
              </h2>
              <p className="mt-2 text-muted">One email with this result. We use your address only to send it.</p>
              {mailState === "sent" ? (
                <p role="status" className="mt-5 flex items-center gap-2 rounded-xl bg-mint-soft p-4 font-semibold text-mint">
                  <CheckCircle2 size={20} /> Sent. Check your inbox (and spam folder).
                </p>
              ) : (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="parentName" className="mb-1.5 block font-display text-sm font-semibold">Your name</label>
                    <input id="parentName" className="field" required maxLength={100} autoComplete="name" value={mail.parentName} onChange={(e) => setMail({ ...mail, parentName: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor="email" className="mb-1.5 block font-display text-sm font-semibold">Email address</label>
                    <input id="email" type="email" className="field" required maxLength={200} autoComplete="email" value={mail.email} onChange={(e) => setMail({ ...mail, email: e.target.value })} />
                  </div>
                  {/* Honeypot: hidden from people, tempting to bots */}
                  <div className="hidden" aria-hidden="true">
                    <label>Website<input tabIndex={-1} autoComplete="off" value={mail.website} onChange={(e) => setMail({ ...mail, website: e.target.value })} /></label>
                  </div>
                  <div className="sm:col-span-2">
                    <button type="submit" className="btn btn-primary" disabled={mailState === "sending"}>
                      {mailState === "sending" ? "Sending…" : "Send the result"}
                    </button>
                    {mailState === "error" && <p role="alert" className="mt-3 text-sm font-semibold text-clay">{mailError}</p>}
                  </div>
                </div>
              )}
            </form>
          </Reveal>

          <Reveal delay={0.1} className="h-full">
            <div className="card flex h-full flex-col gap-3 p-6 sm:p-8">
              <h2 className="text-xl font-extrabold">More</h2>
              <button type="button" className="btn btn-ghost justify-start" onClick={() => window.print()}>
                <Download size={17} /> Save as PDF
              </button>
              <button
                type="button"
                className="btn btn-ghost justify-start"
                onClick={() => {
                  clearSession();
                  navigate("/assessment");
                }}
              >
                <RotateCcw size={17} /> Try for another child
              </button>

              <div className="mt-1 border-t border-line pt-4 text-[0.95rem]">
                {user ? (
                  <>
                    <p className="text-muted" role="status">
                      Signed in as <strong className="text-ink">{user.email}</strong>.{" "}
                      {saveState === "saving" && "Saving to your registry…"}
                      {saveState === "saved" && "Saved to your registry."}
                      {saveState === "failed" && "We could not save to the registry just now. Your result above is unaffected."}
                    </p>
                    <button type="button" className="mt-2 font-semibold text-brand underline" onClick={() => logout()}>Sign out</button>
                  </>
                ) : (
                  <>
                    <p className="text-muted">Optional: sign in with Google to keep this in your private registry.</p>
                    <button type="button" className="btn btn-ghost mt-3 !px-4 !py-2 !text-sm" onClick={async () => setSignInError(await login())}>
                      <LogIn size={15} /> Sign in with Google
                    </button>
                    {signInError && <p role="alert" className="mt-2 text-sm font-semibold text-clay">{signInError}</p>}
                  </>
                )}
              </div>
            </div>
          </Reveal>
        </section>

        <p className="mt-10 text-center text-sm leading-relaxed text-muted">
          A friendly snapshot from six quick answers, not a diagnosis or an exam. The recommendation comes from a model trained on a synthetic
          dataset built from our program criteria.
        </p>
      </div>
    </div>
  );
}
