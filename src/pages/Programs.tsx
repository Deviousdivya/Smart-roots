import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { PowerBars } from "../components/PowerBars";
import { Reveal } from "../components/Reveal";
import { PROGRAM_ICONS, TRAIT_ICONS } from "../components/icons";
import { TONE } from "../components/tones";
import { PROGRAM_CATALOG } from "../data/programCatalog";
import { TRAITS } from "../data/traits";
import { getPage } from "../seo/site";
import { useSeo } from "../seo/useSeo";

export default function Programs() {
  useSeo("/programs");
  const page = getPage("/programs")!;

  return (
    <div className="relative overflow-hidden">
      <div className="aurora opacity-50" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="container-page relative py-14 sm:py-20">
        <Reveal>
          <p className="eyebrow">Learning styles</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold sm:text-6xl">{page.h1}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            Every child learns differently. These are the four learning styles we match children to, and the program that fits each one best.
          </p>
        </Reveal>

        <div className="mt-14 space-y-8">
          {PROGRAM_CATALOG.map((p) => {
            const tone = TONE[p.tone];
            const Icon = PROGRAM_ICONS[p.slug];
            return (
              <Reveal key={p.slug}>
                <article id={p.slug} className="card glass scroll-mt-28 overflow-hidden shadow-[var(--shadow-md)]">
                  <div className="grid md:grid-cols-[1.4fr_1fr]">
                    <div className="p-7 sm:p-10">
                      <div className="flex items-center gap-4">
                        <span className={`grid h-14 w-14 flex-none place-items-center rounded-2xl ${tone.soft} ${tone.text}`}>
                          <Icon size={28} strokeWidth={2} />
                        </span>
                        <div>
                          <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">{p.archetype}</h2>
                          <p className="text-sm font-semibold text-muted">{p.title}</p>
                        </div>
                      </div>
                      <p className="mt-5 text-lg leading-relaxed">{p.blurb.replace("{name}", "Your child")}</p>
                      <p className="mt-3 leading-relaxed text-muted"><strong className="text-ink">Learns best with:</strong> {p.learnsBest}</p>
                      <p className="mt-3 leading-relaxed text-muted"><strong className="text-ink">The program:</strong> {p.description}</p>

                      <h3 className="mt-7 font-display text-sm font-bold uppercase tracking-wider text-muted">What children do</h3>
                      <ul className="mt-3 space-y-2">
                        {p.activities.map((a) => (
                          <li key={a} className="flex gap-2.5 font-medium">
                            <Check size={19} className="mt-0.5 flex-none text-brand" aria-hidden="true" /> {a}
                          </li>
                        ))}
                      </ul>

                      <h3 className="mt-7 font-display text-sm font-bold uppercase tracking-wider text-muted">Often strongest in</h3>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {p.favours.map((t) => {
                          const TIcon = TRAIT_ICONS[t];
                          return (
                            <li key={t} className="chip"><TIcon size={14} /> {TRAITS[t].label}</li>
                          );
                        })}
                      </ul>
                    </div>
                    <div className="border-t border-line bg-paper/60 p-7 sm:p-9 md:border-l md:border-t-0">
                      <h3 className="font-display text-sm font-bold uppercase tracking-wider text-muted">A typical profile</h3>
                      <div className="mt-5">
                        <PowerBars values={p.typical} showLevel={false} />
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-16">
          <div className="relative overflow-hidden rounded-[2rem] bg-[#0b1020] p-10 text-center sm:p-14">
            <div className="aurora opacity-70" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className="relative">
              <h2 className="text-3xl font-extrabold !text-white sm:text-4xl">Not sure which one fits your child?</h2>
              <p className="mx-auto mt-3 max-w-lg text-lg text-white/75">Six quick taps and you will know.</p>
              <Link to="/assessment" className="btn mt-7 bg-white !px-7 !py-3.5 !text-base !text-slate-900 hover:bg-slate-100">
                Start the free quiz <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
