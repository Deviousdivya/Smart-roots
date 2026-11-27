import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import { TRAIT_ICONS } from "../components/icons";
import { TONE } from "../components/tones";
import { GRADES, QUESTIONS, SCALE } from "../data/questions";
import { TRAITS } from "../data/traits";
import { isComplete, loadSession, saveSession, type Session } from "../lib/assessment";
import { useSeo } from "../seo/useSeo";

const EMPTY: Session = { childName: "", grade: "Grade 5", answers: {} };

export default function Assessment() {
  useSeo("/assessment");
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const [session, setSession] = useState<Session>(() => loadSession() ?? EMPTY);
  // -1 is the intro screen, 0..5 are the questions.
  const [index, setIndex] = useState<number>(() => {
    const s = loadSession();
    if (!s || s.childName.trim().length < 2) return -1;
    const firstOpen = QUESTIONS.findIndex((q) => s.answers[q.id] === undefined);
    return firstOpen === -1 ? QUESTIONS.length - 1 : firstOpen;
  });
  const [nameError, setNameError] = useState("");
  const advance = useRef<number | undefined>(undefined);
  const heading = useRef<HTMLElement>(null);

  useEffect(() => saveSession(session), [session]);
  useEffect(() => () => window.clearTimeout(advance.current), []);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [index]);

  const question = index >= 0 ? QUESTIONS[index] : null;
  const name = session.childName.trim() || "your child";
  const answered = QUESTIONS.filter((q) => session.answers[q.id] !== undefined).length;

  const start = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = session.childName.trim();
    if (trimmed.length < 2) {
      setNameError("Please enter your child's first name (at least 2 letters).");
      return;
    }
    setNameError("");
    setSession((s) => ({ ...s, childName: trimmed }));
    setIndex(0);
  };

  const choose = useCallback(
    (value: number) => {
      if (!question) return;
      const answers = { ...session.answers, [question.id]: value };
      setSession((s) => ({ ...s, answers }));
      window.clearTimeout(advance.current);
      advance.current = window.setTimeout(
        () => {
          if (index < QUESTIONS.length - 1) setIndex((i) => i + 1);
          else if (isComplete(answers)) navigate("/result");
        },
        reduce ? 0 : 360,
      );
    },
    [question, session.answers, index, reduce, navigate],
  );

  // Number keys 1-5 pick an answer.
  useEffect(() => {
    if (!question) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input, select, textarea")) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 5) choose(n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [question, choose]);

  const Icon = question ? TRAIT_ICONS[question.trait] : null;

  return (
    <div className="relative min-h-[calc(100vh-68px)] overflow-hidden">
      <div className="aurora opacity-60" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      {/* Thin progress line */}
      <div className="relative z-10 h-1 w-full bg-line" role="progressbar" aria-label="Quiz progress" aria-valuemin={0} aria-valuemax={QUESTIONS.length} aria-valuenow={answered}>
        <motion.div
          className="h-full bg-gradient-to-r from-brand to-brand-2"
          initial={false}
          animate={{ width: `${(answered / QUESTIONS.length) * 100}%` }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      <div className="container-page relative z-10 max-w-2xl py-10 sm:py-16">
        <AnimatePresence mode="wait">
          {index === -1 ? (
            <motion.form
              key="intro"
              onSubmit={start}
              noValidate
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -16 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="card glass p-7 shadow-[var(--shadow-md)] sm:p-10"
            >
              <p className="eyebrow">Step 1 of 2</p>
              <h1 ref={heading as React.RefObject<HTMLHeadingElement>} tabIndex={-1} className="mt-3 text-3xl font-extrabold outline-none sm:text-4xl">
                Tell us about your child
              </h1>
              <p className="mt-3 text-lg text-muted">Just a first name and a grade. Then six quick taps.</p>

              <div className="mt-8 space-y-6">
                <div>
                  <label htmlFor="childName" className="mb-2 block font-display text-sm font-semibold">First name</label>
                  <input
                    id="childName"
                    className="field"
                    autoComplete="off"
                    maxLength={40}
                    value={session.childName}
                    aria-invalid={nameError ? true : undefined}
                    aria-describedby={nameError ? "name-error" : undefined}
                    onChange={(e) => setSession((s) => ({ ...s, childName: e.target.value }))}
                    placeholder="For example, Aarav"
                  />
                  {nameError && <p id="name-error" role="alert" className="mt-2 text-sm font-semibold text-clay">{nameError}</p>}
                </div>
                <div>
                  <label htmlFor="grade" className="mb-2 block font-display text-sm font-semibold">Grade</label>
                  <select id="grade" className="field" value={session.grade} onChange={(e) => setSession((s) => ({ ...s, grade: e.target.value }))}>
                    {GRADES.map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button type="submit" className="btn btn-primary mt-8 w-full !py-3.5 !text-base sm:w-auto">
                Continue <ArrowRight size={18} />
              </button>
              <p className="mt-5 flex items-center gap-2 text-sm text-muted">
                <Lock size={14} aria-hidden="true" /> Nothing is sent anywhere unless you choose to email or save the result.
              </p>
            </motion.form>
          ) : (
            question &&
            Icon && (
              <motion.div
                key={question.id}
                initial={reduce ? false : { opacity: 0, x: 36 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? undefined : { opacity: 0, x: -36 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="mb-6 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm font-medium hover:border-brand hover:text-brand"
                    onClick={() => {
                      window.clearTimeout(advance.current);
                      setIndex((i) => (i === 0 ? -1 : i - 1));
                    }}
                  >
                    <ArrowLeft size={15} /> Back
                  </button>
                  <p aria-live="polite" className="font-display text-sm font-semibold text-muted">
                    Question {index + 1} <span className="opacity-60">of {QUESTIONS.length}</span>
                  </p>
                </div>

                <div className="card glass p-6 shadow-[var(--shadow-md)] sm:p-10">
                  <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${TONE[TRAITS[question.trait].tone].soft} ${TONE[TRAITS[question.trait].tone].text}`}>
                    <Icon size={15} strokeWidth={2.4} aria-hidden="true" /> {TRAITS[question.trait].label}
                  </span>
                  <h1
                    ref={heading as React.RefObject<HTMLHeadingElement>}
                    tabIndex={-1}
                    className="mt-5 text-3xl font-extrabold leading-tight outline-none sm:text-[2.4rem]"
                  >
                    {question.prompt(name)}
                  </h1>
                  <p className="mt-3 text-muted">{question.hint}</p>

                  <div className="mt-9 grid grid-cols-5 gap-2 sm:gap-3" role="radiogroup" aria-label={question.prompt(name)}>
                    {SCALE.map((step) => {
                      const selected = session.answers[question.id] === step.value;
                      return (
                        <button
                          key={step.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          data-selected={selected}
                          className="answer"
                          onClick={() => choose(step.value)}
                        >
                          <span className="answer-num" aria-hidden="true">{step.value}</span>
                          <span className="answer-label">{step.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-6 hidden text-sm text-muted sm:block">Tip: press 1 to 5 on your keyboard.</p>
                </div>
              </motion.div>
            )
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
