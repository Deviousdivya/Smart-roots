import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import { TRAIT_ICONS } from "../components/icons";
import { GRADES, QUESTIONS } from "../data/questions";
import { TRAITS } from "../data/traits";
import { isComplete, loadSession, saveSession, type Session } from "../lib/assessment";
import { useSeo } from "../seo/useSeo";

const EMPTY: Session = { childName: "", grade: "Grade 5", answers: {} };

export default function Assessment() {
  useSeo("/assessment");
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const [session, setSession] = useState<Session>(() => loadSession() ?? EMPTY);
  // -1 is the intro screen, 0..n-1 are the questions.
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
  const answered = useMemo(() => QUESTIONS.filter((q) => session.answers[q.id] !== undefined).length, [session.answers]);

  const start = (e: FormEvent) => {
    e.preventDefault();
    const name = session.childName.trim();
    if (name.length < 2) {
      setNameError("Please enter your child's first name (at least 2 letters).");
      return;
    }
    setNameError("");
    setSession((s) => ({ ...s, childName: name }));
    setIndex(0);
  };

  const finish = useCallback(
    (answers: Session["answers"]) => {
      if (isComplete(answers)) navigate("/result");
    },
    [navigate],
  );

  const choose = useCallback(
    (optionIndex: number) => {
      if (!question) return;
      const answers = { ...session.answers, [question.id]: optionIndex };
      setSession((s) => ({ ...s, answers }));
      window.clearTimeout(advance.current);
      if (index < QUESTIONS.length - 1) {
        advance.current = window.setTimeout(() => setIndex((i) => i + 1), reduce ? 0 : 260);
      }
    },
    [question, session.answers, index, reduce],
  );

  // Number keys 1-4 pick an option.
  useEffect(() => {
    if (!question) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input, select, textarea")) return;
      const n = Number(e.key);
      if (n >= 1 && n <= question.options.length) choose(n - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [question, choose]);

  return (
    <div className="container-page max-w-2xl py-8 sm:py-12">
      <AnimatePresence mode="wait">
        {index === -1 ? (
          <motion.form
            key="intro"
            onSubmit={start}
            noValidate
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -12 }}
            className="card p-6 sm:p-9"
          >
            <p className="eyebrow">Step 1 of 2</p>
            <h1 ref={heading as React.RefObject<HTMLHeadingElement>} tabIndex={-1} className="mt-3 text-3xl font-semibold outline-none sm:text-4xl">
              First, tell us about your child
            </h1>
            <p className="mt-3 text-muted">We use their first name to personalise the result. Nothing is sent anywhere.</p>

            <div className="mt-8 space-y-6">
              <div>
                <label htmlFor="childName" className="mb-2 block text-sm font-semibold">Child's first name</label>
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
                {nameError && <p id="name-error" role="alert" className="mt-2 text-sm font-medium text-clay">{nameError}</p>}
              </div>
              <div>
                <label htmlFor="grade" className="mb-2 block text-sm font-semibold">Current grade</label>
                <select
                  id="grade"
                  className="field"
                  value={session.grade}
                  onChange={(e) => setSession((s) => ({ ...s, grade: e.target.value }))}
                >
                  {GRADES.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary mt-8 w-full sm:w-auto">
              Continue to the questions <ArrowRight size={18} />
            </button>
            <p className="mt-5 flex items-center gap-2 text-sm text-muted">
              <Lock size={14} aria-hidden="true" /> Answers stay in your browser unless you choose to email or save a report.
            </p>
          </motion.form>
        ) : (
          question && (
            <motion.div
              key={question.id}
              initial={reduce ? false : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: -24 }}
              transition={{ duration: 0.22 }}
            >
              <div className="mb-6 flex items-center justify-between gap-4 text-sm">
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 font-medium text-muted hover:text-ink"
                  onClick={() => {
                    window.clearTimeout(advance.current);
                    setIndex((i) => i - 1);
                  }}
                >
                  <ArrowLeft size={16} /> Back
                </button>
                <p aria-live="polite" className="font-semibold text-muted">
                  Question {index + 1} of {QUESTIONS.length}
                </p>
              </div>
              <div
                role="progressbar"
                aria-label="Assessment progress"
                aria-valuemin={0}
                aria-valuemax={QUESTIONS.length}
                aria-valuenow={answered}
                className="mb-8 h-2 overflow-hidden rounded-full bg-line"
              >
                <div className="h-full rounded-full bg-brand transition-all duration-300" style={{ width: `${(answered / QUESTIONS.length) * 100}%` }} />
              </div>

              {(() => {
                const T = TRAIT_ICONS[question.trait];
                return (
                  <span className="chip mb-4">
                    <T size={14} aria-hidden="true" /> {TRAITS[question.trait].label}
                  </span>
                );
              })()}
              <fieldset>
                <legend ref={heading as React.RefObject<HTMLLegendElement>} tabIndex={-1} className="font-display text-2xl font-semibold leading-snug outline-none sm:text-3xl">
                  {question.prompt}
                </legend>
                <div className="mt-7 grid gap-3" role="radiogroup" aria-label={question.prompt}>
                  {question.options.map((option, i) => {
                    const selected = session.answers[question.id] === i;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        data-selected={selected}
                        className="option"
                        onClick={() => choose(i)}
                      >
                        <span className="option-key" aria-hidden="true">{i + 1}</span>
                        <span className="pt-0.5 text-base font-medium leading-snug">{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {index === QUESTIONS.length - 1 && (
                <button
                  type="button"
                  className="btn btn-primary mt-8 w-full sm:w-auto"
                  disabled={!isComplete(session.answers)}
                  onClick={() => finish(session.answers)}
                >
                  See {session.childName}'s results <ArrowRight size={18} />
                </button>
              )}
              <p className="mt-6 text-sm text-muted">Tip: press 1 to 4 on your keyboard to answer.</p>
            </motion.div>
          )
        )}
      </AnimatePresence>
    </div>
  );
}
