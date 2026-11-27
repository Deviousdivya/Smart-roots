import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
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
  // -1 is the hello screen, 0..5 are the questions.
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

  const start = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = session.childName.trim();
    if (trimmed.length < 2) {
      setNameError("Please type your child's first name (at least 2 letters).");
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
        reduce ? 0 : 380,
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

  return (
    <div className="dots min-h-[calc(100vh-68px)]">
      <div className="container-page max-w-2xl py-8 sm:py-12">
        <AnimatePresence mode="wait">
          {index === -1 ? (
            <motion.form
              key="hello"
              onSubmit={start}
              noValidate
              initial={reduce ? false : { opacity: 0, y: 24, rotate: -1 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -16 }}
              className="pop p-6 sm:p-9"
            >
              <p className="text-6xl" aria-hidden="true">👋</p>
              <h1 ref={heading as React.RefObject<HTMLHeadingElement>} tabIndex={-1} className="mt-3 text-4xl font-bold outline-none sm:text-5xl">
                Hi! Who are we meeting?
              </h1>
              <p className="mt-3 text-lg text-muted">Just a first name and a grade. Six quick taps and you are done.</p>

              <div className="mt-8 space-y-6">
                <div>
                  <label htmlFor="childName" className="mb-2 block font-display text-lg font-semibold">Child's first name</label>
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
                  {nameError && <p id="name-error" role="alert" className="mt-2 font-bold text-clay">{nameError}</p>}
                </div>
                <div>
                  <label htmlFor="grade" className="mb-2 block font-display text-lg font-semibold">Grade</label>
                  <select id="grade" className="field" value={session.grade} onChange={(e) => setSession((s) => ({ ...s, grade: e.target.value }))}>
                    {GRADES.map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button type="submit" className="btn btn-primary mt-8 w-full !py-4 !text-xl sm:w-auto">
                Let's go <ArrowRight size={20} />
              </button>
              <p className="mt-5 text-sm font-semibold text-muted">🔒 Nothing is sent anywhere unless you choose to email or save the result.</p>
            </motion.form>
          ) : (
            question && (
              <motion.div
                key={question.id}
                initial={reduce ? false : { opacity: 0, x: 40, rotate: 1 }}
                animate={{ opacity: 1, x: 0, rotate: 0 }}
                exit={reduce ? undefined : { opacity: 0, x: -40 }}
                transition={{ duration: 0.25 }}
              >
                {/* Progress path: one dot per question */}
                <div className="mb-8 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    className="inline-flex flex-none items-center gap-1 rounded-full border-2 border-edge bg-surface px-3 py-1.5 text-sm font-bold hover:bg-sun-soft"
                    onClick={() => {
                      window.clearTimeout(advance.current);
                      setIndex((i) => (i === 0 ? -1 : i - 1));
                    }}
                  >
                    <ArrowLeft size={16} /> Back
                  </button>
                  <ol className="flex items-center gap-1.5 sm:gap-2" aria-label={`Question ${index + 1} of ${QUESTIONS.length}`}>
                    {QUESTIONS.map((q, i) => {
                      const done = session.answers[q.id] !== undefined;
                      return (
                        <li
                          key={q.id}
                          aria-current={i === index ? "step" : undefined}
                          className={`grid place-items-center rounded-full border-2 border-edge text-sm transition-all ${
                            i === index ? "h-8 w-8 bg-sun shadow-[2px_2px_0_var(--edge)] sm:h-9 sm:w-9" : done ? `h-6 w-6 sm:h-7 sm:w-7 ${TONE[TRAITS[q.trait].tone].solid}` : "h-5 w-5 bg-surface sm:h-6 sm:w-6"
                          }`}
                        >
                          <span aria-hidden="true">{i === index || done ? TRAITS[q.trait].emoji : ""}</span>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                <div className="pop p-6 sm:p-9">
                  <span className={`chip ${TONE[TRAITS[question.trait].tone].soft}`}>
                    {TRAITS[question.trait].emoji} {TRAITS[question.trait].label} · {index + 1} of {QUESTIONS.length}
                  </span>
                  <h1
                    ref={heading as React.RefObject<HTMLHeadingElement>}
                    tabIndex={-1}
                    className="mt-4 text-3xl font-bold leading-tight outline-none sm:text-4xl"
                  >
                    {question.prompt(name)}
                  </h1>
                  <p className="mt-2 text-muted">{question.hint}</p>

                  <div className="mt-8 grid grid-cols-5 gap-2 sm:gap-3" role="radiogroup" aria-label={question.prompt(name)}>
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
                          <span className="answer-emoji" aria-hidden="true">{step.emoji}</span>
                          <span className="answer-label">{step.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-6 hidden text-sm font-semibold text-muted sm:block">Tip: press 1 to 5 on your keyboard.</p>
                </div>
              </motion.div>
            )
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
