import { Link } from "react-router-dom";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { ArrowRight, BadgeCheck, ChevronDown, Clock, Cpu, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { CountUp } from "../components/CountUp";
import { PowerBars } from "../components/PowerBars";
import { Reveal } from "../components/Reveal";
import { Ring } from "../components/Ring";
import { SpotlightCard } from "../components/SpotlightCard";
import { PROGRAM_ICONS, TRAIT_ICONS } from "../components/icons";
import { TONE } from "../components/tones";
import { PROGRAM_CATALOG, getProgram } from "../data/programCatalog";
import { TRAIT_IDS, TRAITS, type TraitScores } from "../data/traits";
import { strengthsOf, toProfile } from "../lib/assessment";
import { predict } from "../ml/predict";
import { faq } from "../seo/site";
import { useSeo } from "../seo/useSeo";

// A sample child so visitors see a real model output before they start.
const SAMPLE_TRAITS: TraitScores = { math: 4, science: 4, language: 3, focus: 3, curiosity: 5, social: 3 };
const SAMPLE_PREDICTION = predict(toProfile(SAMPLE_TRAITS, "Grade 6"));
const SAMPLE_PROGRAM = getProgram(SAMPLE_PREDICTION.program);
const SAMPLE_TOP = strengthsOf(SAMPLE_TRAITS).items[0];

const STEPS = [
  { icon: Sparkles, title: "Tell us who", text: "Your child's first name and grade. Nothing else." },
  { icon: Clock, title: "Tap six answers", text: "One question per strength, on a simple scale from Not yet to Always." },
  { icon: BadgeCheck, title: "Get the profile", text: "Their learning style, key strengths and one focused way to help them grow." },
];

const STATS = [
  { to: 6, suffix: "", label: "quick questions" },
  { to: 1, suffix: " min", label: "to complete" },
  { to: 4, suffix: "", label: "learning styles" },
  { to: 0, suffix: "", label: "sign-ups needed" },
];

const TRUST = [
  { icon: Cpu, title: "Runs on your device", text: "A tiny model in your browser scores the answers. Nothing is uploaded while you take the quiz." },
  { icon: Lock, title: "Private by default", text: "Data leaves your device only if you email yourself the result or sign in to save it." },
  { icon: ShieldCheck, title: "Honest about limits", text: "The model learned from a synthetic dataset built from our program criteria. It is guidance, not a diagnosis." },
];

function HeroPreview() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 120, damping: 16 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 120, damping: 16 });
  const Icon = PROGRAM_ICONS[SAMPLE_PROGRAM.slug];
  const TopIcon = TRAIT_ICONS[SAMPLE_TOP];

  return (
    <div
      className="relative mx-auto w-full max-w-md [perspective:1100px] lg:max-w-none"
      onMouseMove={(e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onMouseLeave={() => {
        mx.set(0);
        my.set(0);
      }}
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
          <p className="font-display text-sm font-semibold text-muted">Learning profile · Aarav, Grade 6</p>
          <span className="chip">Sample</span>
        </div>

        <div className="mt-5 flex items-center gap-4">
          <span className={`grid h-14 w-14 flex-none place-items-center rounded-2xl ${TONE[SAMPLE_PROGRAM.tone].soft} ${TONE[SAMPLE_PROGRAM.tone].text}`}>
            <Icon size={28} strokeWidth={2} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Learning style</p>
            <p className="font-display text-xl font-bold leading-tight sm:text-2xl">{SAMPLE_PROGRAM.archetype}</p>
          </div>
          <Ring value={SAMPLE_PREDICTION.probability} size={84} label="Sample match strength" />
        </div>

        <div className="mt-6 border-t border-line pt-5">
          <PowerBars values={SAMPLE_TRAITS} showLevel={false} />
        </div>
      </motion.div>

      <motion.div
        initial={reduce ? false : { opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, delay: 0.9 }}
        className="absolute -right-3 -top-5 hidden sm:block"
      >
        <div className="float-y card glass flex items-center gap-2.5 px-3.5 py-2.5 shadow-[var(--shadow-md)]">
          <span className={`grid h-8 w-8 place-items-center rounded-lg ${TONE[TRAITS[SAMPLE_TOP].tone].soft} ${TONE[TRAITS[SAMPLE_TOP].tone].text}`}>
            <TopIcon size={16} />
          </span>
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-muted">Top strength</p>
            <p className="font-display text-sm font-bold leading-tight">{TRAITS[SAMPLE_TOP].label}</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={reduce ? false : { opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, delay: 1.1 }}
        className="absolute -bottom-5 -left-4 hidden sm:block"
      >
        <div className="float-y card glass flex items-center gap-2.5 px-3.5 py-2.5 shadow-[var(--shadow-md)]" style={{ animationDelay: "-3s" }}>
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-mint-soft text-mint">
            <BadgeCheck size={16} />
          </span>
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-muted">Recommended</p>
            <p className="font-display text-sm font-bold leading-tight">{SAMPLE_PROGRAM.title}</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function Home() {
  useSeo("/");
  const reduce = useReducedMotion();
  const words = ["Understand", "what", "your", "child", "is"];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="aurora" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="grid-bg absolute inset-0" aria-hidden="true" />

        <div className="container-page relative z-10 grid items-center gap-16 py-16 md:py-24 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="glass inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 text-sm font-semibold"
            >
              <span className="pulse-dot h-2 w-2 rounded-full bg-mint" aria-hidden="true" />
              Free · about a minute · no sign-up
            </motion.p>

            <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.05] sm:text-6xl lg:text-[4.1rem]" aria-label="Understand what your child is naturally good at">
              <span aria-hidden="true">
                {words.map((w, i) => (
                  <motion.span
                    key={w + i}
                    className="mr-[0.22em] inline-block"
                    initial={reduce ? false : { opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.1 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {w}
                  </motion.span>
                ))}
                <motion.span
                  className="gradient-text inline-block"
                  initial={reduce ? false : { opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  naturally good at
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.7 }}
              className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl"
            >
              Answer six quick questions and get a clear learning profile: your child's strengths, one focused way to help them grow, and the learning path that fits best.
            </motion.p>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.85 }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <Link to="/assessment" className="btn btn-primary !px-7 !py-3.5 !text-base">
                Start the free quiz <ArrowRight size={18} />
              </Link>
              <Link to="/#how-it-works" className="btn btn-ghost !px-6 !py-3.5 !text-base">
                How it works
              </Link>
            </motion.div>

            <motion.ul
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 1.1 }}
              className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-muted"
            >
              <li className="flex items-center gap-2"><Lock size={15} className="text-brand" /> Answers stay in your browser</li>
              <li className="flex items-center gap-2"><Clock size={15} className="text-brand" /> Grades 1 to 10</li>
            </motion.ul>
          </div>

          <HeroPreview />
        </div>
      </section>

      {/* Trait marquee */}
      <div className="overflow-hidden border-y border-line bg-surface py-4" aria-hidden="true">
        <div className="marquee-track gap-10">
          {[...TRAIT_IDS, ...TRAIT_IDS, ...TRAIT_IDS, ...TRAIT_IDS].map((id, i) => {
            const Icon = TRAIT_ICONS[id];
            return (
              <span key={id + i} className="mr-10 inline-flex items-center gap-2.5 font-display text-lg font-semibold text-muted">
                <Icon size={18} className="text-brand" /> {TRAITS[id].label}
              </span>
            );
          })}
        </div>
      </div>

      {/* Stats */}
      <section className="container-page py-14">
        <dl className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {STATS.map((s) => (
            <Reveal key={s.label} className="text-center">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <p className="font-display text-5xl font-extrabold gradient-text">
                  <CountUp to={s.to} suffix={s.suffix} />
                </p>
                <p className="mt-1 text-sm font-medium text-muted" aria-hidden="true">{s.label}</p>
              </dd>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="container-page scroll-mt-24 pb-20 pt-6 md:pb-28">
        <Reveal>
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-extrabold sm:text-5xl">From six taps to a clear picture</h2>
        </Reveal>
        <ol className="relative mt-12 grid gap-6 md:grid-cols-3">
          <span aria-hidden="true" className="absolute left-[16%] right-[16%] top-8 hidden h-px bg-gradient-to-r from-transparent via-line to-transparent md:block" />
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <Reveal delay={i * 0.12} className="h-full">
                <SpotlightCard className="h-full p-7">
                  <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand to-brand-2 text-on-brand shadow-[0_10px_24px_-10px_var(--brand)]">
                    <s.icon size={26} strokeWidth={2} />
                    <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border border-line bg-surface font-display text-xs font-bold text-ink">
                      {i + 1}
                    </span>
                  </span>
                  <h3 className="mt-5 text-xl font-bold">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
                </SpotlightCard>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* What we look at: bento */}
      <section className="border-y border-line bg-surface">
        <div className="container-page py-20 md:py-28">
          <Reveal>
            <p className="eyebrow">What we look at</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-extrabold sm:text-5xl">Six strengths that shape how a child learns</h2>
            <p className="mt-4 max-w-2xl text-lg text-muted">Every child is stronger in some than others. The mix is what makes a learning style.</p>
          </Reveal>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TRAIT_IDS.map((id, i) => {
              const t = TRAITS[id];
              const Icon = TRAIT_ICONS[id];
              return (
                <li key={id}>
                  <Reveal delay={(i % 3) * 0.08} className="h-full">
                    <SpotlightCard className="h-full p-6">
                      <span className={`grid h-12 w-12 place-items-center rounded-2xl ${TONE[t.tone].soft} ${TONE[t.tone].text}`}>
                        <Icon size={24} strokeWidth={2} />
                      </span>
                      <h3 className="mt-4 text-xl font-bold">{t.label}</h3>
                      <p className="mt-1.5 leading-relaxed text-muted">{t.blurb}</p>
                    </SpotlightCard>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Learning styles */}
      <section className="container-page py-20 md:py-28">
        <Reveal>
          <p className="eyebrow">Learning styles</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-extrabold sm:text-5xl">Four ways children thrive</h2>
        </Reveal>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2">
          {PROGRAM_CATALOG.map((p, i) => {
            const Icon = PROGRAM_ICONS[p.slug];
            return (
              <li key={p.slug}>
                <Reveal delay={(i % 2) * 0.1} className="h-full">
                  <Link to={`/programs#${p.slug}`} className="block h-full">
                    <SpotlightCard className="h-full p-7">
                      <div className="flex items-start justify-between gap-4">
                        <span className={`grid h-14 w-14 place-items-center rounded-2xl ${TONE[p.tone].soft} ${TONE[p.tone].text}`}>
                          <Icon size={28} strokeWidth={2} />
                        </span>
                        <ArrowRight size={20} className="mt-1 text-muted" aria-hidden="true" />
                      </div>
                      <h3 className="mt-5 text-2xl font-bold">{p.archetype}</h3>
                      <p className="mt-2 leading-relaxed text-muted">{p.learnsBest}</p>
                    </SpotlightCard>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Trust */}
      <section className="border-y border-line bg-surface">
        <div className="container-page py-20 md:py-24">
          <Reveal>
            <p className="eyebrow">Built to be trusted</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-extrabold sm:text-5xl">A guide, not a verdict</h2>
          </Reveal>
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {TRUST.map((t, i) => (
              <li key={t.title}>
                <Reveal delay={i * 0.1} className="h-full">
                  <div className="h-full rounded-2xl border border-line bg-paper p-7">
                    <t.icon size={26} className="text-brand" strokeWidth={2} />
                    <h3 className="mt-4 text-xl font-bold">{t.title}</h3>
                    <p className="mt-2 leading-relaxed text-muted">{t.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container-page max-w-3xl scroll-mt-24 py-20 md:py-28">
        <Reveal>
          <p className="eyebrow">FAQ</p>
          <h2 className="mt-3 text-3xl font-extrabold sm:text-5xl">Questions parents ask</h2>
        </Reveal>
        <div className="mt-10 grid gap-3">
          {faq.map((f, i) => (
            <Reveal key={f.q} delay={i * 0.04}>
              <details className="card group p-5 transition-colors open:border-brand/40">
                <summary className="flex items-center justify-between gap-4 font-display text-lg font-semibold">
                  {f.q}
                  <ChevronDown size={20} className="faq-chevron flex-none text-muted transition-transform duration-300" aria-hidden="true" />
                </summary>
                <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="container-page pb-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-[#0b1020] px-6 py-16 text-center sm:px-12 sm:py-20">
            <div className="aurora opacity-70" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-3xl font-extrabold !text-white sm:text-5xl">Ready to see what your child is great at?</h2>
              <p className="mx-auto mt-4 max-w-lg text-lg text-white/75">Six taps, about a minute, no sign-up. Retake it any time.</p>
              <Link to="/assessment" className="btn mt-9 bg-white !px-8 !py-4 !text-base !text-slate-900 hover:bg-slate-100">
                Start the free quiz <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
