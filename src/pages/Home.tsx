import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, Clock, ShieldCheck, Sparkles } from "lucide-react";
import { RadarChart } from "../components/RadarChart";
import { PROGRAM_ICONS, TRAIT_ICONS } from "../components/icons";
import { PROGRAM_CATALOG, getProgram } from "../data/programCatalog";
import { TRAIT_IDS, TRAITS, type TraitScores } from "../data/traits";
import { toProfile } from "../lib/assessment";
import { predict } from "../ml/predict";
import { faq } from "../seo/site";
import { useSeo } from "../seo/useSeo";

// A sample child so visitors can see a real model output before they start.
const SAMPLE_TRAITS: TraitScores = { math: 4, science: 4, language: 3, focus: 3, curiosity: 5, social: 3 };
const SAMPLE = predict(toProfile(SAMPLE_TRAITS, "Grade 6"));

const STEPS = [
  { n: "1", title: "Tell us about your child", text: "A first name and their grade. That is all we ask up front." },
  { n: "2", title: "Answer 12 quick questions", text: "Everyday moments, like how they handle a tricky puzzle. No right or wrong answers." },
  { n: "3", title: "Get a strengths profile", text: "See what they are good at, where to nurture, and the program that fits best, with the reasons." },
];

export default function Home() {
  useSeo("/");
  const Icon = PROGRAM_ICONS[getProgram(SAMPLE.program).slug];

  return (
    <>
      {/* Hero */}
      <section className="hero-glow">
        <div className="container-page grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="eyebrow">Free · 3 minutes · No sign-up</p>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">
              Discover what your child is <em className="not-italic text-brand">naturally good at</em>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
              Answer 12 short questions about everyday moments. Get a clear picture of your child's strengths and the learning
              program that fits them best, with the reasons behind it.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/assessment" className="btn btn-primary">
                Start the free assessment <ArrowRight size={18} />
              </Link>
              <Link to="/programs" className="btn btn-ghost">
                See the programs
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              <li className="flex items-center gap-2"><Clock size={16} className="text-brand" /> About 3 minutes</li>
              <li className="flex items-center gap-2"><ShieldCheck size={16} className="text-brand" /> Answers stay in your browser</li>
              <li className="flex items-center gap-2"><Sparkles size={16} className="text-brand" /> Grades 1 to 10</li>
            </ul>
          </div>

          {/* Live sample produced by the real model */}
          <figure className="card p-6 shadow-[0_20px_60px_-30px_rgba(20,32,27,0.35)] sm:p-8" aria-label="Sample result">
            <figcaption className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold">Sample profile · Aarav, Grade 6</span>
              <span className="chip">Example</span>
            </figcaption>
            <div className="mx-auto mt-2 max-w-[280px]">
              <RadarChart values={SAMPLE_TRAITS} size={280} />
            </div>
            <div className="mt-2 rounded-2xl bg-brand-soft p-4">
              <p className="eyebrow">Best-fit program</p>
              <p className="mt-1 flex items-center gap-2 font-display text-xl font-semibold">
                <Icon size={20} className="text-brand" /> {SAMPLE.program}
              </p>
              <p className="mt-1 text-sm text-muted">
                {Math.round(SAMPLE.probability * 100)}% match strength, driven by{" "}
                {SAMPLE.factors.map((f) => f.label.toLowerCase()).slice(0, 2).join(" and ") || "overall profile"}.
              </p>
            </div>
          </figure>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="container-page scroll-mt-20 py-16 md:py-20">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold sm:text-4xl">From everyday moments to a clear plan</h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="card p-6">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-brand text-sm font-bold text-on-brand">{s.n}</span>
              <h3 className="mt-4 text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* What we look at */}
      <section className="border-y border-line bg-surface">
        <div className="container-page py-16 md:py-20">
          <p className="eyebrow">What we look at</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold sm:text-4xl">Six traits that shape how a child learns</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TRAIT_IDS.map((id) => {
              const T = TRAIT_ICONS[id];
              return (
                <li key={id} className="flex gap-4 rounded-2xl border border-line bg-paper p-5">
                  <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-brand-soft text-brand">
                    <T size={22} />
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold">{TRAITS[id].label}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{TRAITS[id].blurb}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Programs */}
      <section className="container-page py-16 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Programs</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold sm:text-4xl">Four paths, matched to your child</h2>
          </div>
          <Link to="/programs" className="btn btn-ghost">
            Compare all programs <ArrowRight size={16} />
          </Link>
        </div>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2">
          {PROGRAM_CATALOG.map((p) => {
            const PIcon = PROGRAM_ICONS[p.slug];
            return (
              <li key={p.slug} className="card p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-sun-soft text-sun">
                  <PIcon size={22} />
                </span>
                <h3 className="mt-4 text-xl font-semibold">{p.title}</h3>
                <p className="mt-1 font-medium text-brand">{p.tagline}</p>
                <p className="mt-2 leading-relaxed text-muted">{p.bestFor}</p>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Honest note */}
      <section className="bg-brand-soft">
        <div className="container-page grid gap-6 py-14 md:grid-cols-[1fr_2fr] md:items-center">
          <h2 className="text-2xl font-semibold sm:text-3xl">Guidance you can understand</h2>
          <p className="leading-relaxed text-muted">
            The recommendation comes from a small machine-learning model that runs in your browser, so results are instant and your
            answers are not sent anywhere. It was trained on a synthetic dataset built from our program criteria, which means it is
            a thoughtful starting point, not a diagnosis. Every result shows how strong the match is and why.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container-page scroll-mt-20 py-16 md:py-20">
        <p className="eyebrow">FAQ</p>
        <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">Questions parents ask</h2>
        <div className="mt-8 divide-y divide-line rounded-2xl border border-line bg-surface">
          {faq.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="flex items-center justify-between gap-4 font-semibold">
                {f.q}
                <ChevronDown size={18} className="faq-chevron flex-none text-muted transition-transform" aria-hidden="true" />
              </summary>
              <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="container-page pb-20">
        <div className="rounded-3xl bg-brand px-6 py-12 text-center text-on-brand sm:px-12">
          <h2 className="mx-auto max-w-xl text-3xl font-semibold !text-on-brand sm:text-4xl">Ready to meet your child's strengths?</h2>
          <p className="mx-auto mt-3 max-w-lg opacity-90">It takes about three minutes and you can retake it any time.</p>
          <Link
            to="/assessment"
            className="btn mt-7 bg-on-brand !text-brand hover:opacity-90"
          >
            Start the free assessment <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}
