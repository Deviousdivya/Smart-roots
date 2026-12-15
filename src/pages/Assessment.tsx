import { useEffect, useRef, useState } from "react";
import { keyToRating } from "../lib/keys";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Lock } from "lucide-react";
import { ALL_QUESTIONS, GRADES, QUESTION_COUNT, SECTIONS, STREAMS, type Section } from "../data/questions";
import { EMPTY_SESSION, loadSession, saveSession, type Session } from "../lib/session";
import { useSeo } from "../seo/useSeo";

// step 0 = about you, 1..3 = the three parts, 4 = the optional note
const LAST_STEP = SECTIONS.length + 1;

function Rating({ qid, text, scale, value, onChange }: { qid: string; text: string; scale: Section["scale"]; value?: number; onChange: (v: number) => void }) {
  return (
    <fieldset className="card p-4 sm:p-5" onKeyDown={(e) => { const n = keyToRating(e.key, e); if (n) { e.preventDefault(); onChange(n); } }}>
      <legend className="sr-only">{text}</legend>
      <p className="font-display text-[1.02rem] font-semibold leading-snug" aria-hidden="true">{text}</p>
      <div role="radiogroup" aria-label={text} className="mt-3.5 grid grid-cols-5 gap-1.5 sm:gap-2">
        {[1, 2, 3, 4, 5].map((n) => {
          const on = value === n;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={`${n} of 5, ${scale[n - 1]}`}
              onClick={() => onChange(n)}
              data-qid={qid}
              className={`group flex flex-col items-center gap-1 rounded-xl border px-1 py-2.5 text-center transition ${
                on ? "border-brand bg-brand text-on-brand shadow-[var(--shadow-sm)]" : "border-line bg-surface hover:border-brand hover:bg-brand-soft"
              }`}
            >
              <span className="font-display text-base font-bold leading-none">{n}</span>
              <span className={`hidden text-[0.68rem] font-medium leading-tight sm:block ${on ? "text-on-brand/90" : "text-muted"}`}>{scale[n - 1]}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between text-[0.7rem] font-medium text-muted sm:hidden" aria-hidden="true">
        <span>{scale[0]}</span>
        <span>{scale[4]}</span>
      </div>
    </fieldset>
  );
}

function Choice({ label, options, value, onChange }: { label: string; options: readonly string[]; value: string; onChange: (v: string) => void }) {
  return (
    <fieldset>
      <legend className="font-display text-sm font-bold">{label}</legend>
      <div role="radiogroup" aria-label={label} className="mt-2.5 flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={value === o}
            onClick={() => onChange(o)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${value === o ? "border-brand bg-brand text-on-brand" : "border-line bg-surface hover:border-brand hover:bg-brand-soft"}`}
          >
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function Assessment() {
  useSeo("/assessment");
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const heading = useRef<HTMLHeadingElement>(null);

  const [session, setSession] = useState<Session>(() => {
    const s = loadSession();
    return s && !s.done ? s : { ...EMPTY_SESSION, profile: s?.profile ?? EMPTY_SESSION.profile };
  });
  const [step, setStep] = useState<number>(() => {
    const s = loadSession();
    if (!s || s.done || Object.keys(s.answers).length === 0) return 0;
    const open = SECTIONS.findIndex((sec) => sec.questions.some((q) => s.answers[q.id] === undefined));
    return open === -1 ? LAST_STEP : open + 1;
  });
  const [direction, setDirection] = useState(1);

  useEffect(() => saveSession(session), [session]);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }, [step, reduce]);

  const answered = ALL_QUESTIONS.filter((q) => session.answers[q.id] !== undefined).length;
  const section = step >= 1 && step <= SECTIONS.length ? SECTIONS[step - 1] : null;
  const sectionDone = section ? section.questions.every((q) => session.answers[q.id] !== undefined) : true;
  const sectionAnswered = section ? section.questions.filter((q) => session.answers[q.id] !== undefined).length : 0;

  const go = (next: number) => {
    setDirection(next > step ? 1 : -1);
    setStep(next);
  };
  const setProfile = (patch: Partial<Session["profile"]>) => setSession((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
  const answer = (id: string, v: number) => setSession((s) => ({ ...s, answers: { ...s.answers, [id]: v } }));

  const finish = () => {
    saveSession({ ...session, done: true });
    navigate("/result");
  };

  const variants = reduce
    ? { enter: { opacity: 1 }, center: { opacity: 1 }, exit: { opacity: 1 } }
    : { enter: (d: number) => ({ opacity: 0, x: 36 * d }), center: { opacity: 1, x: 0 }, exit: (d: number) => ({ opacity: 0, x: -36 * d }) };

  return (
    <div className="container-page max-w-3xl py-8 sm:py-12">
      {/* progress */}
      <div className="mb-8" role="progressbar" aria-label="Quiz progress" aria-valuemin={0} aria-valuemax={QUESTION_COUNT} aria-valuenow={answered}>
        <div className="flex items-center justify-between text-sm font-semibold text-muted">
          <span>{step === 0 ? "About you" : step === LAST_STEP ? "Almost done" : `Part ${step} of ${SECTIONS.length}`}</span>
          <span>{answered} of {QUESTION_COUNT} answered</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-brand to-brand-2" animate={{ width: `${(answered / QUESTION_COUNT) * 100}%` }} transition={{ duration: 0.4 }} />
        </div>
      </div>

      <AnimatePresence mode="wait" custom={direction}>
        <motion.div key={step} custom={direction} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
          {step === 0 && (
            <section aria-labelledby="h">
              <p className="eyebrow">Find your roots</p>
              <h1 id="h" ref={heading} tabIndex={-1} className="mt-2 text-3xl font-extrabold outline-none sm:text-4xl">Tell us a little about you</h1>
              <p className="mt-3 text-muted">Then 27 quick statements in three short parts, about five minutes. There are no right or wrong answers.</p>

              <div className="card mt-7 grid gap-6 p-5 sm:p-7">
                <div>
                  <label htmlFor="name" className="font-display text-sm font-bold">First name <span className="font-normal text-muted">(optional)</span></label>
                  <input id="name" className="field mt-2" autoComplete="off" maxLength={40} value={session.profile.name} onChange={(e) => setProfile({ name: e.target.value })} placeholder="So we can say hello" />
                </div>
                <Choice label="Which class are you in?" options={GRADES} value={session.profile.grade} onChange={(v) => setProfile({ grade: v as Session["profile"]["grade"] })} />
                <Choice label="Which stream have you chosen, or are you thinking about?" options={STREAMS} value={session.profile.stream} onChange={(v) => setProfile({ stream: v as Session["profile"]["stream"] })} />
              </div>

              <p className="mt-5 flex items-start gap-2 text-sm text-muted"><Lock size={16} className="mt-0.5 flex-none" aria-hidden="true" /> Your answers stay on this device while you take the quiz. Nothing is sent anywhere until you choose the optional AI mentor.</p>
              <div className="mt-7 flex justify-end">
                <button className="btn btn-primary" onClick={() => go(answered > 0 ? 1 : 1)}>{answered > 0 ? "Continue" : "Start"} <ArrowRight size={18} aria-hidden="true" /></button>
              </div>
            </section>
          )}

          {section && (
            <section aria-labelledby="h">
              <p className="eyebrow">Part {step} of {SECTIONS.length}</p>
              <h1 id="h" ref={heading} tabIndex={-1} className="mt-2 text-3xl font-extrabold outline-none sm:text-4xl">{section.title}</h1>
              <p className="mt-3 text-muted">{section.intro}</p>
              <p className="mt-2 hidden text-xs text-muted md:block">Keyboard tip: tab to a statement and press 1 to 5 to answer it.</p>
              <div className="mt-7 grid gap-3.5">
                {section.questions.map((q) => (
                  <Rating key={q.id} qid={q.id} text={q.text} scale={section.scale} value={session.answers[q.id]} onChange={(v) => answer(q.id, v)} />
                ))}
              </div>
              <div className="mt-8 flex items-center justify-between gap-3">
                <button className="btn btn-ghost" onClick={() => go(step - 1)}><ArrowLeft size={18} aria-hidden="true" /> Back</button>
                <div className="flex items-center gap-3">
                  {!sectionDone && <span className="hidden text-sm text-muted sm:inline" role="status">{section.questions.length - sectionAnswered} left in this part</span>}
                  <button className="btn btn-primary" disabled={!sectionDone} onClick={() => go(step + 1)}>Next <ArrowRight size={18} aria-hidden="true" /></button>
                </div>
              </div>
            </section>
          )}

          {step === LAST_STEP && (
            <section aria-labelledby="h">
              <p className="eyebrow">Last thing</p>
              <h1 id="h" ref={heading} tabIndex={-1} className="mt-2 text-3xl font-extrabold outline-none sm:text-4xl">Anything you would like to add?</h1>
              <p className="mt-3 text-muted">What do you daydream about, or love doing in your free time? This is optional. It is only used if you ask the AI mentor for a personal plan.</p>
              <div className="card mt-7 p-5 sm:p-7">
                <label htmlFor="dream" className="sr-only">Your note</label>
                <textarea id="dream" className="field min-h-32 resize-y" maxLength={240} value={session.profile.dream} onChange={(e) => setProfile({ dream: e.target.value })} placeholder="For example: I love making videos about cricket and I wonder if I could do that for a living." />
                <p className="mt-2 text-right text-xs text-muted">{session.profile.dream.length} / 240</p>
              </div>
              <div className="mt-8 flex items-center justify-between gap-3">
                <button className="btn btn-ghost" onClick={() => go(step - 1)}><ArrowLeft size={18} aria-hidden="true" /> Back</button>
                <button className="btn btn-primary" onClick={finish}><Check size={18} aria-hidden="true" /> See my results</button>
              </div>
            </section>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
