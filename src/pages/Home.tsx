import { Link } from "react-router-dom";
import { loadHistory } from "../lib/history";
import { retakeReminder } from "../lib/retake";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { ArrowRight, BadgeCheck, ChevronDown, Clock, Compass, Cpu, Lock, Map, ShieldCheck, Sparkles, Target } from "lucide-react";
import { CountUp } from "../components/CountUp";
import { FIELD_ICONS } from "../components/icons";
import { Reveal } from "../components/Reveal";
import { SpotlightCard } from "../components/SpotlightCard";
import { TONE } from "../components/tones";
import { FIELDS, FIELD_IDS } from "../data/fields";
import { ALL_QUESTIONS } from "../data/questions";
import { featureRatings, strengthsFrom } from "../lib/analysis";
import { MODEL, ipsatize, predictFields } from "../ml/runtime";
import { faq } from "../seo/site";
import { useSeo } from "../seo/useSeo";

// A made-up student so visitors see real model output before they start. The field scores come straight from the trained model;
// the three career titles are what the matching returns for this same profile.
const SAMPLE_RATINGS: Record<string, number> = { investigative: 5, conventional: 4, maths: 5, computing: 5, physical_science: 4, innovation: 4, detail: 4 };
const sampleAnswers = Object.fromEntries(ALL_QUESTIONS.map((q) => [q.id, SAMPLE_RATINGS[q.feature] ?? 2]));
const sampleRatings = featureRatings(sampleAnswers);
const sampleProbs = predictFields(ipsatize(sampleRatings));
const sampleFields = MODEL.classes.map((f, i) => ({ field: f, p: sampleProbs[i] })).sort((a, b) => b.p - a.p).slice(0, 3);
const sampleStrengths = strengthsFrom(sampleRatings);
const SAMPLE_CAREERS = [
  { title: "Data Scientists", fit: 88 },
  { title: "Statisticians", fit: 87 },
  { title: "Bioinformatics Technicians", fit: 82 },
];

const STEPS = [
  { icon: Clock, title: "Answer 27 quick statements", text: "About what you enjoy, how strong you are at school subjects, and how you like to work. About five minutes." },
  { icon: Cpu, title: "A trained model reads them", text: "It compares your profile with 532 real careers and scores ten career fields. All on your own device." },
  { icon: Map, title: "Get your roadmap", text: "Fields that fit, matching careers, the stream and exams to know for India, and a plan for the next 30 days." },
];

const STATS = [
  { to: 27, suffix: "", label: "quick statements" },
  { to: 5, suffix: " min", label: "to finish" },
  { to: 10, suffix: "", label: "career fields" },
  { to: 532, suffix: "", label: "real careers matched" },
];

const GET = [
  { icon: Target, title: "Your strengths, clearly", text: "What you enjoy and where you are strong, shown relative to everything else you answered.", wide: true },
  { icon: Compass, title: "Fields that fit", text: "Three career fields picked by the model, with the reasons." },
  { icon: BadgeCheck, title: "Real careers", text: "Occupations whose profile looks like yours, with the education they usually need." },
  { icon: Map, title: "An India roadmap", text: "Streams, subjects, courses and entrance exams for each field." },
  { icon: Sparkles, title: "An optional AI mentor", text: "Gemini can write a personal plan from your result. Built-in plan if you skip it.", wide: true },
];

const TRUST = [
  { icon: Cpu, title: "Runs on your device", text: "The model is a 24 KB file in your browser. Your answers are not uploaded while you take the quiz." },
  { icon: Lock, title: "You choose what is shared", text: "The AI mentor is optional, and you see exactly what it would receive first. Never your name, never your raw answers." },
  { icon: ShieldCheck, title: "Honest about limits", text: "Built on real occupation data with simulated students. It is a guide to explore, not a test or a promise." },
];

function HeroPreview() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 120, damping: 16 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 120, damping: 16 });
  const top = FIELDS[sampleFields[0].field];
  const TopIcon = FIELD_ICONS[top.id];

  return (
    <div
      className="relative mx-auto w-full max-w-md [perspective:1100px] lg:max-w-none"
      onMouseMove={(e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onMouseLeave={() => { mx.set(0); my.set(0); }}
    >
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="card glass relative p-6 shadow-[var(--shadow-lg)] sm:p-7"
        aria-label="Sample result"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="font-display text-sm font-semibold text-muted">Sample result · Class 11</p>
          <span className="chip">Sample</span>
        </div>
        <div className="mt-5 flex items-center gap-4">
          <span className={`grid h-14 w-14 flex-none place-items-center rounded-2xl ${TONE[top.tone].soft} ${TONE[top.tone].text}`}><TopIcon size={28} aria-hidden="true" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Best-fit field</p>
            <p className="font-display text-xl font-bold leading-tight sm:text-2xl">{top.name}</p>
          </div>
          <div className="rounded-xl bg-brand-soft px-3 py-2 text-center"><div className="font-display text-2xl font-extrabold leading-none text-brand">{sampleStrengths.interestCode}</div><div className="mt-0.5 text-[0.65rem] font-bold uppercase text-muted">code</div></div>
        </div>
        <ul className="mt-6 grid gap-3 border-t border-line pt-5">
          {sampleFields.map((f, i) => (
            <li key={f.field}>
              <div className="flex items-baseline justify-between text-sm"><span className="font-semibold">{FIELDS[f.field].name}</span><span className="text-xs font-semibold text-muted">{i === 0 ? "Best fit" : i === 1 ? "Next" : "Third"}</span></div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
                <motion.div className="h-full rounded-full bg-gradient-to-r from-brand to-brand-2" initial={reduce ? false : { width: 0 }} animate={{ width: `${Math.max(6, f.p * 100)}%` }} transition={{ duration: 1, delay: 0.7 + i * 0.15 }} />
              </div>
            </li>
          ))}
        </ul>
      </motion.div>

      <motion.div initial={reduce ? false : { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.9 }} className="absolute -right-3 -top-5 hidden sm:block">
        <div className="float-y card glass px-3.5 py-2.5 shadow-[var(--shadow-md)]">
          <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-muted">Closest career</p>
          <p className="font-display text-sm font-bold leading-tight">{SAMPLE_CAREERS[0].title} <span className="text-brand">{SAMPLE_CAREERS[0].fit}%</span></p>
        </div>
      </motion.div>
      <motion.div initial={reduce ? false : { opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 1.1 }} className="absolute -bottom-5 -left-4 hidden sm:block">
        <div className="float-y card glass flex items-center gap-2.5 px-3.5 py-2.5 shadow-[var(--shadow-md)]" style={{ animationDelay: "-3s" }}>
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-mint-soft text-mint"><BadgeCheck size={16} aria-hidden="true" /></span>
          <div><p className="text-[0.7rem] font-semibold uppercase tracking-wider text-muted">Also matches</p><p className="font-display text-sm font-bold leading-tight">{SAMPLE_CAREERS[1].title}</p></div>
        </div>
      </motion.div>
    </div>
  );
}

export default function Home() {
  useSeo("/");
  const reduce = useReducedMotion();
  const words = ["Find", "out", "what", "you", "are", "great", "at,"];
  const reminder = retakeReminder(loadHistory());

  return (
    <>
      {reminder && (
        <p className="no-print bg-brand-soft px-4 py-2.5 text-center text-sm font-semibold text-brand" role="status">
          {reminder} <Link to="/assessment" className="underline underline-offset-4">Retake the quiz</Link>
        </p>
      )}
      <section className="relative overflow-hidden">
        <div className="aurora" aria-hidden="true" />
        <div className="container-page relative grid items-center gap-14 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div>
            <motion.p initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="chip"><Sparkles size={14} aria-hidden="true" /> Free career quiz for Class 8 to 12</motion.p>
            <h1 className="mt-5 text-[2.5rem] font-extrabold leading-[1.05] sm:text-6xl">
              <span className="sr-only">Find out what you are great at, and where it can take you.</span>
              <span aria-hidden="true">
                {words.map((w, i) => (
                  <motion.span key={w + i} className="mr-[0.25em] inline-block" initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}>{w}</motion.span>
                ))}
                <motion.span className="inline-block bg-gradient-to-r from-brand to-brand-2 bg-clip-text text-transparent" initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.7 }}>and where it can take you.</motion.span>
              </span>
            </h1>
            <motion.p initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85 }} className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
              Answer 27 quick statements. A model trained on 532 real careers shows your strengths, the career fields that fit, and the stream, exams and next steps to get there.
            </motion.p>
            <motion.div initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} className="mt-8 flex flex-wrap gap-3">
              <Link to="/assessment" className="btn btn-primary !px-7 !py-3.5">Take the quiz <ArrowRight size={18} aria-hidden="true" /></Link>
              <Link to="/#how-it-works" className="btn btn-ghost !px-7 !py-3.5">How it works</Link>
            </motion.div>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-muted">
              {["No sign-up", "About 5 minutes", "Stays on your device"].map((t) => <li key={t} className="flex items-center gap-2"><BadgeCheck size={16} className="text-mint" aria-hidden="true" />{t}</li>)}
            </ul>
          </div>
          <HeroPreview />
        </div>
      </section>

      <section className="border-y border-line bg-surface" aria-label="At a glance">
        <dl className="container-page grid grid-cols-2 gap-6 py-9 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <dd className="font-display text-4xl font-extrabold text-brand sm:text-5xl"><CountUp to={s.to} suffix={s.suffix} /></dd>
              <dt className="mt-1 text-sm font-semibold text-muted">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section id="how-it-works" className="scroll-mt-20 py-20 sm:py-28">
        <div className="container-page">
          <Reveal className="max-w-2xl"><p className="eyebrow">How it works</p><h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">From a few answers to a clear direction</h2></Reveal>
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.1}>
                <li className="card card-lift h-full p-7">
                  <div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand"><s.icon size={24} aria-hidden="true" /></span><span className="font-display text-sm font-extrabold text-muted">Step {i + 1}</span></div>
                  <h3 className="mt-5 font-display text-xl font-extrabold">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-surface py-20 sm:py-28">
        <div className="container-page">
          <Reveal className="max-w-2xl"><p className="eyebrow">What you get</p><h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">More than a label</h2></Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-4">
            {GET.map((g, i) => (
              <Reveal key={g.title} delay={i * 0.07} className={g.wide ? "md:col-span-2" : "md:col-span-1"}>
                <SpotlightCard className="h-full p-7">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand"><g.icon size={22} aria-hidden="true" /></span>
                  <h3 className="mt-4 font-display text-lg font-extrabold">{g.title}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{g.text}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container-page">
          <Reveal className="max-w-2xl"><p className="eyebrow">Ten career fields</p><h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">Where your strengths could lead</h2></Reveal>
          <ul className="mt-10 flex flex-wrap gap-3">
            {FIELD_IDS.map((id) => {
              const Icon = FIELD_ICONS[id];
              return (
                <li key={id}><Link to={`/careers#${id}`} className={`inline-flex items-center gap-2.5 rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5 hover:border-brand`}><span className={`grid h-7 w-7 place-items-center rounded-full ${TONE[FIELDS[id].tone].soft} ${TONE[FIELDS[id].tone].text}`}><Icon size={15} aria-hidden="true" /></span>{FIELDS[id].name}</Link></li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="bg-surface py-20 sm:py-28">
        <div className="container-page">
          <Reveal className="max-w-2xl"><p className="eyebrow">Why you can trust it</p><h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">Smart, private and honest</h2></Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {TRUST.map((t, i) => (
              <Reveal key={t.title} delay={i * 0.08}>
                <div className="card h-full p-7"><span className="grid h-11 w-11 place-items-center rounded-xl bg-mint-soft text-mint"><t.icon size={22} aria-hidden="true" /></span><h3 className="mt-4 font-display text-lg font-extrabold">{t.title}</h3><p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{t.text}</p></div>
              </Reveal>
            ))}
          </div>
          <p className="mt-8 text-sm text-muted">Curious how it works? <Link to="/about" className="font-semibold text-brand underline-offset-4 hover:underline">Read about the model and the data.</Link></p>
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 py-20 sm:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal><p className="eyebrow">FAQ</p><h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">Questions, answered</h2></Reveal>
          <div className="grid gap-3">
            {faq.map((f) => (
              <details key={f.q} className="card group p-5 open:border-brand/40">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-[1.02rem] font-bold [&::-webkit-details-marker]:hidden">{f.q}<ChevronDown size={18} className="flex-none transition group-open:rotate-180" aria-hidden="true" /></summary>
                <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-24">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#1e1b4b,#4338ca)] px-6 py-14 text-center text-white sm:px-12">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Ready to find your roots?</h2>
            <p className="mx-auto mt-3 max-w-xl text-indigo-100">Five minutes, free, and no sign-up. See where your strengths could take you.</p>
            <Link to="/assessment" className="btn btn-primary mt-7 !px-8 !py-3.5">Take the quiz <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
