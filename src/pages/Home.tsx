import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import { ArchetypeCard } from "../components/ArchetypeCard";
import { TONE } from "../components/tones";
import { PROGRAM_CATALOG, getProgram } from "../data/programCatalog";
import { TRAIT_IDS, TRAITS, type TraitScores } from "../data/traits";
import { strengthsOf, toProfile } from "../lib/assessment";
import { predict } from "../ml/predict";
import { faq } from "../seo/site";
import { useSeo } from "../seo/useSeo";

// A sample child so visitors see a real model output before they start.
const SAMPLE_TRAITS: TraitScores = { math: 4, science: 4, language: 3, focus: 3, curiosity: 5, social: 3 };
const SAMPLE_PROGRAM = getProgram(predict(toProfile(SAMPLE_TRAITS, "Grade 6")).program);
const SAMPLE_STRENGTHS = strengthsOf(SAMPLE_TRAITS).items;

const STEPS = [
  { emoji: "👋", title: "Say hello", text: "Your child's first name and grade. That is all we ask.", tone: "sun" as const },
  { emoji: "🌱", title: "Tap 6 answers", text: "One quick question per superpower. No typing, no right or wrong.", tone: "brand" as const },
  { emoji: "🎉", title: "Meet their learning style", text: "A fun reveal, their strengths, and one thing to try this week.", tone: "pink" as const },
];

const STICKERS = [
  { e: "🔬", cls: "left-[2%] top-[8%]", r: "-12deg", d: "0s" },
  { e: "📚", cls: "right-[4%] top-[4%]", r: "10deg", d: "1.2s" },
  { e: "💡", cls: "left-[44%] top-[0%] hidden sm:block", r: "6deg", d: "0.6s" },
  { e: "🎨", cls: "right-[1%] bottom-[18%] hidden md:block", r: "-8deg", d: "1.8s" },
  { e: "🚀", cls: "left-[0%] bottom-[10%] hidden md:block", r: "14deg", d: "2.4s" },
];

export default function Home() {
  useSeo("/");
  const sampleTone = TONE[SAMPLE_PROGRAM.tone];

  return (
    <>
      {/* Hero */}
      <section className="dots relative overflow-hidden border-b-[2.5px] border-edge">
        {STICKERS.map((s) => (
          <span
            key={s.e}
            aria-hidden="true"
            className={`float absolute ${s.cls} z-0 grid h-14 w-14 place-items-center rounded-2xl border-[2.5px] border-edge bg-surface text-3xl shadow-[3px_3px_0_var(--edge)]`}
            style={{ ["--r" as string]: s.r, animationDelay: s.d }}
          >
            {s.e}
          </span>
        ))}

        <div className="container-page relative z-10 grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="chip">⚡ Free · about 1 minute · no sign-up</p>
            <h1 className="mt-5 text-[2.6rem] font-bold leading-[1.04] sm:text-6xl lg:text-7xl">
              Find out what your child is <span className="marker">brilliant at</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
              Tap six quick answers and meet your child's learning style, their superpowers, and the best way to help them grow.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/assessment" className="btn btn-primary !px-7 !py-4 !text-xl">
                Start the quiz <ArrowRight size={20} />
              </Link>
              <Link to="/programs" className="btn btn-ghost">
                See the learner types
              </Link>
            </div>
            <p className="mt-6 text-sm font-semibold text-muted">🔒 Answers stay in your browser · Grades 1 to 10</p>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none" style={{ transform: "rotate(1.5deg)" }}>
            <ArchetypeCard program={SAMPLE_PROGRAM} name="Aarav" kicker="Aarav's learning style is…" size="md">
              <div className="mt-5 flex flex-wrap gap-2" aria-label="Sample superpowers">
                {SAMPLE_STRENGTHS.map((id) => (
                  <span key={id} className="chip !bg-surface">
                    {TRAITS[id].emoji} {TRAITS[id].label} superstar
                  </span>
                ))}
              </div>
            </ArchetypeCard>
            <span
              aria-hidden="true"
              className={`absolute -bottom-4 -right-2 rotate-6 rounded-full border-[2.5px] border-edge px-4 py-1.5 font-display text-sm font-semibold shadow-[3px_3px_0_var(--edge)] ${sampleTone.solid} text-on-sun`}
            >
              Sample result
            </span>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="container-page scroll-mt-24 py-16 md:py-24">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-2 max-w-2xl text-4xl font-bold sm:text-5xl">Three easy steps</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className={`pop p-6 ${TONE[s.tone].soft}`} style={{ transform: `rotate(${[-1.2, 0.8, -0.6][i]}deg)` }}>
              <span className="grid h-14 w-14 place-items-center rounded-2xl border-[2.5px] border-edge bg-surface text-3xl" aria-hidden="true">
                {s.emoji}
              </span>
              <h3 className="mt-4 text-2xl font-semibold">
                <span className="mr-2 text-muted">{i + 1}.</span>
                {s.title}
              </h3>
              <p className="mt-2 leading-relaxed">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Six superpowers */}
      <section className="border-y-[2.5px] border-edge bg-sun-soft">
        <div className="container-page py-16 md:py-24">
          <p className="eyebrow">What we look for</p>
          <h2 className="mt-2 max-w-2xl text-4xl font-bold sm:text-5xl">Six superpowers every child has</h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">Everyone is stronger in some than others. That is what makes a learning style.</p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TRAIT_IDS.map((id) => {
              const t = TRAITS[id];
              return (
                <li key={id} className="pop flex items-center gap-4 p-5" style={{ boxShadow: "4px 4px 0 var(--edge)" }}>
                  <span className={`grid h-14 w-14 flex-none place-items-center rounded-2xl border-[2.5px] border-edge text-3xl ${TONE[t.tone].soft}`} aria-hidden="true">
                    {t.emoji}
                  </span>
                  <div>
                    <h3 className="text-xl font-semibold">{t.label}</h3>
                    <p className="text-muted">{t.blurb}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Learner types */}
      <section className="container-page py-16 md:py-24">
        <p className="eyebrow">The big reveal</p>
        <h2 className="mt-2 max-w-2xl text-4xl font-bold sm:text-5xl">Which kind of learner are they?</h2>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2">
          {PROGRAM_CATALOG.map((p) => (
            <li key={p.slug}>
              <Link
                to={`/programs#${p.slug}`}
                className={`pop block h-full p-6 transition-transform hover:-translate-y-1 ${TONE[p.tone].soft}`}
              >
                <span className="grid h-16 w-16 place-items-center rounded-full border-[2.5px] border-edge bg-surface text-4xl" aria-hidden="true">
                  {p.emoji}
                </span>
                <h3 className="mt-4 text-2xl font-semibold">{p.archetype}</h3>
                <p className="mt-2 leading-relaxed">{p.learnsBest}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Honest note */}
      <section className="border-y-[2.5px] border-edge bg-brand-soft">
        <div className="container-page grid gap-6 py-14 md:grid-cols-[1fr_2fr] md:items-center">
          <h2 className="text-3xl font-bold sm:text-4xl">A friendly guide, not a test</h2>
          <p className="text-lg leading-relaxed">
            Your six answers go through a small machine-learning model that runs right in your browser, so nothing is uploaded and the result is
            instant. It was trained on a synthetic dataset built from our program criteria, so treat it as a thoughtful starting point and a
            conversation starter, not a diagnosis.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container-page scroll-mt-24 py-16 md:py-24">
        <p className="eyebrow">FAQ</p>
        <h2 className="mt-2 text-4xl font-bold sm:text-5xl">Questions parents ask</h2>
        <div className="mt-8 grid gap-3">
          {faq.map((f) => (
            <details key={f.q} className="pop group !shadow-[4px_4px_0_var(--edge)] p-5">
              <summary className="flex items-center justify-between gap-4 font-display text-xl font-semibold">
                {f.q}
                <ChevronDown size={22} className="faq-chevron flex-none transition-transform" aria-hidden="true" />
              </summary>
              <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="container-page pb-20">
        <div className="pop relative overflow-hidden bg-brand px-6 py-14 text-center text-on-brand sm:px-12">
          <span aria-hidden="true" className="float absolute left-6 top-6 text-4xl">🌟</span>
          <span aria-hidden="true" className="float absolute bottom-6 right-8 text-4xl" style={{ animationDelay: "1.4s" }}>🌱</span>
          <h2 className="mx-auto max-w-xl text-4xl font-bold !text-on-brand sm:text-5xl">Ready to meet their learning style?</h2>
          <p className="mx-auto mt-3 max-w-lg text-lg opacity-95">It takes about a minute. You can retake it any time.</p>
          <Link to="/assessment" className="btn btn-sun mt-8 !px-8 !py-4 !text-xl">
            Start the quiz <ArrowRight size={20} />
          </Link>
        </div>
      </section>
    </>
  );
}
